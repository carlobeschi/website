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
  await expect(images).toHaveCount(14)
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

const stories = [
  ['Media activism', 'Brescia & Bologna', 'citizen journalism'],
  ['Literature & culture', 'Fortaleza', 'Patativa do Assaré'],
  ['Software engineering', 'Brescia, Milan & London', '4finance'],
  ['Communities & change', 'Italy & UK', 'Italian Agile Movement'],
  ['Humans & AI', 'Independent research', 'The Motion']
]
test('five stories restore focus on Escape', async ({ page }) => {
  for (const [theme, place, text] of stories) {
    const pin = page.getByRole('button', {name: theme, exact:true})
    await pin.focus()
    await pin.press('Enter')
    const dialog = page.getByRole('dialog')
    await expect(dialog.locator('small')).toContainText(place)
    await expect(dialog).toContainText(text)
    if (theme === 'Software engineering') {
      await expect(dialog).toContainText('Loans, clothes and haircuts.')
      await expect(dialog).toContainText('agile transformation')
    }
    if (theme === 'Communities & change') {
      await expect(dialog).toContainText('I co-founded WebDeBS')
      await expect(dialog.locator('small')).toHaveCSS('background-image', /summit\.jpg/)
      await expect(page.locator('.places img[src="art/summit.jpg"]')).toHaveCount(1)
    }
    const thesis = dialog.getByRole('link', { name: /Read my thesis/ })
    if (theme === 'Media activism') {
      await expect(thesis).toHaveAttribute('href', 'https://grafton9.net/archive/indy_tesi.pdf')
    } else {
      await expect(thesis).toBeHidden()
    }
    await page.keyboard.press('Escape')
    await expect(dialog).not.toBeVisible()
    await expect(pin).toBeFocused()
    await expect(page).toHaveURL(/\/$/)
  }
})

test('Credits opens and closes without losing the current fragment', async ({ page }) => {
  await page.getByRole('button', {name:'Next fragment'}).click()
  await page.getByRole('button', {name:'Credits'}).click()
  const dialog = page.getByRole('dialog')
  for (const word of ['ChatGPT', 'Midjourney', 'Codex', 'Lily Doyle']) await expect(dialog).toContainText(word)
  await dialog.getByRole('button', {name:'Close'}).click()
  await expect(dialog).not.toBeVisible()
  await expect(page.getByText('02 / 03')).toBeVisible()
})

for (const mode of ['themes', 'both', 'cities']) {
  test('tree labels open the corresponding city in ' + mode, async ({page}) => {
    await page.goto('./?tree=' + mode)
    for (const [theme, city] of stories) {
      const pin = page.getByRole('button', {name: mode === 'both' ? theme + ' ' + city : mode === 'cities' ? city : theme, exact:true})
      await pin.click()
      await expect(page.getByRole('dialog').locator('small')).toContainText(city)
      await page.keyboard.press('Escape')
    }
  })
}

test('both strips have distinct prints and the same colour treatment', async ({page}) => {
  for (const strip of ['.faces', '.places']) {
    const prints = page.locator(strip + ' div')
    const sources = await prints.locator('img').evaluateAll(images => images.map(img => img.src))
    expect(new Set(sources).size).toBe(strip === '.faces' ? 6 : 7)
    await expect(prints).toHaveCSS('filter', 'grayscale(1)')
    if (await page.evaluate(() => matchMedia('(hover:hover)').matches)) {
      await prints.hover()
      await expect(prints).toHaveCSS('filter','none')
    }
  }
})

test('story controls wrap, arrow keys change stories and Credits stays separate', async ({page}) => {
  const pin = page.locator('[data-note="brescia"]')
  await pin.press('Enter')
  const dialog = page.getByRole('dialog')
  const thesis = dialog.getByRole('link', {name:/Read my thesis/})
  await dialog.getByRole('button', {name:'previous story, Humans & AI'}).click()
  await expect(dialog).toContainText('The Motion')
  await expect(thesis).toBeHidden()
  const motion = dialog.locator('a[data-story="ai"]').filter({hasText:'The Motion'})
  await expect(motion).toBeVisible()
  await expect(motion).toHaveAttribute('href','https://carlobeschi.github.io/model-behaviour/motion/')
  const project = dialog.getByRole('link', {name:/PairBench/})
  await expect(dialog).toContainText('Their subject? Other AI agents.')
  await expect(project).toBeVisible()
  await expect(project).toHaveAttribute('href','https://github.com/carlobeschi/agents-pairing-research/blob/main/report/PairBench-v1.0.md')
  await dialog.getByRole('button', {name:'next story, Media activism'}).click()
  await expect(thesis).toBeVisible()
  await expect(project).toBeHidden()
  await expect(motion).toBeHidden()
  for (const [, , text] of stories.slice(1)) {
    await page.keyboard.press('ArrowRight')
    await expect(dialog).toContainText(text)
  }
  await page.keyboard.press('ArrowLeft')
  await expect(dialog).toContainText('Italian Agile Movement')
  await page.keyboard.press('Escape')
  await expect(pin).toBeFocused()
  await page.getByText('Credits').click()
  await expect(dialog.locator('nav')).toBeHidden()
  await page.keyboard.press('ArrowRight')
  await expect(dialog).toContainText('How this grew.')
})

