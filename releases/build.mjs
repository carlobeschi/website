import { readFileSync,writeFileSync } from 'node:fs'
const repo='https://github.com/carlobeschi/website'
const notes=[
 ['0.18.0','1 Jan 2027','Minor','A little channel hopping','I picked four short excerpts for the TV. You can hear me talk about feelings and AI, listen to a podcast with illustrated slides, check my predictions for agile coaching in 2025 and watch me give Chris feedback in a terrible hurry.','talks.html','Speaking',73,53148691180],
 ['0.17.0','30 Dec 2026','Minor','From Casa.it to Treatwell','A fifth flag on Work leads to five stories about organisational change. I also revisited the stories on Home, picked four talks for the top of the list and updated my two-page CV.','transformation.html','Organisational Transformation',71],
 ['0.16.2','30 Dec 2026','Patch','One TV, four channels','Speaking has a smaller TV that changes colour with each channel. The list starts higher up the page. The PDF of my CV now comes straight from the web version.','talks.html','Speaking'],
 ['0.16.1','28 Dec 2026','Patch','A way back to the tree','The PDF of my CV now links back here. The guide for AI readers picks up the opening line from Home and the title from Work whenever they change.','machines.html','Guide for AI readers'],
 ['0.16.0','28 Dec 2026','Minor','One question, two islands','I rewrote the stories in the tree, from Indymedia to AI at Treatwell. The photographs have a year and a country. Over on Work, one heading spans both islands.','work.html','Work',57,52332406119],
 ['0.15.2','24 Dec 2026','Patch','Reading along','You can turn on English captions for the opening keynote. I also made links in the essays easier to tap.','talks.html','Talks',52],
 ['0.15.1','24 Dec 2026','Patch','Picking up the conversation','The AI story in the tree now leads straight to sixteen things I saw change at Treatwell. If we ran out of time after a talk, there’s a way to pick up the conversation. Poetry is welcome too.','contacts.html','Contacts',51,51588785606],
 ['0.15.0','24 Dec 2026','Minor','Twelve at a time','I picked 24 photographs for the two strips on the home page. You get twelve at a time, from the station in Brescia to a toothbrush and a copy of Accelerate. They stay put while you look around.','./','Home',50,51555032008],
 ['0.14.0','23 Dec 2026','Minor','Keeping track','How much does this site weigh? How long do the tests take? I’ve started keeping the numbers alongside the changes, with a link to the run behind each measurement.','#method','How I count'],
 ['0.13.1','23 Dec 2026','Patch','Thirty-four seconds of feedback','The third TV channel used to start five seconds into an hour-long recording. Now it plays one thought about receiving feedback in public. The whole conversation with Chris Toby is still there if you want it.','talks.html?channel=3','Watch the clip',47,51380514686],
 ['0.13.0','23 Dec 2026','Minor','I still tinker.','My CV now takes a small detour after Treatwell. You can follow the experiments, look at the code and see what happened when we compared two ways of pairing AI agents.','cv.html#humans-and-ai','Read the CV',46,51366722873],
 ['0.12.1','23 Dec 2026','Patch','A change of type','I tried three menus and kept Georgia. The current page leans a little. Dates and other small details still use Menlo.','./','See the menu',45,51364331736],
 ['0.12.0','23 Dec 2026','Minor','Out of the attic','A river turns into railway tracks. Six stories sit alongside it. I wanted a way to wander through things I care about without putting them in chronological order.',null,null,43],
 ['0.11','17 Dec 2026','First tag','One page','The first version was a single page with credits.','https://github.com/carlobeschi/website/tree/v0.11','Browse the original']
]
const data=JSON.parse(readFileSync('releases/metrics.json','utf8'))
const labels={index:'Home',work:'Work',talks:'Talks',more:'More','humans-and-ai':'Humans &amp; AIs'}
function results(id,open){
 const m=data.find(d=>d.run===id)
 if(!m)throw Error('Missing measurements for '+id)
 const [c,w]=m.suites
 const previous=data[data.indexOf(m)+1]
 const delta=previous ? ' ('+ (m.bytes-previous.bytes).toLocaleString('en-GB',{signDisplay:'always'})+' B since the previous sample)' : ''
 const rows=Object.entries(labels).map(([key,name])=>{
   const [perf,access,lcp]=m.pages[key]
   return `<tr><th scope="row">${key==='more'?name:`<a href="${key}.html">${name}</a>`}</th><td>${lcp.toFixed(1)} s</td><td>${perf}</td><td>${access}</td></tr>`
 }).join('')
 return `<details ${open?'open':''}><summary>Under the hood · ${(m.bytes/1e6).toFixed(2)} MB · ${m.cases} tests</summary>
 <table><caption>Mobile lab sample · Lighthouse</caption><thead><tr><th>Page</th><th>LCP</th><th>Perf.</th><th>A11y</th></tr></thead><tbody>${rows}</tbody></table>
 <p class="fine">LCP measures when the largest visible element appears. Performance and accessibility are automated scores out of 100.</p>
 <p>${c[0]+w[0]} checks passed, ${c[1]+w[1]} skipped. Chromium took ${c[2]} s and WebKit ${w[2]} s, running in parallel.</p>
 <p class="fine">${m.bytes.toLocaleString('en-GB')} bytes in the build${delta} · <a href="${repo}/actions/runs/${id}">View test run ↗</a></p></details>`
}
export function buildReleases(root){
 const versions=notes.map(([version])=>version)
 if(new Set(versions).size!==versions.length)throw Error('Duplicate release version')
 const runs=notes.map(note=>note[8]).filter(Boolean)
 if(JSON.stringify(runs)!==JSON.stringify(data.map(m=>m.run)))throw Error('Keep measurements in release order')
 for(const {cases,suites,bytes,pages} of data){
   if(!Number.isInteger(cases)||cases<1||!(bytes>0)||suites.length!==2 ||
      suites.some(([pass,skip,time],i)=>pass+skip!==cases*(i===0?2:1)||!(time>0)) ||
      Object.keys(labels).some(key=>{
        const [perf,access,lcp]=pages[key]||[]
        return ![perf,access].every(n=>Number.isInteger(n)&&n>=0&&n<=100)||!(lcp>0)
      }))throw Error('Review release metrics before publishing')
 }
 const header=readFileSync('cv.html','utf8').match(/<header class="site-header">.*?<\/header>/)[0]
 const articles=notes.map(([version,date,kind,title,body,path,link,pr,id])=>`
 <article id="v${version}"><div class="stamp"><a href="#v${version}">v${version}</a><br>${date}<br><i>${kind}</i></div>
 <div><h2>${title}</h2><p>${body}</p><p>${path?`<a href="${path}">${link} →</a>`:''} ${pr?`<a class="pr" href="${repo}/pull/${pr}">#${pr}</a>`:''}</p>
 ${id?results(id,id===runs[0]):''}</div></article>`).join('')
 const html=readFileSync('releases/template.html','utf8').replace('<!-- header -->',header).replace('<!-- notes -->',articles)
 writeFileSync(root+'/releases.html',html)
}
