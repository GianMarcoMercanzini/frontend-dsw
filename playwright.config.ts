import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './src/test',
    use: {
    baseURL: 'http://localhost:5173',
    headless: true,
    },
    projects: [
    {
        name: 'chromium',
        use: { ...devices['Desktop Chrome'] },
    },
    ],
    webServer: {
    command: 'pnpm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    },
});