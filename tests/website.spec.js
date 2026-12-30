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
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Carlo, an I with an eye on AI')
  expect(errors).toEqual([])
})

test('artwork loads, the page fits and the career link leads to the CV', { tag: '@quick' }, async ({ page }) => {
  const images = page.locator('main img')
  await expect(images).toHaveCount(13)
  await images.evaluateAll(nodes => Promise.all(nodes.map(img => img.decode())))
  for (const strip of ['.faces', '.places']) {
    expect(await page.locator(strip).evaluate(el => getComputedStyle(el, '::before').backgroundImage)).toContain('film.webp')
  }
  await expect(page.locator('.cv')).toHaveText('Lovely 🌳, where’s the CV?')
  await expect(page.locator('.cv a')).toHaveText('CV')
  await expect(page.locator('.cv a')).toHaveAttribute('href', 'cv.html')
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  expect(overflow).toBeLessThanOrEqual(1)
  await expect(page.getByRole('button', {name: 'Credits'})).toBeInViewport({ratio: 0.95})
})

test('the three fragments wrap in a cycle', async ({ page }) => {
  const fragment = page.locator('p.fragment')
  const go = name => page.getByRole('button', { name: name + ' fragment' }).click()
  await expect(fragment).toHaveText('I care about how we build tech, the impact it has, and how it changes the way we work together.')
  await expect(fragment.locator('strong')).toHaveText(['care','together'])
  await go('Next')
  await expect(fragment).toContainText('web')
  await go('Next')
  await expect(fragment).toContainText('kindness')
  await go('Next')
  await expect(fragment).toHaveText('I care about how we build tech, the impact it has, and how it changes the way we work together.')
  await expect(fragment.locator('strong')).toHaveText(['care','together'])
})

