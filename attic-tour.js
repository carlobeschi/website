 // A little jointed ink drawing. The feet, ears and scarf move on different beats.
 const atticHare='<svg viewBox="0 0 116 120" aria-hidden="true" fill="#fffdf6" stroke="#193d50" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+
  '<ellipse fill="#15364b" opacity=".12" stroke="none" cx="56" cy="111" rx="44" ry="4"/>'+
  '<g class="body"><path d="M32 88Q17 75 13 87Q5 100 28 100"/><path d="M68 65Q48 55 31 76Q14 104 41 106L67 106Q88 89 68 65Z"/>'+
  '<path class="foot" d="M48 85C46 73 24 83 29 99Q32 109 57 108Q63 101 48 100"/><path d="M61 85L64 108L79 107Q84 101 73 99L72 83"/>'+
  '<g class="head"><g class="ears"><path d="M56 49C43 35 34 9 42 6Q53 2 65 44M65 42C61 16 73 2 78 8Q84 14 73 46"/>'+
  '<path fill="none" stroke="#d45a29" stroke-width="3" d="M48 18L58 39M73 18L69 37"/></g>'+
  '<path d="M53 40C37 54 51 75 70 70Q88 70 94 57L86 52Q78 33 62 39"/><circle cx="77" cy="50" r="2.5" fill="#15364b"/>'+
  '<path fill="none" stroke-width="1" d="M80 60L108 53M80 62L105 65M79 64L96 72M35 89L40 85M35 95L43 88"/><path fill="#15364b" d="M90 55L96 55L92 60Z"/></g>'+
  '<g fill="#ea5921" stroke="#a63b16" stroke-width="1.3"><path class="scarf" d="M52 64Q30 65 8 51L15 62L6 65Q34 76 55 69Z"/><path d="M49 60Q60 68 75 66L74 75Q55 74 47 68Z"/></g></g></svg>'
