<p align="center"><a href="README.md">简体中文</a> · <strong>English</strong></p>

<p align="center">
  <a href="https://xiaozilee.github.io/SheepGames/"><img src="docs/brand/sheep-games.png" width="412" alt="Sheep Games"></a>
</p>

<h1 align="center">Sheep Games · 羊羊运动会</h1>

<p align="center"><strong>50 athletes　·　8 events　·　1 or 2 players on one screen</strong></p>

<p align="center">
  <img src="docs/badges/three.svg" alt="Three.js r187">
  <img src="docs/badges/webgl.svg" alt="WebGL 2">
  <img src="docs/badges/pages.svg" alt="GitHub Pages">
</p>

<p align="center">
  <a href="https://xiaozilee.github.io/SheepGames/"><img src="docs/brand/play-en.svg" width="126" alt="Play now"></a>
  <a href="https://github.com/XiaoziLee/SheepGames/releases/latest/download/SheepGames-50.zip"><img src="docs/brand/download-en.svg" width="126" alt="Download the offline ZIP"></a>
</p>

<p align="center"><a href="#first-race">First race</a> · <a href="#local-multiplayer">Local multiplayer</a> · <a href="#eight-event-cup">Eight-event cup</a> · <a href="#development">Development</a></p>

<p align="center">
  <a href="https://xiaozilee.github.io/SheepGames/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/screens/dusk.png">
      <img src="docs/screens/day.png" width="100%" alt="The two starting athletes, Mountain Goat and Prince Antelope. Click to play.">
    </picture>
  </a>
</p>

Four strokes, one breath. Can you beat Prince Antelope to the wall, then land his double somersault in the gymnastics hall?

I made this unofficial fan game with AI and Three.js. Race the computer or share a keyboard with a friend. The game interface is in Simplified Chinese. Each player needs just three buttons.

## First race

