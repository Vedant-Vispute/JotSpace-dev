import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("screen matrix", async ({ browser }) => {
  test.setTimeout(240000);
  for (let width of [1440, 375])
    for (let colorScheme of ["light", "dark"] as const) {
      let context = await browser.newContext({
        viewport: { width, height: 900 },
        colorScheme,
        reducedMotion: "reduce",
      });
      let page = await context.newPage();
      let root = "http://127.0.0.1:4321";
      await page.request.post(root + "/api", {
        headers: { origin: root },
        data: { op: "reset" },
      });
      page.on("pageerror", (e) => console.log(e.message));
      await page.route("**/api", async (route) => {
        if (route.request().postDataJSON().op === "sync")
          await route.fulfill({
            response: await page.request.post(root + "/api", {
              headers: { origin: root },
              data: { op: "load" },
            }),
          });
        else await route.continue();
      });
      await page.goto(root);
      async function shot(name) {
        await page.waitForTimeout(110);
        let path = "test-results/" + width + colorScheme + name + ".png";
        await page.screenshot({ path });
        expect(
          await page.evaluate(() => document.body.scrollWidth <= innerWidth),
          path,
        ).toBeTruthy();
        {
          expect(
            await page
              .locator(
                ".viewBody, .desk > *, .desk .rail > section, .planner > section",
              )
              .evaluateAll((els) =>
                els
                  .filter(
                    (el) =>
                      el.scrollHeight > el.clientHeight + 2 &&
                      ["auto", "scroll"].includes(
                        getComputedStyle(el).overflowY,
                      ),
                  )
                  .map((e) => e.className),
              ),
            path,
          ).toEqual([]);
          let a = await new AxeBuilder({ page })
            .exclude("iframe")
            .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
            .analyze();
          expect(
            a.violations.map((v) => [
              name,
              colorScheme,
              v.id,
              v.nodes[0].target,
            ]),
          ).toEqual([]);
        }
      }
      await page.locator("article").waitFor();
      for (let i = 0; i <= 6; i++) {
        await shot(i ? String(i) : "setup");
        if (i === 2) await page.getByText("Sun", { exact: true }).click();
        await page.locator(".primary").click();
      }
      await page.locator(".hero").waitFor();
      for (let name of [
        "Home",
        "Today",
        "Practice",
        "Learn",
        "Roadmap",
        "Revision",
        "Contests",
        "Progress",
        "Coach",
        "Settings",
      ]) {
        if (width === 375) await page.locator(".mobile").click();
        await page.locator("nav").getByText(name, { exact: true }).click();
        await shot(name);
        if (name === "Learn" && width === 1440 && colorScheme === "light") {
          await page.getByText("Theory", { exact: true }).click();
          await page.waitForTimeout(350);
          await page.screenshot({
            path: "test-results/theory.png",
            fullPage: true,
          });
        }
        if (name === "Today") {
          await page.locator(".task .bare").last().click();
          await shot("Problem");
        }
        if (name === "Roadmap") {
          await page.getByText("Adjust plan", { exact: true }).click();
          await page.getByText("Rest tomorrow").click();
          await shot("changes");
          await page.getByText("Cancel").click();
        }
      }
      await page.close();
    }
});
