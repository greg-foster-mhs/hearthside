// The cabin, drawn as pixel sprites under HD-2D style light: a fire that
// blooms, moonlight through the window, soft shadows, rim light on the side
// facing the hearth, drifting embers and out-of-focus foreground glints.
//
// Layout: the chat column sits in the middle of the window, so the scene is
// two clusters that stay beside it. Both are 70 x 112 boxes of the same size
// (the space left of the column and right of it), so they share one scale
// and one floor line. The wall and floor are drawn in the right box's units
// and spill across the whole window.

import type { Husky } from '../types'
import { DOG_CURL, DOG_LIE, DOG_SIT, DOG_WALK_A, DOG_WALK_B, MAN, WOMAN, recolor, render } from './sprites'
import type { Art, CoatRamp } from './sprites'

type Pal = Record<string, string>

export type Coat = { name: string; ramp: CoatRamp | null }

// Each coat maps the sheet's gray-and-white husky onto its own colors.
export const COATS: Coat[] = [
  { name: 'all-white', ramp: { topDark: '#a29d94', topLight: '#e8e4dc', whiteDark: '#dedad2', whiteLight: '#fdfcf8' } },
  { name: 'black-and-white', ramp: { topDark: '#141418', topLight: '#55575f', whiteDark: '#c8c6cc', whiteLight: '#f6f5f1' } },
  { name: 'black', ramp: { topDark: '#111114', topLight: '#3a3b42', whiteDark: '#3a3b42', whiteLight: '#6a6b74' } },
  { name: 'red-and-white', ramp: { topDark: '#4a2412', topLight: '#c8834e', whiteDark: '#d2c8bc', whiteLight: '#fbf5ec' } },
  {
    name: 'tricolor',
    ramp: { topDark: '#141418', topLight: '#4a4c54', whiteDark: '#cdc8c4', whiteLight: '#f8f5ef', copper: ['#8a4a22', '#d08850'] },
  },
  { name: 'gray-and-white', ramp: null },
]

const OUT = '#17120f'
const EYE = '#5ec4ff'
const RIM = '#ffa24a'

// A character map to one path per color. With `rim`, the last lit pixel of
// each row (the side facing the fire) also goes into a warm overlay path.
function sprite(rows: string[], pal: Pal, mirror = false, rim = false): string {
  const w = Math.max(...rows.map(r => r.length))
  const paths: Record<string, string> = {}
  let rimPath = ''
  rows.forEach((raw, y) => {
    let row = raw.padEnd(w, '.')
    if (mirror) row = row.split('').reverse().join('')
    let x = 0
    while (x < w) {
      const c = row[x]!
      const color = pal[c]
      if (color === undefined) {
        x++
        continue
      }
      let end = x
      while (end < w && row[end] === c) end++
      paths[color] = (paths[color] ?? '') + `M${x} ${y}h${end - x}v1h${x - end}z`
      x = end
    }
    if (rim) {
      let last = w - 1
      while (last >= 0 && row[last] === '.') last--
      if (last > 0 && row[last] === 'O' && row[last - 1] !== 'O' && row[last - 1] !== '.') {
        rimPath += `M${last - 1} ${y}h1v1h-1z`
      }
    }
  })
  return (
    Object.entries(paths)
      .map(([c, d]) => `<path fill="${c}" d="${d}"/>`)
      .join('') + (rimPath ? `<path class="rim" fill="${RIM}" d="${rimPath}"/>` : '')
  )
}

