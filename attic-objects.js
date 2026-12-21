// Two columns of the bilingual sheet in art/caboclo-roceiro.pdf, in the original spelling.
const atticVerses = [
  [
    "Caboclo roceiro das plagas do norte,\nQue vives sem sorte, sem terra, sem lar\nA tua desdita é tristonho que canto,\nQuando ouço teu pranto, me ponho a chorar.",
    "Contadino del Nord, figlio del deserto,\nChe casa non hai, né terra, né sorte\nÈ la tua sventura che triste io canto,\nIo sento il tuo pianto del cuore alle porte."
  ],
  [
    "Ninguém te oferece um feliz lenitivo,\nÉs rude, cativo, não tens liberdade.\nA roça é teu mundo e também tua escola,\nTeu braço é a mola que move a cidade.",
    "Nessuno propone ai tuoi mali un rimedio,\nVivi intrappolato, senza libertá.\nIl campo è il tuo mondo, e la tua scuola,\nIl braccio tuo, molla, muove la cittá."
  ],
  [
    "De noite, tu vives na tua palhoça,\nDe dia, na roça, de enxada na mão,\nJulgando que Deus é um pai vingativo,\nNão vês o motivo da tua opressão.",
    "Di notte, tu vivi nella tua capanna,\nDi giorno, nei campi, con zappa e piccone,\nTu pensi che Dio sia padre crudele,\nE causa reale di tanta oppressione."
  ],
  [
    "Tu pensas, amigo, que a vida que levas,\nDe dores e trevas, debaixo da cruz\nE as crises cortantes quais finas espadas,\nSão penas mandadas por Nosso Jesus.",
    "Amico, tu credi che la vita tua,\nDi gran sofferenza, portando la croce\nE crisi taglienti anche piú che spade,\nSia pena divina, e giustizia atroce."
  ],
  [
    "Tu és, nesta vida, um fiel penitente,\nUm pobre inocente no banco do réu.\nCaboclo, não guardes contigo esta crença,\nA tua sentença não parte do céu.",
    "Ma sei, in questa vita, un altro innocente,\nSeduto silente nel banco dei rei.\nDimentica, uomo, la tua convinzione,\nLa tua punizione non nasce nei cieli."
  ],
  [
    "O Mestre Divino, que é Sábio Profundo,\nNão fêz, neste mundo, o teu fado infeliz.\nAs tuas desgraças, com tuas desordens,\nNão nascem das ordens do Eterno Juiz.",
    "Il Giudice Eterno, Maestro Divino,\nNon ti diede un fato infelice, nel mondo.\nLe tue disgrazie, i tuoi tanti problemi,\nNon furono scelte del Saggio Profondo."
  ],
  [
    "A Lua te afaga sem ter empecilho,\nO sol o seu brilho jamais te negou,\nPorém, os ingratos, com ódio e com guerra,\nTomaram-te a terra que Deus te entregou.",
    "La luna ti anima, senza imbarazzo,\nE il sole i suoi raggi mai ti negó,\nEppure, gli ingrati, con l'odio e la guerra,\nTi han preso la terra, che Dio ti lasció."
  ],
  [
    "De noite, tu vives na tua palhoça,\nDe dia na roça, de enxada na mão.\nCaboclo roceiro, sem lar, sem abrigo,\nTu és meu amigo, tu és meu irmão.",
    "Di notte, tu vivi nella tua capanna,\nDi giorno, nei campi, con zappa e cappello.\nContadino del Nord, figlio del deserto,\nTu sei mio amico, tu sei mio fratello."
  ]
]

// Work on a copy. Closing the drawer restores the ordinary, linkable archive.
function unpackAttic(original){
 const render={berlin:postcard,poetry:foldedPoem,wordcamp:television}[original.id]
 if(!render)return
 const piece=original.cloneNode(true)
 render(piece)
 return piece
}

function postcard(piece){
 const photo=piece.querySelector('img'),label=piece.querySelector('h2')
 const story=piece.querySelectorAll('p,a')
 piece.innerHTML='<div class="postcard"><div class="post-front"></div><div class="post-back" inert><span class="stamp">BERLIN<br>2011</span></div></div><button class="turn">Turn it over ↻</button>'
 const card=piece.querySelector('.postcard'),front=piece.querySelector('.post-front')
 const back=piece.querySelector('.post-back'),turn=piece.querySelector('.turn')
 front.append(photo,label)
 back.append(...story)
 turn.onclick=()=>{
  const flipped=card.classList.toggle('flipped')
  front.inert=flipped
  back.inert=!flipped
  turn.textContent=flipped?'Back to the photo ↺':'Turn it over ↻'
 }
 card.onclick=e=>{if(!e.target.closest('a') && !window.getSelection().toString())turn.click()}
}

