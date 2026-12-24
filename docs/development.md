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
| `npm test` | 比赛判定、选手特长、表情切换、动作衔接、拳套接触和取景 |
| `npm run test:boxing` | 键盘、多人触控、手柄移动、出拳和暂停恢复 |
| `npm run test:explore` | 八座场馆往返、地图和跳跃、跟拍取景、角色细节与操作区遮挡 |
| `npm run test:ui` | 不同窗口尺寸下的控件、文字和角色显示 |
| `npm run test:theme` | 远景与草地的实际渲染、风格切换、暂停与恢复、精简界面和经典布局 |
| `npm run test:sound` | 离线音频输出、命中时机、静音和设置保存 |
| `npm run test:games` | 单项、双人同屏与八项挑战赛 |
| `node tests/release-check.mjs` | 核对发行入口、选手名单、标志和各项目入口 |

浏览器测试使用 Playwright 的 Chromium。首次运行前执行 `npx playwright install --only-shell chromium`。测试通过浏览器模拟手机视口、触摸和标准手柄输入，实体设备的按键布局、振动与性能仍需实机检查。

使用 Python 3 执行 `npm run pack:game` 可核对 50 份模型、声音与说明，并生成 `dist/SheepGames-50.zip`。解压后，可将入口文件路径作为参数传给 `node tests/release-check.mjs`，逐字节核对构建与发行文件。

## 模型与动作

游戏在载入时调整基础网格的轮廓与法线。[造型参数](../src/games/proportions.js)控制头身比例和五官位置，[配色与配饰](../src/games/tailoring.js)将发卷、衣领和饰物绑定到相应骨骼。潇洒哥与黑大帅使用独立的[蛋壳曲面](../src/games/shells.js)和[表情模型](../src/games/egg-details.js)。

要在三维软件中查看同一造型，可执行以下命令，导出 50 份带骨骼的 GLB 文件并核对网格、法线和蒙皮数据。

```sh
npm run export:models
node tests/acting.mjs --models
```

输出目录为 `dist/SheepGames-Models/`，每份文件包含 33 段骨骼动画。游戏实时计算另外 7 个游泳、跳水和体操动作，以及视线、表情、受力回弹和披风摆动。请保留 `assets/athletes/` 里的源模型，避免重复应用轮廓调整。

潇洒哥和黑大帅共用[蛋壳曲面与肩部动作](../src/games/shells.js)。[面部与服饰](../src/games/egg-details.js)将五官和配件绑定到原有骨架。修改后运行 `node tests/shells.mjs`，检查曲面、五官间距和披风离地高度。

## 代码导览

- [主循环与比赛流程](../src/games/main.js)协调场景、输入、计时与结算。[选手载入](../src/games/cast.js)管理模型和骨架。
- [角色造型](../src/games/forms.js)在骨骼绑定姿势下调整脸型、发饰和躯干。[表情与动作衔接](../src/games/acting.js)从上一帧的实际姿势过渡到下一动作，并让出拳和触球在指定帧到位。
- [原野场景](../src/games/meadow.js)生成山脊、风车、选手台和随风摆动的草叶。[外观设置](../src/games/theme.js)分别管理整体风格和比赛界面，[界面样式](../src/games/meadow.css)保留原有触控布局。
- [场馆地图](../src/games/park.js)与[移动和碰撞](../src/games/trail.js)共用地面高度、石台边界和入口坐标。[探索控制](../src/games/explore.js)负责跟随、导航和返回场馆，[比赛镜头](../src/games/follow.js)按项目选择机位。
- [田径、球类与拳击规则](../src/games/rules.js)计算移动、体力与命中。[拳击动作](../src/games/ringside.js)根据位置和步幅调整脚步、朝向和拳套接触。[跑步与球类动作](../src/games/sports.js)共用骨骼控制，处理起跑、弯道内倾、追球和落地缓冲。
- [游泳、跳水与体操](../src/games/festival.js)共用节拍与评分逻辑。[动作控制](../src/games/routines.js)按同一时间轴更新关节。
- [触球与击打事件](../src/games/impact.js)记录接触时刻，供[音频](../src/games/sound.js)和[场上特效](../src/games/contact.js)使用。

## Development

Use Node.js 24 or later. From the repository root, run `npm ci`, `npm run build` and `npm test`. Open `dist/SheepGames/index.html` to inspect the standalone build. For development, run `npm run dev` and follow the terminal prompt.

Rebuild after editing code or assets. The browser suites run against the built game. Install the Playwright Chromium shell once, then run the checks below.

```sh
npx playwright install --only-shell chromium
npm run test:boxing
npm run test:explore
npm run test:ui
npm run test:theme
npm run test:sound
npm run test:games
node tests/release-check.mjs
```

Phone viewports, multitouch and standard gamepads are simulated in Chromium. Check hardware-specific controls, vibration and performance on the target device.

Run `npm run export:models` to write 50 rigged GLBs to `dist/SheepGames-Models/`. Run `node tests/acting.mjs --models` to compare the exported meshes, normals and skinning data with the game. Each GLB retains 33 animation clips. The game calculates seven additional routines as well as gaze, expression changes and impact reactions during play. Keep the original files in `assets/athletes/` so the loader applies the contour adjustments only once.

With Python 3 installed, run `npm run pack:game` to verify the embedded assets and create `dist/SheepGames-50.zip`. Extract the archive and pass the path to its `index.html` to `node tests/release-check.mjs` to compare the delivered file with the build and open each event.
