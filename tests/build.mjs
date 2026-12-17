import { copyFileSync, mkdirSync, rmSync } from 'node:fs'

// Test at the same subpath as GitHub Pages. Ship only the files below.
const root = 'dist/website'
rmSync(root, { recursive: true, force: true })
mkdirSync(root + '/art', { recursive: true })
for (const file of [
  'index.html', 'site.css', 'site.js',
  'art/caboclo-roceiro.pdf', 'art/patativa-pt.pdf',
  'art/tree.webp', 'art/film.webp',
  'art/camera.jpg', 'art/mug.jpg', 'art/flowers.jpg', 'art/firefox.jpg', 'art/balloons.jpg', 'art/smile.jpg', 'art/lab.jpg', 'art/summit.jpg', 'art/hammock.jpg', 'art/beach.jpg', 'art/workshop.jpg', 'art/wordcamp.jpg', 'art/london.jpg'
]) copyFileSync(file, root + '/' + file)
