const { test, expect } = require('@playwright/test')

function watchErrors(page) {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
  return errors
}

test('visit the islands and read all four essays', { tag: '@quick' }, async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('./')
  const frames = page.locator('.film button')
  await expect(frames).toHaveCount(12)
  const sources = await frames.locator('img').evaluateAll(images => images.map(image => image.src))
  expect(new Set(sources).size).toBe(12)
  for (const caption of await frames.locator('img').evaluateAll(images=>images.map(i=>i.dataset.caption))) {
    expect(caption).toMatch(/^(?:(?:c\. )?\d{4}(?: · (?:Italy|UK|Brazil))?)?$/)
  }
  await frames.last().click()
  await expect(page.locator('#print-caption')).toBeHidden()
  await page.keyboard.press('Escape')
  await frames.first().click()
  await expect(page.locator('#print img')).toHaveAttribute('src', 'art/firefox.jpg')
  await expect(page.locator('#print')).toHaveAccessibleName('Carlo wearing a Firefox T-shirt')
  await page.keyboard.press('Escape')
  await page.locator('.film button:has(img[src="art/tagliatelle.jpg"])').click()
  await expect(page.locator('#print-caption')).toHaveText('2025')
  await page.keyboard.press('Escape')
  await expect(page.locator('#print')).toBeHidden()
  await expect(page.locator('.tree button')).toHaveText(['Hacking', 'Agile Development', 'Engineering Leadership', 'Software & AI'])
  await page.locator('.tree button[data-note="ai"]').click()
  await expect(page.locator('dialog a:visible')).toHaveAttribute('href', 'now.html')
  await page.locator('dialog[open] a:visible').click()
  await expect(page.locator('#tide')).toBeVisible()
  const labels = ['Engineering Effectiveness', 'Ways of Working', 'AI in Software Development', 'Humans & AIs']
  await expect(page.locator('.sign')).toHaveText(labels)
  expect(await page.locator('.sign').evaluateAll(signs => signs.every(s => getComputedStyle(s).opacity === '1' && !s.getAnimations().some(a => a.animationName === 'expose')))).toBe(true)
  let index = 0
  for (const slug of ['performance','move','software-and-ai','humans-and-ai']) {
    await page.locator('.sign[href="'+slug+'.html"]').click()
    await expect(page.locator('.reader h1')).toBeVisible()
    await expect(page.locator('.reader .tile[aria-current]')).toHaveAttribute('href',slug+'.html')
    await expect(page.locator('.reader .by')).toContainText(labels[index])
    await expect(page.locator('.end a').last()).toContainText(labels[(index + 1) % labels.length])
    index++
    await page.getByText('Focus · The islands',{exact:false}).click()
    await expect(page.locator('.sign')).toHaveCount(4)
  }
  expect(errors).toEqual([])
})

