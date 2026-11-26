// The cabin, drawn as pixel art on a 200 x 112 grid. Every sprite is a
// character map turned into one path per color, so the SVG stays small.

import type { Husky } from '../types'

type Pal = Record<string, string>

export type Coat = { name: string; A: string; D: string; B: string; C: string }

// A: top coat, D: its shade, B: mask and belly, C: their shade.
export const COATS: Coat[] = [
  { name: 'all-white', A: '#ecebe6', D: '#cbcac4', B: '#fbfaf6', C: '#dcdad3' },
  { name: 'black-and-white', A: '#2c2d33', D: '#1e1f24', B: '#f4f3ef', C: '#d2d1cb' },
  { name: 'black', A: '#26272c', D: '#18181c', B: '#3d3e45', C: '#303137' },
  { name: 'red-and-white', A: '#a9643a', D: '#864a2a', B: '#f6efe6', C: '#dccfc0' },
  { name: 'tricolor', A: '#2a2a30', D: '#a8663a', B: '#f4f1ea', C: '#d6cdc2' },
]

const OUT = '#17120f'
const EYE = '#5ec4ff'

function sprite(rows: string[], pal: Pal, mirror = false): string {
  const w = Math.max(...rows.map(r => r.length))
  const paths: Record<string, string> = {}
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
  })
  return Object.entries(paths)
    .map(([c, d]) => `<path fill="${c}" d="${d}"/>`)
    .join('')
}

