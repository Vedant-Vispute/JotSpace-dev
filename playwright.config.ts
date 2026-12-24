import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "**/*.spec.ts",
  workers: 1,
  webServer: {
    command: "node server.ts",
    port: 4321,
    env: { PORT: "4321", TEST_DIR: ".local/e2e" },
    reuseExistingServer: false,
  },
});
