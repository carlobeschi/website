// Sample the actual photograph or illustration at progressively finer resolutions.
// Keep the original in the layout, including its alt text and CSS entrance.
(()=>{
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const smooth=new URLSearchParams(location.search).has('smooth')
  function develop(img){
    img.style.removeProperty('--preview')
    if(motion.matches || smooth)return
    const tv=img.closest('.screen')
    const animation=img.getAnimations?.().find(a=>['growth','landfall','warm-up'].includes(a.animationName))
    if(!animation || !img.naturalWidth)return
    const canvas=document.createElement('canvas')
    canvas.className='developing'
    canvas.setAttribute('aria-hidden','true')
    const ctx=canvas.getContext('2d')
    if(!ctx)return
    const source=img.currentSrc
    const widths=tv?[18,28,44,68,104,166,268]:img.naturalWidth>900?[72,96,128,170,228,300,420]:[48,64,84,112,154,210,300]
    const {duration,delay}=animation.effect.getTiming()
    let stage=-1,frame
    function finish(){
      cancelAnimationFrame(frame)
      canvas.remove()
      img.style.removeProperty('mask-image')
      window.removeEventListener('pointerdown',finish,true)
      window.removeEventListener('pagehide',finish)
      window.removeEventListener('keydown',finish)
    }
    function paint(){
      const t=(animation.currentTime-delay)/duration
      const fraction=tv?(t-.12)/.88:t/.95
      if(motion.matches||img.currentSrc!==source||animation.playState==='finished'||animation.playState==='idle'||fraction>=1||document.hidden)return finish()
      const index=Math.max(0,Math.floor(fraction*widths.length))
      if(stage!==index){
        stage=index
        canvas.width=widths[index]
        canvas.height=Math.max(1,Math.round(canvas.width*img.naturalHeight/img.naturalWidth))
        ctx.imageSmoothingQuality='high'
        ctx.drawImage(img,0,0,canvas.width,canvas.height)
      }
      const css=getComputedStyle(img)
      canvas.style.clipPath=css.clipPath
      canvas.style.opacity=css.opacity
      canvas.style.filter=tv?'sepia(.58) grayscale(.35) contrast(1.3)':'contrast(1.18)'
      frame=requestAnimationFrame(paint)
    }
    img.after(canvas)
    // Keep the image (and the island button’s accessible name) in the accessibility tree.
    img.style.setProperty('mask-image','linear-gradient(transparent, transparent)')
    window.addEventListener('pointerdown',finish,true)
    window.addEventListener('keydown',finish)
    window.addEventListener('pagehide',finish)
    paint()
    setTimeout(finish,duration+delay+300)
  }
  for(const image of document.querySelectorAll('.tree>img,.island>img,.screen>img')){
    if(image.complete)develop(image)
    else image.addEventListener('load',()=>develop(image),{once:true})
  }
})()