const R = (x: number, y: number, w: number, h: number, c: string, cls = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"${cls ? ` class="${cls}"` : ''}/>`

const g = (inner: string, x = 0, y = 0, cls = '') =>
  `<g transform="translate(${x} ${y})"${cls ? ` class="${cls}"` : ''}>${inner}</g>`

const gs = (inner: string, x: number, y: number, k: number, cls = '') =>
  `<g transform="translate(${x} ${y}) scale(${k})"${cls ? ` class="${cls}"` : ''}>${inner}</g>`

const eyelids = (eyes: [number, number, number, number][], color: string, cls: string) =>
  eyes.map(([x, y, w, h]) => R(x, y, w, h, color, cls)).join('')

// A soft contact shadow under something standing on the floor.
const shadow = (cx: number, cy: number, rx: number, ry = 1.6) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#shade)"/>`

// ---------- fire ----------

const FIRE = [
  [
    '......y.......',
    '.....yy...y...',
    '....yoy...y...',
    '...yooy..yy...',
    '...yoooy.yoy..',
    '..yoorooyooy..',
    '..yoorrooooy..',
    '.yoorrwroooy..',
    '.yoorwwwrooyy.',
    'yoorwwwwwroooy',
    'yoorwwwwwwrooy',
    '.yorrwwwwrroy.',
    '..yoorrrrooy..',
    '...yyyyyyyy...',
  ],
  [
    '........y.....',
    '...y...yy.....',
    '...y..yoy.....',
    '..yy..yooy....',
    '..yoy.yooy....',
    '..yooyoooy.y..',
    '..yoorroooyy..',
    '.yoorrwrooy...',
    '.yoorwwwrooyy.',
    'yoorwwwwwroooy',
    'yoorwwwwwwrooy',
    '.yorrwwwwrroy.',
    '..yoorrrrooy..',
    '...yyyyyyyy...',
  ],
  [
    '.....y........',
    '.....yy...y...',
    '....yoyy..yy..',
    '....yooy.yoy..',
    '...yoooyyooy..',
    '...yoorooooy..',
    '..yoorrroooy..',
    '.yoorrwwrooy..',
    '.yoorwwwwrooy.',
    'yoorwwwwwroooy',
    'yoorwwwwwwrooy',
    '.yorrwwwwrroy.',
    '..yoorrrrooy..',
    '...yyyyyyyy...',
  ],
]
const FIRE_PAL: Pal = { y: '#d9451f', o: '#f08a24', r: '#f7c948', w: '#fff1b0' }



// Bottom-left foot of each place on the rug, in the right cluster's units.
const SLOTS = [
  { x: 38, y: 94 },
  { x: 50, y: 110 },
  { x: 8, y: 111 },
  { x: 28, y: 104 },
]

const WALK_MS = 8
const K = 0.5 // sprites carry twice the room's resolution

const tall = (a: Art) => a.rows.length * K
const wide = (a: Art) => a.rows[0]!.length * K

function husky(dog: Husky): string {
  const coat = COATS[dog.coat % COATS.length]!
  const slot = SLOTS[dog.slot % SLOTS.length]!
  const art = dog.pose === 'sit' ? DOG_SIT : dog.pose === 'lie' ? DOG_LIE : DOG_CURL
  const body = gs(render(art, recolor(art.pal, coat.ramp)), 0, 0, K)
  const rest =
    shadow(slot.x + wide(art) / 2, slot.y - 0.5, wide(art) / 2) +
    g(dog.pose === 'curl' ? g(body, 0, 0, 'breathe-wrap') : body, slot.x, slot.y - tall(art))

  if (!dog.walkIn) return rest

  const frame = (a: Art, cls: string) => gs(render(a, recolor(a.pal, coat.ramp)), 0, 0, K, cls)
  const walker = g(
    shadow(wide(DOG_WALK_A) / 2, tall(DOG_WALK_A) - 0.5, wide(DOG_WALK_A) / 2.2) +
      frame(DOG_WALK_A, 'la') +
      frame(DOG_WALK_B, 'lb'),
    0,
    0,
    'walk',
  )
  return g(g(walker, 0, 0, 'walker'), slot.x, slot.y - tall(DOG_WALK_A)) + g(rest, 0, 0, 'arrive')
}

// ---------- the room shell (wall and floor), in the right cluster's units ----------

const FLOOR_Y = 71

function shell(): string {
  return (
    R(-3000, -3000, 4000, 3068, 'url(#logs)') +
    R(-3000, FLOOR_Y, 4000, 600, 'url(#planks)') +
    // the far floor sits in shadow; the near floor catches the room light
    R(-3000, FLOOR_Y, 4000, 26, 'url(#floordepth)') +
    R(-3000, 68, 4000, 3, '#3a2213') +
    R(-3000, 68, 4000, 1, '#5a361d')
  )
}

// ---------- left cluster: bookshelf, window, reading lamp ----------

function bookshelf(): string {
  const x = 2
  const y = 22
  let s = shadow(x + 16, 70, 18, 1.4)
  s += R(x, y, 32, 47, '#3c2312') + R(x + 2, y + 2, 28, 43, '#1f1209') + R(x, y, 32, 1, '#55331c')
  const colors = ['#8e3329', '#3f6b4a', '#c99a4a', '#3b4a66', '#6d4f94', '#a86f14', '#7d2b26', '#4e7d3a']
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = y + 2 + shelf * 15
    let bx = x + 3
    let k = shelf * 3
    while (bx < x + 28) {
      const w = 2 + (k % 3 === 0 ? 1 : 0)
      const h = 9 + ((k * 5) % 4)
      if (!(shelf === 1 && bx > x + 18)) {
        s += R(bx, sy + 13 - h, w, h, colors[k % colors.length]!) + R(bx, sy + 13 - h + 2, w, 1, '#00000033')
      }
      bx += w + (k % 5 === 0 ? 1 : 0)
      k++
    }
    s += R(x + 2, sy + 13, 28, 2, '#4f3019')
  }
  // a little potted plant on the middle shelf
  s += R(x + 22, y + 24, 6, 4, '#a8553a') + R(x + 21, y + 19, 2, 5, '#4e7d3a') + R(x + 24, y + 17, 2, 7, '#5f9447') + R(x + 27, y + 20, 2, 4, '#4e7d3a')
  return s
}

