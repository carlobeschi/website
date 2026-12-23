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
  await expect(page.locator('a.cv')).toHaveAttribute('href', 'cv.html')
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  expect(overflow).toBeLessThanOrEqual(1)
  await expect(page.getByRole('button', {name: 'Credits'})).toBeInViewport({ratio: 0.95})
})

test('the three fragments wrap in a cycle', async ({ page }) => {
  const fragment = page.locator('p.fragment')
  const go = name => page.getByRole('button', { name: name + ' fragment' }).click()
  await expect(fragment).toContainText('working life')
  await go('Next')
  await expect(fragment).toContainText('web')
  await go('Next')
  await expect(fragment).toContainText('kindness')
  await go('Next')
  await expect(fragment).toContainText('working life')
})

const stories = [
  ['Hacking', 'Brescia & Bologna', 'Free internet. Free software. Everyone is a journalist.'],
  ['Agile Development', 'Brescia, Milan & London', 'I had found my people.'],
  ['Engineering Leadership', 'London', 'The software was the easy bit.'],
  ['Software & AI', 'London / 2020s', 'Then along came AI.']
]
test('four stories restore focus on Escape', async ({ page }) => {
  for (const [theme, place, text] of stories) {
    const pin = page.getByRole('button', {name: theme, exact:true})
    await pin.focus()
    await pin.press('Enter')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toHaveAccessibleName(theme)
    await expect(dialog.locator('small')).toContainText(place)
    await expect(dialog).toContainText(text)
    if (theme === 'Agile Development') {
      await expect(dialog).toContainText('Joe recommended a book.')
      await expect(dialog.locator('em')).toHaveText('It’s 2027 and we are still uncovering better ways of developing software.')
    }
    if (theme === 'Engineering Leadership') {
      await expect(dialog).toContainText('And how on earth do you measure that?')
    }
    const thesis = dialog.getByRole('link', { name: /When hackers do politics/ })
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

test('story controls wrap, arrow keys change stories and Credits stays separate', async ({page}) => {
  const pin = page.locator('[data-note="brescia"]')
  await pin.press('Enter')
  const dialog = page.getByRole('dialog')
  const thesis = dialog.getByRole('link', {name:/When hackers do politics/})
  await dialog.getByRole('button', {name:'previous story, Software & AI'}).click()
  await expect(dialog).toContainText('Then along came AI.')
  await expect(thesis).toBeHidden()
  const article = dialog.getByRole('link', {name:/What I’m up to these days/})
  await expect(article).toHaveAttribute('href','work.html')
  await dialog.getByRole('button', {name:'next story, Hacking'}).click()
  await expect(thesis).toBeVisible()
  await expect(article).toBeHidden()
  for (const [, , text] of stories.slice(1)) {
    await page.keyboard.press('ArrowRight')
    await expect(dialog).toContainText(text)
  }
  await page.keyboard.press('ArrowLeft')
  await expect(dialog).toContainText('The software was the easy bit.')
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

test('poetry PDFs in the attic and performance essay on the tree', async ({page, request}) => {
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
  await expect(dialog.getByRole('link')).toHaveCount(5)
  await expect(dialog.locator('em a')).toHaveAttribute('href', 'https://agilemanifesto.org/')
  await page.keyboard.press('ArrowRight')
  await expect(dialog.getByRole('link', {name:/When the numbers and the engineers disagree/})).toHaveAttribute('href', 'performance.html')
})

test('the introduction and four dated stories are accessible by direct link', async ({page}) => {
  const slugs = ['media-activism','software-engineering','agile','humans-and-ai']
  const dialog = page.getByRole('dialog')
  for (const [i,slug] of slugs.entries()) {
    await page.goto('./#' + slug)
    await expect(dialog).toContainText(stories[i][2])
    await expect(dialog.locator('small')).toContainText(/20\d0s/)
  }
  await page.reload()
  await expect(dialog).toContainText('Then along came AI.')
  await page.keyboard.press('ArrowRight')
  await expect(page).toHaveURL(/#media-activism$/)
  await dialog.getByRole('button',{name:'Close',exact:true}).click()
  await expect(page).toHaveURL(/\/$/)
  await page.getByRole('button',{name:'Software & AI',exact:true}).click()
  await expect(page).toHaveURL(/#humans-and-ai$/)
  await page.goBack()
  await expect(dialog).not.toBeVisible()
  await page.goForward()
  await expect(dialog).toContainText('Then along came AI.')
})

test('the CV offers contact links and a downloadable PDF', { tag: '@quick' }, async ({page, request}) => {
  await page.locator('a.cv').click()
  await expect(page).toHaveURL(/\/website\/cv\.html$/)
  await expect(page.locator('h1')).toHaveText('Carlo Beschi')
  await expect(page.locator('address a[href^="mailto:"]')).toBeVisible()
  await expect(page.locator('address a[href^="https://www.linkedin.com/"]')).toHaveAttribute('href', 'https://www.linkedin.com/in/carlobeschi/')
  const pdf = page.locator('address a[download]')
  await expect(pdf).toBeVisible()
  const response = await request.get(await pdf.evaluate(a => a.href))
  expect(response.ok()).toBeTruthy()
  expect((await response.body()).subarray(0,5).toString()).toBe('%PDF-')
})

test('the same twelve prints appear in order and spare prints open in Photos', { tag: '@quick' }, async ({page}) => {
  const names = ['firefox','tagliatelle','around-the-table','flowers','squirrel','beach',
    'snow','workshop','we-win-together','windowsill','books-pig','aged-four']
  const sequence = () => page.locator('.film img').evaluateAll(images => images.map(i => i.getAttribute('src')))
  const sources = names.map(name => 'art/' + name + '.jpg')
  expect(await sequence()).toEqual(sources)
  await page.reload()
  expect(await sequence()).toEqual(sources)
  await page.goto('./me.html')
  expect(await sequence()).toEqual(sources)
  await page.goto('./archive.html')
  await page.getByRole('button', {name:'Photos',exact:true}).click()
  const album = page.locator('#contents .index')
  await expect(album.locator('button')).toHaveCount(23)
  await album.locator('img').evaluateAll(images => Promise.all(images.map(i => i.decode())))
  const previews = await album.locator('img').evaluateAll(images => images.map(i => i.src.split('/').pop()))
  expect(previews).toEqual(expect.arrayContaining(['camera.webp','under-the-eaves.webp','summit.webp','smile.webp','pig-timer.webp','webdebs-shirt.webp','paper-ears.webp','boat-print.webp']))
  expect(previews.filter(name => names.includes(name.replace(/\.webp$/, '')))).toEqual([])
  await album.getByRole('button',{name:'Behind the blue mug'}).click()
  await expect(page.locator('#contents img')).toHaveAttribute('src','art/mug.jpg')
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('#contents img')).toHaveAttribute('src','art/pendolo.jpg')
  await page.locator('#all').click()
  await expect(album).toBeVisible()
})
