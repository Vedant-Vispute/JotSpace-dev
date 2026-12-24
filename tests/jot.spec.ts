import { test, expect } from "@playwright/test";
import { date, add, defaults } from "../engine.ts";
import { languages, lesson } from "../languages.ts";
const root = "http://127.0.0.1:4321";
test("star presets, starting ratings, language tracks and saved revision", async ({
  page,
}) => {
  const post = async (data) =>
    (
      await page.request.post(root + "/api", {
        headers: { origin: root },
        data,
      })
    ).json();
  await post({ op: "reset" });
  await page.route("**/api", (r) =>
    r.request().postDataJSON().op === "sync"
      ? post({ op: "load" }).then((json) => r.fulfill({ json }))
      : r.continue(),
  );
  await page.route("https://www.youtube-nocookie.com/**", (r) =>
    r.fulfill({ body: "", contentType: "text/html" }),
  );
  await page.goto(root);
  for (let i = 0; i < 5; i++) await page.locator("article .primary").click();
  await page.getByLabel("Current Codeforces rating").fill("1292");
  for (const level of ["Advanced", "Beginner", "Intermediate"]) {
    await page.getByText(level, { exact: true }).click();
    const n = ["Beginner", "Intermediate", "Advanced"].indexOf(level) + 1;
    await expect(
      page.locator(
        '.starsGrid button[aria-pressed=true][aria-label$="' + n + ' stars"]',
      ),
    ).toHaveCount(16);
  }
  await page.getByLabel("Binary search 1 stars").click();
  await page.locator("article .primary").click();
  await page.getByText("Start my plan").click();
  await expect(page.locator("nav")).toBeVisible();
  const data = await post({ op: "load" });
  expect(data.config.ratings.Codeforces).toEqual(1292);
  expect(data.config.stars[4]).toEqual(1);
  await page.locator("nav").getByText("Learn").click();
  await page.getByText("Languages", { exact: true }).click();
  for (const lang of languages) {
    await page.getByLabel("Programming language").selectOption(lang);
    await page.getByLabel("Study through").selectOption("4");
    await page.locator(".pathPanel .pathBtn").last().click();
    await expect(page.locator("iframe")).toHaveAttribute(
      "src",
      new RegExp(lesson(10, { lang, spoken: data.config.spoken }, lang).id),
    );
    await page.locator(".lessonTabs").getByText("Examples").click();
    await expect(page.locator(".snippet")).toBeVisible();
  }
  await page.locator(".lessonTabs").getByText("Practice").click();
  await page.getByText("Hard", { exact: true }).click();
  await page.getByText("Save for revision").click();
  await expect(page.getByText("Remove from revision")).toBeVisible();
  await page.getByLabel("Study through").selectOption("2");
  await expect(page.locator(".pathBtn").first()).toBeVisible();
  await expect(page.locator(".pathPanel .pathBtn")).toHaveCount(7);
});
test("reset optional course resources to built-in playlist without provider call", async ({
  page,
}) => {
  const post = async (data) =>
    (
      await page.request.post(root + "/api", {
        headers: { origin: root },
        data,
      })
    ).json();
  await post({ op: "reset" });
  const resource = {
    id: 0,
    lectures: ["t6zLJOCVqD0", "WQoB2z67hvY"].map((v) => ({
      url: "https://www.youtube.com/watch?v=" + v,
      title: "Custom course",
      minutes: 25,
      language: "Hindi",
    })),
    references: [{ title: "Sheet", url: "https://takeuforward.org/" }],
    problemIds: [],
  };
  const old = await post({
    op: "plan",
    config: {
      ...defaults,
      off: [],
      deadline: add(date("Asia/Kolkata"), 50),
      resources: [resource],
    },
  });
  await page.goto(root + "/#learn");
  await page.getByText("AI resources", { exact: true }).click();
  await page.getByText("Reset to default").click();
  await page.getByText("Apply changes").click();
  await expect(page.locator(".hero")).toBeVisible();
  const after = await post({ op: "load" });
  expect(after.config.resources).toEqual([]);
  expect(after.days).toEqual(old.days);
});
