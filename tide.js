(()=>{
  const canvas=document.querySelector('#tide'), ctx=canvas.getContext('2d')
  const boat=document.querySelector('#boat'), main=document.querySelector('main')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const {sin,cos,PI}=Math
  let width,scale,rocks,frame,last=0
  // Each shoreline shelters the water. Two swells pass through the channel.
  function shelter(x){
    return Math.max(...rocks.map(({left,width})=>{
      const distance=Math.abs((x-left)/width-.5)
      const k=Math.max(0,Math.min(1,(.43-distance)/.15))
      return k*k*(3-2*k)
    }))
  }
  function height(x,t){
    const a=x/scale
    const wave=2.8*sin(a*.042-t*1.35)+1.65*sin(a*.077+t*1.8)+.75*cos(a*.14-t*2.2)
    return 16-(5.9+wave)*scale*(1-.72*shelter(x))
  }
  function paint(t){
    ctx.clearRect(0,0,width,25)
    ctx.beginPath()
    for(let x=-2;x<=width+3;x+=2)ctx.lineTo(x,height(x,t))
    ctx.lineTo(width+4,17);ctx.lineTo(-3,17);ctx.closePath()
    ctx.fillStyle='#cceeed';ctx.fill()
    ctx.beginPath()
    for(let x=-2;x<=width+3;x+=2)ctx.lineTo(x,height(x,t))
    ctx.strokeStyle='#245064';ctx.lineWidth=1.25;ctx.stroke()
    ctx.lineWidth=1.3;ctx.strokeStyle='#fff';ctx.beginPath()
    for(let i=0;i<width/(81*scale);i++){
      const x=scale*(i*81+12+8*sin(i+t))
      if(shelter(x)>.6)continue
      for(let j=0;j<20+9*sin(i*3+t);j+=2){
        const y=height(x+j,t)+3.4
        if(j===0)ctx.moveTo(x,y)
        else ctx.lineTo(x+j,y)
      }
    }
    ctx.stroke()
    const drift=sin(t*PI/7-PI/2)*boat.clientWidth*.24
    boat.style.setProperty('--swell',(height(width/2+drift,t)-16)+'px')
  }
  function tick(ms){
    if(ms-last>=40){paint(ms/1000);last=ms}
    frame=requestAnimationFrame(tick)
  }
  function fit(){
    cancelAnimationFrame(frame)
    width=canvas.clientWidth
    if(!width||document.hidden)return
    scale=Math.min(1.25,Math.max(.63,width/1150))
    rocks=Array.from(document.querySelectorAll('.island'),e=>e.getBoundingClientRect())
    const d=Math.min(2,devicePixelRatio||1)
    canvas.width=width*d;canvas.height=25*d;ctx.setTransform(d,0,0,d,0,0)
    paint(0)
    if(!reduced.matches&&!main.hasAttribute('data-quiet'))frame=requestAnimationFrame(tick)
  }
  new MutationObserver(fit).observe(main,{attributeFilter:['data-quiet']})
  new ResizeObserver(fit).observe(main)
  document.addEventListener('visibilitychange',fit)
  reduced.addEventListener('change',fit)
  fit()
})()