test('labels clear other labels, both strips and the copy', async ({page}, info) => {
  const sizes = [page.viewportSize()]
  if (info.project.name === 'desktop') {
    sizes.push({width:1280,height:720}, {width:1024,height:768}, {width:1152,height:648})
  }
  for (const size of sizes) {
    await page.setViewportSize(size)
    const collisions = await page.evaluate(() => {
      const boxes = [...document.querySelectorAll('.tree button, article, .film')]
      const problems = []
      // The heartwood in tree.webp sits just below the middle of the 100-unit viewBox.
      let radius = 0
      for (const key of ['brescia','cordel','london','agile','ai']) {
        const dot = document.querySelector('[data-ring="' + key + '"] circle')
        const distance = Math.hypot(dot.cx.baseVal.value - 50, dot.cy.baseVal.value - 53)
        if (distance <= radius || (key === 'ai' && distance < 38)) problems.push([key,'wrong ring'])
        radius = distance
        const d = dot.getBoundingClientRect()
        const hit = document.elementFromPoint(d.left + d.width/2, d.top + d.height/2)
        if (hit?.closest('button')) problems.push([key,'hidden by',hit.closest('button').dataset.note])
      }
      for (const [index, node] of boxes.entries()) {
        const a = node.getBoundingClientRect()
        for (const other of boxes.slice(index + 1)) {
          const b = other.getBoundingClientRect()
          if (a.right > b.left && b.right > a.left && a.bottom > b.top && b.bottom > a.top)
            problems.push([node.dataset.note || node.className, other.dataset.note || other.tagName])
        }
      }
      return problems
    })
    expect(collisions, JSON.stringify(size)).toEqual([])
    await expect(page.locator('footer button')).toBeInViewport({ratio:0.95})
  }
})

test('the poetry PDFs open from the right story only', async ({page, request}) => {
  await page.getByRole('button', {name:'Literature & culture'}).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('I used to write poetry')
  for (const [name, file] of [['Poem', 'caboclo-roceiro'], ['Essay', 'patativa-pt']]) {
    const link = dialog.getByRole('link', {name:new RegExp(name)})
    await expect(link).toBeVisible()
    await expect(link).toHaveAttribute('href', 'art/' + file + '.pdf')
    const response = await request.get(await link.evaluate(a => a.href))
    expect(response.ok()).toBeTruthy()
    expect((await response.body()).subarray(0,5).toString()).toBe('%PDF-')
  }
  await page.keyboard.press('ArrowRight')
  await expect(dialog).toContainText('4finance')
  await expect(dialog.getByRole('link')).toHaveCount(0)
  await page.keyboard.press('ArrowRight')
  await expect(dialog).toContainText('I’m a community guy')
  await expect(dialog.getByRole('link', {name:/DORA/})).toHaveAttribute('href', 'https://agilecambridge.net/sites/default/files/resources/Agile%20Cambridge%202023%20%20-%20Improving%20Engineering%20Performance%2C%20the%20DORA%20way%20%20%281%29.pdf')
})

test('the introduction and five dated stories are accessible by direct link', async ({page}) => {
  await expect(page.getByText('These days, I help people at Treatwell build better software and figure out what to do with AI.')).toBeVisible()
  await expect(page.getByRole('img',{name:'Pick a ring'})).toBeInViewport()
  const slugs = ['media-activism','literature','software-engineering','agile','humans-and-ai']
  const dialog = page.getByRole('dialog')
  for (const [i,slug] of slugs.entries()) {
    await page.goto('./#' + slug)
    await expect(dialog).toContainText(stories[i][2])
    await expect(dialog.locator('small')).toContainText(/20\d0s/)
  }
  await page.reload()
  await expect(dialog).toContainText('The Motion')
  await page.keyboard.press('ArrowRight')
  await expect(page).toHaveURL(/#media-activism$/)
  await dialog.getByRole('button',{name:'Close',exact:true}).click()
  await expect(page).toHaveURL(/\/$/)
  await page.getByRole('button',{name:'Humans & AI',exact:true}).click()
  await expect(page).toHaveURL(/#humans-and-ai$/)
  await page.goBack()
  await expect(dialog).not.toBeVisible()
  await page.goForward()
  await expect(dialog).toContainText('The Motion')
})
