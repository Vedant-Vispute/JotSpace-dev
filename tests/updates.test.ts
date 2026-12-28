import { test } from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { createRequire } from "node:module";
const { makeUpdates } = createRequire(import.meta.url)(
  "../desktop/updates.cjs",
);
test("Only an explicit install downloads and launches the update once", async () => {
  let checks = 0,
    downloads = 0,
    launches = 0;
  const progress: number[] = [];
  const api = Object.assign(new EventEmitter(), {
    autoDownload: true,
    autoInstallOnAppQuit: true,
    async checkForUpdates() {
      checks++;
      return { isUpdateAvailable: true, updateInfo: { version: "4.1.1" } };
    },
    async downloadUpdate() {
      downloads++;
      this.emit("download-progress", { percent: 51.3 });
      return ["setup.exe"];
    },
    quitAndInstall(silent: boolean, reopen: boolean) {
      assert.equal(silent, false);
      assert.equal(reopen, true);
      launches++;
    },
  });
  const run = makeUpdates(
    api,
    "4.1.0",
    (s: { percent?: number }) => {
      if (s.percent) progress.push(s.percent);
    },
    true,
  );
  assert.equal(api.autoDownload, false);
  assert.equal(api.autoInstallOnAppQuit, false);
  assert.equal((await run("install")).phase, "idle");
  await Promise.all([run("check"), run("check")]);
  assert.equal((await run("status")).version, "4.1.1");
  assert.equal(downloads, 0);
  await Promise.all([run("install"), run("install"), run("check")]);
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual([checks, downloads, launches], [1, 1, 1]);
  assert.deepEqual(progress, [51]);
});
test("Retries recover from feed and download errors", async () => {
  let checks = 0;
  const api = Object.assign(new EventEmitter(), {
    async checkForUpdates() {
      if (++checks === 1) throw Error();
      return {
        isUpdateAvailable: checks === 2,
        updateInfo: { version: "4.1.1" },
      };
    },
    async downloadUpdate() {
      throw Error();
    },
  });
  const run = makeUpdates(api, "4.1.0", () => {}, true);
  for (const [op, phase] of [
    ["check", "error"],
    ["check", "available"],
    ["install", "error"],
    ["check", "current"],
  ])
    assert.equal((await run(op)).phase, phase);
});
