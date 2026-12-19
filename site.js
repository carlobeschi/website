const notes = {
  brescia: ['Brescia & Bologna  /  Early 2000s', 'Word of mouth.', 'At Circolab, a hacklab in Brescia, we installed Linux and offered free internet access to migrants. Word got around. Every Sunday, more people turned up.\n\nAt Indymedia Italia anyone could publish a story. Who chose the lead stories? We wrote them together and agreed on them by email. I wrote my thesis on citizen journalism from inside that collective.'],
  london: ['Brescia, Milan & London  /  2000s onwards', 'Loans, clothes and haircuts.', 'I started out writing software in Brescia. At DevSum and Casa.it, I went from writing code to leading teams and managing technical programmes.\n\nIn London I coached teams through an agile transformation at 4finance (loans), worked on software delivery at ASOS (clothes) and helped connect salons to the Treatwell marketplace (haircuts).'],
  agile: ['Italy & UK  /  2010s onwards', 'How do we know we’re getting better?', 'I co-founded WebDeBS with friends in Brescia. At Italian Agile Days I went from attendee to conference chair. I was the first president of the Italian Agile Movement.\n\nAn agile transformation is a big undertaking. How do you tell whether it’s helping? At ASOS and Treatwell I explored that question through the DORA research.'],
  ai: ['Independent research  /  2020s onwards', 'Who’s studying whom?', 'I’ve spent years thinking about how people write software together. What happens when one of the programmers is an AI agent? What if both are?\n\nIn PairBench, I studied how AI agents write code in pairs. In The Motion, two agents argue about the tech news. Now I’m experimenting with AI agents as research assistants. Their subject? Other AI agents.'],
  credits: ['Carlo Beschi  /  v0.16', 'How this grew.', `I drew a tree on a piece of paper. I wanted to tell my story in places, with the youngest years at the centre and London out near the bark.

I talked it through with ChatGPT, sharing sketches and trying out ideas. We used Midjourney for the tree and the film stock, then filled the frames with photographs from my old websites and albums. Codex turned our conversations into HTML, CSS and a little JavaScript.

On stage: Employee Engagement Summit, London, 2024. Photograph by Lily Doyle.

The grey hair is entirely my own.`]
}

const modal = document.querySelector('dialog[aria-labelledby="title"]')
const navigation = modal.querySelector('nav')
const themes = Array.from(document.querySelectorAll('.tree button'), pin => ({
  key: pin.dataset.note, label: pin.textContent
}))

function showNote(key) {
  const [tag, title, text] = notes[key]
  modal.querySelector('small').textContent = tag
  modal.querySelector('h2').textContent = title
  modal.querySelector('p').textContent = text
  modal.dataset.place = key
  for (const link of modal.querySelectorAll('a[data-story]')) {
    link.hidden = link.dataset.story !== key
  }
  const index = themes.findIndex(theme => theme.key === key)
  navigation.hidden = index < 0
  if (!navigation.hidden) {
    for (const [direction, offset] of [['previous', -1], ['next', 1]]) {
      const target = themes[(index + offset + themes.length) % themes.length]
      const button = navigation.querySelector('#' + direction + '-story')
      button.querySelector('span:not([aria-hidden])').textContent = target.label
      button.setAttribute('aria-label', direction + ' story, ' + target.label)
      button.onclick = () => openStory(target.key)
    }
  }
  if (!modal.open) modal.showModal()
  else modal.querySelector('form button').focus({preventScroll:true})
  modal.scrollTop = 0
}

const storyHashes = new Map([
  ['brescia', '#media-activism'],
  ['london', '#software-engineering'], ['agile', '#agile'], ['ai', '#humans-and-ai']
])

function openStory(key) {
  const hash = storyHashes.get(key)
  if (hash) {
    // A single Back returns to the tree, even after paging through several stories.
    if (modal.open) history.replaceState(history.state, '', hash)
    else history.pushState({fromTree:true}, '', hash)
  }
  showNote(key)
}

function syncStory() {
  if (location.hash === '#literature') return location.replace('attic.html#poetry')
  if (location.hash === '#communities') return location.replace('attic.html#communities')
  const story = themes.find(t => storyHashes.get(t.key) === location.hash)
  if (story) showNote(story.key)
  else if (modal.open) modal.close()
}