// The guide's remarks are separate from Carlo's first-person archive.
function startAtticTour({scene,items,objects,drawer,openAt}){
 const stops=[
  ['circolab','Brescia','Sunday at the lab','Mind the cables. See the mouse on the monitor? Ask him what Sundays were like at Circolab, where Carlo and the others helped people get online.','Look inside'],
  ['berlin','Berlin, 2011','A room full of strangers?','In Brescia, people walked into a room to get online. In Berlin, it was the other way round. Carlo wanted to meet the people he knew from the internet.','See who came'],
  ['books-pig','At the office, 2012','My colleague, the pig.','JavaScript, web services, retrospectives, Kanban. And who gets to sit on top of all that knowledge? Go on, have a look.','Meet the pig'],
  ['poetry','Fortaleza, Brazil','A boat full of words','I’d slip a little poetry into that pile. Here’s a problem Carlo brought back from Brazil. How do you say “Caboclo roceiro” in Italian?','Read his translation'],
  ['kindness','From a notebook','One last page','Three words from Carlo’s notebook before I go. “Kindness above all.” You know your way around now. I’ll leave you to rummage.','Read the whole page']
 ]
 const $=s=>document.querySelector(s)
 const room=$('#room'),inventory=$('#inventory')
 document.body.classList.add('attic-walk')
 const hare=atticHare
 const tools=document.createElement('div')
 tools.className='walk-tools'
 inventory.before(tools)
 tools.innerHTML='<button id="show-around" aria-controls="walk-note">'+hare+'<span>Show me around</span></button>'
 tools.append(inventory)
 const start=$('#show-around')
 room.insertAdjacentHTML('beforeend',
  '<div class="companion" aria-hidden="true">'+hare+'</div>'+
  '<section id="walk-note" aria-label="A walk with the rabbit" hidden>'+
  '<div class="story" aria-live="polite" aria-atomic="true"><small></small><h2></h2><p></p></div>'+
  '<button class="look" aria-haspopup="dialog"></button>'+
  '<div class="walk-nav"><button class="backward">← Back</button><span></span><button class="onward"></button></div></section>')
 const note=$('#walk-note'),rabbit=$('.companion'),more=$('.look'),back=$('.backward'),next=$('.onward')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let position=-1,selected,anim,frame
 // A small shift of the background planes as you lean over the room.
 function lean(x,y){
  const near=scene.querySelector('.depth:first-child')
  const far=scene.querySelector('.depth:last-child')
  near.style.translate=x*10+'px '+y*7+'px'
  far.style.translate=x*(-6)+'px '+y*(-4)+'px'
 }
 room.addEventListener('pointermove',e=>{
  if(active()||reduce.matches||e.pointerType!=='mouse'||drawer.open)return
  const bounds=room.getBoundingClientRect()
  lean(2*(e.clientX-bounds.left)/bounds.width-1,2*(e.clientY-bounds.top)/bounds.height-1)
 })
 room.addEventListener('pointerleave',()=>lean(0,0))
 const active=()=>position>=0
 const resume=()=>more.focus({preventScroll:true})
 function place(jump){
  if(!active())return
  const w=room.clientWidth,h=room.clientHeight
  const tall=matchMedia('(max-aspect-ratio:1/1)').matches
  const stageHeight=tall?Math.max(84,note.offsetTop):h
  const tx=w*(tall ? .5 : .305),ty=stageHeight*(tall ? .44 : .445)
  const scale=Math.min((tall ? .76 : .40)*w/selected.offsetWidth,.75*stageHeight/selected.offsetHeight,3.1)
  const px=selected.offsetLeft-scene.clientWidth/2,py=selected.offsetTop-scene.clientHeight/2
  // Project the selected object onto a fixed point. Distant piles lag behind.
  const x=tx-w/2-px*scale,y=ty-h/2-py*scale
  scene.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')'
  scene.querySelectorAll('.depth').forEach((layer,i)=>{
   const depth=[.12,-.08,-.23][i]
   layer.style.transform='translate('+depth*x/scale+'px,'+depth*y/scale+'px) scale('+(1+depth)+')'
  })
  // The guide lands at the edge of the object, on alternating sides.
  const side=position%2?-1:1
  const rx=tx+side*selected.offsetWidth*scale*.38-rabbit.offsetWidth/2
  const ry=ty+selected.offsetHeight*scale*.32-rabbit.offsetHeight*.28
  const old=rabbit.getBoundingClientRect(),base=room.getBoundingClientRect()
  const fromX=!anim?room.clientWidth*.78:old.left-base.left
  const fromY=!anim?room.clientHeight*.48:old.top-base.top
  if(jump)anim?.cancel()
  rabbit.style.left=rx+'px'
  rabbit.style.top=ry+'px'
  rabbit.style.setProperty('--direction',-side)
  if(!jump||reduce.matches)return
  const arc=Math.min(stageHeight*.21,122)
  anim=rabbit.animate([0,.24,.49,.76,1].map(t=>({
   offset:t,transform:'translate('+(fromX-rx)*(1-t)+'px,'+((fromY-ry)*(1-t)-Math.abs(Math.sin(2*Math.PI*t))*arc)+'px) rotate('+(Math.sin(t*Math.PI*2)*13*side)+'deg)'
  })),{duration:1020,easing:'ease-in-out'})
  for(const part of rabbit.querySelectorAll('.ears,.scarf,.foot')){
   const bend=part.matches('.foot')?28:-25
   part.animate([{rotate:'0deg'},{rotate:bend+'deg'},{rotate:'0deg'}],{duration:510,iterations:2,easing:'ease-in-out'})
  }
 }
 function visit(n){
  if(n===stops.length){leave();return}
  if(n<0)return
  if(!active())lean(0,0)
  position=n
  const [id,where,title,words,label]=stops[n]
  const wasOnObject=selected && document.activeElement===selected
  const index=items.findIndex(item=>item[0]===id)
  selected=objects[index]
  objects.forEach(obj=>{
   obj.classList.toggle('near',obj===selected)
   obj.inert=obj!==selected
  })
  note.hidden=false
  start.querySelector('span').textContent='End tour'
  document.body.classList.add('walking')
  $('.story small').textContent=where
  $('.story h2').textContent=title
  $('.story p').textContent=words
  more.textContent=label+' ↗'
  more.onclick=()=>openAt(index)
  back.disabled=n===0
  $('.walk-nav span').textContent=(n+1)+' / '+stops.length
  next.textContent=n===stops.length-1?'Back to the attic ↗':'Next stop →'
  place(true)
  if(!reduce.matches)note.animate([{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:360,delay:340,fill:'backwards'})
  if(n===0||wasOnObject)next.focus({preventScroll:true})
 }
 function leave(){
  if(!active())return
  position=-1
  anim?.cancel()
  anim=null
  document.body.classList.remove('walking')
  note.hidden=true
  scene.style.transform=''
  scene.querySelectorAll('.depth').forEach(layer=>layer.style.transform='')
  objects.forEach(obj=>{obj.inert=false;obj.classList.remove('near')})
  start.querySelector('span').textContent='Show me around'
  start.focus({preventScroll:true})
 }
 start.onclick=()=>active()?leave():visit(0)
 next.onclick=()=>visit(position+1)
 back.onclick=()=>visit(position-1)
 inventory.addEventListener('click',leave,true)
 window.addEventListener('keydown',e=>{
  if(!active()||drawer.open||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key==='Escape')leave()
  if(e.key==='ArrowRight')visit(position+1)
  if(e.key==='ArrowLeft')visit(position-1)
 })
 const resize=new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>place(false))})
 resize.observe(room)
 resize.observe(note)
 return {active,resume}
}
