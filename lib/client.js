window.__ModuleLoader__.load({
	id: "@dsh-external/dsh-session-turn-eta",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/client/chat/skins.ts
		/** Every selectable skin, in documentation order. */
		const TURN_ETA_SKINS = [
			"auto",
			"bilibili",
			"mint",
			"sunset",
			"ocean"
		];
		/** Skin used when no explicit or document-level choice is valid. */
		const TURN_ETA_DEFAULT_SKIN = "auto";
		/** Attribute read off `<body>`/`<html>` to pick a skin without a prop. */
		const TURN_ETA_SKIN_ATTRIBUTE = "data-turn-eta-skin";
		/** Prefix that marks a token as belonging to the desktop accent, not the bar. */
		const APP_ACCENT_PREFIX = "--dsw-";
		/**
		* Token layers, keyed by skin. `auto` is deliberately absent: with no layer the
		* base theme passes through untouched and the bar follows the desktop palette.
		*
		* `--dsw-alias-brand-primary` is the desktop's own accent token; a named skin
		* overrides it so the rest of the chrome moves with the bar. Delete that line
		* from a skin to keep the skin local to the bar.
		*/
		const TURN_ETA_SKIN_TOKENS = {
			bilibili: {
				"--dsh-eta-fill-a": {
					light: "#fb7299",
					dark: "#e05c85"
				},
				"--dsh-eta-fill-b": {
					light: "#ff9db8",
					dark: "#ff87a8"
				},
				"--dsh-eta-fill-c": {
					light: "#ffd9e3",
					dark: "#ffc2d4"
				},
				"--dsh-eta-glow": {
					light: "#fb7299",
					dark: "#ff87a8"
				},
				"--dsh-eta-track": {
					light: "rgba(251, 114, 153, 0.2)",
					dark: "rgba(255, 135, 168, 0.26)"
				},
				"--dsh-eta-celebrate": {
					light: "#fb7299",
					dark: "#ff87a8"
				},
				"--dsh-eta-shine": {
					light: "rgba(255, 255, 255, 0.42)",
					dark: "rgba(255, 255, 255, 0.3)"
				},
				"--dsw-alias-brand-primary": {
					light: "#fb7299",
					dark: "#ff87a8"
				}
			},
			mint: {
				"--dsh-eta-fill-a": {
					light: "#12b3a8",
					dark: "#0e9d94"
				},
				"--dsh-eta-fill-b": {
					light: "#4ee0c4",
					dark: "#3ecfb4"
				},
				"--dsh-eta-fill-c": {
					light: "#c8fff0",
					dark: "#a9f4e3"
				},
				"--dsh-eta-glow": {
					light: "#12b3a8",
					dark: "#3ecfb4"
				},
				"--dsh-eta-track": {
					light: "rgba(18, 179, 168, 0.2)",
					dark: "rgba(62, 207, 180, 0.26)"
				},
				"--dsh-eta-celebrate": {
					light: "#4ee0c4",
					dark: "#6ff0d8"
				},
				"--dsh-eta-shine": {
					light: "rgba(255, 255, 255, 0.42)",
					dark: "rgba(255, 255, 255, 0.3)"
				},
				"--dsw-alias-brand-primary": {
					light: "#12b3a8",
					dark: "#3ecfb4"
				}
			},
			sunset: {
				"--dsh-eta-fill-a": {
					light: "#f2762e",
					dark: "#d9631f"
				},
				"--dsh-eta-fill-b": {
					light: "#ffb25e",
					dark: "#f7a044"
				},
				"--dsh-eta-fill-c": {
					light: "#ffe3ba",
					dark: "#ffd7a3"
				},
				"--dsh-eta-glow": {
					light: "#f2762e",
					dark: "#f7a044"
				},
				"--dsh-eta-track": {
					light: "rgba(242, 118, 46, 0.2)",
					dark: "rgba(247, 160, 68, 0.26)"
				},
				"--dsh-eta-celebrate": {
					light: "#ffb25e",
					dark: "#ffc47d"
				},
				"--dsh-eta-shine": {
					light: "rgba(255, 255, 255, 0.42)",
					dark: "rgba(255, 255, 255, 0.3)"
				},
				"--dsw-alias-brand-primary": {
					light: "#f2762e",
					dark: "#f7a044"
				}
			},
			ocean: {
				"--dsh-eta-fill-a": {
					light: "#2b6cf6",
					dark: "#2f6fe0"
				},
				"--dsh-eta-fill-b": {
					light: "#57a4ff",
					dark: "#5fa3f5"
				},
				"--dsh-eta-fill-c": {
					light: "#cfe6ff",
					dark: "#b9d8ff"
				},
				"--dsh-eta-glow": {
					light: "#2b6cf6",
					dark: "#5fa3f5"
				},
				"--dsh-eta-track": {
					light: "rgba(43, 108, 246, 0.2)",
					dark: "rgba(95, 163, 245, 0.26)"
				},
				"--dsh-eta-celebrate": {
					light: "#57a4ff",
					dark: "#7cb8ff"
				},
				"--dsh-eta-shine": {
					light: "rgba(255, 255, 255, 0.42)",
					dark: "rgba(255, 255, 255, 0.3)"
				},
				"--dsw-alias-brand-primary": {
					light: "#2b6cf6",
					dark: "#5fa3f5"
				}
			}
		};
		/** Shared empty layer so `auto` allocates nothing per call. */
		const EMPTY_LAYER = Object.freeze({});
		/** Whether a value names a known skin. */
		function isTurnEtaSkin(value) {
			return typeof value === "string" && TURN_ETA_SKINS.includes(value);
		}
		/**
		* The token layer a skin contributes to the theme seam. `auto` yields an empty
		* layer, which is how a skin says "leave the desktop palette alone".
		* @param skin - a resolved skin name.
		* @returns the token layer; empty for `auto`.
		*/
		function skinTokenLayer(skin) {
			if (skin === "auto") return EMPTY_LAYER;
			return TURN_ETA_SKIN_TOKENS[skin] ?? EMPTY_LAYER;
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
		function skinStyle(skin) {
			const layer = skinTokenLayer(skin);
			const names = Object.keys(layer);
			if (names.length === 0) return void 0;
			const style = {};
			for (const name of names) {
				if (name.startsWith(APP_ACCENT_PREFIX)) continue;
				const pair = layer[name];
				style[name] = `light-dark(${pair.light}, ${pair.dark})`;
			}
			return style;
		}
		/** Read the document-level skin choice, if any (SSR-safe). */
		function documentSkin() {
			if (typeof document === "undefined") return void 0;
			const body = document.body?.getAttribute(TURN_ETA_SKIN_ATTRIBUTE);
			if (isTurnEtaSkin(body)) return body;
			const root = document.documentElement?.getAttribute(TURN_ETA_SKIN_ATTRIBUTE);
			return isTurnEtaSkin(root) ? root : void 0;
		}
		/**
		* Resolve the skin the bar should render with: an explicit prop wins, then the
		* document attribute, then `auto`. Unknown values fall back to `auto` rather
		* than breaking the bar.
		* @param explicit - the (optional) per-render skin choice.
		* @returns a valid skin name.
		*/
		function resolveTurnEtaSkin(explicit) {
			if (isTurnEtaSkin(explicit)) return explicit;
			return documentSkin() ?? "auto";
		}
		/**
		* Follow live `data-turn-eta-skin` edits, so switching a skin takes effect
		* without a remount. Only real changes are reported.
		* @param onChange - called with the newly resolved skin.
		* @returns an unsubscribe function; a no-op outside the browser.
		*/
		function watchTurnEtaSkin(onChange) {
			if (typeof document === "undefined" || typeof MutationObserver === "undefined") return () => {};
			let current = resolveTurnEtaSkin();
			const observer = new MutationObserver(() => {
				const next = resolveTurnEtaSkin();
				if (next === current) return;
				current = next;
				onChange(next);
			});
			const options = {
				attributes: true,
				attributeFilter: [TURN_ETA_SKIN_ATTRIBUTE]
			};
			if (document.body !== null && document.body !== void 0) observer.observe(document.body, options);
			if (document.documentElement !== null && document.documentElement !== void 0) observer.observe(document.documentElement, options);
			return () => observer.disconnect();
		}
		//#endregion
		//#region \0dsh-css:c49f61f9196d891917f0c922817cdee807adbae3
		const css = "/* Live turn progress, rendered as one entry of the composer dock row.\n\n   The dock ([data-composer-dock]) is a centred flex row owned by ui-chat:\n   display:flex; align-items:center; justify-content:center; gap:12px;\n   padding-top:4px, and a min-height:calc(22px + font-delta) floor reserved so\n   arriving readings never resize the composer. This bar therefore sizes only\n   itself, never the row: a width:100% / margin:auto here would fight the row's\n   centring (and its own 2px top padding would push the composer down on every\n   paint, because the floor is a minimum).\n\n   Colour comes from two cooperating layers:\n   1. the defaults below ride the harness alias tokens, so the bar follows the\n      active desktop theme (built-in or third-party);\n   2. a named skin writes light-dark(light, dark) custom properties onto the\n      root. The desktop sets color-scheme on <html> and data-ds-dark-theme on\n      <body>, so light-dark() resolves without this plugin reading the scheme.\n\n   Typography matches ui-chat's StatsPills row (one px under the secondary size),\n   so the bar, the context meter and the stats pills share one baseline. */\n\n.dsh-eta-root-68e9d1 {\n  /* One entry in a centred row: shrink-wrap, never claim the row. */\n  display: inline-flex;\n  flex: 0 1 auto;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;\n  max-width: 100%;\n  /* The dock's reserved floor (20px reading + 1px block padding); a taller root\n     would move the composer the moment the first reading lands. */\n  height: calc(22px + var(--dsh-content-font-delta-secondary, 0px));\n  box-sizing: border-box;\n  font-size: calc(var(--dsh-content-font-size-secondary, 13px) - 1px);\n  line-height: calc(20px + var(--dsh-content-font-delta-secondary, 0px));\n  color: var(--dsw-alias-label-tertiary);\n  font-variant-numeric: tabular-nums;\n\n  /* Skin token defaults: a skin only overrides what it owns (the three fill\n     stops, the leading-dot glow, the track tint, the shimmer and the burst).\n     Anything a skin leaves alone keeps following the desktop palette. */\n  --dsh-eta-fill-a: var(--dsw-alias-brand-primary, #4c8dff);\n  --dsh-eta-fill-b: var(--dsw-alias-brand-primary, #4c8dff);\n  --dsh-eta-fill-c: var(--dsw-alias-brand-primary, #4c8dff);\n  --dsh-eta-glow: var(--dsw-alias-brand-primary, #4c8dff);\n  /* 0.2.2-rc.3 has no neutral \"track\" alias, so the tint is derived from the\n     accent: a skin or a third-party theme then tints the track for free. */\n  --dsh-eta-track: color-mix(in oklab, var(--dsh-eta-glow) 22%, transparent);\n  --dsh-eta-celebrate: #ffd166;\n  --dsh-eta-shine: rgba(255, 255, 255, 0.38);\n}\n\n.dsh-eta-track-68e9d1 {\n  position: relative;\n  /* A stable reading length that can still give way to the context meter on a\n     narrow window (the row is centred, not justified). */\n  flex: 0 1 auto;\n  /* A definite width (not flex-basis) so the parent's intrinsic width counts it;\n     flex-basis alone is resolved against the container's min-content here. */\n  width: 200px;\n  min-width: 88px;\n  height: 6px;\n  border-radius: 999px;\n  background: var(--dsh-eta-track);\n}\n\n.dsh-eta-rail-68e9d1 {\n  position: absolute;\n  inset: 0;\n  border-radius: 999px;\n  overflow: hidden;\n}\n\n.dsh-eta-fill-68e9d1 {\n  position: relative;\n  height: 100%;\n  width: 0;\n  border-radius: 999px;\n  background: linear-gradient(90deg, var(--dsh-eta-fill-a), var(--dsh-eta-fill-b) 70%, var(--dsh-eta-fill-c));\n  transition: width 0.2s ease;\n}\n\n/* A soft shimmer sweeping the fill; purely decorative. */\n.dsh-eta-fill-68e9d1::after {\n  content: '';\n  position: absolute;\n  inset: 0;\n  background: linear-gradient(100deg, transparent 20%, var(--dsh-eta-shine) 50%, transparent 80%);\n  transform: translateX(-100%);\n  animation: eta-shine 2.4s ease-in-out infinite;\n}\n\n/* The leading dot drawn at the tip of the filled track. */\n.dsh-eta-tip-68e9d1 {\n  position: absolute;\n  top: 50%;\n  left: var(--dsh-eta-percent, 0%);\n  width: 7px;\n  height: 7px;\n  margin-left: -3.5px;\n  border-radius: 50%;\n  background: var(--dsh-eta-glow);\n  box-shadow: 0 0 0 2px var(--dsw-alias-bg-base, #fff), 0 0 6px var(--dsh-eta-glow);\n  transform: translateY(-50%);\n  pointer-events: none;\n}\n\n/* A one-shot burst when the turn really finishes. */\n.dsh-eta-celebration-68e9d1 {\n  position: absolute;\n  top: 50%;\n  right: 0;\n  width: 10px;\n  height: 10px;\n  margin-right: -5px;\n  border-radius: 50%;\n  background: radial-gradient(circle, var(--dsh-eta-celebrate) 0%, transparent 70%);\n  transform: translateY(-50%) scale(0.4);\n  animation: eta-celebrate 700ms ease-out 1 forwards;\n  pointer-events: none;\n}\n\n.dsh-eta-root-68e9d1[data-status='completed'] .dsh-eta-fill-68e9d1 {\n  background: var(--dsw-alias-state-success-primary, #2e9e5b);\n}\n\n.dsh-eta-root-68e9d1[data-status='failed'] .dsh-eta-fill-68e9d1 {\n  background: var(--dsw-alias-state-error-primary, #d9534f);\n}\n\n.dsh-eta-root-68e9d1[data-status='completed'] .dsh-eta-tip-68e9d1,\n.dsh-eta-root-68e9d1[data-status='failed'] .dsh-eta-tip-68e9d1 {\n  display: none;\n}\n\n.dsh-eta-root-68e9d1[data-exhausted='true'] .dsh-eta-fill-68e9d1 {\n  animation: eta-pulse 1.2s ease-in-out infinite;\n}\n\n@keyframes eta-pulse {\n  0%,\n  100% {\n    opacity: 1;\n  }\n\n  50% {\n    opacity: 0.45;\n  }\n}\n\n.dsh-eta-root-68e9d1[data-indeterminate='true'] .dsh-eta-fill-68e9d1 {\n  width: 35%;\n  animation: eta-indeterminate 1.4s ease-in-out infinite;\n}\n\n@keyframes eta-indeterminate {\n  0% {\n    margin-left: -35%;\n  }\n\n  100% {\n    margin-left: 100%;\n  }\n}\n\n@keyframes eta-shine {\n  0% {\n    transform: translateX(-100%);\n  }\n\n  60%,\n  100% {\n    transform: translateX(100%);\n  }\n}\n\n@keyframes eta-celebrate {\n  0% {\n    opacity: 0;\n    transform: translateY(-50%) scale(0.4);\n  }\n\n  40% {\n    opacity: 1;\n  }\n\n  100% {\n    opacity: 0;\n    transform: translateY(-50%) scale(2.6);\n  }\n}\n\n.dsh-eta-label-68e9d1,\n.dsh-eta-remaining-68e9d1 {\n  white-space: nowrap;\n}\n\n.dsh-eta-remaining-68e9d1 {\n  color: var(--dsw-alias-label-secondary, var(--dsw-alias-label-tertiary));\n}\n\n/* The dock row is centred and shares its width with the context meter. Below a\n   narrow window the bar keeps its own label and drops the estimate rather than\n   squeezing the meter or wrapping the row. */\n@media (max-width: 560px) {\n  .dsh-eta-remaining-68e9d1 {\n    display: none;\n  }\n\n  .dsh-eta-track-68e9d1 {\n    width: 120px;\n  }\n}\n\n/* Respect the user's motion preference: keep the information, drop the motion. */\n@media (prefers-reduced-motion: reduce) {\n  .dsh-eta-fill-68e9d1,\n  .dsh-eta-fill-68e9d1::after,\n  .dsh-eta-tip-68e9d1,\n  .dsh-eta-celebration-68e9d1 {\n    transition: none;\n    animation: none;\n  }\n\n  .dsh-eta-celebration-68e9d1 {\n    opacity: 0;\n  }\n}\n";
		if (typeof document !== "undefined" && document.querySelector("style[data-dsh-session-turn-eta]") === null) {
			const style = document.createElement("style");
			style.setAttribute("data-dsh-session-turn-eta", "");
			style.textContent = css;
			document.head.appendChild(style);
		}
		var _dsh_css_c49f61f9196d891917f0c922817cdee807adbae3_default = {
			"root": "dsh-eta-root-68e9d1",
			"track": "dsh-eta-track-68e9d1",
			"rail": "dsh-eta-rail-68e9d1",
			"fill": "dsh-eta-fill-68e9d1",
			"tip": "dsh-eta-tip-68e9d1",
			"celebration": "dsh-eta-celebration-68e9d1",
			"label": "dsh-eta-label-68e9d1",
			"remaining": "dsh-eta-remaining-68e9d1"
		};
		//#endregion
		//#region src/client/chat/TurnProgress.tsx
		/**
		* Live turn progress under the composer: a bar plus percentage fed by the
		* `turnEta` session projection. The host projects only on session events, so
		* the component adds a local tick while a turn is open and recomputes the
		* percentage from the projected total; a terminal turn renders its outcome.
		*
		* Colour is not decided here: the root receives a skin's tokens as
		* `light-dark(light, dark)` custom properties, and the CSS defaults ride the
		* harness alias tokens. A skin therefore repaints on a desktop theme switch
		* without this component re-rendering.
		*/
		/** Local tick while a turn is open; the wire only advances on session events. */
		const TICK_MS = 250;
		/** Ceiling for an open turn, so the bar never claims completion before the turn ends. */
		const MAX_OPEN_PERCENT = 99;
		/**
		* Clamp a computed percentage into [0, 100] with integer rounding.
		* @param percent - raw percentage; non-finite values read as 0.
		* @returns the clamped integer percentage.
		*/
		function clampPercent(percent) {
			if (!Number.isFinite(percent)) return 0;
			return Math.max(0, Math.min(100, Math.round(percent)));
		}
		/**
		* Terminal or live status of the projected turn.
		* @param eta - the current `turnEta` value.
		* @returns undefined before the session's first turn.
		*/
		function turnProgressStatus(eta) {
			if (eta.open) return "running";
			if (eta.completed === true) return "completed";
			if (eta.completed === false) return "failed";
		}
		/**
		* Percentage for the projected turn: elapsed over the predicted total while
		* open, the observed step fraction when no total is available, and 100 once
		* the turn reaches a terminal state.
		* @param eta - the current `turnEta` value.
		* @param now - the locally observed epoch ms used for the live tick.
		* @returns the percentage, or undefined when the projection carries no total.
		*/
		function turnProgressPercent(eta, now) {
			if (!eta.open) return eta.completed === void 0 ? void 0 : 100;
			if (eta.predictedTotalMs !== void 0 && eta.predictedTotalMs > 0) return Math.min(MAX_OPEN_PERCENT, clampPercent((now - eta.startTime) / eta.predictedTotalMs * 100));
			if (eta.expectedSteps !== void 0 && eta.expectedSteps > 0) return Math.min(MAX_OPEN_PERCENT, clampPercent(eta.completedSteps / eta.expectedSteps * 100));
		}
		/**
		* Human-readable remaining time: seconds under a minute, minutes and seconds
		* under an hour, then hours and minutes, so long estimates stay readable.
		* @param t - the dock locale seat.
		* @param remainingMs - remaining milliseconds.
		* @returns the localized remaining-time label.
		*/
		function remainingLabel(t, remainingMs) {
			const totalSeconds = Math.max(0, Math.round(remainingMs / 1e3));
			if (totalSeconds < 60) return t("turnProgress.etaSeconds", { seconds: totalSeconds });
			const totalMinutes = Math.floor(totalSeconds / 60);
			if (totalMinutes < 60) return t("turnProgress.etaMinutes", {
				minutes: totalMinutes,
				seconds: totalSeconds % 60
			});
			return t("turnProgress.etaHours", {
				hours: Math.floor(totalMinutes / 60),
				minutes: totalMinutes % 60
			});
		}
		/**
		* The composer-dock progress bar. Renders nothing before a session's first turn.
		* @param props - the projection read seat, the dock locale seat and an optional skin.
		* @returns the bar, percentage label, and live remaining estimate.
		*/
		function TurnProgress({ useProjection, t, skin: skinProp }) {
			const eta = useProjection("turnEta");
			const pinned = skinProp !== void 0 && skinProp !== null;
			const [skin, setSkin] = (0, react.useState)(() => resolveTurnEtaSkin(skinProp));
			const status = eta === void 0 ? void 0 : turnProgressStatus(eta);
			const [now, setNow] = (0, react.useState)(() => Date.now());
			(0, react.useEffect)(() => {
				if (pinned) return;
				setSkin(resolveTurnEtaSkin());
				return watchTurnEtaSkin(setSkin);
			}, [pinned]);
			(0, react.useEffect)(() => {
				if (status !== "running") return;
				const id = setInterval(() => setNow(Date.now()), TICK_MS);
				return () => clearInterval(id);
			}, [status]);
			if (eta === void 0 || status === void 0) return null;
			const percent = status === "running" ? turnProgressPercent(eta, now) : 100;
			const remainingMs = status === "running" && eta.predictedTotalMs !== void 0 ? Math.max(0, eta.predictedTotalMs - Math.max(0, now - eta.startTime)) : void 0;
			const exhausted = status === "running" && remainingMs === 0;
			const label = status === "completed" ? t("turnProgress.completed") : status === "failed" ? t("turnProgress.failed") : exhausted ? t("turnProgress.finishing") : percent === void 0 ? t("turnProgress.indeterminate") : t("turnProgress.running", { percent });
			const remaining = remainingMs === void 0 || exhausted ? void 0 : remainingLabel(t, remainingMs);
			const details = remaining === void 0 ? label : `${label} · ${remaining}`;
			const visible = status === "running" && percent !== void 0 && !exhausted ? t("turnProgress.percent", { percent }) : label;
			const tokens = skinStyle(skin);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: _dsh_css_c49f61f9196d891917f0c922817cdee807adbae3_default.root,
				style: tokens,
				"data-turn-progress": true,
				"data-skin": skin,
				"data-status": status,
				"data-indeterminate": percent === void 0 ? "true" : void 0,
				"data-exhausted": exhausted ? "true" : void 0,
				title: details,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: _dsh_css_c49f61f9196d891917f0c922817cdee807adbae3_default.track,
						style: percent === void 0 ? void 0 : { "--dsh-eta-percent": `${percent}%` },
						role: "progressbar",
						"aria-label": label,
						"aria-valuemin": 0,
						"aria-valuemax": 100,
						"aria-valuenow": percent,
						"aria-valuetext": details,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: _dsh_css_c49f61f9196d891917f0c922817cdee807adbae3_default.rail,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: _dsh_css_c49f61f9196d891917f0c922817cdee807adbae3_default.fill,
									style: percent === void 0 ? void 0 : { width: `${percent}%` }
								})
							}),
							status === "running" && percent !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: _dsh_css_c49f61f9196d891917f0c922817cdee807adbae3_default.tip,
								"aria-hidden": "true"
							}),
							status === "completed" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: _dsh_css_c49f61f9196d891917f0c922817cdee807adbae3_default.celebration,
								"aria-hidden": "true"
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: _dsh_css_c49f61f9196d891917f0c922817cdee807adbae3_default.label,
						children: visible
					}),
					remaining !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: _dsh_css_c49f61f9196d891917f0c922817cdee807adbae3_default.remaining,
						children: remaining
					})
				]
			});
		}
		//#endregion
		//#region src/client/index.ts
		/** Locale namespace for this plugin's composer-dock copy. */
		const NS = "dsh-session-turn-eta";
		/**
		* Identity of the theme layer this plugin owns. The desktop keys override
		* layers by source, so one source means one layer: re-pushing a skin replaces
		* the previous one instead of stacking a second.
		*/
		const SKIN_SOURCE = NS;
		/** Simplified Chinese dictionary. */
		const zh = {
			"turnProgress.running": "进度 {percent}%",
			"turnProgress.percent": "{percent}%",
			"turnProgress.indeterminate": "进行中…",
			"turnProgress.completed": "进度 100%",
			"turnProgress.finishing": "即将完成…",
			"turnProgress.failed": "进度已中断",
			"turnProgress.etaSeconds": "约剩 {seconds} 秒",
			"turnProgress.etaMinutes": "约剩 {minutes} 分 {seconds} 秒",
			"turnProgress.etaHours": "约剩 {hours} 时 {minutes} 分"
		};
		/** English dictionary. */
		const en = {
			"turnProgress.running": "Progress {percent}%",
			"turnProgress.percent": "{percent}%",
			"turnProgress.indeterminate": "In progress…",
			"turnProgress.completed": "Progress 100%",
			"turnProgress.finishing": "Finishing…",
			"turnProgress.failed": "Progress interrupted",
			"turnProgress.etaSeconds": "~{seconds}s left",
			"turnProgress.etaMinutes": "~{minutes}m {seconds}s left",
			"turnProgress.etaHours": "~{hours}h {minutes}m left"
		};
		/** Client services this plugin cannot load without. */
		const inject = ["slots", "locale"];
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
		function installThemeSkin(ctx) {
			const attach = (theme) => {
				if (theme?.overrideTokens === void 0) return;
				const override = theme.overrideTokens;
				let dispose;
				const push = (skin) => {
					dispose?.();
					dispose = void 0;
					const layer = skinTokenLayer(skin);
					if (skin === "auto" || Object.keys(layer).length === 0) return;
					try {
						const result = override(SKIN_SOURCE, layer);
						if (typeof result === "function") dispose = result;
					} catch {}
				};
				push(resolveTurnEtaSkin());
				ctx.effect(() => {
					const stop = watchTurnEtaSkin(push);
					return () => {
						stop();
						dispose?.();
						dispose = void 0;
					};
				}, "dsh-session-turn-eta: skin layer");
			};
			if (typeof ctx.inject === "function") {
				ctx.inject(["theme"], (scoped) => {
					attach(scoped.theme);
				});
				return;
			}
			attach(ctx.theme);
		}
		/**
		* Register the composer-dock progress bar and the skin layer.
		* @param ctx - client context carrying the slots and locale services.
		*/
		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "dsh-session-turn-eta: dictionaries");
			ctx.slots.inject("conversation.composer.dock", () => ctx.slots.register({
				name: "conversation.composer.dock",
				id: "dsh-session-turn-eta",
				order: -1,
				locale: NS
			}, TurnProgress));
			installThemeSkin(ctx);
		}
		//#endregion
		exports.NS = NS;
		exports.SKIN_SOURCE = SKIN_SOURCE;
		exports.TURN_ETA_DEFAULT_SKIN = TURN_ETA_DEFAULT_SKIN;
		exports.TURN_ETA_SKINS = TURN_ETA_SKINS;
		exports.TURN_ETA_SKIN_ATTRIBUTE = TURN_ETA_SKIN_ATTRIBUTE;
		exports.TURN_ETA_SKIN_TOKENS = TURN_ETA_SKIN_TOKENS;
		exports.apply = apply;
		exports.en = en;
		exports.inject = inject;
		exports.installThemeSkin = installThemeSkin;
		exports.isTurnEtaSkin = isTurnEtaSkin;
		exports.resolveTurnEtaSkin = resolveTurnEtaSkin;
		exports.skinStyle = skinStyle;
		exports.skinTokenLayer = skinTokenLayer;
		exports.watchTurnEtaSkin = watchTurnEtaSkin;
		exports.zh = zh;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map