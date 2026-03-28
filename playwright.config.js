const path = require('path');
const { defineConfig } = require('@playwright/test');

const testDataDir = path.join(__dirname, '.playwright-data');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 30000,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4174',
    browserName: 'chromium',
    headless: true,
    viewport: { width: 1440, height: 1200 },
    actionTimeout: 10000,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure'
  },
  webServer: {
    command: 'node server.js . 4174',
    cwd: __dirname,
    env: Object.assign({}, process.env, {
      AETHER_DATA_DIR: testDataDir,
      AETHER_ALLOW_TEST_RESET: '1',
      AETHER_OWNER_EMAIL: 'owner@aether.store',
      AETHER_OWNER_PASSWORD: 'AetherOwner123!',
      AETHER_ADMIN_SESSION_SECRET: 'playwright-admin-secret'
    }),
    url: 'http://127.0.0.1:4174',
    reuseExistingServer: false,
    timeout: 120000
  }
});
