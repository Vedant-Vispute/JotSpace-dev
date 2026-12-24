import { test } from "node:test";
import assert from "node:assert/strict";
import { languages, spoken, trackOrder, sample, lesson } from "../languages.ts";
import { topics } from "../topics.ts";
import { defaults, plan, problems } from "../engine.ts";
test("each path covers the catalog and each language has a template and lecture", () => {
  for (const order of trackOrder)
    assert.deepEqual(
      [...new Set(order)].sort((a, b) => a - b),
      topics.map((_, i) => i),
    );
  for (const lang of languages)
    for (const speech of spoken)
      topics.forEach((_, i) => {
        assert.ok(sample(i, lang).length);
        const v = lesson(i, { lang, spoken: speech });
        assert.match(v.id, /^[\w-]{11}$/);
        assert.notEqual(v.id, v.backup);
      });
});
test("skill selections change the first scheduled topic and respect the time limit", () => {
  const s = {
    profiles: {},
    days: [],
    config: {
      ...defaults,
      deadline: "2027-06-30",
      order: trackOrder[0],
      strengths: [0, 1],
      off: [],
    },
  };
  const schedule = plan(s, "2027-04-01", 90);
  assert.equal(schedule[0].items[0].t, 15);
  assert.ok(
    schedule.every(
      (d) =>
        d.items.every((x) => ![0, 1].includes(x.t)) &&
        d.items.reduce((n, i) => n + i.min, 0) <= 60,
    ),
  );
  const ids = schedule.flatMap((d) =>
    d.items.filter((x) => problems.has(x.id)).map((x) => x.id),
  );
  assert.equal(new Set(ids).size, ids.length);
});
