const { test, expect } = require('@playwright/test')

function watchErrors(page) {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
  return errors
}

test('visit the islands and read all five essays', { tag: '@quick' }, async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('./')
  const frames = page.locator('.film button')
  await expect(frames).toHaveCount(12)
  const sources = await frames.locator('img').evaluateAll(images => images.map(image => image.src))
  expect(new Set(sources).size).toBe(12)
  for (const caption of await frames.locator('img').evaluateAll(images=>images.map(i=>i.dataset.caption))) {
    expect(caption).toMatch(/^(?:c\. )?\d{4} · (?:Italy|UK|Brazil)$/)
  }
  for (const frame of [frames.first(), frames.last()]) {
    const img = frame.locator('img')
    await frame.click()
    await expect(page.locator('#print img')).toHaveAttribute('src', await img.getAttribute('src'))
    await expect(page.locator('#print')).toHaveAccessibleName(await img.getAttribute('alt'))
    const caption = await img.getAttribute('data-caption')
    await expect(page.locator('#print-caption')).toHaveText(caption)
    await page.keyboard.press('Escape')
  }
  await expect(page.locator('#print')).toBeHidden()
  await expect(page.locator('.tree button')).toHaveText(['Hacking', 'Agile Development', 'Engineering Leadership', 'Software & AI'])
  await page.locator('.tree button[data-note="ai"]').click()
  const story = page.getByRole('dialog')
  await expect(story.getByRole('link',{name:/16 things/i})).toHaveAttribute('href','software-and-ai.html')
  await story.getByRole('button',{name:'Close',exact:true}).click()
  await page.getByRole('link',{name:'Work',exact:true}).click()
  await expect(page.locator('#tide')).toBeVisible()
  const labels = ['Engineering Effectiveness', 'Ways of Working', 'Organisational Transformation', 'AI in Software Development', 'Humans & AIs']
  await expect(page.locator('.sign')).toHaveText(labels)
  expect(await page.locator('.sign').evaluateAll(signs => signs.every(s => getComputedStyle(s).opacity === '1' && !s.getAnimations().some(a => a.animationName === 'expose')))).toBe(true)
  let index = 0
  for (const slug of ['performance','move','transformation','software-and-ai','humans-and-ai']) {
    await page.locator('.sign[href="'+slug+'.html"]').click()
    await expect(page.locator('.reader h1')).toBeVisible()
    await expect(page.locator('.reader .route a')).toHaveCount(1)
    await expect(page.locator('.reader .route a')).toHaveAttribute('href','work.html')
    await expect(page.locator('.reader .by')).toContainText(labels[index])
    await expect(page.locator('.end a').last()).toContainText(labels[(index + 1) % labels.length])
    index++
    await page.getByText('Work · The islands',{exact:false}).click()
    await expect(page.locator('.sign')).toHaveCount(5)
  }
  expect(errors).toEqual([])
})

