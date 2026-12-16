import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parse } from "yaml";

const { app, modules } = parse(
  readFileSync(new URL("../manifest.yml", import.meta.url), "utf8"),
);

test("Rovo discovery metadata belongs to the registered Jira application", () => {
  assert.deepEqual(app.rovo, {
    tag: "handover",
    description:
      "Inspect Jira and Confluence evidence for missing handover instructions.",
    keywords: ["handover", "approval", "coverage"],
  });
  assert.equal(
    app.id,
    "ari:cloud:ecosystem::app/c6c8ef82-9b85-48c0-bd62-75eecec3df13",
  );
  assert.equal(app.runtime.name, "nodejs22.x");
  assert.equal(app.compatibility.jira.required, true);
  assert.equal(app.compatibility.confluence.required, false);
});

test("the coach and MCP advertise the same read-only evidence action", () => {
  const coach = modules["rovo:agent"].find((a) => a.key === "handover-coach");
  const mcp = modules["rovo:mcp"].find((m) => m.key === "handover-tools");
  assert.deepEqual(mcp.tools, ["inspect-handover"]);
  assert.deepEqual(coach.actions, mcp.tools);
  const action = modules.action.find((a) => a.key === mcp.tools[0]);
  assert.equal(action.actionVerb, "GET");
  assert.equal(
    modules.function.find((f) => f.key === action.function).handler,
    "index.inspectHandover",
  );
});
