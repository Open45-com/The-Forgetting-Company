import test from "node:test";
import assert from "node:assert/strict";
import { inspectHandover, handler } from "../src/index.js";

// Exercise the installed Forge SDK down to its runtime transport, without a tenant or credentials.
test("the shared agent/MCP handler uses only user-scoped Jira, Graph and Confluence reads", async (t) => {
  const calls = [];
  globalThis.__forge_runtime__ = {
    appContext: { installation: { contexts: [{ cloudId: "site" }] } },
    lambdaContext: {},
    contextAri: "ari:cloud:jira::site/site",
  };
  globalThis.__forge_fetch__ = async (identity, path, init) => {
    calls.push({ identity, path, init });
    if (path === "/graphql/twg")
      return Response.json({
        data: {
          jiraWorkItemHierarchy: {
            edges: [{ node: { id: "ari:cloud:jira:site:issue/27" } }],
          },
        },
      });
    if (path === "/rest/api/3/serverInfo")
      return Response.json({ baseUrl: "https://demo.atlassian.net" });
    if (path.includes("/remotelink"))
      return Response.json([
        {
          object: {
            url: "https://demo.atlassian.net/wiki/pages/viewpage.action?pageId=77",
          },
        },
      ]);
    if (path.includes("/wiki/api/v2/pages/77"))
      return Response.json({
        id: "77",
        title: "Credit procedure",
        status: "current",
        body: {
          atlas_doc_format: {
            value: '{"content":[{"text":"Verify the invoice"}]}',
          },
        },
      });
    if (path.includes("/issue/FIN-9/comment?"))
      return Response.json({
        comments: [
          {
            id: "85000",
            body: {
              content: [
                {
                  type: "paragraph",
                  content: [{ text: "Handover instruction · Review" }],
                },
                {
                  type: "paragraph",
                  content: [{ text: "Hold until sign-off." }],
                },
              ],
            },
          },
          {
            id: "84900",
            body: {
              content: [
                {
                  type: "paragraph",
                  content: [
                    {
                      text: "Submit the CL-808 agreement reference and territory to the CHANNELS-DEMO queue for Channels sign-off (fictional route for rehearsal OPS-49 only).",
                    },
                  ],
                },
              ],
            },
          },
        ],
      });
    if (path.includes("/issue/27?"))
      return Response.json({
        key: "FIN-9",
        fields: {
          summary: "Approval runbook",
          assignee: { displayName: "Pat" },
        },
      });
    if (path.includes("/issue/OPS-8?"))
      return Response.json({
        id: "18",
        self: "https://api.atlassian.com/ex/jira/site/rest/api/3/issue/18",
        key: "OPS-8",
        fields: { summary: "Credit" },
      });
    throw Error("Unexpected path");
  };
  t.after(() => {
    delete globalThis.__forge_fetch__;
    delete globalThis.__forge_runtime__;
  });
  const report = JSON.parse(await inspectHandover({ issueKey: "OPS-8" }));
  assert.equal(report.state, "read");
  assert.equal(report.graph, "visible");
  assert.equal(report.items[0].owner, "Pat");
  assert.equal(report.route.relatedOnly[0].source, "FIN-9 comment 84900");
  assert.equal(report.route.relatedOnly[0].scope, "OPS-49");
  assert.equal(report.route.candidates.length, 0);
  assert.equal(report.pages[0].excerpt, "Verify the invoice");
  const graph = calls.find((c) => c.identity.remote === "stargate");
  assert.equal(graph.path, "/graphql/twg");
  assert.match(
    JSON.parse(graph.init.body).query,
    /kinds: \[LINKED, BLOCKS, BLOCKED_BY\]/,
  );
  assert.equal(JSON.parse(graph.init.body).operationName, "tfc_handover");
  assert.equal(
    JSON.parse(graph.init.body).variables.workItemAri,
    "ari:cloud:jira:site:issue/18",
  );
  assert.equal(
    graph.init.headers["X-Query-Context"],
    globalThis.__forge_runtime__.contextAri,
  );
  assert.ok(
    calls.every(
      (c) =>
        c.identity.provider === "user" &&
        (c === graph || (c.init?.method ?? "GET") === "GET"),
    ),
  );
  assert.ok(calls.some((c) => c.identity.remote === "confluence"));
  await assert.rejects(
    handler({
      call: {
        functionKey: "instruction",
        payload: {
          source: "OPS-8",
          runbook: "DOC-42",
          step: "2",
          note: "test",
        },
      },
    }),
    /no longer visible/,
  );
  assert.equal(calls.filter((c) => c.init?.method === "POST").length, 1);
});