test('from Work to Talks, check thumbnails and find Along the way', { tag: '@quick' }, async ({page}) => {
  const errors = watchErrors(page)
  await page.goto('./work.html')
  const title = 'High-performing teams and organisations (as AI joins the game)'
  await expect(page.locator('.focus-title')).toHaveText(title)
  await expect(page.locator('#bare h1')).toHaveText(title)
  const heading = page.locator('h1.focus-title')
  await expect(heading).toBeVisible()
  await expect(page.locator('.intro-note')).toHaveText(/^Twenty years in five pages and [\d,]+ words\. What I believe, what I care about, and what I’m still figuring out\.$/)
  await page.evaluate(() => document.fonts.ready)
  const layout = await page.evaluate(() => {
    const title = document.querySelector('.intro-note').getBoundingClientRect()
    const flags = [...document.querySelectorAll('.sign')].map(el => el.getBoundingClientRect())
    const sea = document.querySelector('.water').getBoundingClientRect()
    return {
      clear: flags.every(f => f.top > title.bottom && f.left >= 0 && f.right <= innerWidth),
      fits: sea.bottom <= innerHeight + 1 && sea.top <= innerHeight * .83
    }
  })
  expect(layout).toEqual({ clear: true, fits: true })
  await expect(heading.locator('span')).toHaveText(['teams','organisations','AI'])
  expect(await heading.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
  await page.locator('header a[href^="talks.html"]').click()
  await expect(page.locator('#rows')).not.toContainText('Agile Lean Europe')
  for (const title of ['Agile Coaching Applied','Will Kanban save your life?'])
    await expect(page.locator('#rows .compact').filter({hasText:title}).getByRole('link',{name:/Slides in English/})).toBeVisible()
  for (const title of ['Intercultural challenges','portiamo Londra','Riders.dk','The power of analogies'])
    await expect(page.locator('#rows .compact').filter({hasText:title})).toHaveCount(1)
  await expect(page.locator('#rows .compact').filter({hasText:'Agile guerrilla'})).toHaveCount(1)
  const coaching = page.locator('#rows .row').filter({hasText:'Agile Coaching in 2025'})
  await expect(coaching.locator('.links a')).toHaveAttribute('href','https://www.youtube.com/watch?v=EDK6Uf7Dtr8&t=2708s')
  await expect(coaching).not.toContainText('Scrum Agile Milano')
  const distributed = page.locator('#rows .compact').filter({hasText:'Approcci moderni'})
  for (const link of await page.locator('#rows .links a').all())
    expect((await link.getAttribute('aria-label')).startsWith(await link.innerText())).toBe(true)
  await expect(distributed.locator('.details .links a')).toHaveText(['Video IT','Slides EN'])
  await expect(page.locator('#rows .row > .links,#rows .links:empty')).toHaveCount(0)
  await expect(page.locator('#rows a[href="slides/agile-coaching-applied.pdf"]')).toHaveText('Slides')
  await expect(page.locator('#rows .featured h3')).toHaveText([
    'As AI wades in, feelings matter.', 'M&As and employee engagement: the role of company values',
    'Improving Engineering Performance, the DORA way', 'Building an outstanding agile delivery community'
  ])
  await expect(page.locator('#rows')).toContainText('Multi-team product development')
  await expect(page.locator('#rows .featured').filter({hasText:'DORA'}).locator('.links a')).toHaveCount(1)
  await expect(page.locator('#rows a[href*="infoq.com"]')).toHaveCount(0)
  await expect(page.locator('#rows small')).toHaveText(Array(26).fill(/^(Talk|Workshop|Interview|Podcast|Opening keynote|Speaker & panellist)( \| [^|·]+){0,2}$/))
  for (const [title, details] of [
    ['È meglio Kanban o Scrum?', 'Talk | Codemotion | Rome'],
    ['M&As and employee engagement', 'Speaker & panellist | Employee Engagement Summit | London'],
    ['Intercultural challenges', 'Talk | Politecnico di Milano | Milan (remote)']
  ]) {
    await expect(page.locator('#rows .row').filter({hasText:title}).locator('small')).toHaveText(details)
  }
  await expect(page.locator('.seen')).toHaveText('As seen on…')
  await expect(page.locator('#index h2')).toHaveText(['They say I love to talk (and they’re right).','More talks, interviews & podcasts'])
  await expect(page.locator('.intro .subtitle')).toHaveText('Talks, interviews & podcasts')
  for (const group of ['featured','compact']) {
    const years = await page.locator('#rows .'+group+' time').allTextContents()
    expect(years).toEqual([...years].sort().reverse())
  }
  await expect(page.locator('#rows .featured p')).toHaveCount(4)
  await expect(page.locator('#rows .compact')).toHaveCount(22)
  await expect(page.locator('#rows .inline-photo img')).toHaveCount(9)
  await expect(page.locator('#rows a[href$=".jpg"],#rows a[href$=".webp"],#rows [data-picture]')).toHaveCount(0)
  await expect(page.locator('#rows a[href*="vaZ3LXQtZmI"], #rows a[href*="KC25DMRUUg4"], #rows a[href*="bettersoftware-retro"]')).toHaveCount(0)
  await expect(page.locator('#rows a[href="https://makelifeworkpodcast.com/carlo-beschi/"]')).toHaveText('Listen')
  await expect(page.locator('#rows a[href^="https://web.archive.org/"][href*="carlo-beschi-luca-minudel"]')).toHaveText('Read (archive)')
  await expect(page.locator('#rows .story small')).toHaveCount(26)
  await expect(page.locator('#rows')).toContainText('WordCamp Milano')
  await expect(page.locator('#rows .compact details')).toHaveCount(5)
  await expect(page.locator('#rows .compact p:visible,#rows .compact img:visible')).toHaveCount(0)
  await expect(page.locator('#rows p[lang=en]')).toHaveCount(9)
  await distributed.locator('summary').click()
  await expect(distributed.locator('p')).toBeVisible()
  await expect(distributed.locator('img')).toBeVisible()
  await distributed.locator('summary').click()
  await expect(page.locator('a[href*="more.html"]')).toHaveCount(0)
  await page.goto('./more.html')
  await expect(page.locator('#communities')).toContainText('WebDeBS')
  await expect(page.locator('#poetry a[href$=".pdf"]')).toHaveCount(2)
  await page.goto('./index.html#literature')
  await expect(page).toHaveURL(/more\.html#poetry$/)
  expect(errors).toEqual([])
})

test('simplify the scene and bring the islands back', { tag: '@quick' }, async ({ page }) => {
  await page.goto('./work.html')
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
  const sky = page.locator('.focus-title')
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
  await page.goto('./work.html')
  await expect(page.locator('body')).not.toHaveClass(/dusk/)
  await page.locator('.focus-title').click()
  await expect(page.locator('body')).toHaveClass(/dusk/)
  await page.keyboard.press('Escape')
  await expect(page.locator('body')).not.toHaveClass(/dusk/)
})

test('renamed pages preserve old bookmarks without confusing Talks and More', { tag: '@quick' }, async ({page}) => {
  for (const [from,to] of [
    ['now.html?from=cv','work.html?from=cv'],
    ['attic.html#poetry','more.html#poetry'],
    ['more.html?tv=photo&channel=2#index','talks.html?channel=2#index'],
    ['more.html#index','talks.html#index'],
    ['v2/more.html','talks.html'],
    ['v2/now.html','work.html'],
    ['v2/attic.html','more.html']
  ]) {
    await page.goto('./'+from)
    await expect(page).toHaveURL('./'+to)
  }
  await expect(page.locator('.stop')).toHaveCount(6)
})

test('CIPD stays in Talks and InfoQ stays in the CV', async ({page})=>{
  await page.goto('./talks.html#index')
  await expect(page.locator('#rows .row').filter({hasText:'Agile methodologies to create responsive learning solutions'}).locator('small')).toHaveText('Talk | CIPD Festival of Work')
  await expect(page.locator('#rows a[href="slides/agile-learning.html"]')).toHaveCount(1)
  await page.goto('./slides/agile-learning.html')
  await expect(page.locator('a[href="../talks.html#index"]').first()).toBeVisible()
  await page.goto('./performance.html')
  await expect(page.locator('a[href*="infoq.com"]')).toHaveCount(0)
  await page.goto('./cv.html')
  await expect(page.locator('a[href*="infoq.com"]')).toHaveCount(2)
})

test('old bookmarks keep query and fragment at the site root', { tag: '@quick' }, async ({page}) => {
  await page.goto('./v2/?from=old#humans-and-ai')
  await expect(page).toHaveURL(/\/website\/\?from=old#humans-and-ai$/)
  await expect(page.locator('dialog[open]')).toContainText('2026 is when it really disrupted software.')
  await page.goto('./v2/software-and-ai.html')
  await expect(page).toHaveURL(/\/website\/software-and-ai\.html$/)
  await expect(page.locator('.essay-art')).toBeVisible()
})

test('the tree leads to the islands and on to the research sources', async ({ page }) => {
  await page.goto('./#humans-and-ai')
  await page.getByRole('dialog').getByRole('link', {name:/16 things/i}).click()
  await page.getByRole('link', {name:/Work · The islands/}).first().click()
  await expect(page).toHaveURL(/work\.html$/)
  await page.getByRole('link', {name:/What I do in the evenings/}).click()
  await expect(page.getByRole('link',{name:'The Motion'})).toHaveAttribute('href','https://carlobeschi.github.io/model-behaviour/motion/')
  await expect(page.getByRole('link',{name:'PairBench'})).toHaveAttribute('href','https://github.com/carlobeschi/agents-pairing-research/blob/main/report/PairBench-v1.0.md')
})

test('Speaking plays on demand and links each excerpt to its source', async ({page}) => {
  await page.route('https://www.youtube-nocookie.com/**', route => route.fulfill({body: ''}))
  await page.goto('./talks.html')
  await expect(page.locator('.hero .tag')).toContainText('Treatwell')
  await expect(page.locator('.hero h1')).toHaveText('As AI wades in, feelings matter.')
  await expect(page.locator('.hero h1 i')).toHaveCSS('color','rgb(191, 69, 26)')
  await expect(page.locator('.screen img')).toHaveAttribute('src','art/keynote-portrait.jpg')
  await expect(page.locator('.source')).toHaveAttribute('href','contacts.html')
  await expect(page.locator('.screen video')).toHaveCount(0)
  await page.locator('.watch').click()
  await expect(page.locator('video')).toHaveAttribute('src','art/keynote-excerpt.mp4')
  const track = page.locator('video track[kind="captions"][srclang="en"]')
  await expect(track).toHaveAttribute('src','art/keynote-excerpt.vtt')
  await track.evaluate(el => { el.track.mode = 'showing' })
  await expect.poll(() => track.evaluate(el => el.track.cues?.length)).toBeGreaterThan(0)
  await page.getByRole('button',{name:'Next fragment'}).click()
  await expect(page.locator('video')).toHaveCount(0)
  await expect(page.locator('.hero h1')).toHaveText('Change agents who care')
  await expect(page.locator('.source')).toHaveAttribute('href','https://makelifeworkpodcast.com/carlo-beschi/')
  await expect(page.locator('.podstage')).toHaveCount(0)
  for (const [file, time] of [['agile-2025-excerpt',2708],['feedback-short',1628]]) {
    await page.getByRole('button',{name:'Next fragment'}).press('Enter')
    await expect(page.locator('.source')).toHaveText(time===2708 ? 'Full session · Agile Coaching in 2025 ↗' : 'Full workshop · Cultivating a feedback culture ↗')
    await expect(page.locator('.screen video')).toHaveCount(0)
    await page.locator('.screen').press('Enter')
    await expect(page.locator('.screen video')).toHaveAttribute('src','art/'+file+'.mp4')
    await expect(page.locator('.source')).toHaveAttribute('href',new RegExp('&t='+time+'s$'))
    await page.locator('.watch').press('Enter')
  }
  await page.getByRole('button',{name:'Next fragment'}).click()
  await expect(page.locator('.tv')).toHaveAttribute('data-channel','0')
})

test('the red thread opens the community story with the Agile Cambridge talk', async ({ page }) => {
  await page.goto('./')
  await page.getByText('a community guy', {exact:true}).click()
  const story = page.getByRole('dialog', {name:'a community guy'})
  await expect(story).toContainText('AI ambassadors')
  await expect(page).toHaveURL(/#communities$/)
  await page.reload()
  await expect(story.getByRole('link', {name:'Agile Cambridge talk'})).toHaveAttribute('href','slides/agile-delivery-community.html')
  await page.keyboard.press('Escape')
  await expect(story).toBeHidden()
})

test('Talks links to the Brainpirlo deck and local slides support keyboard navigation', async ({page}) => {
  await page.goto('./talks.html#index')
  const slides = page.locator('#rows a[href^="slides/"][href$=".html"]')
  await expect(slides).toHaveCount(14)
  await expect(page.locator('#rows .row').filter({hasText:'Transforming the A in ASOS to Agile'}).locator('a[href="slides/aginext-2018.pdf"]')).toHaveCount(1)
  await expect(page.locator('#rows .row').filter({hasText:'Agile guerrilla'}).locator('a')).toHaveAttribute('href', 'slides/agile-guerrilla-2012.pdf')
  await expect(page.locator('a[href*="slideshare.net"]')).toHaveCount(0)
  await page.goto('./more.html')
  await expect(page.locator('#leonardo,#marshmallow,#writing')).toHaveCount(0)
  await expect(page.locator('.stop')).toHaveCount(6)
  await page.goto('./slides/kanban-webdebs.html')
  await expect(page.locator('nav span')).toHaveText('1 / 26')
  await expect(page.locator('main img').first()).toHaveJSProperty('naturalWidth', 2048)
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('nav span')).toHaveText('2 / 26')
  await page.getByRole('button', { name:'Previous slide' }).click()
  await expect(page.locator('nav span')).toHaveText('1 / 26')
})

test('four main destinations and Lab on GitHub', async ({page}) => {
  await page.goto('./')
  const nav=page.getByRole('navigation',{name:'Pages'})
  for(const label of ['Work','Speaking','Contacts','Home']){
    await expect(nav.getByRole('link')).toHaveText(['Home','Work','Speaking','Contacts','Lab ↗'])
    const experiments=nav.getByRole('link',{name:/Lab on GitHub/})
    await expect(experiments).toHaveAttribute('href','https://github.com/carlobeschi')
    await expect(experiments).toHaveAttribute('target','_blank')
    await nav.getByRole('link',{name:label,exact:true}).click()
    await expect(nav.locator('[aria-current]')).toHaveText(label)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content','noindex')
    await expect(nav).toBeInViewport({ratio:.99})
    if(label==='Contacts'){
      await expect(page.locator('address a')).toHaveCount(3)
      await expect(page.locator('address a').last()).toHaveAttribute('href','cv.html')
    }
  }
})

test.describe('Readers without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('the agent page leads to essays, talks and contacts', { tag: '@quick' }, async ({page}) => {
    await page.goto('./')
    await page.locator('a[href="machines.html"]').click()
    await expect(page.locator('main li a[href$=".md"][aria-label*="Markdown"]')).toHaveCount(5)
    await expect(page.locator('a[href="contacts.html"]')).toBeVisible()
    await page.locator('a[href^="talks.html"]').click()
    await expect(page.locator('#rows li')).toHaveCount(26)
    await expect(page.locator('#rows')).toContainText('Multi-team product development')
    await expect(page.locator('#rows')).toBeVisible()
    await expect(page.locator('#rows')).toContainText('WordCamp Milano')
  })
})

