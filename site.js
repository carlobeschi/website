const notes = {
  brescia: ['Brescia  /  Early web', 'View source.', 'I started building websites when the web was still figuring out what it wanted to be. Twenty-five years later, I find myself in a remarkably similar situation with AI.'],
  thesis: ['Bologna  /  2005', 'Who makes the front page?', 'Anyone could post to Indymedia Italia. Deciding which stories made the front page was another matter. For my thesis I studied that process from the inside.'],
  cordel: ['Fortaleza  /  Portuguese to Italian', 'Caboclo roceiro', 'I spent three years studying oral traditions in Ceará, in north-eastern Brazil. Somewhere along the way I tried to get Patativa do Assaré to speak Italian.'],
  london: ['London  /  Product engineering', 'How was your Tuesday?', 'I work at Treatwell, helping teams build and run software. Lately a lot of my time has gone into figuring out with them where AI helps and where it gets in the way.'],
  credits: ['Carlo Beschi  /  v0.11', 'How this grew.', `I drew a tree on a piece of paper. I wanted to tell my story in places, with the youngest years at the centre and London out near the bark.

I talked it through with ChatGPT, sharing sketches and trying out ideas. We used Midjourney for the tree and the film strip, then mixed in photographs from my old website. Codex turned our conversations into HTML, CSS and a little JavaScript.

The grey hair is entirely my own.`]
}

const modal = document.querySelector('dialog')
for (const button of document.querySelectorAll('[data-note]')) {
  button.addEventListener('click', () => {
    const [tag, title, text] = notes[button.dataset.note]
    modal.querySelector('small').textContent = tag
    modal.querySelector('h2').textContent = title
    modal.querySelector('p').textContent = text
    modal.showModal()
  })
}
modal.addEventListener('click', event => {
  const r = modal.getBoundingClientRect()
  if (event.clientX < r.left || event.clientX > r.right ||
      event.clientY < r.top || event.clientY > r.bottom) modal.close()
})

const fragment=document.querySelector('.fragment')
const pieces=[fragment.textContent,notes.brescia[2],'I’ve spent a good part of my working life trying to understand how people build technology together, and how technology changes the way people work together.']
let n=0
for(const [id,step] of [['next',1],['prev',-1]])document.getElementById(id).onclick=()=>{
 n=(n+step+pieces.length)%pieces.length
 fragment.textContent=pieces[n]
 document.querySelector('.turn small').textContent='0'+(n+1)+' / 03'
}