test('from Focus to Talks, check thumbnails and find the attic', { tag: '@quick' }, async ({page}) => {
  const errors = watchErrors(page)
  await page.goto('./now.html')
  const title = 'High-performing organizations as AIs join in'
  await expect(page.locator('.focus-title')).toHaveText(title)
  await expect(page.locator('#bare h1')).toHaveText(title)
  const heading = page.locator('.heads section').first()
  await expect(heading).toHaveText('High-performing organizations')
  await expect(heading.locator('i')).toBeVisible()
  expect(await heading.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
  await page.locator('header a[href^="more.html"]').click()
  await expect(page.locator('#rows')).not.toContainText('Agile Lean Europe')
  await expect(page.locator('#selection .row')).toHaveCount(10)
  await expect(page.locator('#selection')).toContainText('Staying agile')
  await expect(page.locator('#selection .row').filter({hasText:'DORA'}).locator('.links a')).toHaveCount(3)
  await expect(page.locator('#remaining')).toBeHidden()
  await expect(page.locator('#selection .inline-photo img')).toHaveCount(7)
  await expect(page.locator('#rows a[href$=".jpg"],#rows a[href$=".webp"],#rows [data-picture]')).toHaveCount(0)
  await expect(page.locator('#rows .story small')).toHaveCount(34)
  await page.locator('#archive summary').click()
  await expect(page.locator('#remaining')).toContainText('WordCamp Milano')
  await expect(page.locator('#rows .story p,#remaining img')).toHaveCount(0)
  await page.locator('main a[href="attic.html"]').click()
  await expect(page.locator('#communities')).toContainText('ALE Network')
  await expect(page.locator('#poetry a')).toHaveCount(2)
  await page.goto('./index.html#literature')
  await expect(page).toHaveURL(/attic\.html#poetry$/)
  expect(errors).toEqual([])
})

test('simplify the scene and bring the islands back', { tag: '@quick' }, async ({ page }) => {
  await page.goto('./now.html')
  for (const selector of ['.west.island', '.east.island', '#boat']) {
    await page.locator(selector).focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('dialog')).toBeHidden()
  }
  await page.locator('#less').click()
  await expect(page.locator('#bare')).toBeVisible()
  await expect(page.locator('main')).toBeHidden()
  await page.getByRole('button', { name: 'Bring back the islands, not the circus.' }).click()
  await expect(page.locator('#bare')).toBeHidden()
  await expect(page.locator('#boat')).toBeVisible()
  await expect(page.locator('#less')).toBeHidden()
  const sky = page.locator('.now-intro')
  await sky.click()
  await page.locator('.water').click()
  await page.locator('#boat').click()
  await expect(page.locator('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#less')).toBeHidden()
  await expect(page.locator('body')).not.toHaveClass(/dusk/)
  await expect(page.locator('#boat svg')).toHaveCSS('animation-name','none')
})

test('the evening sky is an optional discovery', async ({ page }) => {
  await page.goto('./now.html')
  await expect(page.locator('body')).not.toHaveClass(/dusk/)
  await page.locator('.now-intro').click()
  await expect(page.locator('body')).toHaveClass(/dusk/)
  await page.keyboard.press('Escape')
  await expect(page.locator('body')).not.toHaveClass(/dusk/)
})

test('old bookmarks keep query and fragment at the site root', { tag: '@quick' }, async ({page}) => {
  await page.goto('./v2/?from=old#humans-and-ai')
  await expect(page).toHaveURL(/\/website\/\?from=old#humans-and-ai$/)
  await expect(page.locator('dialog[open]')).toContainText('Then along came AI.')
  await page.goto('./v2/software-and-ai.html')
  await expect(page).toHaveURL(/\/website\/software-and-ai\.html$/)
  await expect(page.locator('.essay-art')).toBeVisible()
})

test('the tree leads to the islands and on to the research sources', async ({ page }) => {
  await page.goto('./#humans-and-ai')
  await page.getByRole('link', {name:/What I’m up to these days/}).click()
  await expect(page).toHaveURL(/now\.html$/)
  await page.getByRole('link', {name:/What I do in the evenings/}).click()
  await expect(page.getByRole('link',{name:'The Motion'})).toHaveAttribute('href','https://carlobeschi.github.io/model-behaviour/motion/')
  await expect(page.getByRole('link',{name:'PairBench'})).toHaveAttribute('href','https://github.com/carlobeschi/agents-pairing-research/blob/main/report/PairBench-v1.0.md')
})

test('Pavia opens on Vimeo and the other channels keep their timestamps', async ({page}) => {
  await page.route('https://www.youtube-nocookie.com/**', route => route.fulfill({body: ''}))
  await page.goto('./more.html?tv=photo')
  await expect(page.locator('.hero .tag')).toContainText('Treatwell')
  await page.locator('.watch').click()
  await expect(page.locator('video')).toHaveAttribute('src','art/treatwell-keynote.mp4')
  await page.getByRole('button',{name:'Next fragment'}).click()
  await expect(page.locator('video')).toHaveCount(0)
  await expect(page.locator('.hero .tag')).toContainText('Pavia')
  await expect(page.locator('.vimeo')).toHaveAttribute('href', 'https://vimeo.com/197753225#t=2m36s')
  await expect(page.locator('#rows a[href^="https://vimeo.com/"]')).toHaveCount(2)
  for (const start of [5, 3023]) {
    await page.getByRole('button', {name: 'Next fragment'}).press('Enter')
    await page.locator('.screen').press('Enter')
    await expect(page.locator('.screen iframe')).toHaveAttribute('src', new RegExp('start=' + start + '$'))
    await expect(page.locator('.watch')).toBeFocused()
    await page.locator('.watch').press('Enter')
  }
  await page.getByRole('button',{name:'Next fragment'}).click()
  await expect(page.locator('.tv')).toHaveAttribute('data-channel','0')
})

test('the red thread opens a story before the attic', async ({ page }) => {
  await page.goto('./')
  await page.getByText('a community guy', {exact:true}).click()
  const story = page.getByRole('dialog', {name:'a community guy'})
  await expect(story).toContainText('WebDeBS')
  await expect(page).toHaveURL(/#communities$/)
  await page.reload()
  await story.getByRole('link', {name:/Follow the red thread/}).click()
  await expect(page).toHaveURL(/attic\.html#communities$/)
  await expect(page.locator('#communities')).toContainText('WebDeBS')
  await page.goBack()
  await expect(story).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(story).toBeHidden()
})

test('the waiting list opens the 2009 blog clipping', async ({ page }) => {
  await page.goto('./attic.html#italian-agile-movement')
  const note = page.getByRole('link', { name: 'the waiting list' })
  await note.click()
  const clipping = page.getByRole('dialog', { name: /Agile Day a Bologna/ })
  await expect(clipping).toContainText('Venerdì :-))')
  await expect(clipping.getByRole('link')).toHaveAttribute('href', await note.getAttribute('href'))
  await page.keyboard.press('Escape')
  await expect(clipping).toBeHidden()
  await expect(note).toBeFocused()
})

test('Talks links to the Brainpirlo deck and local slides support keyboard navigation', async ({page}) => {
  await page.goto('./more.html#index')
  const slides = page.locator('#rows a[href^="slides/"][href$=".html"]')
  await expect(slides).toHaveCount(18)
  await expect(page.locator('#rows .row').filter({hasText:'Transforming the A in ASOS to Agile'}).locator('a[href="slides/aginext-2018.pdf"]')).toHaveCount(1)
  await expect(page.locator('#remaining .row').filter({hasText:'Agile guerrilla'}).locator('a')).toHaveAttribute('href', 'https://docs.google.com/presentation/d/1JS3a5Trf48oJiX3wLCihvNC8urK3fUHFW0-nobKEmFk/view')
  await expect(page.locator('a[href*="slideshare.net"]')).toHaveCount(0)
  await page.goto('./attic.html')
  await expect(page.locator('#leonardo,#marshmallow,#writing')).toHaveCount(0)
  await expect(page.locator('#scene .spot')).toHaveCount(7)
  await page.goto('./slides/kanban-webdebs.html')
  await expect(page.locator('nav span')).toHaveText('1 / 26')
  await expect(page.locator('main img').first()).toHaveJSProperty('naturalWidth', 2048)
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('nav span')).toHaveText('2 / 26')
  await page.getByRole('button', { name:'Previous slide' }).click()
  await expect(page.locator('nav span')).toHaveText('1 / 26')
})

// Keep each visit short as new prints are added. Together the groups open every entry.
const inventoryGroups = 3
for (let group = 0; group < inventoryGroups; group++) {
  test(`attic inventory, group ${group + 1} of ${inventoryGroups}`, async ({page}) => {
    await page.goto('./attic.html')
    const inventorySize = 13 + await page.locator('#papers .loose-print').count()
    const objects = page.locator('#scene button')
    await expect(objects).toHaveCount(7)
    await expect(objects.first()).toBeVisible()
    if(await page.locator('#inventory').isVisible()){
      await page.locator('#inventory').click()
    }else{
      await expect(page.locator('.shelf button')).toHaveCount(inventorySize)
      await page.locator('.shelf button').first().click()
      await page.locator('#all').click()
    }
    const entries = page.locator('#drawer .index button')
    await expect(entries).toHaveCount(inventorySize)
    for (let i = group; i < inventorySize; i += inventoryGroups) {
      const label = await entries.nth(i).locator('span').innerText()
      await entries.nth(i).click()
      await expect(page.locator('#drawer-title')).toContainText(label)
      await expect(page.locator('#contents > *')).toBeVisible()
      await page.locator('#all').click()
    }
    await page.keyboard.press('Escape')
    await expect(page.locator('#drawer')).toBeHidden()
  })
}

test('attic keepsakes can be turned, unfolded and tuned without losing the archive', async ({page}) => {
  await page.goto('./attic.html?prova=6#berlin')
  const drawer=page.getByRole('dialog')
  const press=name=>drawer.getByRole('button',{name}).click()
  await press(/Turn it over/)
  await expect(drawer.locator('.post-back')).not.toHaveAttribute('inert','')
  await press(/Back to the photo/)
  await press('Inventory')
  await press(/Caboclo/)
  await expect(drawer.locator('.translation')).toBeHidden()
  await press(/Unfold/)
  await expect(drawer.locator('.translation')).toContainText('Contadino del Nord')
  await press('Previous stanza')
  await expect(drawer.locator('.translation')).toContainText('tu sei mio fratello')
  await press('Next stanza')
  await expect(drawer.locator('.verses')).toContainText('1 / 8')
  await press('Inventory')
  await press(/WordCamp/)
  await press('Next channel')
  await expect(drawer.getByRole('link')).toHaveAttribute('href',/3065s$/)
  await press('Next channel')
  await expect(drawer.locator('iframe')).toHaveCount(0)
  await page.route('https://www.youtube-nocookie.com/**',route=>route.fulfill({body:''}))
  await press(/Play WordCamp/)
  await expect(drawer.locator('iframe')).toHaveAttribute('src',/KC25DMRUUg4.*start=10$/)
  await press('Channel up')
  await expect(drawer.locator('iframe')).toHaveCount(0)
  await press('Inventory')
  await expect(drawer.locator('.index button')).toHaveCount(13)
  await page.goto('./attic.html?prova=5#berlin')
  await expect(drawer.getByRole('link')).toBeVisible()
  await expect(drawer.locator('.postcard')).toHaveCount(0)
})

test('five main destinations and the illustrated attic', async ({page}) => {
  await page.goto('./')
  const nav=page.getByRole('navigation',{name:'Pages'})
  for(const label of ['Focus','Contacts','Talks','Misc','Home']){
    await expect(nav.getByRole('link')).toHaveText(['Home','Focus','Contacts','Talks','Misc'])
    await nav.getByRole('link',{name:label,exact:true}).click()
    await expect(nav.locator('[aria-current]')).toHaveText(label)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content','noindex')
    await expect(nav).toBeInViewport({ratio:.99})
    if(label==='Contacts'){
      await expect(page.locator('address a')).toHaveCount(3)
      await expect(page.locator('address a').last()).toHaveAttribute('href','cv.html')
    }
    if(label==='Misc'){
      const room=page.locator('#scene')
      await room.getByRole('button',{name:'Brazil'}).click()
      await expect(page.locator('#drawer #poetry')).toBeVisible()
      await page.keyboard.press('Escape')
      await room.getByRole('button',{name:'Show me something'}).click()
      await expect(page.locator('#drawer')).toBeVisible()
      await page.keyboard.press('Escape')
    }
  }
})

test.describe('Readers without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('the agent page leads to essays, talks and contacts', { tag: '@quick' }, async ({page}) => {
    await page.goto('./')
    await page.locator('a[href="machines.html"]').click()
    await expect(page.locator('main li a[href$=".md"][aria-label*="Markdown"]')).toHaveCount(4)
    await expect(page.locator('a[href="contacts.html"]')).toBeVisible()
    await page.locator('a[href^="more.html"]').click()
    await expect(page.locator('#selection li')).toHaveCount(10)
    await expect(page.locator('#selection')).toContainText('Staying agile')
    await page.locator('#archive summary').click()
    await expect(page.locator('#remaining')).toBeVisible()
    await expect(page.locator('#remaining')).toContainText('WordCamp Milano')
  })
})