function windowFrame(): string {
  const x = 42
  const y = 14
  const W = 24
  const H = 34
  let s = ''
  // curtains
  s += R(x - 7, y - 4, 7, H + 10, '#7c3326') + R(x + W, y - 4, 7, H + 10, '#7c3326')
  for (let i = 0; i < H + 10; i += 4) s += R(x - 5, y - 4 + i, 1, 2, '#5f251c') + R(x + W + 2, y - 4 + i, 1, 2, '#5f251c')
  s += R(x - 9, y - 6, W + 18, 2, '#3a2213')
  // night sky, moon and stars
  s += R(x, y, W, H, '#1b2547') + R(x, y + 17, W, H - 17, '#23305a')
  s += R(x + 16, y + 4, 4, 4, '#f3ecd0') + R(x + 15, y + 5, 1, 2, '#f3ecd0') + R(x + 20, y + 5, 1, 2, '#f3ecd0') + R(x + 17, y + 5, 2, 1, '#e0d6b0')
  s += `<circle cx="${x + 18}" cy="${y + 6}" r="6" fill="url(#moonhalo)" class="add" shape-rendering="auto"/>`
  s += R(x + 4, y + 6, 1, 1, '#cfd8ff', 'tw tw0') + R(x + 10, y + 3, 1, 1, '#cfd8ff', 'tw tw1') + R(x + 12, y + 11, 1, 1, '#cfd8ff', 'tw tw2')
  // pines and a snowbank
  for (const [px, h] of [[x + 1, 9], [x + 7, 13], [x + 18, 11]] as const) {
    for (let i = 0; i < h; i++) {
      const w = Math.max(1, Math.floor(i / 2))
      s += R(px + 3 - w, y + H - h + i - 4, w * 2 + 1, 1, '#13243a')
    }
  }
  s += R(x, y + H - 5, W, 5, '#dfe7f2') + R(x, y + H - 5, W, 1, '#f4f8ff')
  let snow = ''
  ;[2, 6, 10, 14, 18, 22, 4, 9, 16, 20].forEach((fx, i) => {
    snow += R(x + fx, y - 2 + ((i * 5) % 12), 1, 1, '#f4f8ff', `sn sn${i % 4}`)
  })
  s += `<g clip-path="url(#glass)">${snow}</g>`
  s += R(x, y, 3, 1, '#b8c6e0') + R(x, y, 1, 3, '#b8c6e0') + R(x + W - 3, y, 3, 1, '#b8c6e0') + R(x + W - 1, y, 1, 3, '#b8c6e0')
  // frame and mullions
  s += R(x - 2, y - 2, W + 4, 2, '#4a2c17') + R(x - 2, y + H, W + 4, 2, '#4a2c17')
  s += R(x - 2, y, 2, H, '#4a2c17') + R(x + W, y, 2, H, '#4a2c17')
  s += R(x + 11, y, 2, H, '#4a2c17') + R(x, y + 16, W, 2, '#4a2c17')
  s += R(x - 4, y + H + 2, W + 8, 2, '#5e3a20') + R(x - 4, y + H + 2, W + 8, 1, '#7a4d2b')
  return s
}

