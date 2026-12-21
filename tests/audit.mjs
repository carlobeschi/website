import { chromium } from 'playwright'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'

const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js')
const browser = await chromium.launch()
const issues = new Set()
const pages = ['index','now','contacts','more','attic','cv','machines','performance','move','software-and-ai','humans-and-ai']
try {
  for (const width of [1280,320]) {
    const page = await browser.newPage({viewport:{width,height:width===320?640:850}, reducedMotion:'reduce'})
    page.on('pageerror', e=>issues.add(e.message))
    page.on('response', r=>{if(r.status()>=400 && r.url().startsWith('http://127.0.0.1')) issues.add(r.url())})
    for (const slug of pages) {
      await page.goto('http://127.0.0.1:4174/website/'+slug+'.html'+(slug==='more'?'?tv=photo':''))
      await page.addScriptTag({path:axe})
      await page.keyboard.press('Tab')
      const result = await page.evaluate(async()=>{
        const {violations} = await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']}})
        return {
          violations:violations.map(v=>[v.id,v.impact,v.nodes.map(n=>n.target.join(' ')),v.nodes[0].failureSummary]),
          overflow:document.documentElement.scrollWidth-innerWidth,
          first:document.activeElement.tagName,
          kb:Math.round(performance.getEntriesByType('resource').reduce((n,r)=>n+r.encodedBodySize,0)/1024)
        }
      })
      console.log('CHECK',slug,width,result.kb+'KB',result.first,result.overflow)
      if(result.overflow>1) issues.add(slug+' overflow '+result.overflow)
      for(const [id,impact,nodes,reason] of result.violations) {
        console.log('AXE',slug,width,id,impact,nodes.slice(0,5).join(', '),reason.replace(/\s+/g,' '))
        if(['serious','critical'].includes(impact))issues.add(slug+' '+id)
      }
    }
    await page.close()
  }
} finally {
  await browser.close()
}
assert.deepEqual([...issues],[])
