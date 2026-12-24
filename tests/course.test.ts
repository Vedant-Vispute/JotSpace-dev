import { test } from "node:test";
import assert from "node:assert/strict";
import { languages, spoken, lesson } from "../languages.ts";
import { topics } from "../topics.ts";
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
      }
    }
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
