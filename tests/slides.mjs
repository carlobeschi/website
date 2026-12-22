import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')

export function buildSlides(root, rows, attic = []) {
  const out = root + '/slides'
  mkdirSync(out, { recursive: true })
  for (const file of ['dora-agile-cambridge.pdf', 'aginext-2018.pdf', 'treatwell-keynote.pdf', 'agile-coaching-applied.pdf']) {
    copyFileSync('slides/'+file, out+'/'+file)
  }
  for (const [year, title, venue, links, source] of [...rows.map(row=>row.slice(0,4)), ...attic]) {
    const back = source ? '<a href="../more.html#'+source+'">← The attic</a>' : '<a href="../talks.html#index">← Talks</a>'
    for (const [label, link] of Object.entries(links)) {
      assert(!link.includes('slideshare.net'), 'Use a local copy for '+title)
      const slug = link.match(/^slides\/([a-z0-9-]+)\.html$/)?.[1]
      if (!slug) continue
      const dir = 'slides/'+slug
      const pages = JSON.parse(readFileSync(dir+'/slides.json','utf8'))
      assert(pages.length, 'Empty slide deck '+slug)
      mkdirSync(out+'/'+slug, { recursive:true })
      const images = pages.map(([height, text], i) => {
        const num = i+1
        const file = slug+'/'+String(num).padStart(3,'0')+'.webp'
        copyFileSync('slides/'+file, out+'/'+file)
        return '<img id="slide-'+num+'" src="'+file+'" width="2048" height="'+height+'" '+
          (i ? 'loading="lazy" ' : '')+'alt="Slide '+num+' · '+escape(text || title)+'">'
      })
      const lastHeight = pages.at(-1)[0]
      const name = escape(title + (label === 'Slides' ? '' : ' · '+label))
      writeFileSync(root+'/'+link, `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${name} · ${year} · Carlo Beschi</title>
<style>
body{margin:auto;width:min(94%,1120px);color:#15364b;font:14px/1.5 ui-monospace,monospace}
nav{position:sticky;top:0;display:flex;align-items:center;background:#fff;height:56px;border-bottom:1px solid #d7e2df}
a,button{color:#18625c;text-underline-offset:4px}
a{margin-right:auto}
button{border:0;background:none;cursor:pointer;font:24px Georgia;width:44px;height:44px}
button:disabled{opacity:.3;cursor:default}
a:hover,button:enabled:hover{color:#b54018}
h1{font:normal clamp(26px,4vw,43px)/1.1 Georgia;letter-spacing:-.035em;margin:.6em 0 .25em}
p{margin:0 0 1.5em;font-size:13px}
img{display:block;width:100%;height:auto;max-height:calc(100svh - 80px);object-fit:contain;scroll-margin-top:66px;margin:0 auto 24px;box-shadow:0 3px 18px #15364b18}
main img:last-child{margin-bottom:max(24px,calc(100svh - 66px - min(94vw,1120px) * ${lastHeight/2048}))}
@media print{nav,h1,p{display:none}body{width:100%}img,main img:last-child{max-height:95vh;box-shadow:none;margin:0;break-inside:avoid;break-after:page}}
</style>
<nav aria-label="Slides">
${back}
<button hidden aria-label="Previous slide">←</button>
<span>${pages.length} slides</span>
<button hidden aria-label="Next slide">→</button>
</nav>
<main>
<h1>${name}</h1>
<p>${year} · ${escape(venue)}</p>
${images.join('\n')}
</main>
<script>
const slides = Array.from(document.images)
const [prev,next] = document.querySelectorAll('button')
const counter = document.querySelector('nav span')
let current = 0
function update(){
  const marker = 68
  const first = slides.findIndex(img => img.getBoundingClientRect().bottom >= marker)
  current = first < 0 ? slides.length-1 : first
  const count = (current+1)+' / '+slides.length
  if (counter.textContent === count) return
  counter.textContent = count
  prev.disabled = current === 0
  next.disabled = current === slides.length-1
}
function step(delta){
  slides[current+delta]?.scrollIntoView({block:'start'})
  update()
}
prev.hidden = next.hidden = false
prev.onclick = () => step(-1)
next.onclick = () => step(1)
addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
  if (e.key === 'ArrowRight') step(1)
  if (e.key === 'ArrowLeft') step(-1)
})
addEventListener('scroll',update)
addEventListener('resize',update)
update()
</script>
</html>`)
    }
  }
}