function moonbeam(): string {
  // a cool shaft from the window across the floor, with dust turning in it
  let s = `<polygon points="42,48 66,48 104,104 70,104" fill="url(#beam)" class="add beam" shape-rendering="auto"/>`
  const motes = [[50, 56], [58, 64], [66, 72], [72, 84], [80, 90], [62, 78], [88, 98]]
  motes.forEach(([mx, my], i) => {
    s += R(mx!, my!, 1, 1, '#dbe6ff', `mote m${i % 3}`)
  })
  return s
}

function readingLamp(): string {
  return (
    shadow(53, 71, 9, 1.2) +
    R(46, 62, 14, 2, '#5a3519') + R(46, 62, 14, 1, '#7d4f2c') + R(47, 64, 2, 7, '#4a2c17') + R(57, 64, 2, 7, '#4a2c17') +
    R(52, 59, 2, 3, '#3a2a1a') + R(50, 54, 6, 5, '#ead7a6') + R(49, 58, 8, 1, '#d8bf86') + R(50, 54, 6, 1, '#f6e8c4') +
    `<circle cx="53" cy="58" r="12" fill="url(#lampglow)" class="add lampglow" shape-rendering="auto"/>` +
    // a book left open on the table
    R(48, 61, 4, 1, '#efe6cf') + R(52, 61, 4, 1, '#e3d8bd')
  )
}

// ---------- right cluster: hearth, couple, rug ----------

function rug(): string {
  let s = R(-4, 84, 76, 22, '#8e3329')
  s += R(2, 82, 64, 1, '#7d2b26') + R(-2, 83, 72, 1, '#7d2b26') + R(-2, 106, 72, 1, '#7d2b26') + R(2, 107, 64, 1, '#7d2b26')
  s += R(-2, 86, 72, 1, '#c99a4a') + R(-2, 103, 72, 1, '#c99a4a')
  for (let x = 0; x < 70; x += 8) s += R(x, 93, 4, 3, '#5c2a3a') + R(x + 1, 92, 2, 5, '#5c2a3a')
  return s
}

