import { test } from "node:test";
import assert from "node:assert/strict";
import { languages, spoken, lesson } from "../languages.ts";
import { topics, templates } from "../topics.ts";
import { plan, defaults } from "../engine.ts";
test("Every lecture belongs to the selected course playlist", () => {
  for (const subject of ["DSA", ...languages])
    for (const language of spoken) {
      const lessons = Array.from(
        { length: subject === "DSA" ? topics.length : 11 },
        (_, i) => lesson(i, { spoken: language }, subject),
      );
      assert.equal(new Set(lessons.map((l) => l.playlist)).size, 1);
      for (const l of lessons) {
        assert.match(l.id, /^[\w-]{11}$/);
        assert.match(l.playlist, /^PL[\w-]+$/);
        assert.ok(l.position > 0);
        assert.ok(l.chapters.length >= 1);
        for (let k = 0; k < l.chapters.length; k++) {
          assert.match(l.chapters[k].id, /^[\w-]{11}$/);
          assert.ok(l.chapters[k].position > 0);
          assert.ok(l.chapters[k].title.length > 0);
          if (k > 0)
            assert.ok(l.chapters[k].position > l.chapters[k - 1].position);
        }
      }
    }
});
test("DSA path advances monotonically from Two Pointers (#21) to Greedy (#149) and schedules multi-part chapters", () => {
  const order = templates[1];
  const fromTwoPointers = order.slice(order.indexOf(3));
  const positions = fromTwoPointers.map(
    (t) => lesson(t, { spoken: "Hinglish" }, "DSA").position,
  );
  for (let i = 1; i < positions.length; i++)
    assert.ok(
      positions[i] > positions[i - 1],
      `Expected monotonic forward position: ${positions[i - 1]} -> ${positions[i]}`,
    );
  const days = plan(
    {
      today: "2027-01-01",
      days: [],
      profiles: {},
      config: {
        ...defaults,
        platform: "Codeforces",
        kind: "Rating",
        target: 1500,
        spoken: "Hinglish",
        minutes: 120,
        off: [],
        deadline: "2027-06-01",
      },
    },
    "2027-01-01",
    60,
  );
  const ids = new Set(days.flatMap((d) => d.items.map((x) => x.id)));
  assert.ok(ids.has("lesson4") && ids.has("lesson4-p1") && ids.has("lesson4-p3"));
  assert.ok(ids.has("lesson7") && ids.has("lesson7-p1"));
});
test("stars change pacing and complexity comes before binary search", () => {
  const at = (level, t) =>
    plan(
      {
        days: [],
        profiles: {},
        config: {
          ...defaults,
          off: [],
          stars: topics.map(() => level),
          deadline: "2028-06-01",
        },
      },
      "2028-01-01",
      100,
    ).findIndex((d) => d.items.some((x) => x.id === "lesson" + t));
  assert.ok(at(1, 15) > 0 && at(1, 15) < at(1, 4));
  assert.ok(at(3, 4) < at(1, 4));
});
