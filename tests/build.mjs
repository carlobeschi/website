import { buildShare } from './share.mjs'
import sharp from 'sharp'
import { checkReaders } from "./check-readers.mjs"
import { buildReaders } from './readers.mjs'
import { copyFileSync, mkdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs'

// Test at the same subpath as GitHub Pages. Ship only the files below.
const root = 'dist/website'
rmSync(root, { recursive: true, force: true })
mkdirSync(root + '/art', { recursive: true })
const files = [
  'art/pig-timer.jpg', 'art/webdebs-shirt.jpg', 'art/boat-print.jpg',
  'art/tagliatelle.jpg', 'art/under-the-eaves.jpg', 'art/aged-four.jpg', 'art/paper-ears.jpg', 'art/snow.jpg', 'art/four-verbs.jpg', 'art/windowsill.jpg', 'art/squirrel.jpg', 'art/around-the-table.jpg', 'art/circle.jpg', 'art/timeline.jpg', 'art/window-display.jpg', 'art/pencil-map.jpg',
  'art/caboclo-roceiro.pdf', 'art/patativa-pt.pdf',
  'art/tree.webp', 'art/film.webp',
  'art/camera.jpg', 'art/mug.jpg', 'art/flowers.jpg', 'art/firefox.jpg', 'art/balloons.jpg', 'art/smile.jpg', 'art/lab.jpg', 'art/summit.jpg', 'art/hammock.jpg', 'art/beach.jpg', 'art/workshop.jpg', 'art/we-win-together.jpg', 'art/wordcamp.jpg', 'art/london.jpg',
  'machines.html', 'cv.html', 'Carlo-Beschi-CV.pdf',
  'index.html', 'contacts.html', 'art/shoulders.mp4', 'art/shoulders.vtt', 'art/contacts-watercolour.webp', 'art/contacts-conversation.webp', 'navigation.css', 'work.html', 'talks.html', 'pages.css', 'me.html',
  'typography.css', 'site.css', 'site.js', 'email.js', 'islands.css', 'notes.js', 'life.js', 'tide.js', 'develop.js',
  'art/ai0.webp', 'art/ai1.webp', 'art/sea0.webp', 'art/sea3.webp',
  'art/20131207-copertina-scrum.webp',
  'art/20170510_145911.webp',
  'art/20170615_121431.webp',
  'art/DSC04430.webp',
  'art/awa-feedback.webp',
  'art/who-agile.jpg',
  'art/polimi.jpg',
  'art/roundabout.jpg',
  'art/agile-delivery.jpg',
  'art/dora-cover.jpg', 'art/cobox.jpg',
  'art/distributed.jpg',
  'art/analogies.jpg',
  'art/coach-camp.jpg',
  'art/riders.jpg',
  'art/coaching-applied.webp','art/talking-hands.webp','art/tv-more.webp','art/tv-epochs.webp','art/treatwell-keynote.mp4','art/treatwell-keynote.webp',
  'art/attic-suitcase.webp', 'art/attic-boxes.webp', 'art/attic-rabbit.webp', 'art/attic-typewriter.webp',
  'art/essay-clocks.webp', 'art/essay-trains.webp', 'art/essay-boats.webp', 'art/essay-chairs.webp',
  'puzzle.css', 'performance.html', 'move.html', 'software-and-ai.html', 'humans-and-ai.html',
  'bloom.js','bloom.css','art/caboclo-roceiro-bloom.jpg','art/patativa-pt-bloom.jpg',
  'attic-keepsakes.css', 'attic-room.css', 'art/attic-room.png', 'more.html', 'archive.html', 'art/along.webp', 'art/indymedia.png', 'attic.css', 'attic.js', 'attic-objects.js', 'attic-tour.js', 'attic-tour.css',
  'art/attic-pig3.webp',
  'art/attic-computer0.webp',
  'art/attic-tv3.webp',
  'art/attic-tower0.webp',
  'art/attic-future2.webp',
  'art/attic-journal3.webp',
  'art/attic-computer2.webp',
  'art/attic-pig1.webp',
  'art/attic-tv0.webp',
  'art/attic-tower3.webp',
  'art/attic-future0.webp',
  'art/attic-journal0.webp',
  'art/1115a0.webp', 'art/1115a1.webp', 'art/1115a2.webp', 'art/b5a4c1.webp', 'art/b5a4c2.webp', 'art/b5a4c3.webp', 'art/b5acc0.webp', 'art/b5acc2.webp', 'art/b5acc3.webp', 'art/d4f870.webp', 'art/d4f871.webp', 'art/d4f872.webp', 'art/kindness.webp', 'art/resolutions-2023-1.webp', 'art/resolutions-2023-2.webp', 'art/cadorna.jpg', 'art/books-pig.jpg', 'art/grembiuli.jpg', 'art/pendolo.jpg',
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
buildReaders(root)
checkReaders(root)

// Keep originals for the lightbox. The strips only need small prints.
mkdirSync(root+'/art/thumbs',{recursive:true})
await sharp('art/attic-room.png').webp({quality:80}).toFile(root+'/art/attic-room.webp')
for (const file of files.filter(f=>f.endsWith('.jpg'))) {
  await sharp(file).rotate().resize(360,360,{fit:'inside',withoutEnlargement:true})
    .webp({quality:82}).toFile(root+'/'+file.replace('art/','art/thumbs/').replace('.jpg','.webp'))
}
for(const file of ['index.html','me.html']) {
  const html=readFileSync(root+'/'+file,'utf8')
  writeFileSync(root+'/'+file,html.replace(/<img src="art\/([\w-]+)\.jpg"/g,
    '<img srcset="art/thumbs/$1.webp" src="art/$1.jpg"'))
}
await sharp('art/attic-room.png').resize(900).webp({quality:80}).toFile(root+'/art/attic-room-small.webp')
await buildShare(root)
