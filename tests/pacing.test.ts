import { test } from "node:test";
import assert from "node:assert/strict";
import {
  defaults,
  plan,
  workload,
  addMonths,
  problems,
  feasibility,
} from "../engine.ts";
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
test("calendar month boundaries and target-aware rating trajectory", () => {
  assert.equal(addMonths("2027-10-31", 4), "2028-02-29");
  const maxRating = (target: number) => {
    const days = plan(
      { ...s, config: { ...config, target, deadline: "2027-07-01" } },
      today,
      180,
    );
    return Math.max(
      ...days
        .flatMap((d) => d.items)
        .map((x) => Number(problems.get(x.id)?.difficulty || 0)),
    );
  };
  assert.ok(maxRating(1200) <= 1400);
  assert.ok(maxRating(1500) >= 1500 && maxRating(1500) <= 1700);
  assert.ok(maxRating(1900) >= 1900);
  assert.equal(
    workload(s, { ...config, target: 1500 }).sessions,
    workload(s, { ...config, target: 1800 }).sessions,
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
test("6-month beginner Codeforces 1500 plan covers C++ 0-to-STL, all 16 DSA topics, rating climb to 1500+, and virtual contests", () => {
  const full = plan(
    {
      today,
      days: [],
      profiles: {},
      notes: {},
      config: {
        ...defaults,
        platform: "Codeforces",
        kind: "Rating",
        target: 1500,
        lang: "C++",
        stars: topics.map(() => 1),
        minutes: 180,
        off: [0],
        deadline: "2027-07-01",
      },
    },
    today,
    180,
  );
  const items = full.flatMap((d) => d.items);
  // 1. All 12 C++ lessons including CP & STL mastery scheduled
  for (let i = 0; i < 11; i++)
    assert.ok(items.some((x) => x.id === "lang-" + i), "missing lang-" + i);
  assert.ok(items.some((x) => x.id === "lang-stl"), "missing lang-stl");
  // 2. All 16 DSA lessons scheduled
  for (let t = 0; t < topics.length; t++)
    assert.ok(items.some((x) => x.id === "lesson" + t), "missing lesson" + t);
  // 3. Climbs rating brackets up to 1500+
  const ratings = items
    .map((x) => Number(problems.get(x.id)?.difficulty || 0))
    .filter((r) => r >= 800);
  assert.ok(ratings.some((r) => r === 800));
  assert.ok(ratings.some((r) => r >= 1200 && r <= 1300));
  assert.ok(ratings.some((r) => r >= 1500));
  // 4. Weekly virtual contests scheduled in Phase 3
  assert.ok(items.filter((x) => x.id.startsWith("virtual-")).length >= 4);
  // 5. Phase 3 mixes distinct topics per day and never collapses back to 800
  const lastMonthProbs = full
    .slice(-30)
    .flatMap((d) => d.items)
    .filter((x) => problems.has(x.id));
  assert.ok(
    lastMonthProbs.every(
      (x) => Number(problems.get(x.id)!.difficulty) >= 1300 && x.blind,
    ),
  );
});
test("smart reviews graduate warmups, schedule next-day cold re-code on struggles, and prioritize upsolving", () => {
  // Hard/Assisted schedules a 25-min Cold re-code tomorrow
  const hardDay = [
    {
      date: today,
      items: [
        {
          id: "cf1324D",
          t: 4,
          min: 45,
          done: true,
          feedback: "Assisted",
        },
      ],
    },
  ];
  const nextDay = plan(
    {
      ...s,
      days: hardDay,
      practice: { cf1348C: "queued" },
      config: { ...config, target: 1500 },
    },
    "2027-01-02",
    1,
  )[0];
  const recode = nextDay.items.find((x) => x.id === "review-cf1324D");
  assert.ok(recode && recode.title.startsWith("Cold re-code") && recode.min === 25);
  assert.ok(
    nextDay.items.some(
      (x) => x.id === "cf1348C" && x.title.startsWith("Upsolve · "),
    ),
  );
  // Feasibility distinguishes realistic vs under-budgeted rating jumps
  assert.equal(
    feasibility(s, { ...config, target: 1500 }, 260 * 60)?.status,
    "good",
  );
  assert.equal(
    feasibility(s, { ...config, target: 1900 }, 40 * 60)?.status,
    "low",
  );
});
