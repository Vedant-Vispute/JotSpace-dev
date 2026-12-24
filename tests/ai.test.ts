import test from "node:test";
import assert from "node:assert/strict";
import { defaults, plan, advance } from "../engine.ts";
process.env.TEST_DIR = ".local/test-ai";
const { coach } = await import("../ai.ts");
const s = {
  days: [],
  config: { ...defaults, deadline: "2027-03-01" },
  profiles: {},
  chat: [],
};
const today = "2027-01-01";
advance(s, today);
test("reject untrusted changes and retry once", async () => {
  let n = 0;
  let r = await coach(
    s,
    { op: "chat", message: "change plan" },
    today,
    async () => {
      n++;
      return '{"answer":"ok","change":{"minutes":-9}}';
    },
  );
  assert.equal(n, 2);
  assert.ok(!r.change);
});
test("proposal only, even when valid", async () => {
  let r = await coach(s, { op: "chat", message: "shorter" }, today, async () =>
    JSON.stringify({ answer: "ok", change: { minutes: 30, days: [] } }),
  );
  assert.deepEqual(r.change, { minutes: 30 });
  assert.equal(s.config.minutes, 60);
});
test("invalid planner responses fall back", async () => {
  let r = await coach(s, { op: "personalize" }, today, async () =>
    JSON.stringify({ phases: [], topics: [{ id: 999 }], warnings: [] }),
  );
  assert.ok(!r.change);
});
