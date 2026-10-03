import { defineConfig } from '@playwright/test';
import { loadEnvConfig } from '@next/env';

loadEnvConfig(process.cwd(), true);
const port = Number(process.env.E2E_PORT || '3000');
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('E2E_PORT deve ser uma porta válida.');
}

export default defineConfig({
  testDir: './tests/e2e',
  workers: 1,
  use: { baseURL: `http://127.0.0.1:${port}` },
  webServer: {
    command: `node node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port ${port}`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
  },
});