const R = (x: number, y: number, w: number, h: number, c: string, cls = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"${cls ? ` class="${cls}"` : ''}/>`

const g = (inner: string, x = 0, y = 0, cls = '') =>
  `<g transform="translate(${x} ${y})"${cls ? ` class="${cls}"` : ''}>${inner}</g>`

// ---------- people ----------

const MAN = [
  '....OOOOOO....',
  '...OHjHHjHO...',
  '..OHjHHHHjHO..',
  '..OHHhHjhHHO..',
  '..OHSHSSHSHO..',
  '..OHSESSESHO..',
  '..OhSSSSSShO..',
  '..OhSSssSShO..',
  '...OSSMMSSO...',
  '....OsSSsO....',
  '...OORssROO...',
  '..ORRRRRRRRO..',
  '.ORRrRRRRrRRO.',
  '.ORRrRRRRrRRO.',
  '.ORRrRRRRrRRO.',
  '.ORRRSUUSRRRO.',
  '.ORRrRUURrRRO.',
  '.OPPPPPPPPPPO.',
  '.OPPPPOOPPPPO.',
  '..OPPPOOPPPO..',
  '..OPPPOOPPPO..',
  '..OKKKOOKKKO..',
  '..OOOOOOOOOO..',
]

const MAN_PAL: Pal = {
  O: '#2a1a10',
  H: '#6b4423', // wavy brown hair
  j: '#8d5c31',
  h: '#4a2c14',
  S: '#efc08e',
  s: '#d49c6a',
  E: '#6a3c1a', // brown eyes
  M: '#b87560',
  R: '#3f6b4a', // forest-green sweater
  r: '#2e5137',
  U: '#d8d2c4', // mug
  P: '#3b4a66',
  K: '#4a2e1c',
}

const WOMAN = [
  '....OOOOOO....',
  '...OYYyYYYO...',
  '..OYyYYYYyYO..',
  '..OYYYYYYYYO..',
  '.OYYYSSSSYYYO.',
  '.OYYSGSSGSYYO.',
  '.OYYSSSSSSYYO.',
  '.OYYSSssSSYYO.',
  '.OYYOSLLSOYYO.',
  '.OYYYOSSOYYYO.',
  '.OYYOVssVOYYO.',
  '.OYVVVVVVVVYO.',
  '.OYVvVVVVvVYO.',
  '..OVvVVVVvVO..',
  '..OVvVVVVvVO..',
  '..OVVSUUSVVO..',
  '..OVvVUUVvVO..',
  '.OQQQQQQQQQQO.',
  '.OQQQQOOQQQQO.',
  '..OQQQOOQQQO..',
  '..OQQQOOQQQO..',
  '..OKKKOOKKKO..',
  '..OOOOOOOOOO..',
]

const WOMAN_PAL: Pal = {
  O: '#2a1a10',
  Y: '#f0d264', // blonde hair
  y: '#fbe89a',
  S: '#f3cba0',
  s: '#dcab80',
  G: '#6f9a3a', // hazel-green eyes
  L: '#d08478',
  V: '#c98a8a', // dusty-rose sweater
  v: '#a86c6e',
  U: '#e8e2d2',
  Q: '#4b3a5a',
  K: '#4a2e1c',
}

// ---------- huskies ----------

const SIT = [
  '.....O.O..........',
  '....OAOAO.........',
  '....OAAAAO........',
  '...OAAAAAAO.......',
  '..OBBEBAAAO.......',
  'OOBBBBBBAAO.......',
  'NBBBBBBBBAO.......',
  '.OOBBBBBBAAO......',
  '...OOBBBAAAAO.....',
  '....OBBBAAAAAO....',
  '....OBBBAAAAAAO...',
  '....OBBBDAAAAAAO..',
  '....OBBBCDAAAAAO..',
  '....OBOBBCDAAAAO..',
  '....OBOBBBCDDAAO......',
  '...OBBOBBBBCCDDAOOOO..',
  '...OOOOOOOOOOOOOAAABO.',
  '...............OOOOO..',
]

const CURL = [
  '.......OOOOOOOO.....',
  '.....OOAAAAAAAAOO...',
  '..O.OAAAAAAAAAAAAO..',
  '.OAOAAAAAAAAAAAAAAO.',
  '.OAAAAADAAAAAAAAAAO.',
  'OBBOOBDAAAAAAAAAAAAO',
  'OBBBBBBDDAAAAAAAAAAO',
  'NBBBBBBBOOBBBBBBAAAO',
  '.OOOOOOOBBBBBBBBBBO.',
  '........OOOOOOOOOO..',
]

const WALK_BODY = [
  '.....O.O............',
  '....OAOAO...........',
  '....OAAAAO..........',
  '...OAAAAAAO......OO.',
  '..OBBEBAAAO.....OABO',
  'OOBBBBBBAAO.....OAAO',
  'NBBBBBBBBAOOOOOOOAO.',
  '.OOBBBBBBAAAAAAAAAO.',
  '...OOBBBAAAAAAAAAAO.',
  '....OBBBBAAAAAAAADO.',
  '....OBBBBBBBBBBBBBO.',
]
const WALK_A = [
  '....OBBOBBOOOBBOBBO.',
  '....OBO.OBO..OBOOBO.',
  '....OBO.OBO..OBO.OBO',
  '....OOO.OOO..OOO.OOO',
]
const WALK_B = [
  '....OBBBOBOOOBOBBO..',
  '....OBOOBO...OBOBO..',
  '...OBO.OBO..OBO.OBO.',
  '...OOO.OOO..OOO.OOO.',
]

function dogPal(coat: Coat): Pal {
  return { O: OUT, A: coat.A, D: coat.D, B: coat.B, C: coat.C, E: EYE, N: '#0d0b0a' }
}

// Bottom-left foot of each place on the rug.
const SLOTS = [
  { x: 146, y: 94 },
  { x: 172, y: 99 },
  { x: 120, y: 108 },
  { x: 152, y: 110 },
]

const WALK_MS = 7

function husky(dog: Husky, index: number): string {
  const coat = COATS[dog.coat % COATS.length]!
  const pal = dogPal(coat)
  const slot = SLOTS[dog.slot % SLOTS.length]!
  const rest =
    dog.pose === 'sit'
      ? g(
          sprite(SIT, pal) +
            // a blink: the mask color drawn over the eye now and then
            R(5, 4, 1, 1, coat.B, `bl bl${index % 4}`) +
            // tail tip flick
            g(R(19, 16, 1, 1, coat.B), 0, 0, 'tail'),
          slot.x,
          slot.y - SIT.length,
        )
      : g(g(sprite(CURL, pal), 0, 0, 'breathe'), slot.x, slot.y - CURL.length)

  if (!dog.walkIn) return rest

  const walker = g(
    sprite(WALK_BODY, pal, true) +
      g(sprite(WALK_A, pal, true), 0, WALK_BODY.length, 'la') +
      g(sprite(WALK_B, pal, true), 0, WALK_BODY.length, 'lb'),
    0,
    0,
    'walk',
  )
  const h = WALK_BODY.length + WALK_A.length
  return (
    g(g(walker, 0, 0, 'walker'), slot.x, slot.y - h) +
    g(rest, 0, 0, 'arrive')
  )
}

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

// ---------- room ----------

function wall(): string {
  return R(-60, -252, 260, 326, 'url(#logs)')
}

function floor(): string {
  return R(-60, 74, 260, 90, 'url(#planks)') + R(-60, 72, 260, 3, '#3a2213') + R(-60, 72, 260, 1, '#55331c')
}

// Tiles for the log wall, the plank floor and the stone chimney.
const PATTERNS =
  `<pattern id="logs" width="37" height="12" patternUnits="userSpaceOnUse" y="-252">` +
  R(0, 0, 37, 12, '#7a4a2a') + R(0, 0, 37, 1, '#93603a') + R(0, 5, 37, 1, '#3e2414') +
  R(0, 6, 37, 1, '#93603a') + R(0, 11, 37, 1, '#3e2414') + R(9, 2, 2, 1, '#5e361d') + R(27, 8, 2, 1, '#5e361d') +
  `</pattern>` +
  `<pattern id="planks" width="31" height="10" patternUnits="userSpaceOnUse" y="76">` +
  R(0, 0, 31, 10, '#5a3820') + R(0, 0, 31, 1, '#43291a') + R(0, 1, 31, 1, '#674129') + R(4, 1, 1, 4, '#43291a') +
  R(0, 5, 31, 1, '#43291a') + R(0, 6, 31, 1, '#674129') + R(19, 6, 1, 4, '#43291a') +
  `</pattern>` +
  `<pattern id="stone" width="8" height="10" patternUnits="userSpaceOnUse" x="150" y="0">` +
  R(0, 0, 8, 10, '#6e6660') + R(0, 0, 7, 4, '#7c746c') + R(0, 0, 7, 1, '#948b82') +
  R(4, 5, 7, 4, '#787069') + R(4, 5, 7, 1, '#948b82') + R(-4, 5, 7, 4, '#787069') + R(-4, 5, 7, 1, '#948b82') +
  `</pattern>`

function rug(): string {
  const rows: [number, number, number][] = [
    [120, 88, 72],
    [114, 89, 84],
    [110, 90, 92],
    [108, 91, 96],
  ]
  let s = ''
  for (const [x, y, w] of rows) s += R(x, y, w, 1, '#7d2b26')
  s += R(106, 92, 100, 15, '#8e3329')
  for (const [x, y, w] of rows) s += R(x, 198 - y, w, 1, '#7d2b26')
  // stripes
  s += R(110, 94, 92, 1, '#c99a4a') + R(110, 104, 92, 1, '#c99a4a')
  for (let x = 114; x < 200; x += 8) s += R(x, 98, 4, 3, '#5c2a3a')
  return s
}

function windowFrame(): string {
  const x = 52
  const y = 16
  let s = ''
  // curtains behind frame edges
  s += R(x - 8, y - 4, 8, 46, '#7c3326') + R(x + 32, y - 4, 8, 46, '#7c3326')
  for (let i = 0; i < 46; i += 4) s += R(x - 6, y - 4 + i, 1, 2, '#5f251c') + R(x + 35, y - 4 + i, 1, 2, '#5f251c')
  s += R(x - 10, y - 6, 52, 2, '#3a2213')
  // glass
  s += R(x, y, 32, 36, '#1b2547') + R(x, y + 18, 32, 18, '#23305a')
  // moon and stars
  s += R(x + 22, y + 4, 4, 4, '#f3ecd0') + R(x + 21, y + 5, 1, 2, '#f3ecd0') + R(x + 26, y + 5, 1, 2, '#f3ecd0') + R(x + 23, y + 5, 2, 1, '#e0d6b0')
  s += R(x + 5, y + 6, 1, 1, '#cfd8ff', 'tw tw0') + R(x + 12, y + 3, 1, 1, '#cfd8ff', 'tw tw1') + R(x + 16, y + 11, 1, 1, '#cfd8ff', 'tw tw2')
  // pine silhouettes and snowbank
  for (const [px, h] of [[x + 2, 10], [x + 9, 14], [x + 25, 12]] as const) {
    for (let i = 0; i < h; i++) {
      const w = Math.max(1, Math.floor(i / 2))
      s += R(px + 3 - w, y + 36 - h + i - 4, w * 2 + 1, 1, '#13243a')
    }
  }
  s += R(x, y + 31, 32, 5, '#dfe7f2') + R(x, y + 31, 32, 1, '#f4f8ff')
  // falling snow, clipped to the glass
  let snow = ''
  const flakes = [3, 8, 13, 17, 21, 26, 30, 6, 11, 19, 24, 28]
  flakes.forEach((fx, i) => {
    snow += R(x + fx, y - 2 + ((i * 5) % 12), 1, 1, '#f4f8ff', `sn sn${i % 4}`)
  })
  s += `<g clip-path="url(#glass)">${snow}</g>`
  // frosted corners
  s += R(x, y, 3, 1, '#b8c6e0') + R(x, y, 1, 3, '#b8c6e0') + R(x + 29, y, 3, 1, '#b8c6e0') + R(x + 31, y, 1, 3, '#b8c6e0')
  // frame and mullions
  s += R(x - 2, y - 2, 36, 2, '#4a2c17') + R(x - 2, y + 36, 36, 2, '#4a2c17')
  s += R(x - 2, y, 2, 36, '#4a2c17') + R(x + 32, y, 2, 36, '#4a2c17')
  s += R(x + 15, y, 2, 36, '#4a2c17') + R(x, y + 17, 32, 2, '#4a2c17')
  // sill with a candle
  s += R(x - 4, y + 38, 40, 2, '#5e3a20') + R(x - 4, y + 38, 40, 1, '#7a4d2b')
  return s
}

function bookshelf(): string {
  const x = 6
  const y = 26
  let s = R(x, y, 34, 47, '#3c2312') + R(x + 2, y + 2, 30, 43, '#24150b')
  const colors = ['#8e3329', '#3f6b4a', '#c99a4a', '#3b4a66', '#6d4f94', '#a86f14', '#7d2b26', '#4e7d3a']
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = y + 2 + shelf * 15
    let bx = x + 3
    let k = shelf * 3
    while (bx < x + 30) {
      const w = 2 + (k % 3 === 0 ? 1 : 0)
      const h = 9 + ((k * 5) % 4)
      if (!(shelf === 1 && bx > x + 20)) s += R(bx, sy + 13 - h, w, h, colors[k % colors.length]!) + R(bx, sy + 13 - h + 2, w, 1, '#00000033')
      bx += w + (k % 5 === 0 ? 1 : 0)
      k++
    }
    s += R(x + 2, sy + 13, 30, 2, '#4f3019')
  }
  // a little potted plant on the middle shelf
  s += R(x + 24, y + 24, 6, 4, '#a8553a') + R(x + 23, y + 19, 2, 5, '#4e7d3a') + R(x + 26, y + 17, 2, 7, '#5f9447') + R(x + 29, y + 20, 2, 4, '#4e7d3a')
  return s
}

