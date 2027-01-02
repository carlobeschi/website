const notes={
  "time": [
    "As AIs join in",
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
const reading={
 outcomes:[
  ['Measuring engineering effectiveness','performance.html'],
  ['How teams work together','move.html'],
  ['Organisational Transformation','transformation.html']
 ],
 time:[
  ['Sixteen things I saw change at Treatwell','software-and-ai.html'],
  ['The Motion · agents in conversation','humans-and-ai.html#a-room-with-two-seats'],
  ['The Second Room · changing your mind','humans-and-ai.html#the-second-room'],
  ['PairBench · agents writing code','humans-and-ai.html#a-room-with-a-keyboard']
 ]
}
const modal=document.querySelector('dialog')
document.querySelectorAll('button[data-note]').forEach(b=>b.onclick=()=>{
 const [tag,title,body]=notes[b.dataset.note]
 for(const [sel,txt] of [['small',tag],['h2',title],['p',body]]) modal.querySelector(sel).textContent=txt
 modal.setAttribute('aria-labelledby',title?'title':'body')
 modal.classList.toggle('question',!title)
 const box=modal.querySelector('div')
 box.replaceChildren()
 for(const [label,href] of reading[b.dataset.note] || []){
  const a=document.createElement('a')
  a.href=href
  a.textContent=label+' →'
  box.append(a)
 }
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
   const ax=Number(anchor.getAttribute('cx'))
   // Keep the dots the same distance from the shoreline as the islands scale.
   const cy=Number(anchor.dataset.base || anchor.getAttribute('cy'))
   anchor.dataset.base=cy
   const ay=260-(260-cy)*.295*signSky.offsetWidth/signSky.offsetHeight
   anchor.setAttribute('cy',ay)
   // In the stacked layout, pass left of Ways of Working, then right of Engineering Effectiveness.
   if(sign.dataset.note==='change' && matchMedia('(max-aspect-ratio:4/5) and (max-width:760px)').matches){
     return 'M'+x+' '+y+' H275 L290 114 L326 132 V160 L299 192 L'+ax+' '+ay
   }
   return 'M'+x+' '+y+' L'+((x+ax)/2)+' '+y+' L'+ax+' '+ay
 })
 signSky.querySelector('.poles path').setAttribute('d',lines.join(' '))
}
new ResizeObserver(placePoles).observe(signSky)
placePoles()
