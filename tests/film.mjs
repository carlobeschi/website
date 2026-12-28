// The existing twelve prints remain the no-script edition.
const groups = {
  portrait: ['firefox', 'flowers', 'aged-four', 'spiedo', 'accelerate', 'cambridge'],
  place: ['snow', 'beach', 'squirrel', 'duomo', 'station', 'oggi'],
  work: ['workshop', 'stickers', 'standing-desk', 'preparation', 'lego'],
  detail: ['tagliatelle', 'windowsill', 'books-pig', 'we-win-together', 'peony', 'bottles']
}

const additions = {
  duomo: ['Piazza Duomo in Brescia at dusk', '2014 · Italy'],
  station: ['Light on the tracks at Brescia station', '2014 · Italy'],
  spiedo: ['Carlo preparing spiedo bresciano by the fire', '2014 · Italy'],
  peony: ['Pink peonies in bloom', '2014 · Italy'],
  bottles: ['Three water bottles, each labelled Carlo', '2014 · Italy'],
  'standing-desk': ['A laptop raised on books to make a standing desk', '2015 · Italy'],
  oggi: ['Three hearts in a shop window under the words Oggi ti amo', '2015 · Italy'],
  preparation: ['Yellow sticky notes on the corner of a table, shoes below', '2015 · Italy'],
  lego: ['Red LEGO model in the foreground of a training session', '2015 · Italy'],
  accelerate: ['Carlo in a Treatwell hoodie with a toothbrush and a copy of Accelerate', '2022 · UK'],
  cambridge: ['Carlo in the fields near Cambridge', '2024 · UK']
}
export const extraPrints = Object.keys(additions).map(name => 'art/' + name + '.jpg')

export function buildFilm(html) {
  const prints = new Map()
  const page = html.replace(/(<div class="film [^>]+>\s*<div>)([\s\S]*?)(<\/div>)/g, (_, start, strip, end) => {
    for (const [tag, name] of strip.matchAll(/<img src="art\/([\w-]+)\.jpg"[^>]*>/g)) prints.set(name, tag)
    return start + '<noscript>' + strip + '</noscript>' + end
  })
  for (const [name, [alt, caption]] of Object.entries(additions)) {
    prints.set(name, `<img src="art/${name}.jpg" alt="${alt}" data-caption="${caption}">`)
  }
  // Template images are inert. Only the twelve selected thumbnails are requested.
  const pool = Object.entries(groups).flatMap(([group, names]) => names.map(name => {
    if (!prints.has(name)) throw Error('Missing print: ' + name)
    if (!/data-caption="(?:c\. )?\d{4} · [A-Z][^"]*"/.test(prints.get(name))) throw Error('Missing year or country: ' + name)
    return prints.get(name).replace(' alt=', ` data-group="${group}" alt=`)
  }))
  return page.replace('</main>', '</main>\n<template id="prints">' + pool.join('\n') + '</template>')
}