function picture(): string {
  const x = 106
  const y = 28
  return (
    R(x, y, 26, 18, '#5a3519') +
    R(x + 2, y + 2, 22, 14, '#9fc3d8') +
    R(x + 2, y + 10, 22, 6, '#5f8f5a') +
    R(x + 6, y + 6, 1, 4, '#e8eef2') + R(x + 5, y + 7, 3, 3, '#7d8fa0') + R(x + 4, y + 9, 5, 1, '#7d8fa0') +
    R(x + 13, y + 4, 1, 1, '#ffffff') + R(x + 12, y + 5, 3, 1, '#7d8fa0') + R(x + 11, y + 6, 5, 4, '#6b7d8e') + R(x + 13, y + 4, 1, 2, '#f2f5f7') +
    R(x + 18, y + 7, 4, 3, '#7d8fa0') +
    R(x + 18, y + 4, 3, 2, '#f3d36b')
  )
}

function fireplace(): string {
  let s = ''
  // chimney breast up to the ceiling
  s += R(150, -252, 36, 304, 'url(#stone)')
  // firebox surround
  s += R(144, 54, 48, 26, '#6a625c')
  for (let y = 54; y < 80; y += 5) {
    const off = (y / 5) % 2 === 0 ? 0 : 4
    for (let x = 144 + off - 4; x < 192; x += 8) {
      const bx = Math.max(144, x)
      const bw = Math.min(192, x + 7) - bx
      if (bw > 0) s += R(bx, y, bw, 4, (x * 3 + y) % 4 === 0 ? '#857c74' : '#7a726b') + R(bx, y, bw, 1, '#988f85')
    }
  }
  // opening with a rounded top
  s += R(156, 62, 24, 18, '#140b07') + R(158, 60, 20, 2, '#140b07') + R(161, 59, 14, 1, '#140b07')
  s += R(156, 76, 24, 4, '#24130b')
  // grate and logs
  s += R(158, 77, 20, 1, '#2b2b2b') + R(160, 74, 16, 3, '#5a3519') + R(160, 74, 16, 1, '#7a4d2b') + R(163, 72, 10, 2, '#4a2c17')
  // fire frames
  s += g(sprite(FIRE[0]!, FIRE_PAL), 161, 60, 'fa')
  s += g(sprite(FIRE[1]!, FIRE_PAL), 161, 60, 'fb')
  s += g(sprite(FIRE[2]!, FIRE_PAL), 161, 60, 'fc')
  // embers on the logs
  s += R(164, 76, 1, 1, '#ff7a2a', 'emb') + R(170, 75, 1, 1, '#ffb347', 'emb e2') + R(174, 76, 1, 1, '#ff7a2a', 'emb e3')
  // rising sparks
  s += R(166, 64, 1, 1, '#ffd36a', 'sp sp0') + R(171, 63, 1, 1, '#ffb347', 'sp sp1') + R(168, 66, 1, 1, '#ffd36a', 'sp sp2')
  // hearth slab
  s += R(140, 80, 56, 4, '#5b544f') + R(140, 80, 56, 1, '#8a827a') + R(140, 84, 56, 1, '#2f2a27')
  // mantel
  s += R(140, 50, 56, 4, '#5a3519') + R(140, 50, 56, 1, '#7d4f2c') + R(140, 54, 56, 1, '#2e1a0d')
  // on the mantel: two candles, a small clock and a sprig of pine
  s += R(146, 44, 2, 6, '#efe6cf') + R(146, 42, 2, 2, '#ffcf5a', 'cf') + R(146, 43, 2, 1, '#ff9a3a', 'cf2')
  s += R(186, 45, 2, 5, '#efe6cf') + R(186, 43, 2, 2, '#ffcf5a', 'cf cfb') + R(186, 44, 2, 1, '#ff9a3a', 'cf2 cfb')
  s += R(164, 43, 8, 7, '#6b4423') + R(165, 44, 6, 5, '#efe6cf') + R(168, 45, 1, 2, '#2a1a10') + R(168, 46, 2, 1, '#2a1a10')
  s += R(152, 48, 8, 2, '#2f5d3a') + R(153, 47, 2, 1, '#3f7a4a') + R(157, 47, 2, 1, '#3f7a4a') + R(155, 48, 1, 1, '#b3392f')
  s += R(176, 48, 8, 2, '#2f5d3a') + R(177, 47, 2, 1, '#3f7a4a') + R(181, 47, 2, 1, '#3f7a4a') + R(180, 48, 1, 1, '#b3392f')
  // firewood stack beside the hearth
  for (let i = 0; i < 3; i++) s += R(192 + (i % 2), 70 + i * 3, 7, 3, '#6b4423') + R(192 + (i % 2), 70 + i * 3, 2, 3, '#c89a6a')
  return s
}