test('Transformation photos, slides and keynote', { tag: '@quick' }, async ({page}) => {
  await page.goto('./transformation.html')
  const slides = page.getByRole('link', {name:'guerrilla style'})
  await expect(slides).toHaveAttribute('href','slides/agile-guerrilla-2012.pdf')
  const pdf = await page.request.head('./slides/agile-guerrilla-2012.pdf')
  expect(pdf.ok()).toBe(true)
  expect(pdf.headers()['content-type']).toBe('application/pdf')
  await page.locator('figure img').evaluateAll(images => Promise.all(images.map(img => img.decode())))
  for (const width of [375, 500, 741, 1024, 1440]) {
    await page.setViewportSize({width,height:900})
    const layout = await page.evaluate(() => {
      const box = s => document.querySelector(s).getBoundingClientRect()
      return {
        fits: document.documentElement.scrollWidth <= innerWidth,
        introGap: Math.abs(box('.opening .story').top - box('.pig').top),
        lessonGap: Math.abs(box('#experience > div').top - box('#experience figure').top),
        stacked: box('.pig').top > box('.opening .story').bottom,
        clear: box('.opening .pig').bottom < box('.opening figure:last-of-type').top
      }
    })
    expect(layout.fits && layout.clear).toBe(true)
    if (width <= 740) expect(layout.stacked).toBe(true)
    else {
      expect(layout.introGap).toBeLessThan(15)
      expect(layout.lessonGap).toBeLessThan(15)
    }
  }
  await page.getByRole('link', {name:'AI waded in'}).click()
  await expect(page.locator('.tv')).toHaveAttribute('data-channel','0')
  expect(await page.locator('video,audio').evaluateAll(items => items.every(item => item.paused))).toBe(true)
})

