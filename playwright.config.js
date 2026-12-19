const { defineConfig } = require('@playwright/test')

module.exports = defineConfig({
  grep: process.env.QUICK === '1' ? /@quick/ : undefined,
  testDir: 'tests',
  reporter: 'list',
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: 'http://127.0.0.1:4173/website/',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure'
  },
  projects: [
    { name: 'desktop', use: { browserName: 'chromium', viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { browserName: process.env.QUICK === '1' ? 'chromium' : 'webkit', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: 'landscape', use: { browserName: 'chromium', viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true } }
  ],
  webServer: {
    command: 'python3 -m http.server 4173 --bind 127.0.0.1 --directory dist',
    url: 'http://127.0.0.1:4173/website/',
    timeout: 10000
  }
})