function sideTable(): string {
  return (
    R(84, 64, 12, 2, '#5a3519') + R(85, 66, 2, 14, '#4a2c17') + R(93, 66, 2, 14, '#4a2c17') + R(84, 64, 12, 1, '#7d4f2c') +
    // a stack of books and a mug of cocoa
    R(85, 61, 8, 3, '#3b4a66') + R(86, 59, 7, 2, '#8e3329') + R(89, 56, 3, 3, '#d8d2c4')
  )
}

function loveseatBack(): string {
  return (
    R(96, 70, 44, 14, '#8c3b2e') + R(96, 70, 44, 1, '#a84d3a') + R(97, 69, 42, 1, '#6b2a20') +
    R(117, 72, 2, 10, '#6b2a20') +
    R(96, 84, 44, 8, '#7a3226') + R(96, 84, 44, 1, '#a84d3a')
  )
}

function loveseatFront(): string {
  return (
    R(92, 76, 6, 16, '#7a3226') + R(92, 76, 6, 1, '#a84d3a') + R(92, 76, 1, 16, '#6b2a20') +
    R(138, 76, 6, 16, '#7a3226') + R(138, 76, 6, 1, '#a84d3a') + R(143, 76, 1, 16, '#6b2a20') +
    R(94, 92, 2, 2, '#3a2213') + R(140, 92, 2, 2, '#3a2213') +
    R(92, 92, 52, 1, '#00000040')
  )
}