for (const button of document.querySelectorAll('[data-note]')) {
  button.addEventListener('click', () => openStory(button.dataset.note))
}
modal.addEventListener('close', () => {
  if (modal.open || storyHashes.get(modal.dataset.place) !== location.hash) return
  if (history.state?.fromTree) history.back()
  else history.replaceState(null, '', location.pathname + location.search)
})

window.addEventListener('hashchange', syncStory)
syncStory()
modal.addEventListener('keydown', event => {
  if (navigation.hidden || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  navigation.querySelector(event.key === 'ArrowLeft' ? '#previous-story' : '#next-story').click()
})
modal.addEventListener('click', event => {
  if (event.target !== modal) return
  const r = modal.getBoundingClientRect()
  if (event.clientX < r.left || event.clientX > r.right ||
      event.clientY < r.top || event.clientY > r.bottom) modal.close()
})

const fragment=document.querySelector('.fragment')
const pieces=[fragment.textContent,'What drew me to the web was the idea that anyone could have access to a world of knowledge and add to it.','As my hair turns grey, I’ve come to value simplicity over sophistication, honesty over praise, springs over summers, presence over ambition, and kindness above all.']
function renderFragment(node, index) {
  node.textContent = pieces[index]
  if (index !== 2) return
  const [pairs, ending] = pieces[index].split(', and ')
  const terms = /(simplicity|sophistication|honesty|praise|springs|summers|presence|ambition)/
  node.replaceChildren(...pairs.split(terms).map((part, i) => {
    if (i % 2 === 0) return part
    const term = document.createElement('em')
    term.textContent = part
    return term
  }))
  const last = document.createElement('span')
  last.className = 'kindness'
  const word = document.createElement('em')
  word.textContent = 'kindness'
  last.append('and ', word, ending.slice(word.textContent.length))
  node.append(', ', last)
}
// Keep the arrow still while the fragments change length.
for(let i = 1; i < pieces.length; i++){
 const measure=document.createElement('span')
 measure.className='fragment'
 measure.setAttribute('aria-hidden','true')
 renderFragment(measure, i)
 fragment.after(measure)
}
let n=0
document.getElementById('next').onclick=()=>{
 n=(n+1)%pieces.length
 renderFragment(fragment, n)
}

// Keep direct links to the two geographical studies.
const layout = new URLSearchParams(location.search).get('tree')
if (layout === 'both' || layout === 'cities') {
  for (const pin of document.querySelectorAll('.tree button')) {
    const city = notes[pin.dataset.note][0].split('/')[0].trim()
    if (layout === 'cities') pin.textContent = city
    else {
      const caption = document.createElement('small')
      caption.textContent = city
      pin.append(caption)
    }
  }
}

// Keep the two loose ends under the photographs as the layout changes.
const filmLines = document.querySelector('.film-lines')
function drawFilmLines(){
  const rect = selector => document.querySelector(selector).getBoundingClientRect()
  const box = filmLines.getBoundingClientRect()
  const first = rect('.faces'), last = rect('.places')
  const tree = rect('.tree'), text = rect('.bio article')
  const y = first.top + first.height * .53 - box.top
  const h = last.top + last.height * .52 - box.top - y
  if(h <= 0) return
  const strokes = filmLines.querySelectorAll('path')
  for(const side of [0,1]){
    const edge = side ? box.right : box.left
    const distance = r => side ? edge-r.right : r.left-edge
    const from = distance(first)+first.width*.035
    const to = distance(last)+last.width*.035
    const margin = Math.max(12,Math.min(154,distance(tree)*.81,distance(text)*.86))
    const x = v => side ? box.width-v : v
    const point = (a,b) => x(a*margin)+' '+(y+h*b)
    const p = point
    const start = 'M'+x(from)+' '+y
    const end = x(to)+' '+(y+h)
    const left = start+
      ' C'+p(.66,.015)+' '+p(.18,.078)+' '+p(.39,.254)+
      ' S'+p(.93,.513)+' '+p(.46,.652)+
      ' C'+p(.05,.775)+' '+p(.08,.98)+' '+end
    const right = start+
      ' C'+p(.28,.055)+' '+p(.06,.15)+' '+p(.55,.36)+
      ' C'+p(1.54,.72)+' '+p(-.12,.55)+' '+p(.48,.41)+
      ' C'+p(1,.283)+' '+p(.72,.58)+' '+p(.38,.71)+
      ' Q'+p(-.13,.933)+' '+end
    strokes[side*2].setAttribute('d',side?right:left)
    strokes[side*2+1].setAttribute('d',side?
      'M'+p(.38,.74)+' Q'+p(.02,.91)+' '+x(to*.84)+' '+(y+h*.99):
      'M'+p(.46,.65)+' C'+p(.18,.73)+' '+p(.09,.83)+' '+p(.57,.893))
  }
}
const filmLayout = new ResizeObserver(drawFilmLines)
for(const node of document.querySelectorAll('main,.faces,.places,.bio,.tree,.bio article'))filmLayout.observe(node)
drawFilmLines()

// Keep the portraits in sequence. Draw the other frames without replacement.
const memories = [
  ['grembiuli', 'A shopfront in Brescia', 'Brescia. Aprons for women and children.'],
  ['pendolo', 'Handwritten notes on squared paper', 'A commuter’s notebook.'],
  ['beach', 'A blue boat pulled up on the sand', 'A boat on the beach.'],
  ['workshop', 'A wall of colourful sticky notes', 'A workshop. Before we ran out of wall.'],
  ['wordcamp', 'Audience facing the screen at WordCamp', 'WordCamp Milano · 2011'],
  ['summit', 'Carlo on stage at the Employee Engagement Summit', 'Employee Engagement Summit · London, 2024', 'Photo by Lily Doyle'],
  ['london', 'A statue balancing on a bell', 'London. A balancing act.'],
  ['lab', 'The Circolab hacklab', 'Circolab · Brescia', 'Linux and free internet on Sundays.'],
  ['cadorna', 'A giant needle and thread in the square', 'Milano Cadorna · 2012', 'There’s that thread again.'],
  ['books-pig', 'A toy pig on a pile of books', 'At the office · 2012', 'The pig was in charge of Kanban.']
]
const portraits = [
  ['camera', 'Carlo photographing his reflection', 'Me, before the front camera.'],
  ['mug', 'Carlo at a computer behind a blue mug', 'me and my (plastic 😱) mug - Tremembé, BR, 2004'],
  ['flowers', 'Carlo in front of a yellow landscape', 'Me, in a field of yellow.'],
  ['firefox', 'Carlo wearing a Firefox T-shirt', 'Me and my browser of choice.'],
  ['balloons', 'Carlo beside balloons bearing his face', 'Five of me. One was probably enough.'],
  ['smile', 'Carlo smiling', 'The grey hair is entirely my own.']
]
const photoPrint = document.querySelector('#print')
const enlargement = photoPrint.querySelector('img')
function showPrint(frame) {
  const [name, description, caption, detail] = frame
  enlargement.src = 'art/' + name + '.jpg'
  enlargement.alt = description
  photoPrint.querySelector('figcaption').textContent = caption
  photoPrint.querySelector('#print-detail').textContent = detail || ''
  photoPrint.showModal()
}
photoPrint.addEventListener('click', event => {
  if (event.target === photoPrint) photoPrint.close()
})
for (const strip of document.querySelectorAll('.film div')) {
  const buttons = Array.from(strip.children, (_, index) => {
    const portrait = index % 2 === (strip.closest('.faces') ? 0 : 1)
    const frame = portrait ? portraits.shift() : memories.splice(Math.floor(Math.random()*memories.length), 1)[0]
    const button = document.createElement('button')
    button.setAttribute('aria-haspopup', 'dialog')
    button.setAttribute('aria-label', 'Enlarge photo: ' + frame[1])
    const thumb = new Image()
    thumb.alt = ''
    thumb.src = 'art/' + frame[0] + '.jpg'
    button.append(thumb)
    button.onclick = () => showPrint(frame)
    return button
  })
  strip.replaceChildren(...buttons)
}