function fireplace(): string {
  let s = ''
  // the chimney breast rises out of view
  s += R(42, -3000, 24, 3046, 'url(#stone)') + R(42, -3000, 1, 3046, '#5c554f') + R(65, -3000, 1, 3046, '#948b82')
  // firebox surround
  s += R(38, 46, 32, 26, 'url(#stone)') + R(69, 46, 1, 26, '#a39a90')
  // opening with a rounded top
  s += R(46, 54, 16, 18, '#140b07') + R(47, 52, 14, 2, '#140b07') + R(49, 51, 10, 1, '#140b07')
  s += R(46, 68, 16, 4, '#24130b')
  // bloom behind the flames
  s += `<circle cx="54" cy="61" r="13" fill="url(#bloom)" class="add bloom" shape-rendering="auto"/>`
  // grate and logs
  s += R(47, 69, 14, 1, '#2b2b2b') + R(48, 66, 12, 3, '#5a3519') + R(48, 66, 12, 1, '#7a4d2b') + R(50, 64, 8, 2, '#4a2c17')
  s += g(sprite(FIRE[0]!, FIRE_PAL), 47, 53, 'fa')
  s += g(sprite(FIRE[1]!, FIRE_PAL), 47, 53, 'fb')
  s += g(sprite(FIRE[2]!, FIRE_PAL), 47, 53, 'fc')
  s += R(50, 68, 1, 1, '#ff7a2a', 'emb') + R(55, 67, 1, 1, '#ffb347', 'emb e2') + R(59, 68, 1, 1, '#ff7a2a', 'emb e3')
  // sparks drifting up out of the firebox
  s += R(52, 56, 1, 1, '#ffd36a', 'sp sp0') + R(56, 55, 1, 1, '#ffb347', 'sp sp1') + R(54, 58, 1, 1, '#ffd36a', 'sp sp2')
  s += R(51, 57, 1, 1, '#ffb347', 'sp sp3') + R(57, 57, 1, 1, '#ffd36a', 'sp sp4')
  // hearth slab
  s += R(37, 72, 34, 4, '#5b544f') + R(37, 72, 34, 1, '#a3988c') + R(37, 76, 34, 1, '#2f2a27')
  // mantel
  s += R(36, 42, 36, 4, '#5a3519') + R(36, 42, 36, 1, '#8a5a32') + R(36, 46, 36, 1, '#2e1a0d')
  // two candles, a small clock, sprigs of pine
  s += R(39, 37, 2, 5, '#efe6cf') + R(39, 35, 2, 2, '#ffcf5a', 'cf') + R(39, 36, 2, 1, '#ff9a3a', 'cf2')
  s += R(67, 38, 2, 4, '#efe6cf') + R(67, 36, 2, 2, '#ffcf5a', 'cf cfb') + R(67, 37, 2, 1, '#ff9a3a', 'cf2 cfb')
  s += `<circle cx="40" cy="36" r="4" fill="url(#candle)" class="add bloom" shape-rendering="auto"/>`
  s += `<circle cx="68" cy="37" r="4" fill="url(#candle)" class="add bloom" shape-rendering="auto"/>`
  s += R(50, 35, 8, 7, '#6b4423') + R(51, 36, 6, 5, '#efe6cf') + R(54, 37, 1, 2, '#2a1a10') + R(54, 38, 2, 1, '#2a1a10')
  s += R(43, 40, 6, 2, '#2f5d3a') + R(44, 39, 2, 1, '#3f7a4a') + R(46, 40, 1, 1, '#b3392f')
  s += R(60, 40, 6, 2, '#2f5d3a') + R(62, 39, 2, 1, '#3f7a4a') + R(63, 40, 1, 1, '#b3392f')
  return s
}

function loveseatBack(): string {
  return (
    shadow(17, 84, 21, 2) +
    R(0, 62, 34, 14, '#8c3b2e') + R(0, 62, 34, 1, '#b0553f') + R(1, 61, 32, 1, '#6b2a20') +
    R(16, 64, 2, 10, '#6b2a20') +
    R(0, 76, 34, 8, '#7a3226') + R(0, 76, 34, 1, '#a84d3a')
  )
}

function loveseatFront(): string {
  return (
    R(-3, 68, 4, 16, '#7a3226') + R(-3, 68, 4, 1, '#a84d3a') + R(-3, 68, 1, 16, '#5e241b') +
    R(33, 68, 4, 16, '#7a3226') + R(33, 68, 4, 1, '#c0603f') + R(36, 68, 1, 16, '#d0733f') +
    R(-2, 84, 2, 2, '#3a2213') + R(34, 84, 2, 2, '#3a2213')
  )
}

// The couple sit together on the rug, leaning back against the loveseat.
function couple(): string {
  const floor = 92
  return (
    shadow(16, floor - 0.5, 17, 1.8) +
    gs(render(MAN), -1, floor - tall(MAN), K) +
    gs(render(WOMAN), 15, floor - tall(WOMAN), K)
  )
}

