<p align="center"><strong>简体中文</strong> · <a href="README.en.md">English</a></p>

<p align="center">
  <a href="https://xiaozilee.github.io/SheepGames/"><img src="docs/brand/sheep-games.png" width="412" alt="羊羊运动会，点击在线试玩"></a>
</p>

<h1 align="center">羊羊运动会 · Sheep Games</h1>

<p align="center"><strong>50 位选手　·　8 项比赛　·　1 到 2 人同屏</strong></p>

<p align="center">
  <img src="docs/badges/three.svg" alt="Three.js r187">
  <img src="docs/badges/webgl.svg" alt="WebGL 2">
  <img src="docs/badges/pages.svg" alt="GitHub Pages">
</p>

<p align="center">
  <a href="https://xiaozilee.github.io/SheepGames/"><img src="docs/brand/play.svg" width="126" alt="在线试玩"></a>
  <a href="https://github.com/XiaoziLee/SheepGames/releases/latest/download/SheepGames-50.zip"><img src="docs/brand/download.svg" width="126" alt="下载离线试玩 ZIP"></a>
</p>

<p align="center">
  <a href="#第一场游泳">第一场游泳</a>　·　<a href="#双人同屏">双人同屏</a>　·　<a href="#八项挑战赛">八项挑战赛</a>　·　<a href="#本地开发">本地开发</a>
</p>

<p align="center">
  <a href="https://xiaozilee.github.io/SheepGames/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/screens/dusk.png">
      <img src="docs/screens/day.png" width="100%" alt="山羊与羚羊王子在场馆亮相。点击进入选人画面">
    </picture>
  </a>
</p>

山羊从跳台一跃入水。左、右、左、右，抬头换气！抢在羚羊王子前面触壁，再换到体操馆，试试他最拿手的双空翻，落地时能不能站稳。

这是我和 AI 用 Three.js 制作的非官方同人小游戏。一个人可以挑战电脑，两个人可以共用一块屏幕。每人只用三个键。

## 第一场游泳

