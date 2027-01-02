import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import sharp from 'sharp'

const base='https://carlobeschi.com/'
const navy='#132f40', rust='#b54018', green='#176363'
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const cards={
  index:['tree','Carlo, an I with an eye on AI','Engineering leadership, organisational change & AI transformation'],
  work:['sea0','High-performing teams and organisations (as AI joins the game)','Five essays on engineering effectiveness, teamwork and AI.'],
  talks:['tv-more','Speaking','Talks, interviews and podcasts'],
  contacts:['contacts-conversation','Contacts','Let’s compare notes'],
  more:['along','Along the way','From Indymedia Italia to Brazilian poetry'],
  cv:['tree','CV','Engineering leadership, organisational change & AI'],
  machines:['essay-chairs','Welcome, alien mind.','Essays, experiments and talks in Markdown'],
  releases:['essay-clocks','Release notes','The making of carlobeschi.com'],
  performance:['essay-clocks'], move:['essay-trains'],
  transformation:['sea0',null,'Four lessons on leading organisational change, from starting small to knowing when to turn the volume down.'],
  'software-and-ai':['essay-boats'], 'humans-and-ai':['essay-chairs']
}

// Set type at its measured width so the layout also works with local font fallbacks.
async function line(text,font,colour,x,y,maxWidth){
  const input=await sharp({text:{text:'<span foreground="'+colour+'">'+escape(text)+'</span>',font,rgba:true}})
    .resize({width:maxWidth,withoutEnlargement:true}).png().toBuffer()
  const {width,height}=await sharp(input).metadata()
  return {input,left:Math.round(x-width/2),top:Math.round(y-height/2)}
}
async function art(name,width,left,top){
  const input=await sharp('art/'+name+'.webp').resize(width).png().toBuffer()
  return {input,left,top}
}

export async function buildShare(root){
  mkdirSync(root+'/share',{recursive:true})
  for (const [slug,[illustration,heading,summary]] of Object.entries(cards)) {
    const path=root+'/'+slug+'.html'
    let html=readFileSync(path,'utf8')
    const title=heading ?? html.match(/<h1[^>]*>([^<]+)<\/h1>/)[1]
    const desc=summary ?? html.match(/class="subtitle">([^<]+)</)[1]
    const home=slug==='index',focus=slug==='work'
    const section = heading && !home && !focus
    const layers=section ? [
      line('CARLO BESCHI','Monospace Bold 25',rust,325,175,540),
      line(title,'Serif 69',navy,325,282,560),
      line(desc,'Serif Italic 31',green,325,375,550),
      line('carlobeschi.com','Monospace 23',navy,325,486,520),
      sharp('art/'+illustration+'.webp').resize(540,540,{fit:'contain',background:'white'})
        .png().toBuffer().then(input=>({input,left:635,top:45}))
    ] : home ? [
      art('tree',560,606,35),
      line('Carlo Beschi','Serif 77',navy,322,220,510),
      line('An I with an eye on AI','Serif Italic 45',rust,322,324,530),
      line('carlobeschi.com','Monospace 24',green,322,440,480)
    ] : [
      line('CARLO BESCHI   /   '+(focus?'WORK':'ESSAY'),'Monospace Bold 24',rust,600,68,900),
      line(title,'Serif 65',navy,600,159,1060),
      line(focus?'Engineering leadership, organisational change & AI':desc,'Serif Italic 38',green,600,238,1040),
      ...(focus?[art('sea0',560,40,300),art('ai0',560,600,316)]:[art(illustration,700,250,270)])
    ]
    const filename='share/'+slug+'.jpg'
    const info=await sharp({create:{width:1200,height:630,channels:3,background:home?'#fcf9f3':'white'}})
      .composite(await Promise.all(layers)).jpeg({quality:91,mozjpeg:true}).toFile(root+'/'+filename)
    assert(info.size < 500000 && info.width===1200 && info.height===630,filename)
    const url=base+(home?'':slug+'.html')
    const meta={
      'og:type':heading?'website':'article','og:site_name':'Carlo Beschi',
      'og:title':title+' · Carlo Beschi','og:description':desc,'og:url':url,
      'og:image':base+filename,'og:image:type':'image/jpeg',
      'og:image:width':'1200','og:image:height':'630','og:image:alt':title+' — Carlo Beschi'
    }
    const tags=['<link rel="canonical" href="'+url+'">','<meta name="twitter:card" content="summary_large_image">',
      ...Object.entries(meta).map(([key,value])=>'<meta property="'+key+'" content="'+escape(value)+'">')]
    if(focus)tags.push('<meta name="description" content="'+escape(desc)+'">')
    html=html.replace(/<meta property="og:[^>]+>\n/g,'').replace('</title>','</title>\n'+tags.join('\n'))
    writeFileSync(path,html)
    if(home)writeFileSync(root+'/me.html',html)
  }
}
