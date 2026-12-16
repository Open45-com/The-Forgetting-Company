import test from "node:test";
import assert from "node:assert/strict";
import { snapshot, documentGap, comment, issueKey } from "../src/jira.js";
const item = {
  key: "OPS-8",
  fields: {
    summary: "Credit",
    issuelinks: [
      {
        type: { inward: "requires" },
        inwardIssue: { key: "DOC-3", fields: { summary: "Policy" } },
      },
      {
        type: { outward: "blocks" },
        outwardIssue: { key: "FIN-3", fields: { summary: "Approval" } },
      },
    ],
  },
};
const data = {
  source: "OPS-8",
  runbook: "DOC-3",
  step: "Step 2 · queue unknown",
};
test("preserves link directions and leaves missing facts unknown", () => {
  const s = snapshot(item);
  assert.equal(s.owner, undefined);
  assert.deepEqual(
    s.links.map((l) => l.relation),
    ["requires", "blocks"],
  );
  assert.throws(() => issueKey("OPS-8/../me"));
});
test("create only in source project, link returned key, no reassignment", async () => {
  const calls = [];
  const io = {
    read: async () => snapshot(item),
    create: async (body) => {
      calls.push(body);
      return { key: "OPS-9" };
    },
    link: async (body) => calls.push(body),
  };
  await assert.rejects(documentGap({ ...data, runbook: "DOC-4" }, io));
  assert.equal(calls.length, 0);
  assert.deepEqual(await documentGap(data, io), { key: "OPS-9", linked: true });
  assert.deepEqual(calls[0].fields.project, { key: "OPS" });
  assert.ok(!("assignee" in calls[0].fields));
  assert.match(JSON.stringify(calls[0]), /queue unknown/);
  assert.deepEqual(calls[1], {
    type: { name: "Relates" },
    inwardIssue: { key: "OPS-8" },
    outwardIssue: { key: "OPS-9" },
  });
});
test("surface partial creation and keep task key on link failure", async () => {
  assert.deepEqual(
    await documentGap(data, {
      read: async () => snapshot(item),
      create: async () => ({ key: "OPS-9" }),
      link: async () => {
        throw Error("denied");
      },
    }),
    { key: "OPS-9", linked: false },
  );
});
test("write instruction as an ADF comment only", async () => {
  const result = await comment(
    { ...data, note: "Use Finance" },
    { comment: (key, body) => ({ key, body }) },
  );
  assert.equal(result.key, "DOC-3");
  assert.equal(result.body.body.content[1].content[0].text, "Use Finance");
});
test("Forge entrypoint rejects invalid reads before network access", async () => {
  const { handler } = await import("../src/index.js");
  await assert.rejects(
    handler({ call: { functionKey: "read", payload: { key: "../invalid" } } }),
    /Jira key/,
  );
});
