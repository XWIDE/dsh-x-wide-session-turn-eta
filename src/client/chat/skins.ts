/**
 * Skin presets for the composer-dock turn progress bar.
 *
 * A skin is a named token layer: fill stops, leading-dot glow, track tint,
 * shimmer and celebration colour. Two consumers share one definition so the bar
 * and the desktop can never disagree:
 *
 * 1. the component paints its own root with `light-dark(light, dark)` values, so
 *    a preset is legible in both palettes with no JS scheme detection; and
 * 2. `ctx.theme.overrideTokens()` receives the same pairs, which is the only
 *    seam the desktop accepts ({ light, dark } per token) and the one that lets
 *    a preset tint the whole app accent, not just this bar.
 *
 * `auto` owns no tokens at all: the bar then rides the harness alias tokens
 * (`--dsw-alias-brand-primary` and friends), so it follows the active desktop
 * theme — built-in or third-party — without this plugin knowing the palette.
 * @module @deepseek-ai/dsh-session-turn-eta/client/skins
 */

/** One `{ light, dark }` pair, the only value shape the theme seam accepts. */
export interface SkinTokenPair {
  light: string
  dark: string
}

/** A skin's token layer: custom-property name → value per colour scheme. */
export type SkinTokens = Readonly<Record<string, SkinTokenPair>>

/** Every selectable skin, in documentation order. */
export const TURN_ETA_SKINS = ['auto', 'bilibili', 'mint', 'sunset', 'ocean'] as const

/** One selectable skin name. */
export type TurnEtaSkin = (typeof TURN_ETA_SKINS)[number]

/** Skin used when no explicit or document-level choice is valid. */
export const TURN_ETA_DEFAULT_SKIN: TurnEtaSkin = 'auto'

/** Attribute read off `<body>`/`<html>` to pick a skin without a prop. */
export const TURN_ETA_SKIN_ATTRIBUTE = 'data-turn-eta-skin'

/** Prefix that marks a token as belonging to the desktop accent, not the bar. */
const APP_ACCENT_PREFIX = '--dsw-'

/**
 * Token layers, keyed by skin. `auto` is deliberately absent: with no layer the
 * base theme passes through untouched and the bar follows the desktop palette.
 *
 * `--dsw-alias-brand-primary` is the desktop's own accent token; a named skin
 * overrides it so the rest of the chrome moves with the bar. Delete that line
 * from a skin to keep the skin local to the bar.
 */
export const TURN_ETA_SKIN_TOKENS: Readonly<Record<Exclude<TurnEtaSkin, 'auto'>, SkinTokens>> = {
  bilibili: {
    '--dsh-eta-fill-a': { light: '#fb7299', dark: '#e05c85' },
    '--dsh-eta-fill-b': { light: '#ff9db8', dark: '#ff87a8' },
    '--dsh-eta-fill-c': { light: '#ffd9e3', dark: '#ffc2d4' },
    '--dsh-eta-glow': { light: '#fb7299', dark: '#ff87a8' },
    '--dsh-eta-track': { light: 'rgba(251, 114, 153, 0.2)', dark: 'rgba(255, 135, 168, 0.26)' },
    '--dsh-eta-celebrate': { light: '#fb7299', dark: '#ff87a8' },
    '--dsh-eta-shine': { light: 'rgba(255, 255, 255, 0.42)', dark: 'rgba(255, 255, 255, 0.3)' },
    '--dsw-alias-brand-primary': { light: '#fb7299', dark: '#ff87a8' },
  },
  mint: {
    '--dsh-eta-fill-a': { light: '#12b3a8', dark: '#0e9d94' },
    '--dsh-eta-fill-b': { light: '#4ee0c4', dark: '#3ecfb4' },
    '--dsh-eta-fill-c': { light: '#c8fff0', dark: '#a9f4e3' },
    '--dsh-eta-glow': { light: '#12b3a8', dark: '#3ecfb4' },
    '--dsh-eta-track': { light: 'rgba(18, 179, 168, 0.2)', dark: 'rgba(62, 207, 180, 0.26)' },
    '--dsh-eta-celebrate': { light: '#4ee0c4', dark: '#6ff0d8' },
    '--dsh-eta-shine': { light: 'rgba(255, 255, 255, 0.42)', dark: 'rgba(255, 255, 255, 0.3)' },
    '--dsw-alias-brand-primary': { light: '#12b3a8', dark: '#3ecfb4' },
  },
  sunset: {
    '--dsh-eta-fill-a': { light: '#f2762e', dark: '#d9631f' },
    '--dsh-eta-fill-b': { light: '#ffb25e', dark: '#f7a044' },
    '--dsh-eta-fill-c': { light: '#ffe3ba', dark: '#ffd7a3' },
    '--dsh-eta-glow': { light: '#f2762e', dark: '#f7a044' },
    '--dsh-eta-track': { light: 'rgba(242, 118, 46, 0.2)', dark: 'rgba(247, 160, 68, 0.26)' },
    '--dsh-eta-celebrate': { light: '#ffb25e', dark: '#ffc47d' },
    '--dsh-eta-shine': { light: 'rgba(255, 255, 255, 0.42)', dark: 'rgba(255, 255, 255, 0.3)' },
    '--dsw-alias-brand-primary': { light: '#f2762e', dark: '#f7a044' },
  },
  ocean: {
    '--dsh-eta-fill-a': { light: '#2b6cf6', dark: '#2f6fe0' },
    '--dsh-eta-fill-b': { light: '#57a4ff', dark: '#5fa3f5' },
    '--dsh-eta-fill-c': { light: '#cfe6ff', dark: '#b9d8ff' },
    '--dsh-eta-glow': { light: '#2b6cf6', dark: '#5fa3f5' },
    '--dsh-eta-track': { light: 'rgba(43, 108, 246, 0.2)', dark: 'rgba(95, 163, 245, 0.26)' },
    '--dsh-eta-celebrate': { light: '#57a4ff', dark: '#7cb8ff' },
    '--dsh-eta-shine': { light: 'rgba(255, 255, 255, 0.42)', dark: 'rgba(255, 255, 255, 0.3)' },
    '--dsw-alias-brand-primary': { light: '#2b6cf6', dark: '#5fa3f5' },
  },
}

