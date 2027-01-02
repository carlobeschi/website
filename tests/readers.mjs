import { buildSlides } from './slides.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const base = 'https://carlobeschi.com/'
const url = path => new URL(path,base).href
const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')

// The five essays share a small vocabulary. Fail the build on new markup
// instead of silently dropping it from the text edition.
function transcribe(html,slug) {
  const body = html.split('<div class="end">')[0].split('<h1 tabindex="-1">')[1]
  const [title, prose] = body.split('</h1>')
  let number = 1
  const blocks = prose
    .replace(/<figcaption>([^<]+)<\/figcaption>/g,'*$1*\n\n')
    .replace('<p class="last">','<p>')
    .replace(/<div class="subtitle">([^<]+)<\/div>/g,'*$1*\n\n')
    .replace(/<div class="date">([^<]+)<\/div>/g,'**$1**\n\n')
    .replace(/<\/?(?:section|figure|aside|div)(?: [^>]*)?>/g,'')
    .replace(/<img [^>]+>|<\/?details[^>]*>|<\/ol>/g,'')
    .replace(/<a href="([^"]+)">([^<]+)<\/a>/g,(_,href,label) => '['+label+']('+new URL(href,url(slug+'.html')).href+')')
    .replace(/<\/?strong>/g,'**').replace(/<\/?em>/g,'*')
    .replace(/<ol[^>]*>|<li>/g, tag => {
      if (tag === '<li>') return (number++) + '. '
      number = Number(tag.match(/start="(\d+)"/)?.[1] || 1)
      return ''
    })
    .replace(/<h2[^>]*>|<summary>/g,'## ').replace(/<p>/g,'')
    .replace(/<\/(p|h2|li|summary)>/g,'\n\n')
    .replace(/\n{3,}/g,'\n\n').replaceAll('&amp;','&').trim()
  assert(!/<\/?[a-z]/i.test(blocks), 'Unrecognised markup in '+title)
  return {title, blocks}
}

