const notes = {
  brescia: ['Brescia & Bologna  /  Early web', 'Word of mouth.', 'At Circolab, a hacklab in Brescia, we installed Linux and offered free internet access to migrants. Word got around. Every Sunday, more people turned up.\n\nAt Indymedia Italia anyone could publish a story. But who decided what made the front page? I wrote my thesis on citizen journalism from inside the collective.'],
  cordel: ['Fortaleza  /  Poetry in translation', 'Caboclo roceiro', 'I used to write poetry. In north-eastern Brazil I fell in love with the poetry people recited from memory. I spent three years at the Federal University of Ceará studying oral traditions and literatura de cordel.\n\nI translated several poems by Patativa do Assaré into Italian. I also wrote an essay about the choices I had to make along the way. Take the title of one poem. In my Italian version, Caboclo roceiro became Contadino del deserto.'],
  london: ['London  /  Product engineering', 'Loans, clothes and haircuts.', 'I moved to London to work in fintech at 4finance. Then came ASOS and Treatwell. Somewhere along the way I swapped writing code for helping teams build, ship and run software. I still like getting my hands dirty.'],
  agile: ['Italy  /  Communities and change', 'I came for the talks.', 'I went to Italian Agile Days as a participant and ended up chairing the conference. Along the way we turned a community into an association, the Italian Agile Movement. I was its first president.\n\nI’m a community guy. Over the years I’ve nurtured communities inside and outside the companies I’ve worked for. I’ve organised events and spoken at dozens of meetups and conferences. One of my favourite bits? Helping someone give their first talk.'],
  ai: ['Treatwell  /  Humans & AI', 'Who gets to build things?', 'I’ve spent years thinking about what makes people work well together.\n\nMore recently, I found myself asking the same question about machines.\n\nSo I gave a few of them a room, something to do, and watched what happened.\n\nAt Treatwell, I invited a dozen colleagues to become AI Ambassadors and share what they were trying. I’m curious about who gets to build things when writing code is no longer a prerequisite.'],
  credits: ['Carlo Beschi  /  v0.15.3', 'How this grew.', `I drew a tree on a piece of paper. I wanted to tell my story in places, with the youngest years at the centre and London out near the bark.

I talked it through with ChatGPT, sharing sketches and trying out ideas. We used Midjourney for the tree and the film stock, then filled the frames with photographs from my old websites and albums. Codex turned our conversations into HTML, CSS and a little JavaScript.

Employee Engagement Summit, London, 2024. Photograph by Lily Doyle.

The grey hair is entirely my own.`]
}

const modal = document.querySelector('dialog')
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
      button.onclick = () => showNote(target.key)
    }
  }
  if (!modal.open) modal.showModal()
  else modal.querySelector('form button').focus({preventScroll:true})
  modal.scrollTop = 0
}

for (const button of document.querySelectorAll('[data-note]')) {
  button.addEventListener('click', () => showNote(button.dataset.note))
}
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
const pieces=[fragment.textContent,'What drew me to the web was the idea that anyone could have access to a world of knowledge and add to it.','As my hair turns gray, I’ve come to value simplicity over sophistication, honesty over praise, springs over summers, presence over ambition, and kindness above all.']
let n=0
for(const [id,step] of [['next',1],['prev',-1]])document.getElementById(id).onclick=()=>{
 n=(n+step+pieces.length)%pieces.length
 fragment.textContent=pieces[n]
 document.querySelector('.turn small').textContent='0'+(n+1)+' / 03'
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