function bokeh(): string {
  // out-of-focus glints close to the lens, as in a tilt-shift diorama
  return (
    `<circle cx="66" cy="109" r="7" fill="url(#bokeh)" class="add bk bk0" shape-rendering="auto"/>` +
    `<circle cx="-8" cy="111" r="5" fill="url(#bokeh)" class="add bk bk1" shape-rendering="auto"/>` +
    `<circle cx="30" cy="113" r="4" fill="url(#bokeh)" class="add bk bk2" shape-rendering="auto"/>`
  )
}

// The chat column is about 800px wide and centered. Each cluster is a 70 x 112
// group scaled to fill the space beside it, a step per band of window width,
// and pinned to the bottom. The shell shares the right cluster's transform so
// both clusters stand on one floor line.
const HALF = 400
const BANDS: [number, number][] = [
  [1180, 2.7],
  [1400, 4.3],
  [1600, 5.7],
  [1800, 7.1],
  [2000, 8.5],
  [2400, 11.4],
]

function place(scale: number, right: string, left: string): string {
  const h = 112 * scale
  const t = (x: string) => `transform:translate(${x},calc(100% - ${h}px)) scale(${scale})`
  return `#bg,#rt{${t(right)}}#lt{${t(left)}}`
}

const LAYOUT =
  '#bg,#rt,#lt{transform-box:view-box;transform-origin:0 0}' +
  // narrow windows: the column covers the middle, so both clusters hug the edges
  place(3, `calc(100% - ${70 * 3}px)`, '0px') +
  `@media (min-width:900px){${place(4, `calc(100% - ${70 * 4}px)`, '0px')}}` +
  BANDS.map(
    ([w, k]) =>
      `@media (min-width:${w}px){${place(k, `calc(50% + ${HALF}px)`, `calc(50% - ${HALF + 70 * k}px)`)}}`,
  ).join('')

const box = (id: string, inner: string) => `<g id="${id}">${inner}</g>`