const stories = [
  ['Hacking', 'Brescia / Early 2000s', 'Free software. Free internet. Free speech. And freedom without borders.'],
  ['Agile Development', 'Brescia, Milan & London', 'I had found my people.'],
  ['Engineering Leadership', 'London', 'I thrive at the intersection of people, products and technology.'],
  ['Software & AI', 'London / 2026', '2026 is when it really disrupted software.']
]
test('four stories restore focus on Escape', async ({ page }) => {
  for (const [theme, place, text] of stories) {
    const pin = page.getByRole('button', {name: theme, exact:true})
    await pin.focus()
    await pin.press('Enter')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toHaveAccessibleName(theme)
    await expect(dialog.locator('.story-frame')).toBeVisible()
    await expect(dialog.locator('nav')).toHaveCount(0)
    await expect(dialog.locator('small')).toHaveCSS('background-image', 'none')
    await expect(dialog.locator('small')).toContainText(place)
    await expect(dialog).toContainText(text)
    if (theme === 'Agile Development') {
      await expect(dialog).toContainText('Joe recommended a book.')
      await expect(dialog).toContainText('They still are my people.')
      await expect(dialog.locator('p')).toContainText('They still are my people. And of course we are still, together, uncovering better ways of developing software.')
    }
    if (theme === 'Engineering Leadership') {
      await expect(dialog).toContainText('I’ve always been after the win-win-win')
    }
    const thesis = dialog.getByRole('link', { name: /^thesis$/ })
    if (theme === 'Hacking') {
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
  for (const word of ['December 2026', 'ChatGPT', 'Claude and Gemini', 'Carlo’s kids too.', 'Midjourney — thanks, pal.']) await expect(dialog).toContainText(word)
  await dialog.getByRole('button', {name:'Close'}).click()
  await expect(dialog).not.toBeVisible()
  await expect(page.locator('p.fragment')).toContainText('web')
})

test('both strips have distinct prints and the same colour treatment', async ({page}) => {
  for (const strip of ['.faces', '.places']) {
    const prints = page.locator(strip + ' div')
    const sources = await prints.locator('img').evaluateAll(images => images.map(img => img.src))
    expect(new Set(sources).size).toBe(6)
    await expect(prints).toHaveCSS('filter', 'grayscale(1)')
  }
})

test('arrow keys wrap between stories and Credits stays separate', async ({page}) => {
  const pin = page.locator('[data-note="brescia"]')
  await pin.press('Enter')
  const dialog = page.getByRole('dialog')
  const thesis = dialog.getByRole('link', {name:/^thesis$/})
  await expect(dialog.getByRole('navigation')).toBeHidden()
  await page.keyboard.press('ArrowLeft')
  await expect(dialog).toContainText('2026 is when it really disrupted software.')
  await expect(thesis).toBeHidden()
  await expect(dialog.getByRole('link')).toHaveCount(1)
  await expect(dialog).toContainText('And I love it all. ❤️')
  const article = dialog.getByRole('link', {name:/16 things/i})
  await expect(article).toHaveAttribute('href','software-and-ai.html')
  await page.keyboard.press('ArrowRight')
  await expect(thesis).toBeVisible()
  await expect(article).toBeHidden()
  for (const [, , text] of stories.slice(1)) {
    await page.keyboard.press('ArrowRight')
    await expect(dialog).toContainText(text)
  }
  await page.keyboard.press('ArrowLeft')
  await expect(dialog).toContainText('I thrive at the intersection of people, products and technology.')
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
      for (const key of ['brescia','london','agile','ai']) {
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

test('poetry PDFs in Along the way and performance essay on the tree', async ({page, request}) => {
  await page.goto('./more.html#poetry')
  for (const file of ['caboclo-roceiro', 'patativa-pt']) {
    const link = page.locator('dialog a[href="art/' + file + '.pdf"]')
    await expect(link).toBeVisible()
    await expect(link).toHaveAttribute('href', 'art/' + file + '.pdf')
    const response = await request.get(await link.evaluate(a => a.href))
    expect(response.ok()).toBeTruthy()
    expect((await response.body()).subarray(0,5).toString()).toBe('%PDF-')
  }
  await page.goto('./#software-engineering')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('I had found my people.')
  await expect(dialog.getByRole('link')).toHaveCount(4)
  await expect(dialog.locator('em, a[href*="agilemanifesto.org"]')).toHaveCount(0)
  await page.keyboard.press('ArrowRight')
  await expect(dialog).toContainText('It’s about genuinely caring.')
  await expect(dialog.locator('a[href="performance.html"]')).toHaveCount(0)
})

test('the introduction and four dated stories are accessible by direct link', async ({page}) => {
  const slugs = ['media-activism','software-engineering','agile','humans-and-ai']
  const dialog = page.getByRole('dialog')
  for (const [i,slug] of slugs.entries()) {
    await page.goto('./#' + slug)
    await expect(dialog).toContainText(stories[i][2])
    await expect(dialog.locator('small')).toContainText(stories[i][1])
  }
  await page.reload()
  await expect(dialog).toContainText('2026 is when it really disrupted software.')
  await page.keyboard.press('ArrowRight')
  await expect(page).toHaveURL(/#media-activism$/)
  await dialog.getByRole('button',{name:'Close',exact:true}).click()
  await expect(page).toHaveURL(/\/$/)
  await page.getByRole('button',{name:'Software & AI',exact:true}).click()
  await expect(page).toHaveURL(/#humans-and-ai$/)
  await page.goBack()
  await expect(dialog).not.toBeVisible()
  await page.goForward()
  await expect(dialog).toContainText('2026 is when it really disrupted software.')
})

test('the CV offers contact links and a downloadable PDF', { tag: '@quick' }, async ({page, request}) => {
  await page.locator('.cv a').click()
  await expect(page).toHaveURL(/\/website\/cv\.html$/)
  await expect(page.locator('h1')).toHaveText('Carlo Beschi')
  await expect(page.locator('address a[href^="mailto:"]')).toBeVisible()
  await expect(page.locator('address a[href^="https://www.linkedin.com/"]')).toHaveAttribute('href', 'https://www.linkedin.com/in/carlobeschi/')
  const pdf = page.locator('footer a[download]')
  await expect(pdf).toBeVisible()
  const response = await request.get(await pdf.evaluate(a => a.href))
  expect(response.ok()).toBeTruthy()
  expect((await response.body()).subarray(0,5).toString()).toBe('%PDF-')
})

test('balanced film stays stable within a visit', { tag: '@quick' }, async ({page}) => {
  const sequence = () => page.locator('.film img').evaluateAll(images => images.map(i => i.getAttribute('src')))
  const sources = await sequence()
  expect(new Set(sources).size).toBe(12)
  for (const group of ['portrait','place','work','detail']) {
    await expect(page.locator('.film img[data-group=' + group + ']')).toHaveCount(3)
  }
  await page.reload()
  expect(await sequence()).toEqual(sources)
  await page.goto('./me.html')
  expect(await sequence()).toEqual(sources)
})

test('all 22 prints have working thumbnails and enlargements', async ({page}) => {
  const files = await page.evaluate(async () => {
    const prints = [...document.querySelectorAll('.film img'), ...document.querySelector('#prints').content.querySelectorAll('img')]
    for (const img of prints) {
      if (!img.alt || !img.srcset) throw Error(img.outerHTML)
      for (const path of [img.srcset, img.getAttribute('src')]) {
        const photo = new Image()
        photo.src = path
        await photo.decode()
      }
    }
    return prints.map(img => img.getAttribute('src'))
  })
  expect(new Set(files).size).toBe(22)
  expect(files).not.toContain('art/accelerate.jpg')
  expect(files).not.toContain('art/around-the-table.jpg')
})

test('a fresh visit can draw a different film', async ({page}) => {
  await page.addInitScript(() => {
    sessionStorage.clear()
    Math.random = () => location.search === '?first' ? 0 : 0.99
  })
  await page.goto('./?first')
  const sequence = () => page.locator('.film img').evaluateAll(images => images.map(i => i.src))
  const first = await sequence()
  await page.goto('./?second')
  expect(await sequence()).not.toEqual(first)
})
