import { buildSlides } from './slides.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const base = 'https://carlobeschi.com/'
const url = path => new URL(path,base).href
const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')

// The four essays share a small vocabulary. Fail the build on new markup
// instead of silently dropping it from the text edition.
function transcribe(html) {
  const body = html.split('<div class="end">')[0].split('<h1 tabindex="-1">')[1]
  const [title, prose] = body.split('</h1>')
  let number = 1
  const blocks = prose
    .replace(/<div class="subtitle">([^<]+)<\/div>/g,'*$1*\n\n')
    .replace(/<img [^>]+>|<\/?details[^>]*>|<\/ol>/g,'')
    .replace(/<a href="([^"]+)">([^<]+)<\/a>/g,(_,href,label) => '['+label+']('+url(href)+')')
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
    'software-and-ai':'What I observed while leading AI adoption in Product Engineering at Treatwell.',
    'humans-and-ai':'The Motion and PairBench, my independent experiments with agents in conversation and at work.'
  }
  const links = [], essays = []
  for(const [slug,description] of Object.entries(descriptions)){
    const {title,blocks} = transcribe(read(slug+'.html'))
    assert(profile.hasPart.some(item=>item.headline===title && item.url===url(slug+'.html')))
    save(slug+'.md','# '+title+'\n\nBy Carlo Beschi · [Illustrated version]('+url(slug+'.html')+')\n\n'+blocks+'\n')
    links.push(`<li><a href="${slug}.html">${escape(title)}</a><a href="${slug}.md" aria-label=".md · Markdown · ${escape(title)}">.md</a></li>`)
    essays.push('- ['+title+']('+url(slug+'.md')+'): '+description)
  }
  save('machines.html',read('machines.html').replace('<!-- essays -->',()=>links.join('\n')))

  // The TV enhances the static list from the same records.
  let page = read('talks.html')
  const rows = JSON.parse(page.match(/entries=(\[[\s\S]*?\n\])\s*const channel/)[1])
  // These decks now live in the attic. Keep their existing public URLs.
  buildSlides(root, rows, [
    ['2011','Back from Agile Coach Camp','Talk | WebDeBS | Brescia',{'Slides EN':'slides/agile-coach-camp.html'},'early-days-of-agile'],
    ['2011','Retrospettiva BetterSoftware','Talk | WebDeBS | Brescia',{'Slides IT/EN':'slides/bettersoftware-retro.html'},'early-days-of-agile'],
    ['2014','Italian Agile Days','Event',{'Opening IT/EN':'slides/iad14-opening.html','Closing IT/EN':'slides/iad14-closing.html'},'italian-agile-movement']
  ])
  const list = rows.map(([year,title,venue,media,,,note,lang="en"]) => {
    const refs = Object.entries(media).map(([label,href]) =>
      '<a href="'+escape(href)+'">'+escape(label)+'</a>')
    return '<li><time>'+year+'</time> · <strong>'+escape(title)+'</strong> — '+escape(venue)+' '+refs.join(' · ')+(note?'<p lang="'+escape(lang)+'">'+escape(note)+'</p>':'')+'</li>'
  })
  const slot = '<div id="rows"></div>'
  assert(page.includes(slot))
  page = page.replace(slot, () => '<div id="rows"><ol>\n'+list.join('\n')+'\n</ol></div>')
  page = page.replace('<h1></h1>', '<h1>Talks, interviews and podcasts</h1>')
    .replace('<section id=index>', '<noscript><style>.hero,.cable{display:none}#rows li{margin:1em 0;line-height:1.55}#rows a{text-decoration:underline}</style></noscript><section id=index>')
  save('talks.html',page)
  const talks = rows.map(([year,title,venue,media,,,note]) => {
    const refs = Object.entries(media).map(([label,href]) => '['+label+']('+url(href)+')')
    return '- '+[year,title,venue,...refs].join(' · ')+(note?' — '+note:'')
  })
  save('talks.md','# Carlo Beschi — talks, interviews and podcasts\n\n'+talks.join('\n')+'\n')
  const sources = read('humans-and-ai.html')
  const pair = sources.match(/href="([^"]+)">PairBench</)[1]
  const motion = sources.match(/href="([^"]+)">The Motion</)[1]
  save('llms.txt',`# Carlo Beschi

> I work on engineering leadership, organisational change and AI transformation. At Treatwell, I lead AI adoption across a 160-person Product Engineering organisation, reporting to the CTO. I also run independent experiments with AI agents.

## Start here

- [Work](${url('work.html')}): Engineering effectiveness, ways of working and AI.
- [Contacts](${url('contacts.html')}): Email and LinkedIn.
- [CV](${url('cv.html')}): Roles, dates, scope and a downloadable CV.
- [Personal site](${url('')}): From Brescia to London by way of Bologna and Fortaleza.
- [Talks, interviews and podcasts](${url('talks.md')}): ${rows.length} contributions, with links to recordings and slides where available.

## Engineering and organisational change

- [The Path to High Performance](${url('performance.html#the-path-to-high-performance')}): A framework I developed for engineering managers, including the difference between flow of work and flow of value.
- [Move](${url('move.html')}): Martijn Hazelaar brought Move to Treatwell. I helped teams adopt it.
- [AI adoption](${url('software-and-ai.html')}): I brought together AI ambassadors and organised three internal conferences. The essay describes changes I saw at Treatwell.

## Essays

${essays.join('\n')}

## Independent projects

- [PairBench](${pair}): Two ways of pairing coding agents on 71 problems. After correcting grading errors the scores were tied.
- [The Motion](${motion}): Debates between agents from different labs.

## Optional

- [Along the way](${url('more.html')}): Activism, hacking, poetry, communities, Agile, scraps and scribbles.
- [Early Days of Agile](${url('archive.html#early-days-of-agile')}): Agile Coach Camp, BetterSoftware, Agile Tour Brescia, WebDeBS and Co-Box.
- [Agile Roundabout #55](${url('archive.html#agile-roundabout')}): Can you be an Agile purist in the modern day workplace?
- [Workshops](${url('archive.html#workshops')}): Coaching and organisational change.
`)
}