const STYLE = `
${LAYOUT}
.add{mix-blend-mode:screen}
.fb,.fc{opacity:0}
.fa{animation:fa 1.8s step-end infinite}
.fb{animation:fb 1.8s step-end infinite}
.fc{animation:fc 1.8s step-end infinite}
@keyframes fa{0%{opacity:1}33%{opacity:0}}
@keyframes fb{0%{opacity:0}33%{opacity:1}66%{opacity:0}}
@keyframes fc{0%{opacity:0}66%{opacity:1}}
.glow{animation:glow 4.5s ease-in-out infinite alternate}
@keyframes glow{from{opacity:.8}to{opacity:1}}
.bloom{animation:bloom 2.6s ease-in-out infinite alternate}
@keyframes bloom{from{opacity:.75}to{opacity:1}}
.rim{opacity:.55;animation:rim 2.6s ease-in-out infinite alternate}
@keyframes rim{from{opacity:.4}to{opacity:.75}}
.emb{animation:emb 3s ease-in-out infinite alternate}
.e2{animation-delay:-1s}.e3{animation-delay:-2s}
@keyframes emb{from{opacity:.4}to{opacity:1}}
.sp{opacity:0;animation:sp 4.2s linear infinite}
.sp1{animation-delay:-.9s}.sp2{animation-delay:-1.8s}.sp3{animation-delay:-2.7s}.sp4{animation-delay:-3.5s}
@keyframes sp{0%{opacity:0;transform:translate(0,0)}15%{opacity:1}60%{transform:translate(1px,-9px)}100%{opacity:0;transform:translate(-1px,-18px)}}
.sn{animation:sn 9s linear infinite}
.sn1{animation-duration:11s;animation-delay:-3s}
.sn2{animation-duration:8s;animation-delay:-5s}
.sn3{animation-duration:12s;animation-delay:-7s}
@keyframes sn{0%{transform:translate(0,0)}50%{transform:translate(1px,20px)}100%{transform:translate(0,40px)}}
.tw{animation:tw 5s ease-in-out infinite alternate}
.tw1{animation-delay:-2s}.tw2{animation-delay:-4s}
@keyframes tw{from{opacity:.3}to{opacity:1}}
.beam{animation:beam 9s ease-in-out infinite alternate}
@keyframes beam{from{opacity:.75}to{opacity:1}}
.mote{opacity:.6;animation:mote 14s ease-in-out infinite alternate}
.m1{animation-duration:17s;animation-delay:-5s}.m2{animation-duration:12s;animation-delay:-9s}
@keyframes mote{0%{transform:translate(0,0);opacity:.2}50%{transform:translate(3px,-4px);opacity:.7}100%{transform:translate(-2px,2px);opacity:.3}}
.lampglow{animation:glow 6s ease-in-out infinite alternate}
.bk{animation:bk 10s ease-in-out infinite alternate}
.bk1{animation-delay:-4s}.bk2{animation-delay:-7s}
@keyframes bk{from{opacity:.35;transform:translate(0,0)}to{opacity:.8;transform:translate(1px,-1px)}}
.cf{animation:cf 2.4s step-end infinite}
.cfb{animation-delay:-1.1s}
@keyframes cf{0%{transform:translateY(0)}50%{transform:translateY(-1px)}}
.bl{opacity:0;animation:bl 7s step-end infinite}
.bl1{animation-delay:-2s}.bl2{animation-delay:-3.5s}.bl3{animation-delay:-5s}
@keyframes bl{0%{opacity:0}95%{opacity:1}97%{opacity:0}}
.st{opacity:0;animation:st 3.5s linear infinite}
.st1{animation-delay:-1.2s}.st2{animation-delay:-2.3s}
@keyframes st{0%{opacity:0;transform:translateY(0)}20%{opacity:.85}100%{opacity:0;transform:translateY(-9px)}}
.tail{animation:tail 4s step-end infinite}
@keyframes tail{0%{transform:translateY(0)}85%{transform:translateY(-1px)}92%{transform:translateY(0)}}
.breathe-wrap{transform-box:fill-box;transform-origin:50% 100%;animation:br 4s ease-in-out infinite alternate}
@keyframes br{from{transform:scaleY(1)}to{transform:scaleY(1.06)}}
.walker{opacity:0;animation:walker ${WALK_MS}s step-end both}
@keyframes walker{0%{opacity:1}100%{opacity:0}}
.walk{animation:walk ${WALK_MS}s linear both}
@keyframes walk{from{transform:translateX(-150px)}to{transform:translateX(0)}}
.lb{opacity:0}
.la{animation:la .9s step-end ${Math.round(WALK_MS / 0.9)}}
.lb{animation:lb .9s step-end ${Math.round(WALK_MS / 0.9)}}
@keyframes la{0%{opacity:1}50%{opacity:0}}
@keyframes lb{0%{opacity:0}50%{opacity:1}}
.arrive{animation:arrive ${WALK_MS}s step-end both}
@keyframes arrive{0%{opacity:0}100%{opacity:1}}
`

