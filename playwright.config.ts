import { defineConfig } from "@playwright/test";

const port = Number(process.env.E2E_PORT || "3000");
if (!Number.isInteger(port) || port < 1 || port > 65535)
  throw new Error("Porta E2E inválida.");

export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  use: { baseURL: `http://127.0.0.1:${port}`, trace: "retain-on-failure" },
  webServer: {
    command: `node node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port ${port}`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: !process.env.CI,
  },
});