test('each essay works as a direct entry to the site', async ({page}) => {
  for (const slug of ['performance','move','software-and-ai','humans-and-ai']) {
    await page.goto('./'+slug+'.html')
    await expect(page.locator('a[rel=author]')).toHaveAttribute('href','index.html')
    await expect(page.locator('.route a[href="now.html"]')).toContainText('Focus')
    await expect(page.getByRole('link',{name:'Care to compare notes?'})).toHaveAttribute('href','contacts.html')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  await page.getByRole('link',{name:'Care to compare notes?'}).click()
  await expect(page.locator('address a[href^="mailto:"]')).toBeVisible()
})

test('keyboard users can reach the primary navigation and leave a print',async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('./')
  const home=page.getByRole('link',{name:'Home',exact:true})
  await home.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/index\.html$/)
  const photo=page.locator('.film button').first()
  await photo.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#print')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(photo).toBeFocused()
  await expect(page.locator('.film img').first()).toHaveAttribute('srcset',/thumbs\//)
})

test('Focus connects the two islands to work and experiments',async ({page})=>{
  await page.goto('./now.html')
  const dialog=page.getByRole('dialog')
  await page.locator('.west.island').press('Enter')
  await expect(dialog.getByRole('link',{name:/engineering effectiveness/i})).toHaveAttribute('href','performance.html')
  await expect(dialog.getByRole('link',{name:/teams work together/i})).toHaveAttribute('href','move.html')
  await page.keyboard.press('Escape')
  await page.locator('.east.island').press('Enter')
  await expect(dialog.getByRole('link',{name:/Treatwell/})).toHaveAttribute('href','software-and-ai.html')
  await expect(dialog.getByRole('link',{name:/The Motion/})).toHaveAttribute('href','humans-and-ai.html#a-room-with-two-seats')
  await dialog.getByRole('link',{name:/PairBench/}).click()
  await expect(page.locator('#a-room-with-a-keyboard')).toBeInViewport()
  await expect(page.getByRole('link',{name:'PairBench'})).toBeVisible()
})

