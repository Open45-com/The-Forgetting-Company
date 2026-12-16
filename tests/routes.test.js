import test from "node:test";
import assert from "node:assert/strict";
import { destination, routeEvidence } from "../src/routes.js";
import { citations } from "../src/citations.js";
import { tool } from "../src/evidence.js";
const hold = "Hold the request until Finance provides approval.";
const positive =
  "Open the DEALS-EXCEPTIONS queue, select Deal Desk review, attach the supporting record and wait for a decision.";
const scoped =
  "Submit the CL-808 agreement reference and territory to the CHANNELS-DEMO queue for Channels sign-off (fictional route for rehearsal OPS-49 only).";
const open =
  "Open the CHANNELS-DEMO queue, select Territory review and attach the CL-808 agreement reference and territory.";
const data = () => ({
  source: {
    key: "OPS-9",
    excerpt: hold,
    title: positive,
    owner: "Finance",
    labels: ["documented-control"],
  },
  graph: "visible",
  confluence: "visible",
  items: [
    {
      key: "OPS-10",
      title: "Runbook",
      excerpt:
        "Practice decision for OPS-49. Hold until sign-off. Get Channels approval. Confirm the approval. Contact the approver.",
    },
  ],
  pages: [{ id: "87", excerpt: "Verify the record." }],
});
test("actual finance hold is not a destination, even with misleading title, owner and labels", () => {
  const r = routeEvidence(data());
  assert.equal(r.state, "not_found");
  assert.equal(
    r.summary,
    "No explicit submission destination found in visible evidence.",
  );
  assert.deepEqual(r.candidates, []);
});
test("rejects generic, named-person, negated, obsolete, uncertain and hypothetical destinations", () => {
  for (const line of [
    hold,
    "Send to Finance.",
    "Obtain approval from Channels.",
    "Finance is the approver.",
    "Open the queue.",
    "Open the appropriate approval form.",
    "Use our portal.",
    "Open the DEALS queue owner profile.",
    "Open the DEALS queue if permitted.",
    "Do not open the DEALS queue.",
    "Never use the Finance portal.",
    "Don't send to the Finance queue.",
    "Open the Finance queue?",
    "Open the Finance queue (deprecated).",
    "Open the Finance queue, but the destination is unknown.",
    "Open the TBD queue.",
    "Submit the request to the queue not yet confirmed.",
    "Submit to Finance for approval using a form.",
    "Submit to the Finance queue only if it exists.",
    "Example: Open the Finance queue.",
    "The submission destination is unknown.",
    "Open the Finance queue — no longer active.",
    "Send to the old Finance queue.",
    "Open a queue.",
    "Open the DEALS queue (not verified).",
    "Approval route: none.",
  ])
    assert.equal(destination(line), null, line);
});
test("extracts direct destinations, preserving the source and complete control sentence", () => {
  assert.equal(destination(positive), "DEALS-EXCEPTIONS queue");
  assert.equal(destination(open), "CHANNELS-DEMO queue");
  assert.equal(destination(scoped), "CHANNELS-DEMO queue");
  assert.equal(
    destination("Submit the request via the Vendor Intake portal."),
    "Vendor Intake portal",
  );
  assert.equal(
    destination("Email requests to deals@example.org."),
    "deals@example.org",
  );
  assert.equal(
    destination("Post the request in #routing-review."),
    "#routing-review",
  );
  const d = data();
  d.pages[0].excerpt = positive;
  const result = routeEvidence(d);
  assert.equal(result.state, "candidate");
  assert.deepEqual(result.candidates, [
    {
      source: "Confluence 87",
      excerpt: positive,
      destination: "DEALS-EXCEPTIONS queue",
    },
  ]);
});
test("limited visibility and truncated text never become an unqualified negative", () => {
  for (const detail of [
    { incomplete: true },
    { graph: "partial" },
    { confluence: "unavailable" },
    { pages: [{ id: "8", excerpt: "" }] },
    { items: [{ key: "OPS-10", excerpt: "x".repeat(600) }] },
  ]) {
    assert.equal(routeEvidence({ ...data(), ...detail }).state, "incomplete");
  }
  const d = data();
  d.incomplete = true;
  d.items[0].excerpt = positive;
  assert.equal(routeEvidence(d).limited, true);
  assert.equal(routeEvidence(d).state, "candidate");
});
test("linked rehearsal-only instruction is quoted but cannot be transferred or proposed as a repair", () => {
  const d = data();
  d.items[0].instruction = {
    id: "84900",
    text: "Handover instruction · Blocker\n" + scoped,
  };
  d.route = routeEvidence(d);
  assert.equal(d.route.state, "not_found");
  assert.equal(d.route.relatedOnly[0].scope, "OPS-49");
  assert.equal(d.route.relatedOnly[0].excerpt, scoped);
  const work = { key: "OPS-9", report: d };
  const s = { index: 1, runbook: "OPS-10", gapKind: "Route missing" };
  const refs = citations(work, s);
  assert.equal(refs[0].text, scoped);
  assert.equal(refs[0].related, "OPS-49");
  assert.equal(refs[0].source, "OPS-10 comment 84900");
  assert.deepEqual(citations(work, s, true), []);
  d.source.key = "OPS-49";
  assert.equal(routeEvidence(d).state, "candidate");
});
test("explicit queue outranks four generic excerpts and a separately scoped comment", () => {
  const d = data();
  d.items[0].instruction = { id: "84900", text: scoped };
  d.items.push({ key: "OPS-11", excerpt: open });
  d.route = routeEvidence(d);
  const refs = citations(
    { key: "OPS-9", report: d },
    { index: 1, runbook: "OPS-10" },
  );
  assert.equal(refs.length, 4);
  assert.equal(refs[0].text, open);
  assert.equal(refs[0].source, "OPS-11");
  assert.equal(refs[1].text, scoped);
  assert.equal(refs[1].related, "OPS-49");
});
test("MCP returns the same structured result and explicit guidance, even for denied reads", async () => {
  const io = {
    read: async (key) => ({
      key,
      id: "12",
      links: [{ key: "DOC-1" }],
      description: hold,
    }),
    related: async () => ({
      key: "DOC-1",
      title: "Process",
      description: positive,
    }),
    remote: async () => [],
    cloud: () => "site",
    graph: async () => ({
      ok: true,
      json: async () => ({ data: { jiraWorkItemHierarchy: { edges: [] } } }),
    }),
  };
  const result = JSON.parse(await tool({ issueKey: "OPS-1" }, io));
  assert.equal(result.route.state, "candidate");
  assert.equal(result.route.candidates[0].source, "DOC-1");
  assert.match(result.route.guidance, /approver is not a destination/);
  const denied = JSON.parse(
    await tool(
      { issueKey: "OPS-1" },
      {
        read: async () => {
          throw Error("secret");
        },
      },
    ),
  );
  assert.equal(denied.route.state, "incomplete");
  assert.doesNotMatch(JSON.stringify(denied), /secret/);
});
