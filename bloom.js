;(()=>{
 const trigger=document.querySelector('#scene button[aria-label="Brazil"]')
 if(!trigger)return
 const pieces=[
  ['beach','A blue boat','Brazil · 2005',-10],
  ['caboclo-roceiro','Caboclo roceiro','Patativa do Assaré · Português / Italiano',-5],
  ['patativa-pt','Pro modi de traduzir Patativa','Carlo Beschi · Português',6],
  ['camera','In the mirror','Brazil · 2004',9]
 ]
 const box=document.createElement('dialog')
 box.id='bloom'
 box.setAttribute('aria-label','Brazil, mid-2000s')
 box.innerHTML=`<div class="garden">
 <div class="trunk ink brazil" aria-hidden="true"><div class="cut rust"></div><div class="parcel">Brazil</div>
 <svg viewBox="0 0 1000 500"><g fill="#bf6735" stroke="#663822" stroke-width="1.4">
 <path class="lid" d="M352 359L505 351 538 325 382 328Z" fill="#743e24"/>
 <path class="flap" d="M352 359L310 338 278 367 320 391Z"/>
 <path class="flap" d="M505 351L540 327 575 354 548 374Z"/>
 </g></svg></div>
 <svg class="stalks" aria-hidden="true"></svg>
 <button class="shut" autofocus aria-label="Close Brazil">×</button>
 </div>`
 const garden=box.firstElementChild, trunk=garden.firstElementChild, svg=box.querySelector('.stalks')
 const reader=document.createElement('dialog')
 reader.id='bloom-reader'
 reader.setAttribute('aria-labelledby','piece-title')
 document.body.append(box,reader)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const petals=pieces.map(([file,title,byline,angle],i)=>{
  const doc=file==='caboclo-roceiro'||file==='patativa-pt'
  const button=document.createElement('button')
  button.className='petal'+(doc?' manuscript':'')
  button.style.setProperty('--tilt',angle+'deg')
  button.setAttribute('aria-haspopup','dialog')
  const src='art/'+file+(doc?'-bloom':'')+'.jpg'
  button.innerHTML=`<img alt="" src="${src}"><span>${title}</span>`
  button.onclick=()=>{
   const copy=doc?document.querySelectorAll('#poetry p')[i===1?1:0]?.outerHTML||'':''
   reader.innerHTML=`<button class="shut" aria-label="Close" autofocus>×</button>
    <img src="${src}" alt="${doc?'':document.querySelector('img[src="'+src+'"]').alt}">
    <section><h2 id="piece-title">${title}</h2><small>${byline}</small>${copy}
    ${doc?'<a href="art/'+file+'.pdf" target="_blank" rel="noopener">Read the '+(i===1?'poem':'essay')+' ↗</a>':''}</section>`
   reader.querySelector('button').onclick=()=>reader.close()
   reader.showModal()
   reader.scrollTop=0
  }
  garden.append(button)
  return button
 })
 function arrange(animate){
  const w=garden.clientWidth,h=garden.clientHeight
  const portrait=w/h<.92
  const positions=portrait?[[22,53],[27,19],[71,23],[77,55]]:[[14,48],[37,25],[62,27],[86,48]]
  const scale=Math.min(w*(portrait ? .35 : .2),h*(portrait ? .174 : h<520 ? .26 : .305))
  const size=Math.min(w*(portrait?1.38:.93),h*(portrait ? 1.06 : 1.56))
  const x=w*.5,y=h-size*.127-10
  trunk.style.cssText='width:'+size+'px;left:'+(x-size*.423)+'px;top:'+(y-size*.35)+'px'
  if(animate){
   const start=trigger.getBoundingClientRect(),frame=garden.getBoundingClientRect()
   const dx=start.left+start.width/2-frame.left-x,dy=start.top+start.height*.32-frame.top-y
   trunk.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+start.width/(size*.26)+')'},{transform:'none'}],{duration:430,easing:'ease-in-out'})
  }
  svg.replaceChildren()
  petals.forEach((p,i)=>{
   const [u,v]=positions[i],a=w*u/100,b=h*v/100
   p.style.width=scale+'px'
   p.style.left=u+'%'
   p.style.top=v+'%'
   const delay=300+[150,0,85,230][i]
   const d=a-x
   const path=document.createElementNS(svg.namespaceURI,'path')
   path.setAttribute('d',`M${x+d*.055} ${y} C${x+d*.12} ${y-(y-b)*.52},${a-d*.08} ${b+(y-b)*.85},${a} ${b}`)
   path.setAttribute('pathLength','1')
   svg.append(path)
   if(animate){
    const timing={duration:710,delay,fill:'backwards',easing:'cubic-bezier(.23,.75,.24,1)'}
    path.animate([{strokeDashoffset:1},{strokeDashoffset:0}],timing)
    const at=t=>{const k=path.getPointAtLength(path.getTotalLength()*t)
     return {offset:t,translate:(k.x-a)+'px '+(k.y-b)+'px',scale:String(.04+.96*t),rotate:(1-t)*(i<2?-28:28)+'deg',opacity:Math.min(1,t*4)}}
    p.animate(Array.from({length:21},(_,j)=>at(j/20)),timing)
   }
  })
 }
 trigger.onclick=()=>{
  box.showModal()
  arrange(!reduced.matches)
 }
 box.querySelector('button').onclick=()=>box.close()
 for(const modal of [box,reader]) modal.onclick=e=>{
  if(e.target===garden||e.target===modal)modal.close()
 }
 window.addEventListener('resize',()=>{if(box.open)arrange(false)})
})()
