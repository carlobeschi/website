const { test, expect } = require('@playwright/test')

if (process.env.GITHUB_EVENT_NAME === 'pull_request') {
  test('capture PR preview', async ({ page }, info) => {
    await page.goto('./', { waitUntil: 'networkidle' })
    await expect(page.locator('h1')).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({
      path: 'preview/' + info.project.name + '.png',
      fullPage: true,
      animations: 'disabled'
    })
  })
}
