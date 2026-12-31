import { defineConfig, devices } from '@playwright/test'

// Signed-in journeys against a disposable local Supabase stack.
// Run `supabase start` first, then `npm run test:e2e:local`.
const url = process.env.VITE_SUPABASE_URL ?? ''

if (!/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(url)) {
  throw new Error('VITE_SUPABASE_URL must point at a local Supabase stack.')
}

export default defineConfig({
  testDir: './e2e/local',
  forbidOnly: true,
  reporter: [['list']],
  outputDir: 'test-results',
  use: {
    baseURL: 'http://127.0.0.1:5199',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 5199 --strictPort',
    url: 'http://127.0.0.1:5199',
    reuseExistingServer: false,
    timeout: 30_000,
  },
})
