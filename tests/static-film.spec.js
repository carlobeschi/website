const { test, expect } = require('@playwright/test')

test.use({ javaScriptEnabled: false })

test('static strips still work without JavaScript', async ({page}) => {
  await page.goto('./')
  await expect(page.locator('.film img')).toHaveCount(12)
  await expect(page.locator('.film img').first()).toBeVisible()
})
