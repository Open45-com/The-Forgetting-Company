import test from "node:test";
import assert from "node:assert/strict";
import { start, transition, outcome, discoverRows } from "../src/rehearsal.js";
import { handler } from "../src/index.js";
const item = (key, labels = [], count = 3) => ({
  key,
  fields: {
    summary: "Custom request",
    labels,
    issuelinks: Array(count).fill({}),
  },
});
test("discovery prioritizes visible labels, deduplicates recent work and omits unrelated unlinked records", () => {
  const rows = discoverRows([
    item("ABC-7"),
    item("ABC-4", ["documented-control"]),
    item("ABC-7"),
    item("ABC-9", ["handover-gap"]),
    item("ABC-1", [], 0),
  ]);
  assert.deepEqual(
    rows.map((r) => r.key),
    ["ABC-9", "ABC-4", "ABC-7"],
  );
  assert.equal(rows[0].count, 3);
});
test("Forge discovery uses three bounded asUser searches and falls back when one is denied", async (t) => {
  const requests = [];
  globalThis.__forge_fetch__ = async (identity, path, init) => {
    requests.push({ identity, path, init });
    const url = new URL(path, "https://example.invalid");
    if (url.searchParams.get("jql").includes("labels"))
      return new Response("", { status: 403 });
    return Response.json({ issues: [item("BILL-42")] });
  };
  t.after(() => {
    delete globalThis.__forge_fetch__;
  });
  const rows = await handler({
    call: { functionKey: "discover", payload: { jql: "ignored" } },
  });
  assert.equal(rows[0].key, "BILL-42");
  assert.equal(requests.length, 3);
  assert.ok(
    requests.every(
      (r) =>
        r.identity.provider === "user" &&
        r.init.method === "GET" &&
        r.path.startsWith("/rest/api/3/search/jql?") &&
        !r.path.includes("ignored"),
    ),
  );
  assert.ok(requests.some((r) => r.path.includes("documented-control")));
});
test("unresolved survives write receipts and retry until a human answers, then requires attestation", () => {
  const work = {
    links: [
      { key: "B-1", title: "Runbook" },
      { key: "B-2", title: "Finance approval" },
    ],
  };
  const a = start(work);
  assert.equal(transition(a, "attest"), a);
  const b = transition(
    { ...a, backup: "Me", answer: "Match invoice" },
    "answer",
  );
  const c = transition(
    { ...transition(b, "help"), gap: "Queue unknown" },
    "block",
  );
  assert.match(c.step, /Step 2/);
  assert.deepEqual(outcome(c), { completed: 0, unresolved: 1, help: 1 });
  const d = transition(transition(c, "task", { key: "B-3" }), "posted", {
    id: "7",
  });
  const retry = transition(d, "retry");
  assert.deepEqual(outcome(retry), { completed: 0, unresolved: 1, help: 0 });
  assert.equal(retry.before.help, 1);
  const next = transition({ ...retry, answer: "Finance exception" }, "answer");
  const last = transition({ ...next, answer: "Log the link" }, "answer");
  assert.equal(outcome(last).completed, 0);
  assert.deepEqual(outcome(transition(last, "attest")), {
    completed: 1,
    unresolved: 0,
    help: 0,
  });
});