test('visitors can skip the television and find the keynote slides and play its excerpt',async ({page})=>{
  await page.goto('./more.html?tv=photo')
  const skip=page.getByRole('link',{name:/All talks/})
  await expect(skip).toBeInViewport()
  await skip.click()
  await expect(page.locator('#index h2')).toBeInViewport()
  await expect(page.locator('#selection a[href="slides/treatwell-keynote.pdf"]')).toHaveCount(1)
  await page.locator('#selection a[href$=".mp4"]').click()
  await expect(page.locator('video')).toHaveAttribute('src','art/treatwell-keynote.mp4')
})

test('email is readable in static HTML and addresses the draft on activation', async ({page}) => {
  for (const path of ['contacts.html', 'cv.html']) {
    const response = await page.goto('./' + path)
    const html = await response.text()
    expect(html).toContain('carlo.beschi at gmail.com')
    expect(html).not.toMatch(/carlo\.beschi@|mailto:/i)
    const link = page.getByRole('link', {name:'carlo.beschi at gmail.com'})
    await expect(link).toHaveAttribute('href','mailto:')
    // Check the destination without launching an external mail client.
    await link.evaluate(a => a.addEventListener('click', e => e.preventDefault()))
    if (path === 'contacts.html') await link.press('Enter')
    else await link.click()
    await expect(link).toHaveAttribute('href','mailto:carlo.beschi@gmail.com')
  }
})