export function buildReaders(root) {
  const read = file => readFileSync(root+'/'+file,'utf8')
  const save = (file,data) => writeFileSync(root+'/'+file,data)
  const home = read('index.html')
  assert.equal(home,read('me.html'))
  const profile = JSON.parse(home.match(/application\/ld\+json">([\s\S]+?)<\/script>/)[1])
  assert.equal(profile.mainEntity.url,base)
  const descriptions = {
    performance:'How I use a sixteen-dimension framework with engineering managers.',
    move:'How we work with one priority per team at Treatwell, and what happens between teams.',
    transformation:'Four lessons on leading organisational change, from starting small to knowing when to turn the volume down.',
    'software-and-ai':'What I observed while leading AI adoption in Product Engineering at Treatwell.',
    'humans-and-ai':'What happens when AI agents debate, inherit a house, brainstorm or write code together?'
  }
  const links = [], essays = []
  let essayWords = 0
  for(const [slug,description] of Object.entries(descriptions)){
    const {title,blocks} = transcribe(read(slug+'.html'),slug)
    // Count the text edition, including titles and captions, excluding bylines and link destinations.
    const text = (title+' '+blocks).replace(/\[([^\]]+)\]\([^)]+\)/g,'$1')
    essayWords += text.match(/[\p{L}\p{N}_]+(?:[’'-][\p{L}\p{N}_]+)*/gu).length
    assert(profile.hasPart.some(item=>item.headline===title && item.url===url(slug+'.html')))
    save(slug+'.md','# '+title+'\n\nBy Carlo Beschi · [Illustrated version]('+url(slug+'.html')+')\n\n'+blocks+'\n')
    links.push(`<li><a href="${slug}.html">${escape(title)}</a><a href="${slug}.md" aria-label=".md · Markdown · ${escape(title)}">.md</a></li>`)
    essays.push('- ['+title+']('+url(slug+'.md')+'): '+description)
  }
  const homeLine = home.match(/<p class="fragment"[^>]*>(.*?)<\/p>/)[1].replace(/<[^>]*>/g,'')
  save('work.html',read('work.html').replace('{{essayWords}}',essayWords.toLocaleString('en-GB')))
  const heading = read('work.html').match(/<h1 class="focus-title">(.+?)<\/h1>/)[1].replace(/<\/?span>/g,'')
  save('machines.html',read('machines.html').replace('<!-- home line -->',()=>homeLine)
    .replace('<!-- essays -->',()=>links.join('\n')))

  // The TV enhances the static list from the same records.
  let page = read('talks.html')
  const rows = JSON.parse(page.match(/entries=(\[[\s\S]*?\n\])\s*const channel/)[1])
  buildSlides(root, rows)
  rows.sort((a,b)=>Number(b[4])-Number(a[4]))
  const selected = rows.filter(row=>row[4]).length
  const list = rows.map(([year,title,venue,media,,,note,lang="en"]) => {
    const refs = Object.entries(media).map(([label,href]) =>
      '<a href="'+escape(href)+'">'+escape(label)+'</a>')
    return '<li><time>'+year+'</time> · <strong>'+escape(title)+'</strong> — '+escape(venue)+' '+refs.join(' · ')+(note?'<p lang="'+escape(lang)+'">'+escape(note)+'</p>':'')+'</li>'
  })
  const slot = '<div id="rows"></div>'
  assert(page.includes(slot))
  page = page.replace(slot, () => '<div id="rows"><ol>\n'+list.slice(0,selected).join('\n')+'\n</ol><h2 class="more">More talks, interviews &amp; podcasts</h2><ol>\n'+list.slice(selected).join('\n')+'\n</ol></div>')
  page = page.replace('<h1></h1>', '<h1>Talks, interviews and podcasts</h1>')
    .replace('<section id=index>', '<noscript><style>.hero,.cable{display:none}#rows li{margin:1em 0;line-height:1.55}#rows a{text-decoration:underline}</style></noscript><section id=index>')
  save('talks.html',page)
  const talks = rows.map(([year,title,venue,media,,,note]) => {
    const refs = Object.entries(media).map(([label,href]) => '['+label+']('+url(href)+')')
    return '- '+[year,title,venue,...refs].join(' · ')+(note?' — '+note:'')
  })
  save('talks.md','# Carlo Beschi — talks, interviews and podcasts\n\n'+talks.slice(0,selected).join('\n')+'\n\n## More talks, interviews and podcasts\n\n'+talks.slice(selected).join('\n')+'\n')
  const sources = read('humans-and-ai.html')
  const secondRoom = sources.match(/href="([^"]+)">The Second Room</)[1]
  const brainstorm = sources.match(/href="([^"]+)">Play, watch, run/)[1]
  const pair = sources.match(/href="([^"]+)">PairBench</)[1]
  const motion = sources.match(/href="([^"]+)">The Motion</)[1]
  const cv = read('cv.html')
  const original = cv.match(/href="([^"]+)">The heart is not flat</)[1]
  const challenge = cv.match(/href="([^"]+)">runner-up in The Pragmatic Engineer/)[1]
  save('llms.txt',`# Carlo Beschi

> ${homeLine} At Treatwell, I lead AI adoption across a 160-person Product Engineering organisation, reporting to the CTO. I also run independent experiments with AI agents.

## Start here

- [Work](${url('work.html')}): ${heading}.
- [Contacts](${url('contacts.html')}): Email and LinkedIn.
- [CV](${url('cv.html')}): Roles, dates and scope. [Download the CV (PDF)](${url('Carlo-Beschi-CV.pdf')}).
- [Release notes](${url('releases.html')}): Changes to the site, test results and performance measurements.
- [Personal site](${url('')}): From Brescia to London by way of Bologna and Fortaleza.
- [Talks, interviews and podcasts](${url('talks.md')}): ${rows.length} contributions, with links to recordings and slides where available.

## Engineering and organisational change

- [The Path to High Performance](${url('performance.html#the-path-to-high-performance')}): A framework I developed for engineering managers, including the difference between flow of work and flow of value.
- [Move](${url('move.html')}): Martijn Hazelaar brought Move to Treatwell. I helped teams adopt it.
- [AI adoption](${url('software-and-ai.html')}): I brought together AI ambassadors and organised three internal conferences. The longer essay, [The heart is not flat](${original}), was a [runner-up in The Pragmatic Engineer’s Essay Challenge](${challenge}).

## Essays

${essays.join('\n')}

## Independent projects

- [PairBench](${pair}): Two ways of pairing coding agents on 71 problems. After we corrected the grading errors, both approaches scored 117 out of 142.
- [The Second Room](${secondRoom}): Two agents inherit a house and have seven days to agree on what to do with it.
- [agent-brainstorm](${brainstorm}): Compare ideas before you see which agent suggested each one.
- [The Motion](${motion}): Debates between agents from different labs.
`)
}
