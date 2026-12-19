const photographs = [
  ['books','ASOS · London','A library for <i>one?</i>','portrait-asos','Carlo in a pale blue shirt against a white background','My official ASOS portrait.',
   'The CIO was my boss’s boss’s boss. I knew she walked past my desk, so I left my books where she could see them.',
   'Every so often she’d stop and borrow one. I got to choose what went on the shelf. She got to choose what to read.'],
  ['partners','Studio Synthesis · Italy','Around the <i>table.</i>','partners','The founder of Studio Synthesis addressing a room of partners seated around a table','A meeting of vtiger CRM partners.',
   'That’s the founder of Studio Synthesis speaking. I was leading a team of six engineers and still writing code.',
   'I also helped bring together a network of commercial partners for vtiger, an open-source CRM. This is what that network looked like when we got everyone in a room.'],
  ['feedback','Adventures with Agile · 2018','What did <i>you</i> see?','awa-feedback','Two speakers seated in front of an audience and a slide with an eye','Toby and me, London.',
   'Two chairs, a couple of sheets of paper and a question for the room. Toby and I were talking about feedback and personal growth.',
   'There’s a question I like to ask people I’ve worked with. How would you rate the support I’ve given you? It feels quite different when you’re the one waiting for the answer.'],
  ['stage','Agile in the City · London · 2017','The first <i>talk.</i>','20170615_121431','Carlo by a flip chart in a Choose Love T-shirt','The making of a lean-agile coach, with Luca Minudel.',
   'Here I am about to give a workshop with Luca Minudel. A year later, at Aginext London, I shared the stage with Katie Cadge, Balaji Dasari and Simon Jobling.',
   'They were Agile Delivery Managers at ASOS, speaking in public for the first time. Helping someone give their first talk is still my favourite part of organising events.']
]
const album = document.querySelector('#album')
let current = 0
function displayPhoto(index) {
  current = (index + photographs.length) % photographs.length
  const [key,tag,title,file,alt,caption,first,last] = photographs[current]
  const image = album.querySelector('img')
  image.src = 'art/' + file + '.webp'
  image.className = ['books','stage'].includes(key) ? 'portrait' : ''
  image.alt = alt
  album.querySelector('figcaption').textContent = caption
  album.querySelector('.tag').textContent = tag
  album.querySelector('h2').innerHTML = title
  album.querySelector('.first').textContent = first
  album.querySelector('.last').textContent = last
  album.querySelector('.controls small').textContent = '0'+(current+1)+' / 0'+photographs.length
  album.querySelector('a').hidden = key !== 'feedback'
}
album.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
  displayPhoto(current + (i ? 1 : -1))
  history.replaceState(null,'','#'+photographs[current][0])
})
function jumpPhoto(){
  const index = photographs.findIndex(item=>'#'+item[0]===location.hash)
  if(index>=0){displayPhoto(index);album.scrollIntoView()}
}
displayPhoto(0)
jumpPhoto()
window.addEventListener('hashchange',jumpPhoto)