function couple(): string {
  const man = sprite(MAN, MAN_PAL) +
    R(5, 5, 1, 1, '#efc08e', 'bl bl1') + R(8, 5, 1, 1, '#efc08e', 'bl bl1') +
    R(7, 14, 1, 1, '#e8e4da', 'st st0') + R(6, 13, 1, 1, '#e8e4da', 'st st1')
  const woman = sprite(WOMAN, WOMAN_PAL) +
    R(5, 5, 1, 1, '#f3cba0', 'bl bl3') + R(8, 5, 1, 1, '#f3cba0', 'bl bl3') +
    R(7, 14, 1, 1, '#e8e4da', 'st st2') + R(6, 13, 1, 1, '#e8e4da', 'st st1')
  return g(man, 102, 66) + g(woman, 120, 67)
}

const STYLE = `
.fb,.fc{opacity:0}
.fa{animation:fa 1.8s step-end infinite}
.fb{animation:fb 1.8s step-end infinite}
.fc{animation:fc 1.8s step-end infinite}
@keyframes fa{0%{opacity:1}33%{opacity:0}}
@keyframes fb{0%{opacity:0}33%{opacity:1}66%{opacity:0}}
@keyframes fc{0%{opacity:0}66%{opacity:1}}
.glow{animation:glow 4.5s ease-in-out infinite alternate}
@keyframes glow{from{opacity:.78}to{opacity:1}}
.emb{animation:emb 3s ease-in-out infinite alternate}
.e2{animation-delay:-1s}.e3{animation-delay:-2s}
@keyframes emb{from{opacity:.4}to{opacity:1}}
.sp{opacity:0;animation:sp 3.6s linear infinite}
.sp1{animation-delay:-1.2s}.sp2{animation-delay:-2.4s}
@keyframes sp{0%{opacity:0;transform:translateY(0)}15%{opacity:1}100%{opacity:0;transform:translateY(-14px)}}
.sn{animation:sn 9s linear infinite}
.sn1{animation-duration:11s;animation-delay:-3s}
.sn2{animation-duration:8s;animation-delay:-5s}
.sn3{animation-duration:12s;animation-delay:-7s}
@keyframes sn{0%{transform:translate(0,0)}50%{transform:translate(1px,20px)}100%{transform:translate(0,40px)}}
.tw{animation:tw 5s ease-in-out infinite alternate}
.tw1{animation-delay:-2s}.tw2{animation-delay:-4s}
@keyframes tw{from{opacity:.3}to{opacity:1}}
.cf{animation:cf 2.4s step-end infinite}
.cfb{animation-delay:-1.1s}
@keyframes cf{0%{transform:translateY(0)}50%{transform:translateY(-1px)}}
.bl{opacity:0;animation:bl 7s step-end infinite}
.bl1{animation-delay:-2s}.bl2{animation-delay:-3.5s}.bl3{animation-delay:-5s}
@keyframes bl{0%{opacity:0}95%{opacity:1}97%{opacity:0}}
.st{opacity:0;animation:st 3.5s linear infinite}
.st1{animation-delay:-1.2s}.st2{animation-delay:-2.3s}
@keyframes st{0%{opacity:0;transform:translateY(0)}20%{opacity:.8}100%{opacity:0;transform:translateY(-4px)}}
.tail{animation:tail 4s step-end infinite}
@keyframes tail{0%{transform:translateY(0)}85%{transform:translateY(-1px)}92%{transform:translateY(0)}}
.breathe{transform-box:fill-box;transform-origin:50% 100%;animation:br 4s ease-in-out infinite alternate}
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
@media (max-aspect-ratio: 1/1){#room{transform:translate(110px,40px) scale(.45)}}
`

