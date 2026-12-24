import test from "node:test";
import assert from "node:assert/strict";
import {
  plan,
  defaults,
  score,
  streak,
  advance,
  due,
  credit,
  sum,
  date,
} from "../engine.ts";
import { topics } from "../topics.ts";
import { execFileSync } from "node:child_process";
const start = "2026-05-01",
  state = () => ({
    days: [],
    profiles: {} as Record<string, any>,
    config: { ...defaults, deadline: "2026-09-01" },
  });
test("budgets, rest, rollover and lock", () => {
  let s = state();
  advance(s, start);
  const copy = structuredClone(s.days[0]);
  s.config.minutes = 30;
  advance(s, "2026-05-05");
  assert.deepEqual(s.days[0], copy);
  assert.equal(s.days[2].items.length, 0);
  assert.equal(s.days[1].items[0].id, copy.items[0].id);
  assert.ok(plan(s, start).every((d) => sum(d.items) <= 30));
});
test("weighted daily rating and rest-aware streak", () => {
  let a = [
    { min: 30, done: true },
    { min: 20, done: false },
  ];
  assert.equal(score(a), 3);
  assert.equal(score([]), null);
  assert.equal(score([{ min: 20 }]), 0);
  assert.equal(streak([{ items: a }, { items: [] }]), 1);
  assert.equal(score(a.slice(0, 1)), 5);
});
test("credit accepted on exact day", () => {
  let s = state();
  advance(s, start);
  advance(s, "2026-05-02");
  let id = s.days[0].items[1].id;
  credit(s, "LeetCode", { [id]: start });
  assert.equal(score(s.days[0].items), 3);
  assert.equal(score(s.days[1].items), 0);
});
test("revision spacing and dates", () => {
  assert.equal(due(start, 1), "2026-05-04");
  assert.equal(date("Asia/Kolkata", Date.parse("2026-04-30T19:00Z")), start);
});
test("examples execute", () => {
  for (let t of topics) {
    execFileSync("node", ["-e", t[6]]);
    execFileSync(process.platform === "win32" ? "python" : "python3", [
      "-c",
      t[5],
    ]);
  }
});

test("missed days score zero, prearranged rest excluded from mean", async () => {
  const { average } = await import("../engine.ts");
  const s = state();
  advance(s, start);
  s.days[0].items.forEach((i) => (i.done = true));
  advance(s, "2026-05-03");
  assert.equal(average(s.days), 2.5);
  assert.equal(average([]), null);
});
test("late platform evidence credits the historical day only and clears the next queue", () => {
  const s = state();
  advance(s, start);
  let id = s.days[0].items[1].id;
  s.profiles.LeetCode = { solves: { [id]: "2026-05-02" } };
  advance(s, "2026-05-04");
  assert.equal(score(s.days[0].items), 0);
  assert.equal(score(s.days[1].items), 3);
  assert.ok(!s.days[3].items.some((i) => i.id === id));
});
test("30 minute sessions cannot starve overdue reviews", () => {
  const s = state();
  advance(s, start);
  s.days[0].items.forEach((x) => (x.done = true));
  s.config.minutes = 30;
  let next = plan(s, "2026-05-02", 4);
  assert.ok(next.some((d) => d.items.some((i) => i.id.startsWith("review-"))));
  assert.ok(next.every((d) => sum(d.items) <= 30));
});
test("new topics appear after a block even when the app reopens daily", () => {
  const s = state();
  s.config.target = 10;
  advance(s, start);
  s.days[0].items.forEach((x) => (x.done = true));
  advance(s, "2026-05-02");
  assert.ok(s.days[1].items.some((i) => i.t === 1));
});
