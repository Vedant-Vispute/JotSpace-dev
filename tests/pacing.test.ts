import { test } from "node:test";
import assert from "node:assert/strict";
import { defaults, plan, workload, addMonths, problems } from "../engine.ts";
import { topicPatterns, offlineHint, cppMastery } from "../Patterns.ts";
import { topics } from "../topics.ts";
const today = "2027-01-01";
const config = {
  ...defaults,
  deadline: "2027-05-01",
  minutes: 180,
  off: [],
  kind: "Rating",
  platform: "Codeforces",
};
const s = { today, config, days: [], profiles: {} };
test("search and trees before heaps even on long days", () => {
  for (const platform of ["LeetCode", "Codeforces"]) {
    const path = plan({ ...s, config: { ...config, platform } }, today, 120);
    const at = (t) =>
      path.findIndex((d) => d.items.some((x) => x.id === "lesson" + t));
    assert.ok(
      at(12) >= 14 &&
        at(4) > at(10) &&
        at(6) > 0 &&
        at(12) > Math.max(at(4), at(6)),
    );
  }
});
test("missing yesterday leaves its lesson open", () => {
  const days = plan(s, today, 1);
  assert.equal(
    plan({ ...s, days, today: "2027-01-02" }, "2027-01-02", 1)[0].items[0].id,
    "lesson0",
  );
});
test("calendar month boundaries and rating-independent pace", () => {
  assert.equal(addMonths("2027-10-31", 4), "2028-02-29");
  assert.deepEqual(
    workload(s, { ...config, target: 1500 }),
    workload(s, { ...config, target: 1800 }),
  );
});
test("independent solves respect subsequent recall dates", () => {
  const id = "two-sum";
  const days = [
    {
      date: "2027-01-02",
      items: [{ id: "review-" + id, t: problems.get(id).t, done: true }],
    },
  ];
  const path = plan(
    {
      ...s,
      days,
      config: { ...config, platform: "LeetCode" },
      independent: { [id]: { date: today } },
    },
    "2027-01-03",
    4,
  );
  assert.equal(
    path.find((d) => d.items.some((i) => i.id === "review-" + id))?.date,
    "2027-01-05",
  );
});
test("secondary platform goals interleave problems from both platforms", () => {
  const mixed = plan(
    {
      ...s,
      config: {
        ...config,
        platform: "Codeforces",
        goals: [
          {
            platform: "LeetCode",
            kind: "Problems",
            target: 50,
            deadline: "2027-05-01",
          },
        ],
      },
    },
    today,
    21,
  );
  const platforms = new Set(
    mixed
      .flatMap((d) => d.items)
      .map((x) => problems.get(x.id)?.p)
      .filter(Boolean),
  );
  assert.ok(platforms.has("Codeforces") && platforms.has("LeetCode"));
});
test("every topic has sub-patterns, offline hints, and C++ CP mastery modules", () => {
  assert.equal(topicPatterns.length, topics.length);
  for (let i = 0; i < topics.length; i++) {
    assert.ok(topicPatterns[i].length >= 2);
    const hint = offlineHint(i, "1500");
    assert.ok(hint.pattern.length > 10 && hint.checklist.length > 10);
  }
  assert.ok(cppMastery.length >= 6);
});
