import { defineConfig } from "@playwright/test";
import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd(), true);
const port = Number(process.env.E2E_PORT || "3000");
const mockPort = Number(process.env.E2E_MP_PORT || "3106");
if (
  !Number.isInteger(port) ||
  port < 1 ||
  port > 65535 ||
  !Number.isInteger(mockPort) ||
  mockPort < 1 ||
  mockPort > 65535 ||
  port === mockPort
)
  throw new Error("As portas E2E devem ser válidas e distintas.");
const mock = process.env.E2E_MP_MOCK === "true";
if (mock && process.env.E2E_SUPABASE_ISOLATED !== "true")
  throw new Error("O mock do Mercado Pago exige Supabase isolado.");
const webhookSecret =
  process.env.MERCADO_PAGO_WEBHOOK_SECRET || "local-e2e-webhook-secret";
process.env.MERCADO_PAGO_WEBHOOK_SECRET = webhookSecret;
const appEnv: Record<string, string> = {
  MERCADO_PAGO_WEBHOOK_SECRET: webhookSecret,
};
if (mock) {
  Object.assign(appEnv, {
    APP_URL: `http://127.0.0.1:${port}`,
    MERCADO_PAGO_ACCESS_TOKEN: "local-e2e-token",
    MERCADO_PAGO_SELLER_ID: "123456",
    E2E_MERCADO_PAGO_API_URL: `http://127.0.0.1:${mockPort}`,
  });
}
export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  use: { baseURL: `http://127.0.0.1:${port}` },
  webServer: [
    ...(mock
      ? [
          {
            command: "node tests/e2e/mp-mock-server.mjs",
            url: `http://127.0.0.1:${mockPort}/health`,
            reuseExistingServer: false,
          },
        ]
      : []),
    {
      command: `node node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port ${port}`,
      url: `http://127.0.0.1:${port}`,
      reuseExistingServer: false,
      env: appEnv,
    },
  ],
});
