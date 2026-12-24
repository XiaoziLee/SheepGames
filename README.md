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

<p align="center"><a href="#开始比赛">开始比赛</a>　·　<a href="#自由探索">自由探索</a>　·　<a href="#操作指南">操作指南</a>　·　<a href="#八项挑战赛">八项挑战赛</a>　·　<a href="#选手与动作">选手与动作</a></p>

<p align="center">
  <a href="https://xiaozilee.github.io/SheepGames/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/screens/dusk.png">
      <img src="docs/screens/day.png" width="100%" alt="山羊与羚羊王子在场馆亮相。点击进入选人画面">
    </picture>
  </a>
</p>

《羊羊运动会》是一款支持单人挑战与双人同屏的 3D 体育游戏。喜羊羊擅长百米起跑，山羊能在连续划水时提速，沸羊羊打出重拳时消耗的体力更少。单项比赛可以按特长选人，八项挑战赛则从百米短跑到体操全程使用同一对选手。

## 开始比赛

- **[在线试玩](https://xiaozilee.github.io/SheepGames/)**　选择「单人挑战」或「双人同屏」，分别为蓝方和红方选人。打开「比赛项目」即可选择单项或八项挑战赛。
- **[下载离线版](https://github.com/XiaoziLee/SheepGames/releases/latest/download/SheepGames-50.zip)**　解压后打开 `SheepGames/index.html`，即可离线游玩。两种版本均需支持 WebGL 2 的浏览器。

第一次玩可以从 [50 米游泳](https://xiaozilee.github.io/SheepGames/?player=8&event=swim) 开始。白线进入金色区域时，按下高亮的键。蓝方每轮按 <kbd>A</kbd> <kbd>D</kbd> <kbd>A</kbd> <kbd>D</kbd> <kbd>S</kbd>，前四拍划水，第五拍换气。连续命中五拍，就能在换气时加速。

## 自由探索

选好角色，点「自由探索」走进原野。可以沿着小路跑到场馆，也可以跳上石台，寻找散落在八条小路之间的星星。想先试试手感，可以直接[跟潇洒哥去原野](https://xiaozilee.github.io/SheepGames/?player=38&explore=1)。

<p align="center">
  <a href="https://xiaozilee.github.io/SheepGames/?player=38&amp;explore=1"><img src="docs/screens/park.jpg" width="49%" alt="跟随潇洒哥跑向场馆"></a>
  <a href="https://xiaozilee.github.io/SheepGames/?player=39"><img src="docs/screens/shells.jpg" width="49%" alt="潇洒哥和黑大帅的选人画面"></a>
</p>

| 在原野上 | 键盘与鼠标 | 触屏 |
| --- | --- | --- |
| 跑动与冲刺 | WASD 或方向键移动，按住 Shift 冲刺 | 拖动左摇杆，推到外圈冲刺 |
| 跳跃 | 轻点空格小跳，长按跳高，空中再按一次二段跳 | 点按或长按「跳跃」，空中可再跳一次 |
| 转动镜头 | 拖动画面，按 Q 回到角色身后 | 拖动画面 |
| 寻找场馆 | 按 G 选目的地，跑到入口按 E 参赛 | 点地图选场馆，到入口点「参加」 |

双人同屏时由蓝方带路，红方在比赛开始时加入。赛后选「返回原野」，就能从同一入口继续出发。已收集的星星和完成的项目保留到本次探索结束。

## 操作指南

单人比赛采用第三人称跟拍。拳击时，镜头从我方肩后看向对手。按 <kbd>W</kbd> 贴近、<kbd>S</kbd> 后撤、<kbd>A</kbd> 或 <kbd>D</kbd> 绕步，按 <kbd>Shift</kbd> 向当前方向快速跨步。双人同屏时共享拳台视角，双方按屏幕方向移动。

| 操作 | 蓝方 | 红方 |
| --- | :---: | :---: |
| 拳击移动 | <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> | <kbd>↑</kbd> <kbd>←</kbd> <kbd>↓</kbd> <kbd>→</kbd> |
| 刺拳 / 防守 / 重拳 | <kbd>F</kbd> <kbd>G</kbd> <kbd>H</kbd> | <kbd>J</kbd> <kbd>K</kbd> <kbd>L</kbd> |
| 其余七项的左 / 中 / 右键 | <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> | <kbd>←</kbd> <kbd>↓</kbd> <kbd>→</kbd> |

单人模式可使用任一组按键。按 <kbd>空格</kbd> 暂停并查看本项规则。

**[拳击](https://xiaozilee.github.io/SheepGames/?event=boxer)**　按住方向移动，快速连按两次同一方向可消耗体力快步移动。贴近后用刺拳抢先，可以打断对手的重拳。对手起拳时，可以后撤拉开距离，也可以向侧面跨步避开拳路。按住防守键可减伤，在来拳即将命中时按下则能闪避，随即出拳可打出反击。

**触屏与手柄**　触屏拳击可用一只手拖动圆盘，另一只手出招。使用标准映射手柄时，左摇杆或方向键控制移动，右侧面键的左、下、右分别对应刺拳、防守和重拳。双人同屏可连接两只手柄。

**画面风格**　游戏加载时，镜头缓缓绕过看台和火炬塔。两位选手入场后，镜头继续环绕他们身后的运动场。默认使用「原野」风格，点右上角的「设置」可切换到「经典」。两套风格都支持[日光](https://xiaozilee.github.io/SheepGames/)与[晚霞](https://xiaozilee.github.io/SheepGames/#dusk)，按 <kbd>V</kbd> 切换卡通光影与立体光影。

**比赛界面**　按 <kbd>I</kbd> 或在暂停菜单的「设置」中选择「精简」，即可收起头像、缩小面板，保留比分、节拍和操作提示。再按一次恢复完整界面。

**声音与振动**　在「设置」中可以分别调节音乐和音效，也可关闭镜头震动或手柄振动。按 <kbd>M</kbd> 静音或恢复。

## 八项挑战赛

每赢一项记一胜，八项结束后按胜场数决定冠军，胜场相同则并列[领奖](docs/screens/podium.jpg)。点击项目名称可直接开始单项比赛。

| 项目 | 比赛要点 |
| --- | --- |
| [100 米短跑](https://xiaozilee.github.io/SheepGames/?player=0&event=sprint) | 倒数时按住中键，发令后松开。左右交替加速，最后 5 米按中键压线。 |
| [羽毛球](https://xiaozilee.github.io/SheepGames/?player=4&event=bird) | 用高远球和网前轻吊调动对手，等对方回高球时跳杀。先得 3 分获胜。 |
| [50 米游泳](https://xiaozilee.github.io/SheepGames/?player=8&event=swim) | 保持四次划水、一次换气的节奏，先触壁获胜。 |
| [双人排球](https://xiaozilee.github.io/SheepGames/?player=6&event=volley) | 垫球后由队友二传，选择直线或斜线扣球。防守时判断对方的扣球线路，先得 3 分获胜。 |
| [高台跳水](https://xiaozilee.github.io/SheepGames/?player=5&event=dive) | 起跳后按提示抱膝或屈体，入水前伸直。三跳满分 90 分。 |
| [400 米环跑](https://xiaozilee.github.io/SheepGames/?player=1&event=lap) | 每秒交替按两到三次，为最后一个弯道留足体力。 |
| [拳击](https://xiaozilee.github.io/SheepGames/?player=3&event=boxer) | 每人有 12 点生命值。击倒对手即可获胜。若 45 秒内无人倒下，生命值较高的一方获胜。 |
| [体操](https://xiaozilee.github.io/SheepGames/?player=10&event=gym) | 平衡木、自由体操、艺术球操各四拍。三套动作满分 120 分。 |

<p align="center">
  <a href="https://xiaozilee.github.io/SheepGames/?player=8&amp;event=swim"><img src="docs/screens/swim.jpg" width="49%" alt="山羊在泳道中侧身换气"></a>
  <a href="https://xiaozilee.github.io/SheepGames/?player=10&amp;event=gym"><img src="docs/screens/beam.jpg" width="49%" alt="羚羊公主在平衡木上单脚支撑"></a>
  <br>
  <a href="https://xiaozilee.github.io/SheepGames/?player=4&amp;event=boxer"><img src="docs/screens/boxing.jpg" width="49%" alt="美羊羊闪避后出拳反击"></a>
  <a href="https://xiaozilee.github.io/SheepGames/?player=4&amp;event=volley"><img src="docs/screens/volley.jpg" width="49%" alt="美羊羊准备起跳扣球"></a>
</p>

## 选手与动作

打开[选手图鉴](docs/athletes.md)，可以按队伍找到全部 50 位选手，转动视角看造型，或直接观看动作示范。选人时打开「属性」，可以比较双方的速度、力量、耐力、技巧和反应，查看各自的特长及触发条件。

比赛时，选手会用眼神追球，出拳前收紧眉眼，空翻落地时屈膝缓冲。想看清动作细节，可以试试[山羊的刺拳](https://xiaozilee.github.io/SheepGames/?player=8&clip=Jab)。点「出拳」定格，再前后拖动进度条，观察从蓄力到收拳的重心变化。

在「动作练习」中拖动画面，可以绕着选手观察。转到正面看[潇洒哥的笑脸](https://xiaozilee.github.io/SheepGames/?player=38&clip=Idle)，也可以从侧后方看[黑大帅冲刺](https://xiaozilee.github.io/SheepGames/?player=39&clip=Sprint)时披风如何摆动。点下方任一选手即可慢放对应动作。

<table>
  <tr>
    <td align="center" width="33%"><a href="https://xiaozilee.github.io/SheepGames/?player=8&amp;clip=Crawl"><img src="docs/screens/swimmer.png" alt="戴蓝色泳帽和金框泳镜的山羊"><br><strong>山羊 · 交替划水</strong></a></td>
    <td align="center" width="34%"><a href="https://xiaozilee.github.io/SheepGames/?player=9&amp;clip=Somersault"><img src="docs/screens/prince.png" alt="戴金冠和黄围巾的羚羊王子"><br><strong>羚羊王子 · 空翻落地</strong></a></td>
    <td align="center" width="33%"><a href="https://xiaozilee.github.io/SheepGames/?player=10&amp;clip=Arabesque"><img src="docs/screens/princess.png" alt="穿紫色舞鞋的羚羊公主"><br><strong>羚羊公主 · 燕式平衡</strong></a></td>
  </tr>
</table>

[完整操作手册](docs/controls.txt) · [晚霞场馆](https://xiaozilee.github.io/SheepGames/#dusk) · [版本记录](https://github.com/XiaoziLee/SheepGames/releases) · [开发指南](docs/development.md)

## 原作与致谢

本作是基于《喜羊羊与灰太狼之羊羊运动会》的非官方同人游戏。片名标志采用[羊羊百科收录的简体版原图](https://xyy.huijiwiki.com/wiki/文件:羊羊运动会.png)，角色与赛事资料参考[羊羊运动会条目](https://xyy.huijiwiki.com/wiki/羊羊运动会)。原作角色与标志的权益归各自权利人。选手数值、特长和比赛规则为本作的游戏设计。

[Three.js 许可](THREE-LICENSE.txt) · [字体许可](src/OFL.txt) · [城屿 Cityloom](https://github.com/XiaoziLee/Cityloom) · [风起溪湾 Breezebrook](https://github.com/XiaoziLee/breezebrook)
