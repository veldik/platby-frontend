import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: 'e2e',
    fullyParallel: true,
    reporter: [['list']],
    use: {
        baseURL: 'http://localhost:4173',
        locale: 'cs-CZ',
        timezoneId: 'Europe/Prague',
        trace: 'retain-on-failure',
    },
    projects: [
        { name: 'iphone', use: { ...devices['iPhone 13'] } },
        { name: 'android', use: { ...devices['Pixel 7'] } },
        { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    ],
    webServer: {
        command: 'npm run build && node build',
        port: 4173,
        env: { PORT: '4173', PUBLIC_API_URL: 'http://api.test' },
        reuseExistingServer: !process.env.CI,
        timeout: 180000,
    },
});
