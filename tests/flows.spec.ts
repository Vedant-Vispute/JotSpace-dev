import { test, expect } from "@playwright/test";
import { defaults, add, date } from "../engine.ts";
test("locked scoring, version changes, backup and host boundary", async ({
  request,
}) => {
  const origin = "http://127.0.0.1:4321";
  const post = async (data) => {
    let r = await request.post(origin + "/api", { headers: { origin }, data });
    expect(r.status()).toBe(200);
    return await r.json();
  };
  expect(
    (await request.post(origin + "/api", { data: { op: "reset" } })).status(),
  ).toBe(403);
  const today = date("Asia/Kolkata"),
    config = { ...defaults, deadline: add(today, 50), off: [] };
  await post({ op: "reset" });
  const initial = await post({ op: "plan", config });
  let first = await post({
    op: "tick",
    id: initial.days[0].items[0].id,
    done: true,
    feedback: "Unaided",
    spent: 18,
  });
  let edit = await post({ op: "plan", config: { ...config, minutes: 120 } });
  expect(edit.days).toEqual(first.days);
  let undo = await post({ op: "undo" });
  expect(undo.config).toEqual(config);
  let saved = await post({ op: "note", id: "lesson0", value: "my own notes" });
  await post({ op: "reset" });
  let restored = await post({ op: "import", data: saved });
  expect(restored.notes).toEqual(saved.notes);
  expect(restored.days).toEqual(saved.days);
});
