# 开发指南 · Developer guide

[中文首页](../README.md) · [English overview](../README.en.md) · [English instructions](#development)

<img src="badges/javascript.svg" alt="JavaScript"> <img src="badges/html.svg" alt="HTML5"> <img src="badges/css.svg" alt="CSS"> <img src="badges/node.svg" alt="Node.js 24+"> <img src="badges/vite.svg" alt="Vite 8.4"> <img src="badges/playwright.svg" alt="Playwright 1.65">

## 构建与验证

在仓库根目录使用 Node.js 24 或更高版本运行以下命令。

```sh
npm ci
npm run build
npm test
```

双击 `dist/SheepGames/index.html` 可检查离线构建。开发时可用 `npm run dev` 启动预览，按终端提示打开页面。修改资源或程序后，重新构建再运行浏览器测试。

| 命令 | 检查范围 |
| --- | --- |
| `npm test` | 比赛判定、选手特长、骨骼动作、拳套接触和取景 |
| `npm run test:boxing` | 键盘、多人触控、手柄移动、出拳和暂停恢复 |
| `npm run test:ui` | 不同窗口尺寸下的控件、文字和角色显示 |
| `npm run test:sound` | 离线音频输出、命中时机、静音和设置保存 |
| `npm run test:games` | 单项、双人同屏与八项挑战赛 |
| `node tests/release-check.mjs` | 核对发行入口、选手名单、标志和各项目入口 |

浏览器测试使用 Playwright 的 Chromium。首次运行前执行 `npx playwright install --only-shell chromium`。测试通过浏览器模拟手机视口、触摸和标准手柄输入，实体设备的按键布局、振动与性能仍需实机检查。

使用 Python 3 执行 `npm run pack:game` 可核对 50 份模型、声音与说明，并生成 `dist/SheepGames-50.zip`。解压后，可将入口文件路径作为参数传给 `node tests/release-check.mjs`，逐字节核对构建与发行文件。

## 代码导览

- [主循环与比赛流程](../src/games/main.js)协调场景、输入、计时与结算。[选手载入](../src/games/cast.js)管理模型和骨架。
- [田径、球类与拳击规则](../src/games/rules.js)计算移动、体力与命中。[拳击动作](../src/games/ringside.js)根据位置和步幅调整脚步、朝向和拳套接触。[跑步与球类动作](../src/games/sports.js)共用骨骼控制，处理起跑、弯道内倾、追球和落地缓冲。
- [游泳、跳水与体操](../src/games/festival.js)共用节拍与评分逻辑。[动作控制](../src/games/routines.js)按同一时间轴更新关节。
- [触球与击打事件](../src/games/impact.js)记录接触时刻，供[音频](../src/games/sound.js)和[场上特效](../src/games/contact.js)使用。

## Development

Use Node.js 24 or later. From the repository root, run `npm ci`, `npm run build` and `npm test`. Open `dist/SheepGames/index.html` to inspect the standalone build. For development, run `npm run dev` and follow the terminal prompt.

Rebuild after editing code or assets. The browser suites run against the built game. Install the Playwright Chromium shell once, then run the checks below.

```sh
npx playwright install --only-shell chromium
npm run test:boxing
npm run test:ui
npm run test:sound
npm run test:games
node tests/release-check.mjs
```

Phone viewports, multitouch and standard gamepads are simulated in Chromium. Check hardware-specific controls, vibration and performance on the target device.

With Python 3 installed, run `npm run pack:game` to verify the embedded assets and create `dist/SheepGames-50.zip`. Extract the archive and pass the path to its `index.html` to `node tests/release-check.mjs` to compare the delivered file with the build and open each event.
