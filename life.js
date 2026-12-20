(()=>{
  const el=s=>document.querySelector(s)
  const main=el('main'), canvas=el('#life'), pen=canvas.getContext('2d')
  const less=el('#less'), bare=el('#bare'), undo=el('#undo'), dialog=el('dialog')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const found=new Map()
  const ink='#15374c', orange='#e65728', teal='#007d81'
  const {sin,cos,PI}=Math
  let W,H,L,R,sea,top,unit,frame,zone='',timer,clock=0,last=0,duskTimer
  let target=.5, ripples=[],previous=0,travel=0,signs=new Set()
  function measure(){
    W=innerWidth;H=innerHeight
    const d=Math.min(devicePixelRatio||1,2)
    canvas.width=W*d;canvas.height=H*d;pen.setTransform(d,0,0,d,0,0)
    L=el('.west').getBoundingClientRect();R=el('.east').getBoundingClientRect()
    sea=el('.water').getBoundingClientRect().top
    top=el('.heads').getBoundingClientRect().bottom
    unit=Math.max(.64,Math.min(1.3,L.width/560))
    wake()
  }
  function wake(){
    if(!frame&&!document.hidden&&!dialog.open&&bare.hidden&&found.size)frame=requestAnimationFrame(draw)
  }
  function add(name){
    if(main.hasAttribute('data-quiet')||found.has(name)||!bare.hidden||dialog.open||document.hidden)return
    if(name==='dusk')return document.body.classList.add('dusk')
    found.set(name,clock)
    if(found.size>=3)less.hidden=false
    wake()
  }
  function leave(){clearTimeout(timer);clearTimeout(duskTimer);duskTimer=0;zone='';travel=0}
  function explore(e){
    if(main.hasAttribute('data-quiet')||!bare.hidden||dialog.open||e.target===less)return
    const x=e.clientX,y=e.clientY
    const button=e.target.closest('button,.sign')
    let next=y>=sea?'fish':'birds'
    if(button?.matches('.sign')){
      signs.add(button.dataset.note)
      if(signs.size>=3)add('flags')
      next=''
    }else if(button?.id==='boat')next='fleet'
    else if(y<sea && y>sea-L.width*.38 && Math.abs(x-L.left-L.width*.57)<L.width*.24)next='light'
    else if(y<sea && y>sea-R.width*.32 && Math.abs(x-R.left-R.width*.56)<R.width*.25)next='stars'
    const inSky=next==='birds' && y<top
    if(!inSky){clearTimeout(duskTimer);duskTimer=0}
    if(next!==zone){
      leave();zone=next;previous=x
      if(next)timer=setTimeout(()=>add(next),next==='birds'?1600:1000)
    }
    if(inSky&&!document.body.classList.contains('dusk')){
      if(e.type==='pointerdown')add('dusk')
      else if(!duskTimer)duskTimer=setTimeout(()=>add('dusk'),4200)
    }
    if(next==='fish'){
      target=x/W
      travel+=Math.abs(previous-x);previous=x
      if(travel>W*.22){add('whale');add('fish')}
      if(!reduced.matches && (!ripples.length||Math.abs(x-ripples.at(-1).x)>24)){
        ripples.push({x,y,t:clock});ripples=ripples.slice(-10)
      }
    }
    if(e.type==='pointerdown'&&next)add(next)
  }
  main.addEventListener('pointermove',explore)
  main.addEventListener('pointerdown',explore)
  main.addEventListener('pointerleave',leave)
  main.addEventListener('pointercancel',leave)
  main.addEventListener('click',e=>{
    const b=e.target.closest('button,.sign')
    if(b&&b!==less)add(b.id==='boat'?'fleet':b.closest('.west')?'light':b.closest('.east')?'stars':'flags')
  },true)
  function reset(plain){
    leave();found.clear();signs.clear();ripples=[];clock=last=0
    main.setAttribute('data-quiet','')
    document.body.classList.remove('dusk')
    clearInterval(patience)
    cancelAnimationFrame(frame);frame=0;pen.clearRect(0,0,W,H)
    less.hidden=true;bare.hidden=!plain;document.body.classList.toggle('plain',plain)
    if(plain)undo.focus()
    else{measure();el('nav [aria-current]').focus({preventScroll:true})}
  }
  less.onclick=()=>reset(true)
  undo.onclick=()=>reset(false)
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!dialog.open&&(found.size||!bare.hidden))reset(false)
  })
  dialog.addEventListener('close',()=>{last=0;wake()})
  document.addEventListener('visibilitychange',()=>{leave();last=0;wake()})
  window.addEventListener('resize',measure)
  reduced.addEventListener('change',wake)
  let watched=0
  const patience=setInterval(()=>{
    if(document.hidden||dialog.open||main.hasAttribute('data-quiet')||reduced.matches)return
    if(++watched%14===0){
      const next=['birds','fish','fleet','stars','light','flags','whale'].find(k=>!found.has(k))
      if(next)add(next)
    }
  },1000)
  function path(d,fill,stroke,width=1.3){
    const p=new Path2D(d)
    if(fill){pen.fillStyle=fill;pen.fill(p)}
    if(stroke){pen.strokeStyle=stroke;pen.lineWidth=width;pen.stroke(p)}
  }
  function at(x,y,size,fn){
    pen.save();pen.translate(x,y);pen.scale(size,size);fn();pen.restore()
  }
  function dot(x,y,r,color){
    pen.beginPath();pen.arc(x,y,r,0,2*PI);pen.fillStyle=color;pen.fill()
  }
  function draw(ms){
    frame=0
    if(dialog.open||document.hidden||!bare.hidden)return
    if(last&&ms-last<32){wake();return}
    clock+=last?Math.min(.08,(ms-last)/1000):0;last=ms
    const still=reduced.matches,t=still?1.5:clock
    pen.clearRect(0,0,W,H);pen.lineCap='round';pen.lineJoin='round'
    for(const [key,start] of found){
      const age=still?2:clock-start
      pen.save();pen.globalAlpha=Math.min(1,age*1.8)
      if(key==='birds'){
        for(let i=0;i<7;i++){
          const x=W*((.14+i*.049+t*.038)%1), flap=5+4*sin(t*4+i)
          at(x,top+(sea-top)*.15+unit*(Math.abs(i-3)*9+6*sin(t+i)),unit*(.65+i%3*.22),()=>{
            path('M-14 '+(-flap)+'Q-4 -6 0 1Q5 -7 14 '+(-flap+2),null,ink,1.8)
          })
        }
      }
      if(key==='fish'){
        for(let i=0;i<12;i++){
          const a=t*.83+i*.17, x=W*(.5+.18*(target-.5)+.24*sin(a))
          at(x,sea+(H-sea)*(.19+.075*sin(t*2+i*2)+.07*(i%3)),unit*(.48+.18*(i%4)),()=>{
            pen.scale(cos(a)>0?1:-1,1)
            path('M-8 0Q1 -8 11 0Q2 8 -8 0L-15 -5L-14 5Z',i%4?ink:orange)
            dot(5,-1,1,'white')
          })
        }
        ripples=ripples.filter(p=>clock-p.t<1)
        if(!still)for(const r of ripples){
          const a=clock-r.t
          pen.strokeStyle='rgba(255,255,255,'+(1-a)+')';pen.beginPath();pen.ellipse(r.x,r.y,36*a,10*a,0,0,PI*2);pen.stroke()
        }
      }
      if(key==='light'){
        const x=L.left+.587*L.width,y=sea-.308*L.width
        at(x,y,1,()=>{
          pen.rotate(-.26+.23*sin(t*.72))
          const d=W*.46,g=pen.createLinearGradient(0,0,d,0)
          g.addColorStop(0,'#ffb02bbb');g.addColorStop(1,'#ffbb2600')
          path('M0 0L'+d+' '+(-d*.13)+'V'+(d*.13)+'Z',g)
          dot(0,0,6*unit,'#ffb132');dot(0,0,3*unit,'white')
        })
      }
      if(key==='stars'){
        at(R.left+.55*R.width,sea-.31*R.width,Math.min(unit,R.width/300),()=>{
          const pts=[[-82,-8],[-52,-35],[-27,-21],[4,-53],[39,-46],[67,-74],[98,-65]]
          pen.setLineDash([3,4]);path('M'+pts.join('L'),null,'#658d99')
          pts.forEach(([x,y],i)=>at(x,y,.8+.25*sin(t*2+i),()=>path('M0 -8L2 -2L7 0L2 2L0 8L-2 2L-7 0L-2 -2Z',i%2?teal:orange)))
        })
      }
      if(key==='fleet'){
        for(let i=1;i<=4;i++)at(W*.5+(i%2?1:-1)*L.width*(.099+.071*Math.ceil(i/2))*(.85+.12*sin(t+i)),sea-4+2*sin(t*2+i),unit*(i<3?.73:.51),()=>{
          pen.rotate(.09*sin(t+i));path('M-22 -13L-5 -9L2 -20L9 -9L22 -13L12 0H-13Z','white',ink)
          path('M-22 -13L0 -6L22 -13L12 0H-13Z',i%2?teal:orange,ink)
          path('M2 -20L0 -6L-5 -9',null,ink)
        })
      }
      if(key==='flags'){
        const span=R.left+R.width*.56-(L.left+L.width*.56)
        at(L.left+L.width*.56,sea-L.width*.28,span/500,()=>{
          path('M0 0Q250 123 500 48',null,ink)
          for(let i=1;i<20;i++){
            const a=i/20
            at(a*500,246*a*(1-a)+48*a*a,1,()=>{
              pen.rotate(.18*sin(t*3+i)+.54-a)
              path('M-9 0H9L2 20Z',[ink,orange,teal,'#ffbd54'][i%4])
            })
          }
        })
      }
      if(key==='whale'){
        at(W*(.5+.022*sin(t*.8)),sea+8+3*sin(t*2),Math.min(unit,L.width/270)*(1-Math.exp(-age*2)),()=>{
          path('M-46 0Q-46 -36 -11 -35Q14 -34 31 -16Q35 -30 51 -26Q48 -15 39 -12Q53 -13 58 -3Q42 0 33 -6L27 0Z','#246477',ink)
          dot(-31,-15,3,'white');dot(-32,-15,1.6,ink)
          path('M-45 -9q9 5 17 2',null,'white')
          for(let i=-2;i<=2;i++){
            const a=(t*1.2+.14*i+2)%1
            dot(-12+i*a*14,-35-140*a*(1-a),2.6,teal)
          }
        })
      }
      pen.restore()
    }
    if(!still)wake()
  }
  measure()
})()
