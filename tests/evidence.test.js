import test from "node:test";
import assert from "node:assert/strict";
import { inspect, tool } from "../src/evidence.js";
import { inspectHandover } from "../src/index.js";
const source = {
  id: "102",
  key: "OPS-8",
  self: "https://demo.atlassian.net/rest/api/3/issue/102",
  title: "Credit",
  owner: "Sam",
  links: [{ key: "DOC-4", relation: "references" }],
};
const ref = (id) => "ari:cloud:jira:site:issue/" + id;
const graph = (ids, errors = []) => ({
  ok: true,
  json: async () => ({
    errors,
    data: {
      jiraWorkItemHierarchy: { edges: ids.map((id) => ({ node: { id } })) },
    },
  }),
});
const io = {
  read: async () => source,
  cloud: () => "site",
  graph: async () => graph([ref(103), ref(104)]),
  related: async (id) =>
    id === "104"
      ? { key: "FIN-3", owner: "Priya", title: "Approval" }
      : {
          key: "DOC-4",
          title: "Billing runbook",
          description: "Check account.",
        },
  latest: async () => ({ id: "8", text: "Handover instruction · Use Finance" }),
  remote: async () => [
    {
      object: {
        url: "https://demo.atlassian.net/wiki/spaces/BILL/pages/567/Runbook",
      },
    },
  ],
  page: async (id) => ({
    id,
    status: "current",
    title: "Exceptions",
    body: {
      atlas_doc_format: {
        value: JSON.stringify({ content: [{ text: "Attach invoice" }] }),
      },
    },
  }),
};
test("curated graph uses site and numeric Jira ID, rechecks owners and merges duplicate links", async () => {
  let call;
  const r = await inspect(source.key, {
    ...io,
    graph: async (q, v) => {
      call = { q, v };
      return io.graph();
    },
  });
  assert.match(call.q, /jiraWorkItemHierarchy/);
  assert.deepEqual(call.v, { workItemAri: ref(102) });
  assert.equal(r.items.length, 2);
  assert.equal(r.items[0].via, "Jira + Teamwork Graph");
  assert.equal(r.items[0].instruction.id, "8");
  assert.equal(r.items[1].owner, "Priya");
  assert.equal(r.pages[0].excerpt, "Attach invoice");
  assert.ok(!r.questions.some((q) => q.includes("Which record")));
});
test("a Graph title match never fills a gap in hierarchy coverage", async () => {
  const result = await inspect(source.key, {
    ...io,
    read: async () => ({
      ...source,
      links: [{ ...source.links[0], id: "103", title: "Billing runbook" }],
    }),
    graph: async () =>
      Response.json({
        errors: [{ extensions: { classification: "OperationNotSupported" } }],
      }),
    objects: async (_, { ids: [id] }) =>
      Response.json({
        data: {
          objects: [
            { id, data: { id, key: "DOC-4", summary: "Billing runbook" } },
          ],
        },
      }),
  });
  assert.deepEqual(result.verifiedTitles, ["DOC-4"]);
  assert.equal(result.graph, "unavailable");
  assert.equal(result.route.state, "incomplete");
  assert.match(result.items[0].via, /title verified/);
});
test("denied Graph, comments and Confluence preserve Jira evidence without leaking errors", async () => {
  const denied = async () => {
    throw Error("restricted details");
  };
  const result = await tool(
    { issueKey: "ops-8" },
    { ...io, graph: async () => ({ ok: false }), page: denied, latest: denied },
  );
  assert.doesNotMatch(result, /restricted details/);
  const r = JSON.parse(result);
  assert.equal(r.graph, "unavailable");
  assert.equal(r.confluence, "unavailable");
  assert.equal(r.items.length, 1);
  assert.equal(r.items[0].owner, null);
  assert.equal(r.incomplete, true);
});
test("foreign IDs, inaccessible rows and partial Graph errors cannot manufacture facts", async () => {
  const seen = [];
  const r = await inspect(source.key, {
    ...io,
    graph: async () =>
      graph(
        ["ari:cloud:jira:other:issue/55", ref(103)],
        [{ message: "secret" }],
      ),
    related: async (id) => {
      seen.push(id);
      throw Error("secret");
    },
    remote: async () => [
      {
        object: { url: "https://other.atlassian.net/wiki/spaces/A/pages/567" },
      },
    ],
  });
  assert.deepEqual(seen, ["DOC-4", "103"]);
  assert.equal(r.graph, "partial");
  assert.equal(r.items.length, 0);
  assert.equal(r.confluence, "unknown");
  assert.doesNotMatch(JSON.stringify(r), /secret/);
});
test("silent scope filtering is unknown, not a finding", async () => {
  const r = await inspect(source.key, {
    ...io,
    graph: async () => graph([]),
    remote: async () => [],
  });
  assert.equal(r.graph, "unknown");
  assert.equal(r.confluence, "unknown");
  assert.ok(r.questions.every((q) => q.endsWith("?")));
});
test("no source access stops further reads and invalid agent input fails safely", async () => {
  let calls = 0;
  const result = await tool(
    { issueKey: "OPS-8" },
    {
      read: async () => {
        throw Error("private");
      },
      remote: () => calls++,
      graph: () => calls++,
    },
  );
  assert.equal(calls, 0);
  assert.equal(JSON.parse(result).state, "unavailable");
  assert.equal(
    JSON.parse(await inspectHandover({ issueKey: "../invalid" })).state,
    "unavailable",
  );
});
test("sanitized Graph diagnostics separate transport, access, GraphQL, empty and success", async () => {
  const entries = [];
  const diagnose = (e) => entries.push(e);
  const errors = [
    {
      message: "personal secret",
      path: ["jiraWorkItemHierarchy", "edges", 3, "node", "personal secret"],
      extensions: { code: "FORBIDDEN", token: "personal secret" },
    },
  ];
  for (const response of [
    { ok: false, status: 403, json: async () => ({ errors }) },
    { ok: true, status: 200, json: async () => ({ errors }) },
    {
      ok: true,
      status: 200,
      json: async () => ({ errors: [{ extensions: { code: "SECRET_CODE" } }] }),
    },
    graph([]),
    graph([ref(103)]),
    null,
  ]) {
    await inspect(source.key, {
      ...io,
      diagnose,
      graph: async () => {
        if (!response) throw Error("personal secret");
        return response;
      },
    });
  }
  assert.deepEqual(
    entries.map((r) => r.reason),
    [
      "http-error",
      "graphql-error",
      "graphql-error",
      "empty",
      "success",
      "transport-error",
    ],
  );
  assert.equal(entries[0].status, 403);
  assert.equal(entries[0].code, "FORBIDDEN");
  assert.equal(entries[0].path, "jiraWorkItemHierarchy.edges.#.node.?");
  assert.equal(entries[4].count, 1);
  assert.doesNotMatch(
    JSON.stringify(entries),
    /personal secret|SECRET_CODE|OPS-|Sam|ari:cloud/,
  );
});
test("API-host Jira self requires server-confirmed tenant origin and ignores foreign pages", async () => {
  const logs = [],
    ids = [];
  const service = {
    ...io,
    read: async () => ({
      ...source,
      self: "https://api.atlassian.com/ex/jira/context/rest/api/3/issue/102",
    }),
    site: async () => "https://demo.atlassian.net",
    pageLog: (entry) => logs.push(entry),
    remote: async () =>
      [
        "https://demo.atlassian.net/wiki/pages/viewpage.action?pageId=12345",
        "https://other.atlassian.net/wiki/pages/viewpage.action?pageId=91234",
        "https://demo.atlassian.net.evil.invalid/wiki/pages/viewpage.action?pageId=89812",
        "https://api.atlassian.com/wiki/pages/viewpage.action?pageId=43666",
        "https://fake@demo.atlassian.net/wiki/pages/viewpage.action?pageId=28927",
      ].map((url) => ({ object: { url } })),
    page: async (id) => {
      ids.push(id);
      return io.page(id);
    },
  };
  const result = await inspect(source.key, service);
  assert.equal(result.confluence, "visible");
  assert.deepEqual(ids, ["12345"]);
  assert.ok(logs.some((l) => l.reason === "api-host-self"));
  assert.ok(logs.some((l) => l.filtered === 4));
  assert.doesNotMatch(
    JSON.stringify(logs),
    /12345|demo|atlassian|OPS-|https|secret/,
  );
  const denied = JSON.parse(
    await tool(
      { issueKey: source.key },
      {
        ...service,
        site: async () => {
          throw Error("secret");
        },
      },
    ),
  );
  assert.equal(denied.confluence, "unavailable");
  assert.match(denied.confluenceEvidence, /Cannot verify/);
  assert.deepEqual(ids, ["12345"]);
  assert.doesNotMatch(JSON.stringify(logs), /secret/);
});