test('each essay works as a direct entry to the site', async ({page}) => {
  for (const slug of ['performance','move','transformation','software-and-ai','humans-and-ai']) {
    await page.goto('./'+slug+'.html')
    await expect(page.locator('a[rel=author]')).toHaveAttribute('href','./')
    await expect(page.locator('.route a[href="work.html"]')).toContainText('Work')
    await expect(page.locator('.end a')).toHaveCount(2)
    await expect(page.locator('.end a').first()).toHaveAttribute('href','work.html')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  await page.goto('./transformation.html')
  await expect(page.locator('article section h2')).toHaveCount(4)
  await expect(page.locator('figure figcaption')).toHaveCount(5)
  await expect(page.locator('article aside')).toHaveCount(0)
  await page.locator('.end a').last().click()
  await expect(page).toHaveURL(/software-and-ai\.html$/)
})

test('keyboard users can reach the primary navigation and leave a print',async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('./')
  const home=page.getByRole('link',{name:'Home',exact:true})
  await home.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/website\/$/)
  const photo=page.locator('.film button').first()
  await photo.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#print')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(photo).toBeFocused()
  await expect(page.locator('.film img').first()).toHaveAttribute('srcset',/thumbs\//)
})

test('Work connects the two islands to work and experiments',async ({page})=>{
  await page.goto('./work.html')
  const dialog=page.getByRole('dialog')
  await page.locator('.west.island').press('Enter')
  await expect(dialog.getByRole('link',{name:/engineering effectiveness/i})).toHaveAttribute('href','performance.html')
  await expect(dialog.getByRole('link',{name:/teams work together/i})).toHaveAttribute('href','move.html')
  await page.keyboard.press('Escape')
  await page.locator('.east.island').press('Enter')
  await expect(dialog.getByRole('link',{name:/Treatwell/})).toHaveAttribute('href','software-and-ai.html')
  await expect(dialog.getByRole('link',{name:/The Motion/})).toHaveAttribute('href','humans-and-ai.html#a-room-with-two-seats')
  await expect(dialog.getByRole('link',{name:/Second Room/})).toHaveAttribute('href','humans-and-ai.html#the-second-room')
  await dialog.getByRole('link',{name:/PairBench/}).click()
  await expect(page.locator('#a-room-with-a-keyboard')).toBeInViewport()
  await expect(page.getByRole('link',{name:'PairBench'})).toBeVisible()
})

