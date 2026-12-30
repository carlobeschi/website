// Local launch rehearsal only. Never write into the Pages upload directory.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const slugs = ['index','work','talks','contacts','more','cv','performance','move','transformation','software-and-ai','humans-and-ai','releases']
const links = slugs.map(slug => {
  const html = readFileSync('dist/website/'+slug+'.html','utf8')
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
  assert.equal(canonical,'https://carlobeschi.com/'+(slug==='index'?'':slug+'.html'))
  return '  <url><loc>'+canonical+'</loc></url>'
})
writeFileSync('dist/sitemap-preview.xml',[
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...links,'</urlset>',''
].join('\n'))