/** Shared empty layer so `auto` allocates nothing per call. */
const EMPTY_LAYER: SkinTokens = Object.freeze({})

/** Whether a value names a known skin. */
export function isTurnEtaSkin(value: unknown): value is TurnEtaSkin {
  return typeof value === 'string' && (TURN_ETA_SKINS as readonly string[]).includes(value)
}

/**
 * The token layer a skin contributes to the theme seam. `auto` yields an empty
 * layer, which is how a skin says "leave the desktop palette alone".
 * @param skin - a resolved skin name.
 * @returns the token layer; empty for `auto`.
 */
export function skinTokenLayer(skin: TurnEtaSkin): SkinTokens {
  if (skin === 'auto') return EMPTY_LAYER
  return TURN_ETA_SKIN_TOKENS[skin] ?? EMPTY_LAYER
}

/**
 * Inline custom properties that paint one skin on the bar's own root.
 *
 * Each value is `light-dark(light, dark)`, so the browser resolves the palette
 * from the inherited `color-scheme` the desktop presenter maintains — the bar
 * never reads the scheme, and a light/dark flip repaints with no re-render.
 * Desktop-accent tokens are filtered out: those belong to the theme seam.
 * @param skin - a resolved skin name.
 * @returns the custom properties, or undefined for `auto` (nothing to override).
 */
export function skinStyle(skin: TurnEtaSkin): Record<string, string> | undefined {
  const layer = skinTokenLayer(skin)
  const names = Object.keys(layer)
  if (names.length === 0) return undefined
  const style: Record<string, string> = {}
  for (const name of names) {
    if (name.startsWith(APP_ACCENT_PREFIX)) continue
    const pair = layer[name]
    style[name] = `light-dark(${pair.light}, ${pair.dark})`
  }
  return style
}

/** Read the document-level skin choice, if any (SSR-safe). */
export function documentSkin(): TurnEtaSkin | undefined {
  if (typeof document === 'undefined') return undefined
  const body = document.body?.getAttribute(TURN_ETA_SKIN_ATTRIBUTE)
  if (isTurnEtaSkin(body)) return body
  const root = document.documentElement?.getAttribute(TURN_ETA_SKIN_ATTRIBUTE)
  return isTurnEtaSkin(root) ? root : undefined
}

/**
 * Resolve the skin the bar should render with: an explicit prop wins, then the
 * document attribute, then `auto`. Unknown values fall back to `auto` rather
 * than breaking the bar.
 * @param explicit - the (optional) per-render skin choice.
 * @returns a valid skin name.
 */
export function resolveTurnEtaSkin(explicit?: TurnEtaSkin | string | null): TurnEtaSkin {
  if (isTurnEtaSkin(explicit)) return explicit
  return documentSkin() ?? TURN_ETA_DEFAULT_SKIN
}

/**
 * Follow live `data-turn-eta-skin` edits, so switching a skin takes effect
 * without a remount. Only real changes are reported.
 * @param onChange - called with the newly resolved skin.
 * @returns an unsubscribe function; a no-op outside the browser.
 */
export function watchTurnEtaSkin(onChange: (skin: TurnEtaSkin) => void): () => void {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return () => {}
  let current = resolveTurnEtaSkin()
  const observer = new MutationObserver(() => {
    const next = resolveTurnEtaSkin()
    if (next === current) return
    current = next
    onChange(next)
  })
  const options: MutationObserverInit = { attributes: true, attributeFilter: [TURN_ETA_SKIN_ATTRIBUTE] }
  if (document.body !== null && document.body !== undefined) observer.observe(document.body, options)
  if (document.documentElement !== null && document.documentElement !== undefined) {
    observer.observe(document.documentElement, options)
  }
  return () => observer.disconnect()
}
