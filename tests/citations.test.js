import test from "node:test";
import assert from "node:assert/strict";
import { citations, retryEvidence } from "../src/citations.js";
import { discoverRows } from "../src/rehearsal.js";
import { handler } from "../src/index.js";
import { commentBody } from "../src/jira.js";
test("a later control stays visible beside the first gap, and remaining keys sort numerically", () => {
  const rows = discoverRows(
    [91, 33, 6, 13, 2, 101, 81].map((n) => ({
      key: "PROC-" + n,
      fields: {
        summary: "Review",
        labels: [n === 101 ? "documented-control" : "handover-gap"],
      },
    })),
  );
  assert.deepEqual(
    rows.map((r) => r.key),
    [
      "PROC-2",
      "PROC-101",
      "PROC-6",
      "PROC-13",
      "PROC-33",
      "PROC-81",
      "PROC-91",
    ],
  );
});
const work = {
  key: "PROC-2",
  links: [{ key: "PROC-3" }],
  report: {
    items: [
      {
        key: "PROC-3",
        excerpt:
          "Match the purchase order to the notice. Obtain approval from legal.",
      },
      { key: "PROC-4", excerpt: "Approval route unknown." },
    ],
    pages: [{ id: "82", version: 2, excerpt: "Verify the contract dates." }],
  },
};
const state = {
  index: 1,
  runbook: "PROC-3",
  approval: "PROC-4",
  task: { key: "PROC-22" },
  blockIndex: 1,
};
test("no repair from the blocked runbook, uncertain claims, or unsupported policy", () => {
  assert.deepEqual(citations(work, state, true), []);
  assert.deepEqual(citations({ key: "PROC-2" }, state), []);
  const available = structuredClone(work);
  available.report.items[1].excerpt =
    "Send renewal requests to the contract desk.";
  assert.deepEqual(citations(available, state, true), [
    { source: "PROC-4", text: "Send renewal requests to the contract desk." },
  ]);
  assert.equal(
    citations(work, { ...state, index: 0 })[0].text,
    "Match the purchase order to the notice.",
  );
});
test("unverified comments cannot be offered as confirmed evidence and hidden links remain unknown", () => {
  const s = { ...state, comment: { id: "33" }, note: "Private draft" };
  const next = { ...work, commentCheck: "different" };
  assert.ok(!JSON.stringify(citations(next, s)).includes("Private draft"));
  const diff = retryEvidence(work, next, s).join(" ");
  assert.match(diff, /differs/);
  assert.match(diff, /link not verified/);
  assert.match(diff, /unchanged/);
  assert.match(
    retryEvidence(work, { links: [] }, s).join(" "),
    /could not verify/,
  );
});
test("resolver checks exact Jira comment on a still-linked runbook, with failure isolated from evidence", async (t) => {
  let mode = "matches",
    commentReads = 0;
  const check = {
    runbook: "PROC-3",
    step: "Check decision",
    id: "88",
    note: "Refer to policy.",
  };
  globalThis.__forge_runtime__ = {
    appContext: { installation: { contexts: [] } },
    lambdaContext: {},
  };
  globalThis.__forge_fetch__ = async (identity, path, init) => {
    assert.equal(identity.provider, "user");
    assert.equal(init.method, "GET");
    if (path.includes("/issue/PROC-2?"))
      return Response.json({
        key: "PROC-2",
        fields: {
          summary: "Renewal",
          issuelinks:
            mode === "unlinked"
              ? []
              : [
                  {
                    type: { outward: "references" },
                    outwardIssue: {
                      key: "PROC-3",
                      fields: { summary: "Procedure" },
                    },
                  },
                ],
        },
      });
    if (path === "/rest/api/3/issue/PROC-3/comment/88") {
      commentReads++;
      if (mode === "denied") return new Response("", { status: 403 });
      return Response.json({
        id: "88",
        body: commentBody({
          ...check,
          note: mode === "matches" ? check.note : "Edited",
        }),
      });
    }
    if (path.endsWith("/remotelink")) return Response.json([]);
    return new Response("", { status: 403 });
  };
  t.after(() => {
    delete globalThis.__forge_fetch__;
    delete globalThis.__forge_runtime__;
  });
  for (const scenario of ["matches", "different", "denied", "unlinked"]) {
    mode = scenario;
    const result = await handler({
      call: { functionKey: "workspace", payload: { key: "PROC-2", check } },
    });
    assert.equal(
      result.commentCheck,
      ["denied", "unlinked"].includes(mode) ? "unverified" : mode,
    );
  }
  assert.equal(commentReads, 3);
});