1. [打开运动场](https://xiaozilee.github.io/SheepGames/)，保留默认的山羊，点「游泳 50 米」。起跳和入水会自动完成。
2. 看底部的白线。它进入金色区域时，按一次亮起的键。每五拍一轮，<kbd>A</kbd> <kbd>D</kbd> <kbd>A</kbd> <kbd>D</kbd> <kbd>S</kbd>，前四拍划水，第五拍换气。
3. 从连续命中的第二拍起，山羊会发动「破浪连划」。连中五拍，第五拍换气时就能冲刺。漏了一拍，直接跟下一拍。

[下载离线包](https://github.com/XiaoziLee/SheepGames/releases/latest/download/SheepGames-50.zip)（约 44.5 MiB），解压后双击 `index.html`。使用开启硬件加速、支持 WebGL 2 的浏览器。首次在线载入会读取 50 位选手的模型，离线版无需联网或安装运行环境。

### 点选手，进练习场

<table>
  <tr>
    <td align="center" width="33%"><a href="https://xiaozilee.github.io/SheepGames/?player=8&amp;clip=Crawl"><img src="docs/screens/swimmer.png" alt="戴蓝色泳镜的山羊"><br><strong>山羊 · 交替划水</strong></a></td>
    <td align="center" width="34%"><a href="https://xiaozilee.github.io/SheepGames/?player=9&amp;clip=Somersault"><img src="docs/screens/prince.png" alt="戴金冠和黄围巾的羚羊王子"><br><strong>羚羊王子 · 空翻落地</strong></a></td>
    <td align="center" width="33%"><a href="https://xiaozilee.github.io/SheepGames/?player=10&amp;clip=Arabesque"><img src="docs/screens/princess.png" alt="穿紫色舞鞋的羚羊公主"><br><strong>羚羊公主 · 燕式平衡</strong></a></td>
  </tr>
</table>

把速度切到 0.25×，拖动进度条，转到侧面观察手臂出水、空翻收腿或单脚支撑。每位选手都有 38 段动作和 2 个静态姿势。回到选人页，点中间的「属性」，能看到两边的身高、五项能力和特长触发条件。

## 双人同屏

点「双人同屏」，分别点蓝方和红方的名字，再从各自的队伍选人。选到对方正在用的角色时，双方会互换。手机建议横放，两人各用一侧的按钮。

| 谁来操作 | 左 | 中 | 右 |
| :--- | :---: | :---: | :---: |
| 蓝方 | <kbd>A</kbd> | <kbd>S</kbd> | <kbd>D</kbd> |
| 红方 | <kbd>←</kbd> | <kbd>↓</kbd> | <kbd>→</kbd> |
| 手柄 | 方向键左 | 方向键下 | 方向键右 |

- **键盘**　用 `[` 和 `]` 切队伍，数字 1 到 8 选人。单人时也可以用方向键。比赛中按空格暂停，随时查看本项规则。
- **手柄**　连接一到两只标准映射手柄，按一下按键唤醒。肩键换人，开始键打开项目或暂停。可用一只手柄配合键盘。当前验证使用模拟手柄输入，实体设备兼容性待验证，暂不支持体感。

## 八项挑战赛

从「比赛项目」进入挑战，用同一对选手连赛八场。胜场多的一方夺冠，胜场相同则并列登上[领奖台](docs/screens/podium.jpg)。也可以点下表的项目直接开始单项比赛。

| 顺序 | 单项入口 | 这一场怎么赢 |
| :---: | --- | --- |
| 1 | [100 米短跑](https://xiaozilee.github.io/SheepGames/?player=0&event=sprint) | 倒数时按住中键，看到「跑！」松开。左右交替加速，最后 5 米按中键压线。 |
| 2 | [羽毛球](https://xiaozilee.github.io/SheepGames/?player=4&event=bird) | 左键调后场，右键吊网前。等对方回高球，按中键跳杀。 |
| 3 | [50 米游泳](https://xiaozilee.github.io/SheepGames/?player=8&event=swim) | 四次划水接一次换气。保持连击，先触壁获胜。 |
| 4 | [排球](https://xiaozilee.github.io/SheepGames/?player=6&event=volley) | 垫球后队友自动二传。扣球可选直线或斜线，防守时猜对方的线路。 |
| 5 | [高台跳水](https://xiaozilee.github.io/SheepGames/?player=5&event=dive) | 中键起跳，按提示抱膝或屈体，最后伸直入水。三跳满分 90 分。 |
| 6 | [400 米环跑](https://xiaozilee.github.io/SheepGames/?player=1&event=lap) | 每秒交替按两三次，保留体力冲刺。拉开距离时画面会自动分屏。 |
| 7 | [拳击](https://xiaozilee.github.io/SheepGames/?player=3&event=boxer) | 左键刺拳，右键重拳。来拳前点中键闪避，抓住反击机会。 |
| 8 | [体操](https://xiaozilee.github.io/SheepGames/?player=10&event=gym) | 平衡木、自由体操和艺术球操各四拍。白线到金区时点亮键，满分 120 分。 |

<p align="center">
  <a href="https://xiaozilee.github.io/SheepGames/?player=8&amp;event=swim"><img src="docs/screens/swim.jpg" width="49%" alt="山羊在泳道中侧身换气"></a>
  <a href="https://xiaozilee.github.io/SheepGames/?player=10&amp;event=gym"><img src="docs/screens/beam.jpg" width="49%" alt="羚羊公主在平衡木上单脚支撑"></a><br>
  <a href="https://xiaozilee.github.io/SheepGames/?event=volley"><img src="docs/screens/volley.jpg" width="49%" alt="同屏排球，选择扣球和拦网方向"></a>
  <a href="https://xiaozilee.github.io/SheepGames/?event=boxer"><img src="docs/screens/boxing.jpg" width="49%" alt="同屏拳击，闪避后反击"></a>
</p>

[完整玩法与特长说明](docs/controls.txt) · [切换到晚霞场馆](https://xiaozilee.github.io/SheepGames/#dusk) · [版本记录](https://github.com/XiaoziLee/SheepGames/releases)

## 本地开发

<img src="docs/badges/javascript.svg" alt="JavaScript"> <img src="docs/badges/html.svg" alt="HTML5"> <img src="docs/badges/css.svg" alt="CSS"> <img src="docs/badges/node.svg" alt="Node.js 24+"> <img src="docs/badges/vite.svg" alt="Vite 8.4"> <img src="docs/badges/playwright.svg" alt="Playwright 1.65">

用 Node.js 24 或更高版本，在仓库根目录运行以下命令。

```sh
npm ci
npm run build
npm test
npm run dev
```

本地预览地址为 [127.0.0.1:5188](http://127.0.0.1:5188/)。构建脚本将场馆、50 个轻量 GLB、动作、字体与程序写入 `dist/SheepGames/index.html`。安装 Python 3 后，运行 `npm run pack:game` 可核对模型并生成 `dist/SheepGames-50.zip`。解压后的 `SheepGames` 目录里有游戏入口 `index.html` 和中文玩法说明 `controls.txt`。

<details>
<summary><strong>浏览器测试与源码导览</strong></summary>

```sh
npx playwright install --only-shell chromium
npm run test:ui
npm run test:games
node tests/release-check.mjs
```

- [场景和时钟](src/games/main.js)负责视角、比赛切换和八项结算。[建模与动画载入](src/games/cast.js)把选人头像、练习和比赛绑定到同一套骨架。
- [田径、球类和拳击](src/games/rules.js)按比赛时间计算体力与触球。[游泳、跳水和体操](src/games/festival.js)共用节拍判定和计分，[关节动作](src/games/routines.js)跟随同一时钟。
- [多尺寸测试](tests/viewports.mjs)检查按钮、记分栏与长姓名。[角色测试](tests/details.mjs)在同一个机位测量材质的可见区域、明暗和边界。手机视口与手柄输入均使用浏览器模拟。

</details>

## 原作与致谢

本项目取材于《喜羊羊与灰太狼之羊羊运动会》，由爱好者制作，与原作出品方无隶属关系。片名标志采用[羊羊百科收录的简体原图](https://xyy.huijiwiki.com/wiki/文件:羊羊运动会.png)，角色与赛程参考[羊羊运动会条目](https://xyy.huijiwiki.com/wiki/羊羊运动会)。原作角色和标志的权益归各自权利人。选手能力、动作判定和比赛结果均为游戏设计。

[Three.js 许可](THREE-LICENSE.txt) · [字体许可](src/OFL.txt) · [城屿 Cityloom](https://github.com/XiaoziLee/Cityloom) · [风起溪湾 Breezebrook](https://github.com/XiaoziLee/breezebrook)
