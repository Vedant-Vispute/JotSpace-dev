import { test, expect } from "@playwright/test";
import { defaults, add, date } from "../engine.ts";
test("palette persistence, compact agenda and distraction-free reading", async ({
  page,
}) => {
  const origin = "http://127.0.0.1:4321";
  const post = async (data) =>
    (
      await page.request.post(origin + "/api", { headers: { origin }, data })
    ).json();
  await post({ op: "reset" });
  await post({
    op: "plan",
    config: { ...defaults, deadline: add(date("Asia/Kolkata"), 90), off: [] },
  });
  await page.route("**/api", (r) =>
    r.request().postDataJSON().op === "sync"
      ? post({ op: "load" }).then((json) => r.fulfill({ json }))
      : r.continue(),
  );
  await page.route("https://www.youtube-nocookie.com/**", (r) => r.abort());
  await page.goto(origin + "/#today");
  const picker = page.getByLabel("Color palette");
  await expect(picker).toHaveValue("Graphite");
  for (const option of ["Juniper", "Bordeaux", "Sapphire", "Ember", "Iris"]) {
    await picker.selectOption(option);
    await expect(page.locator("html")).toHaveAttribute("data-palette", option);
  }
  await page.reload();
  await expect(picker).toHaveValue("Iris");
  const agenda = page.locator(".nextCompact");
  await expect(agenda.getByRole("button")).toBeHidden();
  await agenda.locator("summary").click();
  await expect(agenda.getByRole("button")).toBeVisible();
  await page.locator("nav").getByText("Learn", { exact: true }).click();
  await page.locator(".lessonTabs").getByText("Theory").click();
  const lesson = page.locator(".lessonCore");
  const width = (await lesson.boundingBox()).width;
  await page.getByText("Reading mode").click();
  await expect(page.locator(".pathPanel")).toBeHidden();
  expect((await lesson.boundingBox()).width).toBeGreaterThan(width);
  await page.getByText("Show panels").click();
  await expect(page.locator(".pathPanel")).toBeVisible();
});
