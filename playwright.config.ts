import { defineConfig, devices } from '@playwright/test';

// Tests run against the production build served by `vite preview` under /SederAzkara/.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    ...devices['Pixel 5'],
    locale: 'he-IL',
    serviceWorkers: 'allow',
  },
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173/SederAzkara/',
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
