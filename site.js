const notes = {
  brescia: ['Brescia  /  Early web', 'Word of mouth.', 'What I loved about the early web was the idea that anyone could get online and share what they knew. At Circolab, a hacklab in Brescia, we installed Linux and offered free internet access to migrants. Word got around. Every Sunday, more people turned up.'],
  thesis: ['Bologna  /  2005', 'When hackers get political.', 'Indymedia Italia brought my social activism and my love of hacking together. Anyone could publish a story. But who got to decide which stories made the front page? I wrote my thesis on citizen journalism from inside the collective.'],
  cordel: ['Fortaleza  /  Poetry in translation', 'Caboclo roceiro', 'I fell in love with the oral poetry of north-eastern Brazil. I spent three years at the Federal University of Ceará studying popular traditions, including literatura de cordel. I also translated poems by Patativa do Assaré from Portuguese into Italian.'],
  london: ['London  /  Product engineering', 'Loans, clothes and haircuts.', 'I moved to London to work in fintech at 4finance. After a few years at ASOS, I joined Treatwell. I help teams build and run software, and lately we’ve been figuring out together where AI helps and where it gets in the way.'],
  credits: ['Carlo Beschi  /  v0.12', 'How this grew.', `I drew a tree on a piece of paper. I wanted to tell my story in places, with the youngest years at the centre and London out near the bark.

I talked it through with ChatGPT, sharing sketches and trying out ideas. We used Midjourney for the tree and the film stock, then filled the frames with photographs from my old websites and albums. Codex turned our conversations into HTML, CSS and a little JavaScript.

The grey hair is entirely my own.`]
}

const modal = document.querySelector('dialog')
for (const button of document.querySelectorAll('[data-note]')) {
  button.addEventListener('click', () => {
    const [tag, title, text] = notes[button.dataset.note]
    modal.querySelector('small').textContent = tag
    modal.querySelector('h2').textContent = title
    modal.querySelector('p').textContent = text
    modal.dataset.place = button.dataset.note
    modal.querySelector('a').hidden = button.dataset.note !== 'thesis'
    modal.showModal()
    modal.scrollTop = 0
  })
}
modal.addEventListener('click', event => {
  const r = modal.getBoundingClientRect()
  if (event.clientX < r.left || event.clientX > r.right ||
      event.clientY < r.top || event.clientY > r.bottom) modal.close()
})

const fragment=document.querySelector('.fragment')
const pieces=[fragment.textContent,'What drew me to the web was the idea that anyone could have access to a world of knowledge and add to it.','I’ve spent a good part of my working life trying to understand how people build technology together, and how technology changes the way people work together.']
let n=0
for(const [id,step] of [['next',1],['prev',-1]])document.getElementById(id).onclick=()=>{
 n=(n+step+pieces.length)%pieces.length
 fragment.textContent=pieces[n]
 document.querySelector('.turn small').textContent='0'+(n+1)+' / 03'
}

// Compare the labels without changing the default journey through the four cities.
const layout = new URLSearchParams(location.search).get('tree')
if (layout === 'both' || layout === 'themes') {
  const themes = {brescia:'Community', thesis:'Citizen journalism', cordel:'Poetry', london:'Software'}
  for (const pin of document.querySelectorAll('.tree button')) {
    const city = pin.textContent
    pin.textContent = themes[pin.dataset.note]
    if (layout === 'both') {
      const caption = document.createElement('small')
      caption.textContent = city
      pin.append(caption)
    }
  }
}
