;(()=>{
const $=s=>document.querySelector(s)
const drawer=$('#drawer'),contents=$('#contents'),scene=$('#scene')
if(!drawer.showModal)return
// Page fragment, inventory entry, illustration, desktop x/y/width/tilt, portrait x/y/width.
const items=[
 ['italian-agile-movement','Italian Agile Movement','attic-boxes',9,26,16,-8,14,14,29],
 ['berlin','ALE Network · Berlin','attic-suitcase',26,15,19,5,44,8,34],
 ['circolab','Circolab · Brescia','attic-computer0',45,19,16,-6,77,11,35],
 ['kindness','Kindness above all','attic-journal3',65,14,17,5,31,25,32],
 ['webdebs','WebDeBS · Brescia','essay-clocks',25,42,18,-4,57,26,28],
 ['books-pig','Books & pig','attic-pig3',38,47,16,7,13,42,29],
 ['cadorna','Milano Cadorna','essay-trains',56,43,23,-3,49,43,45],
 ['wordcamp','WordCamp · Milan','attic-tv3',91,53,16,-6,27,58,30],
 ['predictions','Agile Coaching in 2025','attic-future2',30,76,17,-8,14,77,30],
 ['asos','Listening at ASOS','essay-chairs',46,69,17,4,43,74,30],
 ['resolutions','Five resolutions for 2023','essay-boats',53,89,23,-2,74,90,40],
 ['poetry','Caboclo roceiro · Brazil','sea0',70,76,20,4,82,71,34],
 ['kanban','Will Kanban save your life?','b5acc0',88,86,20,-4,23,90,38]
]
const bits=['1115a0','1115a1','1115a2','b5a4c1','b5a4c2','b5a4c3','b5acc2','b5acc3','d4f870','d4f871','d4f872','attic-boxes','attic-suitcase','attic-rabbit','essay-trains','attic-typewriter','ai0','sea0','film','attic-computer2','attic-pig1','attic-tv0','attic-tower3','attic-future0','attic-journal0']
const mobile=matchMedia('(max-aspect-ratio: 1/1)')
const number=i=>String(i+1).padStart(2,'0')
const src=n=>'art/'+n+'.webp'
// Short captions on the objects, full titles in the inventory.
const preview=new URLSearchParams(location.search).get('prova') || '11'
const keepsakes=preview==='11'
const refined=keepsakes||preview==='10'
const ink=preview==='9'||refined
const illustrated=preview==='8'||ink
const tourMode=preview==='7' && typeof startAtticTour==='function'
const labelled=!illustrated && preview!=='4' && !tourMode
const playful=!illustrated && !tourMode && !['4','5'].includes(preview) && typeof unpackAttic==='function'
scene.classList.toggle('labelled',labelled)
const captions=[
 ['Italian Agile Movement','type',3], ['Berlin, 2011','pen',-5],
 ['Circolab','bold',-2], ['Kindness above all','pen',4],
 ['WebDeBS','bold',3],
 ['Books & pig','serif',-6], ['Milano Cadorna','type',2],
 ['WordCamp','type',5],
 ['Agile Coaching in 2025','type',-2],
 ['Listening at ASOS','pen',4], ['Five resolutions','serif',-3],
 ['Caboclo roceiro','pen',-4], ['Will Kanban save your life?','serif',3]
]
const objects=illustrated?[]:items.map(([id,label,n,x,y,w,r,mx,my,mw],i)=>{
 const b=document.createElement('button')
 b.className='find'+(x<14?' left':x>78?' right':'')
 b.style.cssText='--x:'+x+'%;--y:'+y+'%;--w:'+w+'%;--r:'+r+'deg;--mx:'+mx+'%;--my:'+my+'%;--mw:'+mw+'%'
 b.setAttribute('aria-haspopup','dialog')
 b.setAttribute('aria-label',label)
 b.innerHTML='<img alt="" src="'+src(n)+'"><em></em>'
 const [caption,style,angle]=captions[i]
 const tag=b.querySelector('em')
 tag.textContent=labelled?caption:label
 tag.className=style
 b.style.setProperty('--tilt',angle+'deg')
 b.style.setProperty('--art-height',w*.75+'cqw')
 b.style.setProperty('--phone-height',mw*.75+'cqw')
 if(labelled)b.setAttribute('aria-label',label.includes(caption)?label:caption+' — '+label)
 b.onclick=()=>openAt(i)
 scene.append(b)
 return b
})
function layout(){
 let seed=109
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const clutter=$('#jumble')
 const fragment=document.createDocumentFragment()
 function pile(cols,rows,small,large,opacity,tilt){
  const layer=tourMode?document.createElement('div'):fragment
  if(tourMode){
   layer.className='depth'
   fragment.append(layer)
  }
  for(let i=0;i<cols*rows;i++){
   const n=bits[Math.floor(rand()*bits.length)]
   const x=(i%cols+rand())*100/cols,y=(Math.floor(i/cols)+rand())*100/rows
   const w=small+rand()*(large-small)
   const img=new Image()
   img.alt='';img.draggable=false;img.src=src(n)
   img.style.cssText='--x:'+x+'%;--y:'+y+'%;--w:'+w+'%;--r:'+(rand()-.5)*tilt+'deg;--o:'+opacity*(.5+rand()*.8)
   layer.append(img)
  }
 }
 if(mobile.matches){
  pile(4,9,18,32,.23,50)
  pile(7,15,9,18,.43,67)
  pile(10,23,4,10,.42,82)
 }else{
  pile(8,5,18,32,.23,50)
  pile(14,10,9,18,.43,67)
  pile(20,14,4,10,.42,82)
 }
 clutter.replaceChildren(fragment)
}
if(!illustrated){layout();mobile.addEventListener('change',layout)}
$('#papers').hidden=true
$('#room').hidden=$('#inventory').hidden=false
document.body.classList.add('ready')
let current=-1,restore,origin
function clear(){
 if(restore){restore();restore=null}
 contents.replaceChildren()
 delete drawer.dataset.object
 delete drawer.dataset.theme
}
function show(title){
 $('#drawer-title').textContent=title
 $('.bottom').hidden=current===-1
 if(!drawer.open){origin=document.activeElement;drawer.showModal()}
 contents.scrollTop=0
 $('.top button').focus({preventScroll:true})
}
function openAt(i,id=items[i][0]){
 clear()
 current=i
 const piece=document.getElementById(id),mark=document.createComment('place')
 if(keepsakes){
  const themes={circolab:'computer','books-pig':'book',kindness:'notes',resolutions:'notes',poetry:'papers',
   'early-days-of-agile':'film','agile-roundabout':'film',workshops:'film',kanban:'film',predictions:'film','italian-agile-movement':'film',wordcamp:'film'}
  drawer.dataset.theme=collection?.title==='Photos'?'album':themes[id]||'album'
 }
 const object=(playful || (keepsakes && id==='berlin')) && unpackAttic(piece)
 if(object)drawer.dataset.object=id
 piece.replaceWith(mark)
 contents.append(object||piece)
 restore=()=>mark.replaceWith(piece)
 const group={communities:'Communities',notebook:'From my notebook'}
 show(group[id]||((keepsakes && collection?.title!=='Inventory'?'':number(i)+' / ')+items[i][1]))
}
let collection
function inventory(){ browse() }
function browse(title='Inventory',ids=items.map(item=>item[0])){
 collection={title,ids}
 $('#all').textContent=title
 clear();current=-1
 const list=document.createElement('div')
 list.className='index'
 const themed=keepsakes && title!=='Inventory'
 if(themed){
  drawer.dataset.theme={'Photos':'album','Old Talks':'film','From my notebook':'notes'}[title]
  list.classList.add('keepsakes')
 }
 ids.forEach(id=>{
  const i=items.findIndex(item=>item[0]===id)
  const [,label,n]=items[i]
  const b=document.createElement('button')
  const photo=document.getElementById(id).querySelector('img')
  const image=photo && (themed || title==='Photos' || !n) ? photo.getAttribute('src').replace(/^art\/([\w-]+)\.jpg$/, 'art/thumbs/$1.webp') : src(n)
  b.innerHTML='<small>'+number(i)+'</small><img alt="" src="'+image+'"><span></span>'
  b.querySelector('span').textContent=label
  if(themed)b.querySelector('small').remove()
  b.onclick=()=>openAt(i);list.append(b)
 })
 if(title==='Photos' && !themed){
  list.classList.add('prints')
 }
 contents.append(list);show(title)
}
$('#inventory').onclick=inventory
$('#all').onclick=()=>collection?browse(collection.title,collection.ids):inventory()
function step(delta){
 const ids=collection?.ids||items.map(item=>item[0])
 const id=ids[(ids.indexOf(items[current][0])+delta+ids.length)%ids.length]
 openAt(items.findIndex(item=>item[0]===id))
}
$('.top button').onclick=()=>drawer.close()
$('#prev').onclick=()=>step(-1)
$('#next').onclick=()=>step(1)
drawer.addEventListener('keydown',e=>{
 if(current<0)return
 if(e.key==='ArrowLeft')$('#prev').click()
 if(e.key==='ArrowRight')$('#next').click()
})
drawer.addEventListener('click',e=>{if(e.target===drawer)drawer.close()})
drawer.addEventListener('close',()=>{
 clear();collection=null;$('#all').textContent='Inventory'
 if(location.hash)history.replaceState(null,'',location.pathname+location.search)
 if(tour && tour.active())tour.resume()
 else if(!illustrated && current>=0)objects[current].focus({preventScroll:true})
 else origin?.focus({preventScroll:true})
})
function deepLink(){
 const id=location.hash.slice(1)
 const alias={communities:0,notebook:3}
 const i=Object.hasOwn(alias,id)?alias[id]:items.findIndex(a=>a[0]===id)
 if(i>=0)openAt(i,id)
}
const tour=tourMode && startAtticTour({scene,items,objects,drawer,openAt})
if(illustrated){
 // Loose prints share the Photos box instead of adding hotspots to the room.
 items.push(['early-days-of-agile','Early Days of Agile'], ['workshops','Workshops'], ['agile-roundabout','Agile Roundabout #55'])
 const prints = [...document.querySelectorAll('#papers .loose-print')]
 for(const print of prints)items.push([print.id, print.querySelector('h2').textContent])
 document.body.classList.add('illustrated')
 scene.setAttribute('aria-label','Explore the attic')
 if(refined)document.body.classList.add('refined')
 const smallRoom = '<source media="(max-width:650px)" srcset="art/attic-room-small.webp">'
 scene.innerHTML=`<picture>${refined ? smallRoom : ''}
  <img class="panorama" width="1774" height="887" fetchpriority="high" src="art/attic-room.${refined?'webp':'png'}" alt="A sunlit attic with a bookshelf, two boxes and a film tin. A toy train winds past an old Macintosh.">
 </picture>`
 if(ink){
  scene.classList.add('ink')
  scene.insertAdjacentHTML('beforeend',`
   <svg width="0" height="0" aria-hidden="true" style="position:absolute">
    <filter id="rust" color-interpolation-filters="sRGB">
     <feColorMatrix values="1.1 0 0 0 0   -.62 .95 .65 0 .06   -.56 .2 1.35 0 .11   0 0 0 1 0"/>
    </filter>
    <filter id="petrol" color-interpolation-filters="sRGB">
     <feColorMatrix values="-.7 0 1.8 0 0   -.2 .7 .6 0 .04   .25 .35 .45 0 .12   0 0 0 1 0"/>
    </filter>
   </svg>
   <div class="cut rust" aria-hidden="true"></div>
   <div class="cut petrol" aria-hidden="true"></div>
   <img class="paper pig" alt="" src="art/attic-pig3.webp">
   <img class="paper mac" alt="" src="art/attic-computer0.webp">
   <img class="paper bunny" alt="" src="art/attic-rabbit.webp">
   <img class="paper journal" alt="" src="art/attic-journal3.webp">
  `)
 }
 // Hit areas are percentages of the uncropped 2:1 illustration.
 const places=[
  ['Books & pig',7,24,18,55,['books-pig']],
  ['2000–2005',30,59,26,36,['circolab','poetry']],
  ['Photos',63,46,15,22,['berlin','cadorna','circolab','webdebs','wordcamp',...prints.map(print=>print.id)]],
  ['Old Talks',73,63,16,29,['early-days-of-agile','kanban','wordcamp','predictions','agile-roundabout','italian-agile-movement','workshops']],
  ['A rabbit hole',80,47,5,13,['kindness','resolutions','asos']]
 ]
 if(ink){
  places[0].splice(1,4,7,26,18,68)
  places[4].splice(1,4,79.8,38,6.5,22)
  places.push(['From my notebook',56,72,16,17,['kindness','resolutions']],
              ['Circolab · Brescia',33,32,9,15,['circolab']])
 }
 if(refined){
  places[0].splice(1,4,9,60,12,33)
  places[1].splice(1,4,28,57,29,38)
  places[4].splice(1,4,80,37,7,24)
  places[5].splice(1,4,56,70,16,18)
  places[6].splice(1,4,32,31,11,16)
 }
 if(keepsakes){
  places[1]=['Brazil',29.5,59.5,26,33,['poetry']]
  scene.classList.add('brazil')
  scene.querySelector('.rust').insertAdjacentHTML('beforebegin','<div class="ground" aria-hidden="true"></div>')
  scene.querySelector('.rust').insertAdjacentHTML('afterend','<div class="parcel" aria-hidden="true">Brazil</div>')
 }
 for(const [label,x,y,w,h,ids] of places){
  const b=document.createElement('button')
  b.className='spot'
  b.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%'
  b.setAttribute('aria-label',label)
  b.setAttribute('aria-haspopup','dialog')
  b.onclick=()=>ids.length===1?openAt(items.findIndex(item=>item[0]===ids[0])):browse(label,ids)
  if(refined){
   b.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32"><path d="M17 2C7 1 2 8 2 16S8 30 16 29S31 24 30 15Q29 3 14 2" fill="white"/><path d="M8 16L24 15M16 8L15 23"/></svg>'
   const artwork=scene.querySelector(['.pig','.rust','.petrol','.petrol','.bunny','.journal','.mac'][places.findIndex(p=>p[0]===label)])
   const highlight=()=>artwork.classList.add('lit')
   const dim=()=>artwork.classList.remove('lit')
   b.onpointerenter=highlight
   b.onpointerleave=b.onblur=dim
   b.onfocus=()=>{if(b.matches(':focus-visible'))highlight()}
  }
  scene.append(b)
 }
 if(refined)prepareRoom()
 if(keepsakes)bringToLife(places)
 const room=$('#room')
 room.scrollLeft=(room.scrollWidth-room.clientWidth)*.5
}
function bringToLife(places){
 const buttons=[...scene.querySelectorAll('.spot')]
 const rabbit=buttons[4]
 rabbit.setAttribute('aria-label','Show me something')
 rabbit.insertAdjacentHTML('beforeend','<span>Show me something</span>')
 const dust=document.createElement('div')
 dust.className='dust'
 dust.setAttribute('aria-hidden','true')
 for(let i=0;i<18;i++){
  const mote=document.createElement('i')
  mote.style.cssText='left:'+Math.random()*95+'%;top:'+Math.random()*90+'%;animation-delay:-'+Math.random()*14+'s'
  dust.append(mote)
 }
 scene.prepend(dust)
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let bag=[],last=-1,hop
 const cancel=()=>{hop?.cancel()}
 document.addEventListener('pointerdown',cancel)
 document.addEventListener('keydown',cancel)
 rabbit.onclick=async()=>{
  if(hop)return
  if(!bag.length)bag=items.map((_,i)=>i)
  let n=Math.floor(Math.random()*bag.length)
  if(bag[n]===last)n=(n+1)%bag.length
  const i=bag.splice(n,1)[0]
  const id=items[i][0]
  const target=places.findIndex(p=>p[0]!=='A rabbit hole' && p[5].includes(id))
  const dest=buttons[target]||$('#inventory')
  const from=rabbit.getBoundingClientRect(),to=dest.getBoundingClientRect()
  if(!motion.matches && to.left>=0 && to.right<=innerWidth){
   const runner=document.createElement('div')
   runner.className='runner'
   runner.innerHTML=atticHare
   rabbit.append(runner)
   const dx=to.left+to.width/2-from.left-from.width/2,dy=to.top+to.height*.45-from.top-from.height*.7
   hop=runner.animate([0,.25,.5,.75,1].map((t,k)=>({
    transform:'translate('+dx*t+'px,'+(dy*t-(k%2?Math.min(60,innerHeight*.09):0))+'px) scaleX('+(dx<0?-1:1)+')',
    easing:k%2?'ease-in':'ease-out'
   })),{duration:740,fill:'forwards'})
   try{await hop.finished}catch{bag.push(i);return}finally{runner.remove();hop=null}
  }
  if(!drawer.open){last=i;openAt(i)}
 }
}
function prepareRoom(){
 const room=$('#room')
 const tools=document.createElement('div')
 tools.className='pocket'
 tools.innerHTML=`<button type="button" aria-controls="room" aria-pressed="false">Zoom in</button>
  <span>Swipe to explore ↔</span><h2>Inventory</h2><div class="shelf"></div>`
 room.after(tools)
 const zoom=tools.querySelector('button')
 zoom.onclick=()=>{
  const closeUp=room.classList.toggle('close-up')
  scene.querySelector('picture source').media=closeUp?'not all':'(max-width:650px)'
  zoom.setAttribute('aria-pressed',String(closeUp))
  zoom.textContent=closeUp?'Whole room':'Zoom in'
  room.scrollLeft=(room.scrollWidth-room.clientWidth)/2
  room.scrollIntoView({block:'nearest'})
 }
 items.forEach(([,label],i)=>{
  const entry=document.createElement('button')
  entry.innerHTML='<small>'+number(i)+'</small><span></span>'
  entry.querySelector('span').textContent=label
  entry.onclick=()=>openAt(i)
  tools.querySelector('.shelf').append(entry)
 })
 // Enable hotspots once the artwork is decoded.
 const images=Array.from(scene.querySelectorAll('img'))
 Promise.allSettled(images.map(img=>img.decode())).then(()=>{
  if(!images[0].naturalWidth){
   room.hidden=true
   tools.classList.add('fallback')
  }else scene.classList.add('drawn')
 })
}
window.addEventListener('hashchange',deepLink)
deepLink()
})()