const DEFS =
  `<pattern id="logs" width="37" height="12" patternUnits="userSpaceOnUse" y="68">` +
  R(0, 0, 37, 12, '#7a4a2a') + R(0, 0, 37, 1, '#93603a') + R(0, 5, 37, 1, '#3e2414') +
  R(0, 6, 37, 1, '#93603a') + R(0, 11, 37, 1, '#3e2414') + R(9, 2, 2, 1, '#5e361d') + R(27, 8, 2, 1, '#5e361d') +
  `</pattern>` +
  `<pattern id="planks" width="31" height="10" patternUnits="userSpaceOnUse" y="${FLOOR_Y}">` +
  R(0, 0, 31, 10, '#5a3820') + R(0, 0, 31, 1, '#43291a') + R(0, 1, 31, 1, '#674129') + R(4, 1, 1, 4, '#43291a') +
  R(0, 5, 31, 1, '#43291a') + R(0, 6, 31, 1, '#674129') + R(19, 6, 1, 4, '#43291a') +
  `</pattern>` +
  `<pattern id="stone" width="8" height="10" patternUnits="userSpaceOnUse" x="42" y="2">` +
  R(0, 0, 8, 10, '#6e6660') + R(0, 0, 7, 4, '#7c746c') + R(0, 0, 7, 1, '#948b82') +
  R(4, 5, 7, 4, '#787069') + R(4, 5, 7, 1, '#948b82') + R(-4, 5, 7, 4, '#787069') + R(-4, 5, 7, 1, '#948b82') +
  `</pattern>` +
  `<linearGradient id="floordepth" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0b0605" stop-opacity=".45"/><stop offset="1" stop-color="#0b0605" stop-opacity="0"/></linearGradient>` +
  `<radialGradient id="shade"><stop offset="0" stop-color="#0b0605" stop-opacity=".55"/><stop offset="1" stop-color="#0b0605" stop-opacity="0"/></radialGradient>` +
  `<radialGradient id="warm" cx="54" cy="62" r="95" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffae55" stop-opacity=".55"/><stop offset=".35" stop-color="#ff8a35" stop-opacity=".2"/><stop offset="1" stop-color="#ff8a35" stop-opacity="0"/></radialGradient>` +
  `<radialGradient id="pool"><stop offset="0" stop-color="#ffb062" stop-opacity=".38"/><stop offset="1" stop-color="#ff8a35" stop-opacity="0"/></radialGradient>` +
  `<radialGradient id="bloom"><stop offset="0" stop-color="#fff0b0" stop-opacity=".95"/><stop offset=".3" stop-color="#ffb040" stop-opacity=".55"/><stop offset="1" stop-color="#ff6a20" stop-opacity="0"/></radialGradient>` +
  `<radialGradient id="candle"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".7"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></radialGradient>` +
  `<radialGradient id="lampglow"><stop offset="0" stop-color="#ffd890" stop-opacity=".45"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></radialGradient>` +
  `<radialGradient id="moonhalo"><stop offset="0" stop-color="#e8eeff" stop-opacity=".5"/><stop offset="1" stop-color="#a8b8ff" stop-opacity="0"/></radialGradient>` +
  `<linearGradient id="beam" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#9fb6ff" stop-opacity=".3"/><stop offset="1" stop-color="#9fb6ff" stop-opacity="0"/></linearGradient>` +
  `<radialGradient id="bokeh"><stop offset="0" stop-color="#ffc47a" stop-opacity=".55"/><stop offset=".7" stop-color="#ff9a4a" stop-opacity=".25"/><stop offset="1" stop-color="#ff9a4a" stop-opacity="0"/></radialGradient>` +
  `<radialGradient id="vig" cx=".5" cy=".45" r=".78"><stop offset=".5" stop-color="#0b0605" stop-opacity="0"/><stop offset="1" stop-color="#0b0605" stop-opacity=".7"/></radialGradient>` +
  `<clipPath id="glass"><rect x="42" y="14" width="24" height="29"/></clipPath>`

export function cabinSvg(dogs: Husky[]): string {
  const sorted = [...dogs].sort((a, b) => SLOTS[a.slot % 4]!.y - SLOTS[b.slot % 4]!.y)
  const dogSvg = sorted.map(d => husky(d)).join('')

  const left = bookshelf() + windowFrame() + readingLamp() + moonbeam()
  const right =
    fireplace() +
    rug() +
    `<ellipse cx="54" cy="80" rx="34" ry="9" fill="url(#pool)" class="add glow" shape-rendering="auto"/>` +
    loveseatBack() +
    couple() +
    loveseatFront() +
    dogSvg +
    `<rect x="-200" y="-100" width="400" height="260" fill="url(#warm)" class="add glow" shape-rendering="auto"/>` +
    bokeh()

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" shape-rendering="crispEdges">` +
    `<style>${STYLE}</style>` +
    `<defs>${DEFS}</defs>` +
    `<rect width="100%" height="100%" fill="#2a1a10"/>` +
    box('bg', shell()) +
    box('lt', left) +
    box('rt', right) +
    `<rect width="100%" height="100%" fill="url(#vig)" shape-rendering="auto"/>` +
    `</svg>`
  )
}
