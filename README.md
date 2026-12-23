# 会话剩余时间进度条（X-WIDE 兼容分支）

> **支持 DeepSeek Harness 0.3.0-rc.4。** 本仓是原作者 [778672151/dsh-session-turn-eta](https://github.com/778672151/dsh-session-turn-eta) 的兼容分支：把 `@deepseek-ai/*` peerDependencies 放宽到 `>=0.2.2-rc.1 <0.4`，过了 rc.4 的版本闸（插件代码零改动）。许可证为 MITNC-1.0，LICENSE 内附 UPSTREAM NOTICE 保留上游 MIT 全文；功能与设计的功劳归原作者。

给 **DeepSeek Harness** 的输入框下沿加一条「本轮跑到哪了、大概还剩多久」的进度条。

[English](README.en.md)

![五种皮肤](docs/skins.png)

一个回合可能跑几十秒，也可能跑十几分钟。界面只说「正在思考 / 正在执行」，你不知道该等还是该去泡杯茶。

这个插件把会话里已经持久化的事件折算成预测，直接贴在 composer 下沿——不新增面板、不改布局、不写会话。

## 它长什么样

![五种状态](docs/states.png)

| 状态 | 画面 | 文案 |
| --- | --- | --- |
| 进行中 | 条按 `已用 / 预估总量` 前进，末端一个圆点，带缓慢流光 | `62%　约剩 38 秒` |
| 总量未知 | 35% 宽的一段来回滑动 | `进行中…` |
| 超出预估 | 条填满并脉冲，不再显示「剩 0 秒」 | `即将完成…` |
| 已完成 | 100% + 末端一次性迸发 | `进度 100%` |
| 已中断 | 条变红 | `进度已中断` |

两条硬规则：

- 运行中最多 **99%**，只有真的结束才 100%。
- 预估总量永远至少留 **一步** 余量，所以预测不可能在回合结束前报完成。

## 安装

**方式一 · 本机目录（这条是本仓库实测的路径）**

把仓库放到 `~/.dsh/plugins/`，在 profile 的 `package.json` 里加依赖并登记 bundle：

```jsonc
{
  "dependencies": {
    "@dsh-external/dsh-session-turn-eta": "file:C:/Users/zuoye/.dsh/plugins/dsh-session-turn-eta"
  },
  "dsh": { "profile": { "bundles": [ "…", "@dsh-external/dsh-session-turn-eta" ] } }
}
```

然后用**桌面端自带的 pnpm** 安装。PATH 里那个 pnpm 的版本若与 profile 记录的 layout 不符，会报 `ERR_PNPM_ABORTED_REMOVE_MODULES_DIR_NO_TTY`：

```sh
node "<DSH>/resources/runtime/primary-runtime/dependencies/pnpm/bin/pnpm.cjs" install --no-frozen-lockfile
```

重启桌面端生效。插件挂在宿主进程上，没有热重载入口。

**方式二 · 从 GitHub 装（命令取自 DSH 自带文档，本机没跑过这一条）**

```sh
dsh plugin --profile desktop add github:778672151/dsh-session-turn-eta
```

仓库里带着构建好的 `lib/`，装的时候不需要再构建。

## 兼容性

| | |
| --- | --- |
| DeepSeek Harness 桌面端 | `0.2.3-alpha.2`（用它发布的契约包做宿主 + 客户端两半 typecheck，cordis 4.2.0-alpha.1）；`0.2.2-rc.3` 仍通过 |
| `@deepseek-ai/cordis` | `>=4.0.5 <5` |
| `dsh-session` / `dsh-session-projection` | `^0.2.2-rc.1` |
| `dsh-client-ui-conversation` / `dsh-client-locale` | `^0.2.2-rc.1`（可选 peer，缺了只少界面） |
| Node | `>=22`（构建用；运行时跟随宿主） |

预发布版本按 `includePrerelease` 参与匹配，`0.2.2-rc.x` 与 `0.2.3-alpha.x` 都在范围内。

`0.2.3-alpha.2` 的 `dsh-session-projection` 固定 `zod 4.6.6`；插件也固定 `4.6.6`，避免两份 zod 泛型在 typecheck 时叠加。

## 工作原理

宿主半只注册**一个** `turnEta` 会话投影，别的什么都不做：把持久化的 `turn/start`、`step/start`、`step/end`、`turn/end` 折叠成预测。投影注册表本来就按每个已提交事件驱动一次，所以插件没有第二次重放 `session/event`，只是把注册表的变更流（`onChanged`，按 `Object.is` 判等）桥成两个类型化事件：回合开着时的 `turn-eta/update`，每回合一次的 `turn-eta/complete`。

- 每一步的速率 = 本回合实测速率 与 该会话历史步时长的 **90 分位**（样本先按 `8 × 中位数` 做 winsorise）的混合 → 跟得上占主导的步，又不会被一次 9 小时的空转拖飞。
- 期望步数取「历史上不短于本回合的那些回合」的**条件中位数**，所以回合在长，估计也一直在。
- 已发布的总量会在回合走过 **50%** 后向上重锚一次，于是「比预估更能干」的回合不会一直钉在第一个猜测上，也不会在还在跑的时候显示 100%。
- 每个结束的回合都给下一个回合当锚（报错或中断的回合同样是「回合要跑多久」的证据）；会话还没有真实历史时先用先验引导。

客户端半通过标准的 `useProjection` 座位读这个投影，渲染在 `conversation.composer.dock` 槽位上。整条是那一行里自我收缩的一项——高 22px、轨道 200px（窄于 560px 时 120px），和上下文计量条同一基线，不会把 composer 顶动。插件不改会话，也不注册任何模型可见的能力。

## 皮肤

五种：`auto`（默认）、`bilibili`、`mint`、`sunset`、`ocean`。

`auto` 不拥有任何 token——条直接骑宿主的 alias token（`--dsw-alias-brand-primary` 等），所以它跟着当前桌面主题走，内置主题和第三方主题、亮色和暗色都对。

命名皮肤拥有填充、圆点光晕、轨道底色、流光、庆祝色，以及（除非你删掉 `TURN_ETA_SKIN_TOKENS` 里那一行）桌面强调色。它用 `light-dark()` 成对值内联绘制，并把同一对值通过 `ctx.theme.overrideTokens` 推进桌面主题，于是周围 chrome 和这条不可能不一致。主题服务是软依赖：没有 `ui-theme` 时条照样画自己的 token。

两种选法：

```tsx
// 按次渲染（dock 入口接受可选 skin prop）
<TurnProgress skin="bilibili" ... />
```

```html
<!-- 全局，比如宿主页或用户脚本里 -->
<body data-turn-eta-skin="ocean">
```

属性被观察，改了就立刻重推主题层、重画。未知值回落到 `auto`。

客户端入口导出 `TURN_ETA_SKINS`、`TURN_ETA_DEFAULT_SKIN`、`TURN_ETA_SKIN_ATTRIBUTE`、`TURN_ETA_SKIN_TOKENS`、`isTurnEtaSkin()`、`resolveTurnEtaSkin()`、`skinTokenLayer()`、`skinStyle()`、`watchTurnEtaSkin()`、`installThemeSkin()`、`SKIN_SOURCE`。所有动效（流光、脉冲、迸发）在 `prefers-reduced-motion: reduce` 下关闭。

## 当成库用

折叠是纯数据进出：界面渲染用的同一份代码，可以脱离 Cordis、脱离会话、脱离插件实例来跑。

```ts
import { createTurnEtaFold, etaCore, ETA_TUNING } from '@dsh-external/dsh-session-turn-eta'

// 完整折叠：客户端渲染的那个投影
const fold = createTurnEtaFold()
for (const event of durableLog) fold.apply(event)
const { remainingMs, predictedTotalMs, method } = fold.view()

// 或者只要数学：从你手上已有的事实算
const core = etaCore({ startTime, stepDurations, completedTurnSteps, stepSamples, asOf })
```

`createTurnEtaFold(seed)` 接受一个捕获的 `state()`，于是折叠可以从检查点继续，不必重放整份日志。`ETA_TUNING` 暴露所有常量（`RATE_PERCENTILE`、`REANCHOR_AT`、`OUTLIER_CAP`……），消费方读标定值，不用抄数字。

## 成本

投影对每个已提交会话事件都跑一次，所以折叠写成每事件 **O(1) 摊还**，不是 O(历史)：

- 样本历史追加进列表，升序副本靠插入增长（`withSample`），一次追加不重排；
- 速率画像（winsorise 后列表的 0.9 / 0.25 / 0.75 分位）按样本列表引用缓存，每个结束步算一次，而不是每个事件算一次；
- 期望步数在升序锚点上二分，不再过滤重排；
- 事件视图复用锚点推进时已经算好的 core。

`npm run bench` 实测（Node 24，只测折叠本身，无注册表无 UI）：8 回合 × 50 步共 12.9k 事件，约 **245k 事件/秒**（优化前约 9.5k）；历史越长成本越平（80 回合 32k 事件仍约 150k 事件/秒）。`npm run test:equiv` 用 9,300 组随机对照把优化后的原语钉在参考公式上，速度不许偷走数学。

## 构建与测试

`tsdown` 直接出包，不需要 monorepo 检出：

```sh
npm install
npm run build            # -> lib/index.js（宿主）+ lib/client.js（客户端）
npm test                 # 宿主估计器不变量 + 客户端渲染状态
npm run typecheck        # 两半分别对 dsh-session / dsh-client-* 的已发布契约
npm run test:skin        # 皮肤 token 层与解析
npm run bench            # 每事件折叠成本
```

`scripts/build.sh` 是可选的开发辅助：把一个契约树（`DSH_CONTRACT_DIR`）链接进来，对两半做 typecheck，让构建和桌面端对同一份契约，而不是对某个 monorepo 检出的偶然状态。

## 许可证

MIT