test('visitors can skip the television and find the keynote slides and play its excerpt',async ({page})=>{
  await page.goto('./talks.html')
  const skip=page.getByRole('link',{name:/Skip to the list/})
  await expect(skip).toBeInViewport()
  const label = await page.locator('.seen').boundingBox()
  const link = await skip.boundingBox()
  expect(label.x + label.width <= link.x || label.y >= link.y + link.height).toBeTruthy()
  await skip.click()
  await expect(page.locator('#index .intro h2')).toBeInViewport()
  await expect(page.locator('#rows a[href="slides/treatwell-keynote.pdf"]')).toHaveCount(1)
  await page.locator('#rows a[href$=".mp4"]').click()
  await expect(page.locator('video')).toHaveAttribute('src','art/keynote-excerpt.mp4')
})

test('Contacts links the invitation to Work and Humans & AIs', { tag: '@quick' }, async ({page}) => {
  await page.goto('./contacts.html')
  const links = page.locator('main p a')
  await expect(links).toHaveText(['Work','collective intelligence'])
  for (const [i, href] of ['work.html', 'humans-and-ai.html'].entries()) {
    await expect(links.nth(i)).toHaveAttribute('href', href)
    await expect(links.nth(i)).toBeVisible()
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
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

test('Along the way opens each illustrated story and returns to the page', {tag:'@quick'}, async ({page}) => {
  await page.goto('./more.html')
  const stops=page.locator('main .stop')
  const names=['Activism','Hacking','Poetry','Communities','Agile, Agile, Agile','Scraps & Scribbles']
  await expect(stops).toHaveText(names)
  for(const name of names){
    const link=page.getByRole('link',{name,exact:true})
    await link.click()
    const dialog=page.getByRole('dialog',{name,exact:true})
    await expect(dialog).toBeVisible()
    await dialog.locator('img').evaluate(img=>img.decode())
    await dialog.getByRole('button',{name:'Close'}).click()
    await expect(dialog).toBeHidden()
    await expect(page).toHaveURL('./more.html')
  }
})

test('retired fragments stay on Along the way', async ({page}) => {
  await page.goto('./more.html#predictions')
  await expect(page.locator('main .stop')).toHaveCount(6)
  await expect(page.locator('dialog')).toBeHidden()
  await page.getByRole('link',{name:'Communities',exact:true}).click()
  await expect(page.getByRole('dialog',{name:'Communities'})).toBeVisible()
})

test('Credits opens the release history with inspectable measurements', async ({page}) => {
  await page.goto('./')
  await page.getByRole('button',{name:'Credits'}).click()
  await page.getByRole('link',{name:/Release notes/}).click()
  await expect(page).toHaveURL(/releases\.html$/)
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content','noindex')
  const latest=page.locator('article').filter({has:page.locator('details')}).first()
  await expect(latest.locator('tbody tr')).toHaveCount(5)
  await expect(latest.getByRole('link',{name:/View test run/})).toHaveAttribute('href',/github\.com\/carlobeschi\/website\/actions\/runs\/\d+$/)
  await latest.locator('summary').click()
  await expect(latest.locator('table')).toBeHidden()
})
