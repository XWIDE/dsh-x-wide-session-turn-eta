# Turn progress bar for DeepSeek Harness (X-WIDE fork)

> **Supports DeepSeek Harness 0.3.0-rc.4.** This repo is a compatibility fork of
> [778672151/dsh-session-turn-eta](https://github.com/778672151/dsh-session-turn-eta):
> the `@deepseek-ai/*` peerDependencies are relaxed to `>=0.2.2-rc.1 <0.4` so the
> bundle passes the rc.4 version gate (plugin code unchanged). Licensed MITNC-1.0
> with an UPSTREAM NOTICE preserving the original MIT text; credit for the design
> and implementation goes to the original author.

[中文](README.md)

![Five skins](docs/skins.png)

A turn can take thirty seconds or thirty minutes. The UI only says *thinking* or
*executing*, so you cannot tell whether to wait or go make tea.

This plugin folds the session's durable events into a prediction and puts it on
the composer's bottom edge. No new panel, no layout change, nothing written to
the session.

## States

![Five states](docs/states.png)

| State | Look | Copy |
| --- | --- | --- |
| Running | bar fills by `elapsed / expected`, leading dot, slow shimmer | `62%  38s left` |
| Unknown total | a 35%-wide segment sliding back and forth | `working…` |
| Outran its estimate | bar full and pulsing instead of a misleading `0s left` | `finishing…` |
| Completed | 100% plus a one-shot burst at the tip | `100%` |
| Interrupted | bar turns red | `progress interrupted` |

Two hard rules: a running turn renders at most **99%**, and the expected total
always keeps at least **one step** of runway, so a prediction can never report
completion before the turn really ends.

## Install

**Local directory — the path verified in this repository**

Put the repository under `~/.dsh/plugins/`, then add the dependency and register
the bundle in the profile's `package.json`:

```jsonc
{
  "dependencies": {
    "@dsh-external/dsh-session-turn-eta": "file:C:/Users/zuoye/.dsh/plugins/dsh-session-turn-eta"
  },
  "dsh": { "profile": { "bundles": [ "…", "@dsh-external/dsh-session-turn-eta" ] } }
}
```

Install with **the pnpm shipped inside the desktop app**. A newer pnpm on `PATH`
whose layout differs from the one recorded in the profile fails with
`ERR_PNPM_ABORTED_REMOVE_MODULES_DIR_NO_TTY`:

```sh
node "<DSH>/resources/runtime/primary-runtime/dependencies/pnpm/bin/pnpm.cjs" install --no-frozen-lockfile
```

Restart the desktop app afterwards; the plugin lives in the host process and
there is no hot-reload entry point.

**From GitHub — command form taken from DSH's own docs, not run here**

```sh
dsh plugin --profile desktop add github:778672151/dsh-session-turn-eta
```

The repository ships a prebuilt `lib/`, so installing runs no build step.

## Compatibility

| | |
| --- | --- |
| DeepSeek Harness desktop | `0.2.3-alpha.2` (host and client halves type-checked against its published packages, cordis 4.2.0-alpha.1); `0.2.2-rc.3` still passes |
| `@deepseek-ai/cordis` | `>=4.0.5 <5` |
| `dsh-session` / `dsh-session-projection` | `^0.2.2-rc.1` |
| `dsh-client-ui-conversation` / `dsh-client-locale` | `^0.2.2-rc.1` (optional peers; without them you only lose the UI) |
| Node | `>=22` to build; the bundle runs on the DSH host |

Prereleases participate in range matching, so both `0.2.2-rc.x` and
`0.2.3-alpha.x` fall inside these ranges.

`dsh-session-projection@0.2.3-alpha.2` pins `zod 4.6.6`; the plugin pins the
same version so a consumer never ends up with two zod type universes.

## How it works

The host half registers **one** `turnEta` session projection and nothing else: it
folds the durable `turn/start`, `step/start`, `step/end` and `turn/end` events
into a prediction. The projection registry already drives every registered unit
once per committed event, so the plugin does not replay `session/event` a second
time; it only mirrors the registry's change feed (`onChanged`, which fires when
the published view changed by `Object.is`) onto two typed Cordis events:
`turn-eta/update` while a turn is open and `turn-eta/complete` once per turn.

- The per-step rate blends the live turn's own observed rate with the session's
  **90th-percentile** historical step duration (read after winsorising the sample
  at `8 x median`), so the rate tracks the steps that dominate a turn while a
  single 9-hour idle gap still cannot drag it up.
- The expected step count is the **conditional median** of the finished turns
  that were at least as long as this one, so a growing turn keeps a live estimate.
- The published total is held against early noise and **re-anchored** upward once
  the turn has passed **50%** of it, so a turn that keeps working stops being
  pinned to its first guess and the estimate never sits at 100% while it runs.
- Every finished turn anchors the next one, whatever closed it (a turn that
  errored or was aborted is still evidence of how long turns run); the first turn
  bootstraps from a prior until the session has real history.

