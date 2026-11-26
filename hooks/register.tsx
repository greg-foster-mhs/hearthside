import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import type { Husky } from '../types'
import { makeColors } from './make-colors.js'
import { COATS, cabinSvg } from './scene'

const PLUGIN = 'hearthside'
const SCENE = 'cabin'

// A husky wanders in each time the context window crosses one of these.
const THRESHOLDS = [15, 35, 55, 75]
const MAX_DOGS = THRESHOLDS.length

const huskies = atom({ plugin: 'hearthside', key: 'huskies' } as const, [], { shape: 'huskies-1' })
const bonus = atom({ plugin: 'hearthside', key: 'bonus' } as const, 0)
const lastPercent = atom({ plugin: 'hearthside', key: 'percent' } as const, 0)

const { theme, problems } = makeColors({
  label: 'Hearthside',
  only: 'dark',
  roles: { accent: '#e08a3c', danger: '#c84b3a', success: '#6f9a4a', warning: '#d9a02f', pro: '#9b7bb8' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#1c1410',
        'surface-1': '#241a14',
        'surface-2': '#2b2019',
        'surface-3': '#30241c',
        'text-primary': '#f3e6d4',
        'text-secondary': '#d6c3a8',
        'text-muted': '#b09a80',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: SCENE, glass: { blur: 10, tint: '#1c1410', opacity: 0.5 } },
}

const ARRIVALS = {
  sit: 'sat down by the fire',
  curl: 'curled up by the fire',
  lie: 'stretched out by the fire',
}

// Who comes in, in order: coat, pose and where on the rug they settle.
const ARRIVAL_ORDER: { coat: string; pose: Husky['pose']; slot: number }[] = [
  { coat: 'all-white', pose: 'lie', slot: 1 },
  { coat: 'tricolor', pose: 'curl', slot: 0 },
  { coat: 'black-and-white', pose: 'sit', slot: 3 },
  { coat: 'red-and-white', pose: 'sit', slot: 2 },
]

const coatIndex = (name: string) => Math.max(0, COATS.findIndex(c => c.name === name))

// Bring the dog count in line with the context fill (plus any called in by hand).
async function sync($: EngineInterface, percent: number) {
  await update($, lastPercent, () => percent)
  const extra = await read($, bonus)
  const target = Math.min(MAX_DOGS, THRESHOLDS.filter(t => percent >= t).length + extra)
  const now = await read($, huskies)
  if (now.length === target) return

  if (now.length > target) {
    await update($, huskies, list => list.slice(0, target))
    return
  }

  const added: Husky[] = []
  for (let i = now.length; i < target; i++) {
    const next = ARRIVAL_ORDER[i % ARRIVAL_ORDER.length]!
    added.push({
      id: Date.now() + i,
      coat: coatIndex(next.coat),
      pose: next.pose,
      slot: next.slot,
      walkIn: i === target - 1,
    })
  }
  await update($, huskies, list => [...list.map(d => ({ ...d, walkIn: false })), ...added])

  const newest = added[added.length - 1]!
  $.ui.toast(
    `A ${COATS[newest.coat]!.name.replace(/-/g, ' ')} husky padded in and ${ARRIVALS[newest.pose]}.`,
  )
  // Once it has crossed the room, draw it settled so a later redraw doesn't replay the walk.
  $.clock.after(9000, () => {
    void update($, huskies, list =>
      list.map(d => (d.id === newest.id ? { ...d, walkIn: false } : d)),
    )
  })
}


async function applyLook($: EngineInterface): Promise<string> {
  const notes: string[] = []
  const unpainted = problems.filter(line => line.startsWith("Desktop won't paint"))
  notes.push(...unpainted)
  try {
    const set = await $.theme.set(LOOK)
    notes.push(set.isDrawn ? 'Theme set: an app that draws themes is attached.' : `Theme not drawn: ${set.reason}`)
  } catch (error) {
    notes.push(`Theme refused: ${String(error)}`)
  }
  const surfaces = await $.session.surfaces()
  notes.push(`Surfaces attached: ${surfaces.length ? surfaces.join(', ') : 'none'}.`)
  const text = notes.join(' ')
  $.ui.log(`hearthside: ${text}`)
  return text
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await applyLook($)

    await $.command.register({
      name: 'husky',
      description: 'Call another husky in to sit by the fire',
    })
    await $.command.register({
      name: 'cabin',
      description: 'Light the cabin backdrop again and report whether the app draws it',
    })

    // Settle any dogs left from before a reload without replaying their walk.
    await update($, huskies, list => list.map(d => ({ ...d, walkIn: false })))

    return next(e)
  })

  // A desktop or mobile client that attaches later: send the look again so it draws.
  on('session.attach', async ($, e, next) => {
    const done = await next(e)
    if (e.surface === 'desktop' || e.surface === 'mobile') await applyLook($)
    return done
  })

  on('session.measure', async ($, e, next) => {
    const percent = e.context.percent
    if (e.changed.includes('context') && percent !== undefined) {
      await sync($, percent)
    }
    return next(e)
  })

  on('command.run', { command: 'cabin' }, async $ => {
    return { text: await applyLook($) }
  })

  on('command.run', { command: 'husky' }, async $ => {
    const have = (await read($, huskies)).length
    if (have >= MAX_DOGS) {
      return { text: 'The rug is full: four huskies are already by the fire.' }
    }
    await update($, bonus, n => n + 1)
    await sync($, await read($, lastPercent))
    return { text: 'You whistled, and a husky came in from the snow.' }
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    if (e.props.plugin !== PLUGIN || e.props.scene !== SCENE) return next(e)

    const { Svg } = $.ui.resolve(e)
    const dogs = await read($, huskies)
    const count = dogs.length
    const alt =
      'A pixel-art log cabin at night: a man with wavy brown hair and a blonde woman share a loveseat by a crackling fireplace while snow falls past the window' +
      (count === 0 ? '.' : `, with ${count} husk${count === 1 ? 'y' : 'ies'} resting on the rug.`)

    return <Svg source={cabinSvg(dogs)} alt={alt} isInteractive />
  })
}
