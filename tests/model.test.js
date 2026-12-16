import test from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  advance,
  metrics,
  defaults,
  instruction,
  valid,
} from "../src/model.js";
const answer = (s, n) => advance(s, "answer", n);
test("wrong action and missing evidence cannot advance", () => {
  const s = answer(fresh(), 0);
  assert.equal(s.step, 0);
  assert.equal(s.misses, 1);
  const gap = answer(s, 1);
  assert.equal(answer(gap, 1), gap);
  assert.equal(advance(gap, "create"), gap);
  assert.equal(metrics(gap).unresolved, 0);
});
test("observation survives repair and retry until the route is demonstrated", () => {
  const s = advance(advance(answer(fresh(), 1), "help"), "block");
  assert.deepEqual(s.before, { completed: 0, help: 1, unresolved: 1 });
  assert.equal(s.block.step, 1);
  const t = advance(s, "create");
  assert.equal(t.task.source, "OPS-248");
  assert.equal(advance(t, "create"), t);
  assert.equal(advance(t, "repair", "ask someone"), t);
  const retry = advance(t, "repair", instruction(defaults));
  assert.equal(metrics(retry).unresolved, 1);
  const approved = answer(answer(retry, 1), 1);
  assert.equal(metrics(approved).unresolved, 0);
  const done = answer(approved, 0);
  assert.deepEqual(metrics(done), { completed: 1, help: 0, unresolved: 0 });
  assert.deepEqual(done.before, s.before);
});
test("control completes without a task or help and uses edited team", () => {
  const s = fresh({ ...defaults, approver: "Renewals" }, true);
  assert.match(s.note, /Renewals/);
  assert.equal(advance(answer(s, 1), "block").phase, "play");
  const done = [1, 1, 0].reduce(answer, s);
  assert.equal(done.phase, "done");
  assert.equal(done.task, null);
  assert.equal(done.help, 0);
});
test("reject ambiguous ownership and below-threshold cases", () => {
  assert.equal(valid({ ...defaults, backup: "  MAYA chen" }), false);
  assert.equal(valid({ ...defaults, amount: 250 }), false);
  assert.equal(valid(defaults), true);
});