export function cabinSvg(dogs: Husky[]): string {
  const sorted = [...dogs].sort((a, b) => SLOTS[a.slot % 4]!.y - SLOTS[b.slot % 4]!.y)
  const behindCouple = sorted.filter(d => SLOTS[d.slot % 4]!.y < 92)
  const front = sorted.filter(d => SLOTS[d.slot % 4]!.y >= 92)
  const dogSvg = (list: Husky[]) => list.map(d => husky(d, dogs.indexOf(d))).join('')

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 112" preserveAspectRatio="xMaxYMax slice" shape-rendering="crispEdges">` +
    `<style>${STYLE}</style>` +
    `<defs>` +
    PATTERNS +
    `<clipPath id="glass"><rect x="52" y="16" width="32" height="31"/></clipPath>` +
    `<radialGradient id="warm" cx="168" cy="70" r="110" gradientUnits="userSpaceOnUse">` +
    `<stop offset="0" stop-color="#ffb35c" stop-opacity=".34"/><stop offset=".45" stop-color="#ff9a3a" stop-opacity=".12"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="dim" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#0b0605" stop-opacity=".55"/><stop offset=".6" stop-color="#0b0605" stop-opacity=".1"/><stop offset="1" stop-color="#0b0605" stop-opacity="0"/></linearGradient>` +
    `</defs>` +
    `<rect x="-400" y="-200" width="1000" height="512" fill="#2a1a10"/>` +
    `<g id="room">` +
    wall() +
    floor() +
    windowFrame() +
    bookshelf() +
    picture() +
    fireplace() +
    rug() +
    sideTable() +
    loveseatBack() +
    dogSvg(behindCouple) +
    couple() +
    loveseatFront() +
    dogSvg(front) +
    `<rect x="0" y="0" width="200" height="112" fill="url(#dim)" shape-rendering="auto"/>` +
    `<rect x="0" y="0" width="200" height="112" fill="url(#warm)" class="glow" shape-rendering="auto"/>` +
    `</g></svg>`
  )
}
