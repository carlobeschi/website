import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'

export function checkReaders(root) {
  const read = file => readFileSync(root+'/'+file,'utf8')
  const base = 'https://carlobeschi.com/'
  const home = read('index.html'), agents = read('machines.html'), guide = read('llms.txt')
  assert(home.includes('href="machines.html"'))
  for (const page of [home,agents]) assert(page.includes('type="text/plain" href="llms.txt"'))
  for (const path of ['work.html','contacts.html','cv.html','talks.md','releases.html']) {
    assert(agents.includes('href="'+path+'"') && guide.includes(']('+base+path+')'), 'Missing reader destination: '+path)
  }
  const line = home.match(/<p class="fragment"[^>]*>(.*?)<\/p>/)[1].replace(/<[^>]*>/g,'')
  assert(agents.includes(line) && guide.includes(line), 'Refresh the introduction for AI readers')
  const workTitle = read('work.html').match(/<h1[^>]*>(.*?)<\/h1>/)[1].replace(/<[^>]*>/g,'')
  assert(guide.includes(workTitle), 'Refresh the Work heading in llms.txt')
  assert(guide.includes(']('+base+'Carlo-Beschi-CV.pdf)') && read('cv.html').includes('href="Carlo-Beschi-CV.pdf"'))
  for (const name of ['The Motion','The Second Room','agent-brainstorm','PairBench']) {
    assert(guide.includes('['+name+']('), 'Missing experiment in llms.txt: '+name)
  }
  // Keep More reachable by direct URL and legacy bookmarks only.
  assert(read('more.html').includes('<meta name="robots" content="noindex">'))
  for (const file of readdirSync(root)) {
    if (!/\.(html|txt|md)$/.test(file) || ['attic.html','more.html'].includes(file)) continue
    assert(!read(file).includes('more.html'), 'Unexpected More link in '+file)
  }
  const signs = [...read('work.html').matchAll(/<a class="sign"[^>]+href="([^"]+)"/g)].map(m=>m[1])
  const profile = JSON.parse(home.match(/application\/ld\+json">([\s\S]+?)<\/script>/)[1])
  assert.deepEqual(signs.slice().sort(),profile.hasPart.map(item=>new URL(item.url).pathname.slice(1)).sort())
  const files = ['llms.txt','talks.md']
  for (const html of signs) {
    const md = html.replace(/\.html$/,'.md')
    const subtitle = read(html).match(/<div class="subtitle">([^<]+)</)?.[1]
    assert(subtitle && read(md).includes('*'+subtitle.replaceAll('&amp;','&')+'*'), 'Missing subtitle: '+html)
    for(const path of [html,md]) assert(agents.includes('href="'+path+'"'), 'Missing essay: '+path)
    assert(guide.includes(']('+base+md+')'), 'Missing in llms.txt: '+md)
    files.push(md)
  }
  const talks = read('talks.md').split('\n').filter(line=>line.startsWith('- '))
  const listed = [...read('talks.html').matchAll(/<li><time>([^<]+)<\/time> · <strong>([^<]+)<\/strong>/g)]
  assert(listed.length && listed.length === talks.length && guide.includes(talks.length+' contributions'))
  for (const [,year,title] of listed) {
    assert(talks.some(line=>line.startsWith('- '+year+' · '+title.replaceAll('&amp;','&').replaceAll('&quot;','"')+' · ')),title)
  }
  function checkLink(href,from) {
    const link = new URL(href,base)
    if (link.origin !== new URL(base).origin) return
    const path = decodeURIComponent(link.pathname.slice(1)) || 'index.html'
    assert(statSync(root+'/'+path,{throwIfNoEntry:false})?.size, from+' links to missing '+path)
    if (link.hash && path.endsWith('.html')) {
      const id = decodeURIComponent(link.hash.slice(1))
      assert(read(path).match(/\bid="[^"]+"|\bid=[^ >]+/g)?.some(attr=>attr==='id="'+id+'"' || attr==='id='+id),from+' links to missing '+href)
    }
  }
  for (const [,href] of agents.matchAll(/(?:href|src)="([^"]+)"/g)) checkLink(href,'machines.html')
  for (const file of files) {
    for (const [,href] of read(file).matchAll(/\]\(([^)]+)\)/g)) {
      assert(URL.canParse(href),file+' needs absolute URL: '+href)
      checkLink(href,file)
    }
  }
}
