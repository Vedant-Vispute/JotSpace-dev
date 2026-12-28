const { _electron } = require("playwright");
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os");
const assert = require("node:assert/strict");
async function smoke() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "jotspace-test-"));
  const app = await _electron.launch({
    executablePath: path.resolve("release/win-unpacked/JotSpace.exe"),
    args: ["--user-data-dir=" + dir],
    timeout: 30000,
  });
  try {
    assert.equal(await app.evaluate(({ app }) => app.isPackaged), true);
    const page = await app.firstWindow({ timeout: 25000 });
    page.setDefaultTimeout(15000);
    await page.getByRole("button", { name: "App updates" }).click();
    await page
      .locator("dialog")
      .getByRole("button", { name: "Check for updates" })
      .waitFor();
    assert.equal(await page.evaluate(() => typeof require), "undefined");
    assert.equal(
      (await page.evaluate(() => window.jotDesktop.status())).current,
      require("../package.json").version,
    );
    assert.equal((await fetch(new URL(page.url()).origin)).status, 403);
  } finally {
    await app.close();
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
  }
}
smoke().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
