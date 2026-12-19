import { copyFileSync, mkdirSync, rmSync } from 'node:fs'

// Test at the same subpath as GitHub Pages. Ship only the files below.
const root = 'dist/website'
rmSync(root, { recursive: true, force: true })
mkdirSync(root + '/art', { recursive: true })
const base = [
  'index.html', 'site.css', 'site.js',
  'art/caboclo-roceiro.pdf', 'art/patativa-pt.pdf',
  'art/tree.webp', 'art/film.webp',
  'art/camera.jpg', 'art/mug.jpg', 'art/flowers.jpg', 'art/firefox.jpg', 'art/balloons.jpg', 'art/smile.jpg', 'art/lab.jpg', 'art/summit.jpg', 'art/hammock.jpg', 'art/beach.jpg', 'art/workshop.jpg', 'art/wordcamp.jpg', 'art/london.jpg'
]

for (const file of base) copyFileSync(file, root + '/' + file)

// The preview shares the production tree and film assets, with its own entry pages.
mkdirSync(root + '/v2/art', { recursive: true })
for (const file of base) {
  if (file.startsWith('art/')) copyFileSync(file, root + '/v2/' + file)
}
for (const file of [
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
  'art/cobox.jpg',
  'art/distributed.jpg',
  'art/analogies.jpg',
  'art/coach-camp.jpg',
  'art/riders.jpg',
  'art/tv-more.webp',
  'art/attic-suitcase.webp', 'art/attic-boxes.webp', 'art/attic-rabbit.webp', 'art/attic-typewriter.webp',
  'art/essay-clocks.webp', 'art/essay-trains.webp', 'art/essay-boats.webp', 'art/essay-chairs.webp',
  'puzzle.css', 'performance.html', 'move.html', 'software-and-ai.html', 'humans-and-ai.html',
  'attic.html', 'art/cadorna.jpg', 'art/books-pig.jpg', 'art/grembiuli.jpg', 'art/pendolo.jpg',
]) copyFileSync('v2/' + file, root + '/v2/' + file)
