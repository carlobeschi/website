const { test, expect } = require('@playwright/test')

test.beforeEach(async ({ page }) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
  page.on('requestfailed', r => errors.push(r.url()))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin === 'http://127.0.0.1:4173' && url.pathname.startsWith('/website/')) return route.continue()
    errors.push(url.href)
    return route.abort()
  })
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Carlo')
  expect(errors).toEqual([])
})

test('artwork loads, the page fits and both career links lead to Carlo', async ({ page }) => {
  const images = page.locator('img')
  await expect(images).toHaveCount(9)
  await images.evaluateAll(nodes => Promise.all(nodes.map(img => img.decode())))
  await expect(page.locator('.film')).toHaveCSS('background-image', /film\.webp/)
  for (const name of [/LinkedIn/, /Where’s your CV/]) {
    await expect(page.getByRole('link', { name })).toHaveAttribute('href', 'https://www.linkedin.com/in/carlobeschi/')
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  expect(overflow).toBeLessThanOrEqual(1)
  await expect(page.getByRole('button', {name: 'Credits'})).toBeInViewport({ratio: 0.95})
})

test('the three fragments wrap in both directions', async ({ page }) => {
  const fragment = page.locator('.fragment')
  const go = name => page.getByRole('button', { name: name + ' fragment' }).click()
  await expect(fragment).toContainText('kindness')
  await go('Previous')
  await expect(fragment).toContainText('work together')
  await expect(page.getByText('03 / 03')).toBeVisible()
  await go('Next')
  await expect(fragment).toContainText('kindness')
  await go('Next')
  await expect(fragment).toContainText('web')
  await expect(page.getByText('02 / 03')).toBeVisible()
})

test('all four places open their own story and restore focus on Escape', async ({ page }) => {
  for (const [place, text] of Object.entries({Brescia: 'Circolab', Bologna: 'citizen journalism', Fortaleza: 'Patativa do Assaré', London: '4finance'})) {
    const pin = page.getByRole('button', {name: place})
    await pin.focus()
    await pin.press('Enter')
    const dialog = page.getByRole('dialog')
    await expect(dialog.locator('small')).toContainText(place)
    await expect(dialog).toContainText(text)
    const thesis = dialog.getByRole('link', { name: /Read my thesis/ })
    if (place === 'Bologna') {
      await expect(thesis).toHaveAttribute('href', 'https://grafton9.net/archive/indy_tesi.pdf')
    } else {
      await expect(thesis).toBeHidden()
    }
    await page.keyboard.press('Escape')
    await expect(dialog).not.toBeVisible()
    await expect(pin).toBeFocused()
  }
})

test('Credits opens and closes without losing the current fragment', async ({ page }) => {
  await page.getByRole('button', {name:'Next fragment'}).click()
  await page.getByRole('button', {name:'Credits'}).click()
  const dialog = page.getByRole('dialog')
  for (const word of ['ChatGPT', 'Midjourney', 'Codex']) await expect(dialog).toContainText(word)
  await dialog.getByRole('button', {name:'Close'}).click()
  await expect(dialog).not.toBeVisible()
  await expect(page.getByText('02 / 03')).toBeVisible()
})
