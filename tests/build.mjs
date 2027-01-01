import { execFileSync } from 'node:child_process'
import { buildFilm, extraPrints } from './film.mjs'
import { buildReleases } from "../releases/build.mjs"
import { buildShare } from './share.mjs'
import sharp from 'sharp'
import { checkReaders } from "./check-readers.mjs"
import { buildReaders } from './readers.mjs'
import { existsSync, copyFileSync, mkdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs'

// Test at the same subpath as GitHub Pages. Ship only the files below.
const root = 'dist/website'
rmSync(root, { recursive: true, force: true })
mkdirSync(root + '/art', { recursive: true })
const files = [
  ...extraPrints,
  'art/pig-timer.jpg', 'art/boat-print.jpg', 'art/tagliatelle.jpg',
  'art/aged-four.jpg', 'art/snow.jpg', 'art/windowsill.jpg',
  'art/squirrel.jpg', 'art/stickers.jpg', 'art/caboclo-roceiro.pdf',
  'art/patativa-pt.pdf', 'art/tree.webp', 'art/film.webp',
  'art/flowers.jpg', 'art/firefox.jpg', 'art/webdebs-shirt.jpg',
  'art/lab.jpg', 'art/summit.jpg',
  'art/beach.jpg', 'art/workshop.jpg', 'art/we-win-together.jpg',
  'art/london.jpg', 'machines.html', 'cv.html',
  'index.html', 'contacts.html',
  'art/shoulders.mp4', 'art/shoulders.vtt', 'art/contacts-watercolour.webp',
  'art/contacts-conversation.webp', 'navigation.css', 'work.html',
  'talks.html', 'pages.css', 'me.html',
  'typography.css', 'site.css', 'site.js',
  'email.js', 'islands.css', 'notes.js',
  'life.js', 'tide.js', 'develop.js',
  'art/ai0.webp', 'art/ai1.webp', 'art/sea0.webp',
  'art/sea3.webp', 'art/20131207-copertina-scrum.webp', 'art/who-agile.jpg',
  'art/agile-delivery.jpg', 'art/dora-cover.jpg', 'art/distributed.jpg',
  'art/coaching-applied.webp', 'art/talking-hands.webp', 'art/tv-more.webp',
  'art/keynote-excerpt.mp4', 'art/keynote-excerpt.vtt', 'art/keynote-portrait.jpg',
  'art/agile-2025-excerpt.mp4', 'art/agile-2025-excerpt.jpg',
  'art/feedback-short.mp4', 'art/feedback-short.jpg',
  'art/treatwell-keynote.mp4', 'art/treatwell-keynote.vtt', 'art/treatwell-keynote.webp',
  'art/essay-clocks.webp', 'art/essay-trains.webp', 'art/essay-boats.webp',
  'art/essay-chairs.webp', 'puzzle.css', 'performance.html',
  'move.html', 'transformation.html', 'art/casa-portfolio.jpg', 'art/yoox-lego.jpg', 'art/asos-training.jpg', 'art/treatwell-we-win-together.webp', 'art/accelerate.jpg', 'software-and-ai.html', 'humans-and-ai.html',
  'more.html', 'art/along.webp', 'art/indymedia.png',
  'art/attic-computer0.webp', 'art/attic-journal3.webp', 'art/attic-pig1.webp',
  'art/attic-tower3.webp', 'art/kindness.webp', 'art/cadorna.jpg',
  'art/books-pig.jpg', 'art/pendolo.jpg',
]

mkdirSync(root + '/v2', { recursive: true })
for (const file of files) {
  copyFileSync(file, root + '/' + file)
  if (!file.endsWith('.html')) continue
  const robots = '<meta name="robots" content="noindex">'
  if (!readFileSync(file, 'utf8').includes(robots)) throw new Error('Missing noindex in ' + file)

  const target = file === 'index.html' ? './' : file
  redirect('v2/' + file, '../' + (file === 'more.html' ? 'talks.html' : target))
}
for (const [old, target] of Object.entries({'now.html':'work.html','attic.html':'more.html'})) {
  redirect(old, target)
  redirect('v2/' + old, '../' + target)
}

function redirect(from, target) {
  writeFileSync(root + '/' + from, `<!doctype html>
<html lang="en"><meta charset="utf-8">
<meta name="robots" content="noindex">
<title>Carlo Beschi</title>
<script>
const params = new URLSearchParams(location.search)
if ('${target}'.endsWith('talks.html')) params.delete('tv')
const query = params.toString()
location.replace('${target}' + (query ? '?' + query : '') + location.hash)
</script>
<noscript><meta http-equiv="refresh" content="0;url=${target}"></noscript>
<a href="${target}">Continue to Carlo Beschi</a></html>
`)
}
execFileSync('python3', ['tests/cv-pdf.py', root], { stdio: 'inherit' })
buildReaders(root)

// Keep originals for the lightbox. The strips only need small prints.
mkdirSync(root+'/art/thumbs',{recursive:true})
for (const file of files.filter(f=>f.endsWith('.jpg'))) {
  await sharp(file).rotate().resize(360,360,{fit:'inside',withoutEnlargement:true})
    .webp({quality:82}).toFile(root+'/'+file.replace('art/','art/thumbs/').replace('.jpg','.webp'))
}
for(const file of ['index.html','me.html']) {
  const html=readFileSync(root+'/'+file,'utf8')
  writeFileSync(root+'/'+file,buildFilm(html).replace(/<img src="art\/([\w-]+)\.jpg"/g,
    '<img srcset="art/thumbs/$1.webp" src="art/$1.jpg"'))
}
buildReleases(root)
await buildShare(root)
checkReaders(root)

// Do not ship the retired room or its standalone decks.
for(const path of ['archive.html','v2/archive.html','attic.js','bloom.js','art/attic-room.webp','slides/agile-coach-camp.html','slides/bettersoftware-retro.html','slides/iad14-opening.html','slides/iad14-closing.html']){
  if(existsSync(root+'/'+path)) throw new Error('Retired file in build: '+path)
}
