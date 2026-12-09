import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  // CIの実行機は4コア。既定(半分=2並列)だとe2eに約2分かかるため4並列にする(テストは削らない)
  workers: process.env.CI ? 4 : undefined,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4321' },
  webServer: { command: 'npm run preview', url: 'http://localhost:4321', reuseExistingServer: !process.env.CI, timeout: 120_000 },
  projects: [
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
  ],
});
