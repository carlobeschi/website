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
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('An I with an eye on AI.')
  expect(errors).toEqual([])
})

test('artwork loads, the page fits and both career links lead to Carlo', async ({ page }) => {
  const images = page.locator('img')
  await expect(images).toHaveCount(15)
  await images.evaluateAll(nodes => Promise.all(nodes.map(img => img.decode())))
  for (const strip of ['.faces', '.places']) await expect(page.locator(strip)).toHaveCSS('background-image', /film\.webp/)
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
  await expect(fragment).toContainText('working life')
  await go('Previous')
  await expect(fragment).toContainText('kindness')
  await expect(page.getByText('03 / 03')).toBeVisible()
  await go('Next')
  await expect(fragment).toContainText('working life')
  await go('Next')
  await expect(fragment).toContainText('web')
  await expect(page.getByText('02 / 03')).toBeVisible()
})

test('all four places open their own story and restore focus on Escape', async ({ page }) => {
  for (const [place, text] of Object.entries({Brescia: 'Circolab', Bologna: 'citizen journalism', Fortaleza: 'Patativa do Assaré', London: '4finance'})) {
    const theme = {Brescia:'Community', Bologna:'Citizen journalism', Fortaleza:'Poetry', London:'Software'}[place]
    const pin = page.getByRole('button', {name: theme, exact:true})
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

for (const mode of ['themes', 'both', 'cities']) {
  test('tree labels open the corresponding city in ' + mode, async ({page}) => {
    await page.goto('./?tree=' + mode)
    for (const [theme, city] of Object.entries({'Community':'Brescia','Citizen journalism':'Bologna','Poetry':'Fortaleza','Software':'London'})) {
      const pin = page.getByRole('button', {name: mode === 'both' ? theme + ' ' + city : mode === 'cities' ? city : theme, exact:true})
      await pin.click()
      await expect(page.getByRole('dialog').locator('small')).toContainText(city)
      await page.keyboard.press('Escape')
    }
  })
}

test('both strips have seven prints and the same colour treatment', async ({page}) => {
  for (const strip of ['.faces', '.places']) {
    const prints = page.locator(strip + ' div')
    await expect(prints.locator('img')).toHaveCount(7)
    await expect(prints).toHaveCSS('filter', 'grayscale(1)')
    if (await page.evaluate(() => matchMedia('(hover:hover)').matches)) {
      await prints.hover()
      await expect(prints).toHaveCSS('filter','none')
    }
  }
})
