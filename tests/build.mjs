import { buildReaders } from './readers.mjs'
import { copyFileSync, mkdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs'

// Test at the same subpath as GitHub Pages. Ship only the files below.
const root = 'dist/website'
rmSync(root, { recursive: true, force: true })
mkdirSync(root + '/art', { recursive: true })
const files = [
  'art/caboclo-roceiro.pdf', 'art/patativa-pt.pdf',
  'art/tree.webp', 'art/film.webp',
  'art/camera.jpg', 'art/mug.jpg', 'art/flowers.jpg', 'art/firefox.jpg', 'art/balloons.jpg', 'art/smile.jpg', 'art/lab.jpg', 'art/summit.jpg', 'art/hammock.jpg', 'art/beach.jpg', 'art/workshop.jpg', 'art/we-win-together.jpg', 'art/wordcamp.jpg', 'art/london.jpg',
  'machines.html', 'cv.html', 'Carlo-Beschi-CV.pdf',
  'index.html', 'now.html', 'more.html', 'pages.css', 'me.html',
  'site.css', 'site.js', 'islands.css', 'notes.js', 'life.js', 'tide.js', 'develop.js',
  'art/ai0.webp', 'art/ai1.webp', 'art/sea0.webp', 'art/sea3.webp',
  'art/20131207-copertina-scrum.webp',
  'art/20170510_145911.webp',
  'art/20170615_121431.webp',
  'art/DSC04430.webp',
  'art/awa-feedback.webp',
  'art/who-agile.jpg',
  'art/polimi.jpg',
  'art/roundabout.jpg',
  'art/bryce.jpg',
  'art/agile-delivery.jpg',
  'art/dora-cover.jpg', 'art/cobox.jpg',
  'art/distributed.jpg',
  'art/analogies.jpg',
  'art/coach-camp.jpg',
  'art/riders.jpg',
  'art/tv-more.webp',
  'art/attic-suitcase.webp', 'art/attic-boxes.webp', 'art/attic-rabbit.webp', 'art/attic-typewriter.webp',
  'art/essay-clocks.webp', 'art/essay-trains.webp', 'art/essay-boats.webp', 'art/essay-chairs.webp',
  'puzzle.css', 'performance.html', 'move.html', 'software-and-ai.html', 'humans-and-ai.html',
  'attic.html', 'art/kindness.webp', 'art/resolutions-2023-1.webp', 'art/resolutions-2023-2.webp', 'art/cadorna.jpg', 'art/books-pig.jpg', 'art/grembiuli.jpg', 'art/pendolo.jpg',
]

mkdirSync(root + '/v2', { recursive: true })
for (const file of files) {
  copyFileSync(file, root + '/' + file)
  if (!file.endsWith('.html')) continue
  const robots = '<meta name="robots" content="noindex">'
  if (!readFileSync(file, 'utf8').includes(robots)) throw new Error('Missing noindex in ' + file)

  // Preserve old bookmarks, including query parameters and story anchors.
  const target = file === 'index.html' ? '../' : '../' + file
  writeFileSync(root + '/v2/' + file, `<!doctype html>
<html lang="en"><meta charset="utf-8">
${robots}
<title>Carlo Beschi</title>
<script>location.replace('${target}' + location.search + location.hash)</script>
<noscript><meta http-equiv="refresh" content="0;url=${target}"></noscript>
<a href="${target}">Continue to Carlo Beschi</a></html>
`)
}
buildReaders(root)