The client half reads that projection through the standard `useProjection` seat
and renders it on the `conversation.composer.dock` slot. The bar is one
shrink-wrapped entry in that centred row: 22px tall, a 200px track (120px under
560px), so it shares the baseline with the context meter and never moves the
composer. The plugin never mutates the session and registers no model-visible
capability.

## Skins

Five skins ship: `auto` (the default), `bilibili`, `mint`, `sunset`, `ocean`.

`auto` owns no tokens: the bar rides the harness alias tokens
(`--dsw-alias-brand-primary` and friends), so it follows whatever desktop theme is
active — built-in or third-party — in both light and dark.

A named skin owns the fill gradient, the leading-dot glow, the track tint, the
shimmer and the celebration colour, plus (unless you delete that line from
`TURN_ETA_SKIN_TOKENS`) the desktop accent. It paints the bar inline with
`light-dark()` pairs and pushes the same pairs into the desktop theme through
`ctx.theme.overrideTokens`, so the surrounding chrome and the bar cannot
disagree. The theme service is a soft dependency: without `ui-theme` the bar
still paints its own tokens.

Pick one either per render or document-wide:

```tsx
// per render (the dock entry accepts an optional `skin` prop)
<TurnProgress skin="bilibili" ... />
```

```html
<!-- document-wide, e.g. in the host page or a user script -->
<body data-turn-eta-skin="ocean">
```

The attribute is observed, so changing it re-pushes the theme layer and re-paints
immediately. Unknown values fall back to `auto`.

The client entry exports `TURN_ETA_SKINS`, `TURN_ETA_DEFAULT_SKIN`,
`TURN_ETA_SKIN_ATTRIBUTE`, `TURN_ETA_SKIN_TOKENS`, `isTurnEtaSkin()`,
`resolveTurnEtaSkin()`, `skinTokenLayer()`, `skinStyle()`,
`watchTurnEtaSkin()`, `installThemeSkin()` and `SKIN_SOURCE`. All motion
(shimmer, pulse, celebration) is disabled under `prefers-reduced-motion: reduce`.

## Embedding the estimator

The fold is plain data in, plain data out: the same code the bar renders from can
be driven without Cordis, a session, or the plugin instance.

```ts
import { createTurnEtaFold, etaCore, ETA_TUNING } from '@dsh-external/dsh-session-turn-eta'

// full fold: the projection the client renders
const fold = createTurnEtaFold()
for (const event of durableLog) fold.apply(event)
const { remainingMs, predictedTotalMs, method } = fold.view()

// or just the math, from whatever facts you already have
const core = etaCore({ startTime, stepDurations, completedTurnSteps, stepSamples, asOf })
```

`createTurnEtaFold(seed)` accepts a captured `state()` so a fold can continue
from a projection checkpoint instead of replaying the whole log. `ETA_TUNING`
exposes every constant (`RATE_PERCENTILE`, `REANCHOR_AT`, `OUTLIER_CAP`, …) so a
consumer can read the calibration instead of copying numbers.

## Cost

The projection runs on every committed session event, so the fold is written to
cost O(1) amortised per event rather than O(history) per event:

- the sample history is appended as a list and its ascending copy is grown by
  insertion (`withSample`), so sorting is never repeated for one append;
- the rate profile (0.9 / 0.25 / 0.75 quantiles of a winsorised list) is cached
  per sample-list reference, so it is recomputed once per finished step instead
  of once per event;
- the expected step count is read off the ascending anchors by binary search
  instead of filtering and re-sorting them;
- the view of an event reuses the core its anchor advance already computed.

Measured with `npm run bench` on Node 24 (per-event cost of the fold alone, no
registry, no UI): 12.9k events over 8 turns of 50 steps run at ~245k events/s,
up from ~9.5k events/s before these changes; the cost stays flat as the history
grows (32k events over 80 turns: ~150k events/s).

`npm run test:equiv` fuzzes the optimised primitives against the reference
formulas (9,300 comparisons) so the speed-ups cannot drift from the maths.

## Build

The published bundle is built by `tsdown` (no monorepo checkout required):

```sh
npm install
npm run build      # -> lib/index.js (host) + lib/client.js (client)
npm test           # host estimator invariants + client render states
```

`npm run typecheck` checks both halves against the *published* `0.2.2-rc.x`
contract: the host half (`tsconfig.json`) against `dsh-session` /
`dsh-session-projection`, and the client half (`tsconfig.client.json`) against
`dsh-client-ui-slots` / `dsh-api-session-controller` / `@types/react`.

`scripts/build.sh` is an optional development helper that links a contract tree
(`DSH_CONTRACT_DIR`, defaulting to a local copy of the published packages) and
type-checks both halves, so the build and the desktop app agree on the same
contract instead of on whatever a monorepo checkout happens to contain.

## License

MIT

