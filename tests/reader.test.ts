import { test } from "node:test";
import assert from "node:assert/strict";
import { chapters, extensionCode } from "../course.ts";
import { topics } from "../topics.ts";
import { coreRuns } from "../coreRuns.ts";
import courses from "../contestCourses.json" with { type: "json" };
test("Every chapter has an argument, costs and two narrated runs", () => {
  assert.equal(chapters.length, topics.length);
  assert.equal(coreRuns.length, topics.length);
  chapters.forEach((ch, i) => {
    assert.ok(
      ch.proof &&
        ch.edge &&
        ch.space &&
        ch.time &&
        ch.extension.memory &&
        ch.extension.run,
    );
    assert.equal(ch.extension.steps.length, ch.extension.lines.length);
    for (const n of ch.extension.lines)
      assert.ok(ch.extension.code.split("\n")[n - 1]?.trim());
    assert.match(extensionCode(i), /int main\(\)/);
    for (const seq of [coreRuns[i], ch.extension.steps]) {
      assert.ok(seq.length >= 3);
      for (const frame of seq) assert.match(frame, /^[^|]+\|[^|]+$/);
    }
  });
});
test("Contest playlists are ordered, uniquely indexed and refer to valid topics", () => {
  for (const c of courses) {
    assert.equal(new Set(c.videos.map((v) => v.id)).size, c.videos.length);
    c.videos.forEach((v, i) => {
      assert.match(v.id, /^[\w-]{11}$/);
      assert.ok(v.topic >= -1 && v.topic < topics.length);
      if (i) assert.ok(v.position > c.videos[i - 1].position);
    });
  }
});
