import { copyFileSync, mkdirSync, rmSync } from 'node:fs'

// Test at the same subpath as GitHub Pages. Ship only the files below.
const root = 'dist/website'
rmSync(root, { recursive: true, force: true })
mkdirSync(root + '/art', { recursive: true })
for (const file of [
  'index.html', 'site.css', 'site.js',
  'art/circolab.png', 'art/indymedia.png', 'art/tree.webp', 'art/film.webp', 'art/ai1.webp', 'art/sea3.webp',
  'art/case.webp', 'art/finestra.jpg', 'art/barche.jpg', 'art/rete-aragoste.jpg'
]) copyFileSync(file, root + '/' + file)
