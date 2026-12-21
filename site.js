// Reuse the static reading copy in the interactive tree.
const stories = document.querySelector('.tree-stories')
const notes = new Map(Array.from(stories.querySelectorAll('[data-key]'), section => [
  section.dataset.key, section
]))
stories.remove()

const modal = document.querySelector('dialog[aria-labelledby="title"]')
const navigation = modal.querySelector('nav')
const themes = Array.from(document.querySelectorAll('.tree button'), pin => ({
  key: pin.dataset.note, label: pin.textContent
}))

function showNote(key) {
  const story = notes.get(key).cloneNode(true)
  const title = story.querySelector('h2')
  if (key === 'credits') title.querySelector('span').remove()
  title.id = 'title'
  title.setAttribute('aria-live','polite')
  modal.querySelectorAll(':scope > small, :scope > h2, :scope > p, :scope > a').forEach(node => node.remove())
  navigation.before(...story.children)
  modal.dataset.place = key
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

const storyHashes = new Map(themes.map(({key}) => [key, '#' + notes.get(key).id]))

// The thread crosses the four rings, outside their chronological sequence.
const thread = document.querySelector('.thread')
storyHashes.set('communities', thread.hash)
thread.setAttribute('aria-haspopup', 'dialog')
thread.addEventListener('click', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  event.preventDefault()
  openStory('communities')
})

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
  const story = [...storyHashes].find(([, hash]) => hash === location.hash)
  if (story) showNote(story[0])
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
    const city = notes.get(pin.dataset.note).querySelector('small').textContent.split('/')[0].trim()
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
const keynote = ['we-win-together', document.querySelector('[data-keynote]').alt, 2026]
const memories = [
  ['grembiuli', 'A shopfront in Brescia', 2013, 'Italy'],
  ['pendolo', 'Handwritten notes on squared paper', 2013, 'Italy'],
  ['beach', 'A blue boat pulled up on the sand', 2005, 'Brazil'],
  ['workshop', 'A wall of colourful sticky notes', 'c. 2014', 'Italy'],
  ['wordcamp', 'Audience facing the screen at WordCamp', 2011, 'Italy'],
  ['summit', 'Carlo on stage at the Employee Engagement Summit', 2024, 'UK', 'Lily Doyle'],
  ['london', 'A statue balancing on a bell', 2014, 'UK'],
  ['lab', 'The Circolab hacklab', 'c. 2005', 'Italy'],
  ['cadorna', 'A giant needle and thread in the square', 2012, 'Italy'],
  ['books-pig', 'A toy pig on a pile of books', 'c. 2012', 'Italy']
]
const portraits = [
  ['camera', 'Carlo photographing his reflection', 2004, 'Brazil'],
  ['mug', 'Carlo at a computer behind a blue mug', 2004, 'Brazil'],
  ['flowers', 'Carlo in front of a yellow landscape', 'c. 2016', 'UK'],
  ['firefox', 'Carlo wearing a Firefox T-shirt', 'c. 2010', 'Italy'],
  ['balloons', 'Carlo beside balloons bearing his face', 'c. 2018', 'UK'],
  ['smile', 'Carlo smiling', 2017, 'UK']
]
const photoPrint = document.querySelector('#print')
const enlargement = photoPrint.querySelector('img')
function showPrint(frame) {
  const [name, description, year, country, photographer] = frame
  enlargement.src = 'art/' + name + '.jpg'
  enlargement.alt = description
  photoPrint.setAttribute('aria-label', description)
  photoPrint.querySelector('figcaption').textContent = [year, country, photographer && 'Photo by ' + photographer].filter(Boolean).join(' · ')
  photoPrint.showModal()
}
photoPrint.addEventListener('click', event => {
  if (event.target === photoPrint) photoPrint.close()
})
for (const strip of document.querySelectorAll('.film div')) {
  const buttons = Array.from(strip.children, (image, index) => {
    const portrait = index % 2 === (strip.closest('.faces') ? 0 : 1)
    const frame = image.hasAttribute('data-keynote') ? keynote : portrait ? portraits.shift() : memories.splice(Math.floor(Math.random()*memories.length), 1)[0]
    const button = document.createElement('button')
    button.setAttribute('aria-haspopup', 'dialog')
    button.setAttribute('aria-label', 'Enlarge photo: ' + frame[1])
    const thumb = new Image()
    thumb.alt = ''
    thumb.srcset = 'art/thumbs/' + frame[0] + '.webp'
    thumb.src = 'art/' + frame[0] + '.jpg'
    button.append(thumb)
    button.onclick = () => showPrint(frame)
    return button
  })
  strip.replaceChildren(...buttons)
}