1. [Open the game](https://xiaozilee.github.io/SheepGames/) and press the yellow **游泳 50 米** button. Mountain Goat dives in automatically.
2. Press the highlighted key when the white marker reaches the gold zone. Repeat <kbd>A</kbd> <kbd>D</kbd> <kbd>A</kbd> <kbd>D</kbd> <kbd>S</kbd> for four strokes and a breath.
3. Two consecutive hits activate Mountain Goat’s swimming bonus. Hit all five beats to sprint on your breath. If you miss a stroke, follow the next cue.

For offline play, [download the ZIP](https://github.com/XiaoziLee/SheepGames/releases/latest/download/SheepGames-50.zip) (44.5 MiB), extract it and open `index.html` in a browser with WebGL 2 and hardware acceleration enabled. The first online load includes all 50 models. The offline copy needs no server.

### Click an athlete to practice

<table>
  <tr>
    <td width="33%" align="center"><a href="https://xiaozilee.github.io/SheepGames/?player=8&amp;clip=Crawl"><img src="docs/screens/swimmer.png" alt="Mountain Goat in blue goggles"><br><strong>Mountain Goat<br>Front crawl</strong></a></td>
    <td width="34%" align="center"><a href="https://xiaozilee.github.io/SheepGames/?player=9&amp;clip=Somersault"><img src="docs/screens/prince.png" alt="Prince Antelope with a crown and yellow scarf"><br><strong>Prince Antelope<br>Somersault</strong></a></td>
    <td width="33%" align="center"><a href="https://xiaozilee.github.io/SheepGames/?player=10&amp;clip=Arabesque"><img src="docs/screens/princess.png" alt="Princess Antelope in purple slippers"><br><strong>Princess Antelope<br>Arabesque</strong></a></td>
  </tr>
</table>

Slow playback to 0.25× and scrub through a stroke or a landing. Drag to rotate the camera. Each athlete has 38 animations and two still poses. In the selection screen, **属性** compares the two athletes’ height, abilities and special moves.

## Local multiplayer

Choose **双人同屏**, tap a team name and pick a portrait. Selecting the other side’s athlete swaps the pair. On a phone, turn the screen sideways so each player has room for three buttons.

| Player | Left | Centre | Right |
| --- | :---: | :---: | :---: |
| Blue | <kbd>A</kbd> | <kbd>S</kbd> | <kbd>D</kbd> |
| Red | <kbd>←</kbd> | <kbd>↓</kbd> | <kbd>→</kbd> |
| Gamepad | D-pad left | D-pad down | D-pad right |

Use `[` and `]` to switch teams, 1–8 to pick an athlete and Space to pause for the rules. In solo mode the arrow keys work for blue too.

One or two standard-mapped controllers can join. Press any button to wake a controller, use the shoulder buttons to change athletes and press Start to open the event menu or pause. Tests use simulated gamepads. Physical controllers remain unverified. Motion controls are unsupported.

## Eight-event cup

Choose **比赛项目** and **八项挑战赛**. Keep the same two athletes through all eight events. The athlete with more wins takes the cup. A tie puts both athletes on the [podium](docs/screens/podium.jpg) as champions. Click any event below to play a single match.

| Round | Event | Play |
| :---: | --- | --- |
| 1 | [100 m sprint](https://xiaozilee.github.io/SheepGames/?player=0&event=sprint) | Hold centre during the countdown and release on 跑！ Alternate left and right. Press centre to lean in the final 5 m. |
| 2 | [Badminton](https://xiaozilee.github.io/SheepGames/?player=4&event=bird) | Play deep with left or drop short with right. Smash a high return with centre. |
| 3 | [50 m swim](https://xiaozilee.github.io/SheepGames/?player=8&event=swim) | Alternate four strokes, then breathe. Chain hits for a speed boost. |
| 4 | [Volleyball](https://xiaozilee.github.io/SheepGames/?player=6&event=volley) | Receive, let your teammate set and spike down the line or cross-court. Read the other side to block. |
| 5 | [Platform diving](https://xiaozilee.github.io/SheepGames/?player=5&event=dive) | Jump, tuck or pike, then straighten for entry. Three dives are worth 90 points. |
| 6 | [400 m lap](https://xiaozilee.github.io/SheepGames/?player=1&event=lap) | Alternate two or three taps per second. Save stamina for the final bend. |
| 7 | [Boxing](https://xiaozilee.github.io/SheepGames/?player=3&event=boxer) | Jab with left, hit hard with right. Tap centre just before impact to dodge and counter. |
| 8 | [Gymnastics](https://xiaozilee.github.io/SheepGames/?player=10&event=gym) | Follow four beats each on beam, floor and rhythmic ball. A perfect meet scores 120. |

<p align="center">
  <a href="https://xiaozilee.github.io/SheepGames/?player=8&amp;event=swim"><img src="docs/screens/swim.jpg" width="49%" alt="Taking a breath"></a>
  <a href="https://xiaozilee.github.io/SheepGames/?player=10&amp;event=gym"><img src="docs/screens/beam.jpg" width="49%" alt="Balancing on the beam"></a><br>
  <a href="https://xiaozilee.github.io/SheepGames/?event=volley"><img src="docs/screens/volley.jpg" width="49%" alt="Local volleyball match"></a>
  <a href="https://xiaozilee.github.io/SheepGames/?event=boxer"><img src="docs/screens/boxing.jpg" width="49%" alt="Boxing counterattack"></a>
</p>

[Full controls in Chinese](docs/controls.txt) · [Visit at sunset](https://xiaozilee.github.io/SheepGames/#dusk) · [Releases](https://github.com/XiaoziLee/SheepGames/releases)

## Development

<details>
<summary><strong>Build, play and package the game</strong></summary>

<img src="docs/badges/javascript.svg" alt="JavaScript"> <img src="docs/badges/html.svg" alt="HTML5"> <img src="docs/badges/css.svg" alt="CSS"> <img src="docs/badges/node.svg" alt="Node.js 24+"> <img src="docs/badges/vite.svg" alt="Vite 8.4"> <img src="docs/badges/playwright.svg" alt="Playwright 1.65">

Use Node.js 24 or newer. Run these commands at the repository root.

```sh
npm ci
npm run build
npm test
```

Open `dist/SheepGames/index.html` to play the built game. To preview it through the development server, run `npm run dev` and follow the instructions in your terminal.

To create an offline copy, install Python 3 and run `npm run pack:game`. The script verifies the models and writes `dist/SheepGames-50.zip`.

</details>

<details>
<summary><strong>Browser tests and source map</strong></summary>

```sh
npx playwright install --only-shell chromium
npm run test:ui
npm run test:games
node tests/release-check.mjs
```

- [The game loop](src/games/main.js) coordinates cameras, events and podium results. [The cast](src/games/cast.js) uses the same rigs for portraits, practice and competition.
- [Track and court rules](src/games/rules.js) handle pacing, boxing and rallies. [Timed events](src/games/festival.js) and [joint motion](src/games/routines.js) follow one clock.
- [Layout tests](tests/viewports.mjs) check text, scoreboards and touch targets. [Rendering tests](tests/details.mjs) measure visible materials and contrast. Phone viewports and gamepad input are simulated.

</details>

## Credits

This independent fan project is based on 《喜羊羊与灰太狼之羊羊运动会》. The [original Simplified Chinese logo](https://xyy.huijiwiki.com/wiki/文件:羊羊运动会.png) and [series reference](https://xyy.huijiwiki.com/wiki/羊羊运动会) come from 羊羊百科. The original characters and logo belong to their respective rights holders. Athlete stats, scoring and match outcomes are game mechanics.

[Three.js license](THREE-LICENSE.txt) · [Font license](src/OFL.txt) · [Cityloom](https://github.com/XiaoziLee/Cityloom) · [Breezebrook](https://github.com/XiaoziLee/breezebrook)
