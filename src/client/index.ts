/**
 * @dsh-external/dsh-session-turn-eta — client entry and dock wiring only.
 * The UI itself lives verbatim in ./chat/TurnProgress.tsx + .module.css.
 */
// Type-only: makes the ui-slots module visible so the LocaleNamespaceMap
// augmentation below is a legal module augmentation, and pins the slot/locale
// contract this bundle is built against.
import type {} from '@deepseek-ai/dsh-client-ui-slots'
import { TurnProgress } from './chat/TurnProgress.tsx'
import {
  TURN_ETA_DEFAULT_SKIN,
  TURN_ETA_SKIN_ATTRIBUTE,
  TURN_ETA_SKIN_TOKENS,
  TURN_ETA_SKINS,
  isTurnEtaSkin,
  resolveTurnEtaSkin,
  skinStyle,
  skinTokenLayer,
  watchTurnEtaSkin,
} from './chat/skins.ts'
import type { SkinTokens, TurnEtaSkin } from './chat/skins.ts'

export {
  TURN_ETA_DEFAULT_SKIN,
  TURN_ETA_SKIN_ATTRIBUTE,
  TURN_ETA_SKIN_TOKENS,
  TURN_ETA_SKINS,
  isTurnEtaSkin,
  resolveTurnEtaSkin,
  skinStyle,
  skinTokenLayer,
  watchTurnEtaSkin,
}
export type { SkinTokenPair, SkinTokens, TurnEtaSkin } from './chat/skins.ts'

/** Locale namespace for this plugin's composer-dock copy. */
export const NS = 'dsh-session-turn-eta'

/**
 * Identity of the theme layer this plugin owns. The desktop keys override
 * layers by source, so one source means one layer: re-pushing a skin replaces
 * the previous one instead of stacking a second.
 */
export const SKIN_SOURCE = NS

/** Simplified Chinese dictionary. */
export const zh = {
  'turnProgress.running': '进度 {percent}%',
  'turnProgress.percent': '{percent}%',
  'turnProgress.indeterminate': '进行中…',
  'turnProgress.completed': '进度 100%',
  'turnProgress.finishing': '即将完成…',
  'turnProgress.failed': '进度已中断',
  'turnProgress.etaSeconds': '约剩 {seconds} 秒',
  'turnProgress.etaMinutes': '约剩 {minutes} 分 {seconds} 秒',
  'turnProgress.etaHours': '约剩 {hours} 时 {minutes} 分',
}

/** English dictionary. */
export const en = {
  'turnProgress.running': 'Progress {percent}%',
  'turnProgress.percent': '{percent}%',
  'turnProgress.indeterminate': 'In progress…',
  'turnProgress.completed': 'Progress 100%',
  'turnProgress.finishing': 'Finishing…',
  'turnProgress.failed': 'Progress interrupted',
  'turnProgress.etaSeconds': '~{seconds}s left',
  'turnProgress.etaMinutes': '~{minutes}m {seconds}s left',
  'turnProgress.etaHours': '~{hours}h {minutes}m left',
}

/** Client services this plugin cannot load without. */
export const inject = ['slots', 'locale']

/**
 * The slice of the desktop theme service this plugin uses. Only
 * `overrideTokens` is touched, and only through the optional seam below, so a
 * harness without `ui-theme` keeps the bar working on its own CSS defaults.
 */
export interface ThemeSeam {
  overrideTokens?: (source: string, tokens: SkinTokens) => unknown
}

/** The client context this plugin needs, plus the optional theme seam. */
export interface ClientContext {
  effect: (fn: () => unknown, label: string) => void
  locale: { register: (ns: string, dictionaries: { zh: object; en: object }) => unknown }
  slots: {
    inject: (name: string, register: () => unknown) => void
    register: (options: object, component: unknown) => unknown
  }
  /** Cordis' scoped-injection helper; absent on a context that cannot inject. */
  inject?: (names: readonly string[], callback: (scoped: ClientContext & { theme?: ThemeSeam }) => void) => unknown
  /** Present when the desktop exposes the theme service on this context. */
  theme?: ThemeSeam
}

/**
 * Push the resolved skin into the desktop theme as an override layer, so a skin
 * tints the whole chrome (its `--dsw-alias-brand-primary` entry) and not just
 * this bar. The layer is re-pushed when `data-turn-eta-skin` changes and
 * withdrawn when the skin returns to `auto`.
 *
 * The theme service is taken as an optional dependency: if it is missing the
 * bar still paints its own tokens, so a skin never becomes a load-time
 * requirement.
 * @param ctx - the client context carrying the optional theme seam.
 */
export function installThemeSkin(ctx: ClientContext): void {
  const attach = (theme: ThemeSeam | undefined): void => {
    if (theme?.overrideTokens === undefined) return
    const override = theme.overrideTokens
    let dispose: (() => void) | undefined
    const push = (skin: TurnEtaSkin): void => {
      dispose?.()
      dispose = undefined
      const layer = skinTokenLayer(skin)
      if (skin === 'auto' || Object.keys(layer).length === 0) return
      try {
        const result = override(SKIN_SOURCE, layer)
        if (typeof result === 'function') dispose = result as () => void
      } catch {
        // A rejected layer must never take the bar down; the inline CSS still paints.
      }
    }
    push(resolveTurnEtaSkin())
    ctx.effect(() => {
      const stop = watchTurnEtaSkin(push)
      return () => {
        stop()
        dispose?.()
        dispose = undefined
      }
    }, 'dsh-session-turn-eta: skin layer')
  }

  // Scoped injection keeps this a soft dependency: when `theme` never appears
  // the callback simply does not run, and the plugin loads as usual.
  if (typeof ctx.inject === 'function') {
    ctx.inject(['theme'], (scoped) => { attach(scoped.theme) })
    return
  }
  attach(ctx.theme)
}

/**
 * Register the composer-dock progress bar and the skin layer.
 * @param ctx - client context carrying the slots and locale services.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-session-turn-eta: dictionaries')
  ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
    name: 'conversation.composer.dock',
    id: 'dsh-session-turn-eta',
    order: -1,
    locale: NS,
  }, TurnProgress))
  installThemeSkin(ctx)
}

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** This plugin's composer-dock copy; the keys of the dictionaries above. */
    'dsh-session-turn-eta': keyof typeof zh
  }
}