function foldedPoem(piece){
 const section=piece.querySelector('section')
 const spread=document.createElement('div')
 spread.className='poem'
 spread.innerHTML='<div class="stanza" aria-live="polite"><div class="original" lang="pt-BR"><b>Patativa do Assaré</b><div></div></div><div class="translation" lang="it" hidden><b>Contadino del deserto</b><div></div></div></div>'+
  '<button class="unfold" aria-expanded="false">Unfold the Italian ↓</button>'+
  '<div class="verses"><button aria-label="Previous stanza">‹</button><span aria-live="polite"></span><button aria-label="Next stanza">›</button></div>'
 section.querySelector('p').before(spread)
 const translation=spread.querySelector('.translation'),fold=spread.querySelector('.unfold')
 fold.onclick=()=>{
  translation.hidden=!translation.hidden
  fold.setAttribute('aria-expanded',String(!translation.hidden))
  fold.textContent=translation.hidden?'Unfold the Italian ↓':'Fold it back ↑'
 }
 let verse=0
 function read(step){
  verse=(verse+step+atticVerses.length)%atticVerses.length
  spread.querySelector('.original div').textContent=atticVerses[verse][0]
  translation.querySelector('div').textContent=atticVerses[verse][1]
  spread.querySelector('span').textContent='Stanza '+(verse+1)+' / '+atticVerses.length
 }
 spread.querySelector('.verses button').onclick=()=>read(-1)
 spread.querySelector('.verses button:last-child').onclick=()=>read(1)
 read(0)
}

function television(piece){
 const channels=[
  [piece,'WordCamp · Milano, 2011','art/wordcamp.jpg'],
  [document.getElementById('predictions'),'The crystal ball · 2020','art/attic-future2.webp']
 ]
 const tv=document.createElement('section')
 tv.innerHTML='<div class="set"><div class="screen"></div><button class="dial" aria-label="Next channel" title="Next channel"></button><button class="dial" aria-label="Previous channel" title="Previous channel"></button></div>'+
  '<div class="tuner"><button aria-label="Channel down">−</button><span aria-live="polite"></span><button aria-label="Channel up">+</button></div><div class="programme"></div>'
 const screen=tv.querySelector('.screen'),info=tv.querySelector('.programme')
 let index=0
 function tune(step){
  index=(index+step+channels.length)%channels.length
  const [source,name,image]=channels[index]
  const link=source.querySelector('a[href*="youtube.com"]:not(:has(img))').cloneNode(true)
  const url=new URL(link.href)
  link.target='_blank'
  link.rel='noopener noreferrer'
  link.textContent='YouTube · '+link.textContent
  info.replaceChildren(source.querySelector('h2').cloneNode(true),source.querySelector('p').cloneNode(true),link)
  tv.querySelector('.tuner span').textContent='CH 0'+(index+1)+' · '+name
  const play=document.createElement('button')
  play.setAttribute('aria-label','Play '+name)
  play.innerHTML='<img alt="" src="'+image+'"><span>▶</span>'
  screen.replaceChildren(play)
  play.onclick=()=>{
   const frame=document.createElement('iframe')
   frame.title=name
   frame.allow='autoplay; fullscreen; picture-in-picture'
   frame.src='https://www.youtube-nocookie.com/embed/'+url.searchParams.get('v')+'?autoplay=1&playsinline=1&start='+parseInt(url.searchParams.get('t'),10)
   screen.replaceChildren(frame)
   frame.focus()
  }
 }
 tv.querySelector('.dial').onclick=tv.querySelector('.tuner button:last-child').onclick=()=>tune(1)
 tv.querySelector('.dial + .dial').onclick=tv.querySelector('.tuner button').onclick=()=>tune(-1)
 // Keep the first programme separate from the live controls when tuning back to it.
 channels[0][0]=piece.cloneNode(true)
 piece.replaceChildren(tv)
 tune(0)
}
