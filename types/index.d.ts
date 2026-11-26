export type Husky = {
  id: number
  coat: number
  pose: 'sit' | 'curl' | 'lie'
  slot: number
  walkIn: boolean
}

declare module 'claude-code' {
  interface PluginState {
    hearthside: {
      huskies: Shaped<Husky[]>
      bonus: number
      percent: number
    }
  }
}
