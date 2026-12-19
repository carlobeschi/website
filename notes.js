const notes={
  "experiments": [
    "As AI joins in",
    "Two programmers, both machines.",
    "Would two AI agents working together write better code than one? I compared them on 71 problems. The results were inconclusive.",
    "Read the study",
    "https://github.com/carlobeschi/agents-pairing-research/blob/main/report/PairBench-v1.0.md"
  ],
  "dora": [
    "Engineering effectiveness",
    "How do we know we’re getting better?",
    "A talk I gave at Agile Cambridge in 2023 about using DORA metrics to improve how we build software.",
    "See the slides",
    "https://agilecambridge.net/sites/default/files/resources/Agile%20Cambridge%202023%20%20-%20Improving%20Engineering%20Performance%2C%20the%20DORA%20way%20%20%281%29.pdf"
  ],
  "time": [
    "As AI joins in",
    "Time saved. Whose time?",
    "Imagine two teams working on the same change. With AI, one finishes in an afternoon. The other still thinks they have a week to talk. When writing software takes less time, what happens to the conversations we used to have while we were writing it?"
  ],
  "outcomes": [
    "Engineering effectiveness",
    "We shipped it. Did it help?",
    "Imagine a team that cuts the time it takes to ship a feature in half. Lovely. Now imagine the customer still needs twenty minutes and a phone call to do the thing the feature was meant to help with. Which clock are we watching?"
  ]
,
boat:['','','Both islands keep bringing me back to the same question. How do people build technology together, and how does that technology change the way they work together?']}
const modal=document.querySelector('dialog')
document.querySelectorAll('button[data-note]').forEach(b=>b.onclick=()=>{
 const [tag,title,body,label,url]=notes[b.dataset.note]
 for(const [sel,txt] of [['small',tag],['h2',title],['p',body]]) modal.querySelector(sel).textContent=txt
 modal.setAttribute('aria-labelledby',title?'title':'body')
 modal.classList.toggle('question',!title)
 const box=modal.querySelector('div')
 box.replaceChildren()
 if(url){const a=document.createElement('a');a.href=url;a.textContent=label+' ↗';a.target='_blank';a.rel='noopener noreferrer';box.append(a)}
 modal.showModal()
})
modal.onclick=e=>{if(e.target===modal&&!modal.matches(':hover'))modal.close()}
if(new URLSearchParams(location.search).has('sun')){
 document.querySelector('.east img').src='art/ai1.webp'
 document.querySelector('.east').style.setProperty('--trim','-5.3%')
 document.querySelector('.west img').src='art/sea3.webp'
 document.querySelector('.west').style.setProperty('--trim','-10.1%')
}

const signSky=document.querySelector('.sky')
function placePoles(){
 if(!signSky.offsetWidth)return
 const lines=[...signSky.querySelectorAll('.sign')].map((sign,i)=>{
   const x=1000*sign.offsetLeft/signSky.offsetWidth
   const y=260*sign.offsetTop/signSky.offsetHeight
   const anchor=signSky.querySelectorAll('.poles circle')[i]
   const ax=Number(anchor.getAttribute('cx')),ay=Number(anchor.getAttribute('cy'))
   return 'M'+x+' '+y+' L'+((x+ax)/2)+' '+y+' L'+ax+' '+ay
 })
 signSky.querySelector('.poles path').setAttribute('d',lines.join(' '))
}
new ResizeObserver(placePoles).observe(signSky)
placePoles()
