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

<p align="center"><a href="#getting-started">Getting started</a>　·　<a href="#exploring-the-meadow">Exploring the meadow</a>　·　<a href="#controls">Controls</a>　·　<a href="#eight-event-cup">Eight-event cup</a>　·　<a href="#athletes-and-practice">Athletes and practice</a></p>

<p align="center">
  <a href="https://xiaozilee.github.io/SheepGames/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/screens/dusk.png">
      <img src="docs/screens/day.png" width="100%" alt="The two starting athletes, Mountain Goat and Prince Antelope. Click to play.">
    </picture>
  </a>
</p>

Sheep Games is a 3D sports game for one or two players in a web browser. Take on the computer or share a screen with a friend. Pick a specialist for a single event, or choose an all-rounder for a full meet, from the 100 m sprint to the final gymnastics routine.

## Getting started

- **[Play online](https://xiaozilee.github.io/SheepGames/)** · The interface is in Simplified Chinese. Choose **单人挑战** for single player or **双人同屏** for two players. Select an athlete for each side, then open **比赛项目** to choose an event or the full cup.
- **[Download the offline edition](https://github.com/XiaoziLee/SheepGames/releases/latest/download/SheepGames-50.zip)** · Extract the archive and open `SheepGames/index.html`. Both editions require a browser with WebGL 2 support.

For a first race, try the [50 m swim](https://xiaozilee.github.io/SheepGames/?player=8&event=swim). Press the highlighted key as the white marker crosses the gold zone. Blue uses <kbd>A</kbd> <kbd>D</kbd> <kbd>A</kbd> <kbd>D</kbd> <kbd>S</kbd> for four strokes and a breath. Hit all five beats for a burst of speed.

## Exploring the meadow

Choose an athlete and select **自由探索**, or [start in the meadow](https://xiaozilee.github.io/SheepGames/?player=38&explore=1). Follow a path to a venue or jump across the stones to collect eight stars.

<p align="center">
  <a href="https://xiaozilee.github.io/SheepGames/?player=38&amp;explore=1"><img src="docs/screens/park.jpg" width="49%" alt="Running towards a venue"></a>
  <a href="https://xiaozilee.github.io/SheepGames/?player=39"><img src="docs/screens/shells.jpg" width="49%" alt="潇洒哥 and 黑大帅 on the selection screen"></a>
</p>

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Run and sprint | Move with WASD or the arrow keys. Hold Shift to sprint. | Drag the left stick to its outer edge to sprint. |
| Jump | Tap Space to hop, hold it to jump higher or press again in the air. | Tap or hold 跳跃. Tap again for a double jump. |
| Look around | Drag the scene. Press Q to look forward. | Drag the scene. |
| Enter an event | Press G to pick a destination. Press E at the gate. | Tap the map, choose a venue and tap 参加 at the gate. |

In two-player mode, Blue explores and Red joins at the start of the event. Select **返回原野** after a match to return to the gate. Stars and completed events stay on your map until you leave the meadow.

## Controls

In single player, the camera follows your athlete. In boxing, press W to close the gap, S to retreat or A and D to circle your opponent. Tap Shift for a quick step. In two-player boxing, both players share a ringside view and move in screen directions.

| Action | Blue | Red |
| --- | :---: | :---: |
| Boxing movement | <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> | <kbd>↑</kbd> <kbd>←</kbd> <kbd>↓</kbd> <kbd>→</kbd> |
| Jab / guard / heavy punch | <kbd>F</kbd> <kbd>G</kbd> <kbd>H</kbd> | <kbd>J</kbd> <kbd>K</kbd> <kbd>L</kbd> |
| Left / centre / right in the other seven events | <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> | <kbd>←</kbd> <kbd>↓</kbd> <kbd>→</kbd> |

Either set of keys works in single player. Press <kbd>Space</kbd> to pause and see the rules for the current event.

**[Boxing](https://xiaozilee.github.io/SheepGames/?event=boxer)** · Hold a direction to move or double-tap it to spend stamina on a quick step. Close the gap and jab to interrupt a heavy punch. Once your opponent starts swinging, you can back away or sidestep. Hold guard to reduce damage, or tap it just before impact to dodge and open a brief window for a counterpunch.

**Touch and controllers** · Drag the on-screen stick with one thumb and punch with the other. On a standard gamepad, use the left stick or D-pad to move in the ring. The left, bottom and right face buttons control jab, guard and heavy punch. Two players can use separate gamepads.

**Scenery** · As the game loads, the camera glides past the grandstands and torch towers. It continues to circle the stadium behind the two athletes as you pick your team. The game starts in Meadow (**原野**). Select the gear to switch to Classic (**经典**). Both themes support [daylight](https://xiaozilee.github.io/SheepGames/) and [sunset](https://xiaozilee.github.io/SheepGames/#dusk). Press <kbd>V</kbd> to toggle cel shading and smooth lighting.

**Match display** · Press <kbd>I</kbd> or choose **精简** under **设置** in the pause menu. The compact display hides portraits and trims the panels while keeping scores, timing cues and controls visible. Press the key again to restore the full display.

**Sound and vibration** · Select **设置** to adjust music and effects separately, toggle camera shake or switch off controller vibration. Press <kbd>M</kbd> to mute or unmute.

## Eight-event cup

Choose **八项挑战赛** to compete in all eight events with the same two athletes. The athlete with the most wins takes the cup. A tie puts both athletes on the [podium](docs/screens/podium.jpg). Each event below also opens as a standalone match.

| Event | How to play |
| --- | --- |
| [100 m sprint](https://xiaozilee.github.io/SheepGames/?player=0&event=sprint) | Hold centre through the countdown and release at the start. Alternate left and right, then press centre in the last 5 m to lean across the line. |
| [Badminton](https://xiaozilee.github.io/SheepGames/?player=4&event=bird) | Alternate clears and drops to move your opponent around the court. Smash a high return. First to 3 points wins. |
| [50 m swim](https://xiaozilee.github.io/SheepGames/?player=8&event=swim) | Take a breath every four strokes. Touch the wall first to win. |
| [Volleyball](https://xiaozilee.github.io/SheepGames/?player=6&event=volley) | Receive the ball, wait for your teammate’s set and spike down the line or across court. Read the spike to block. First to 3 points wins. |
| [Platform diving](https://xiaozilee.github.io/SheepGames/?player=5&event=dive) | Jump, tuck or pike, then straighten for entry. Three dives are worth up to 90 points. |
| [400 m run](https://xiaozilee.github.io/SheepGames/?player=1&event=lap) | Alternate two or three taps per second. Save stamina for the final bend. |
| [Boxing](https://xiaozilee.github.io/SheepGames/?player=3&event=boxer) | Both fighters start with 12 health points. Win by knockout or by having more health after 45 seconds. |
| [Gymnastics](https://xiaozilee.github.io/SheepGames/?player=10&event=gym) | Follow four beats each on balance beam, floor and rhythmic ball. The maximum score is 120. |

<p align="center">
  <a href="https://xiaozilee.github.io/SheepGames/?player=8&amp;event=swim"><img src="docs/screens/swim.jpg" width="49%" alt="Taking a breath"></a>
  <a href="https://xiaozilee.github.io/SheepGames/?player=10&amp;event=gym"><img src="docs/screens/beam.jpg" width="49%" alt="Balancing on the beam"></a>
  <br>
  <a href="https://xiaozilee.github.io/SheepGames/?player=4&amp;event=boxer"><img src="docs/screens/boxing.jpg" width="49%" alt="Counterpunch after a dodge"></a>
  <a href="https://xiaozilee.github.io/SheepGames/?player=4&amp;event=volley"><img src="docs/screens/volley.jpg" width="49%" alt="Preparing for a spike"></a>
</p>

## Athletes and practice

Browse the [athlete guide](docs/athletes.md) to find all 50 athletes by team. Select a name for a 3D view or a move for a demonstration. On the selection screen, open **属性** to compare speed, strength, stamina, technique and reflexes, and see what activates each athlete’s special ability.

Watch the athletes track the ball, narrow their eyes before a punch and bend their knees to absorb a landing. To study a move up close, try the [Mountain Goat’s jab](https://xiaozilee.github.io/SheepGames/?player=8&clip=Jab). Select **出拳** to freeze the punch, then drag the timeline back and forth to see the athlete shift weight and return to guard.

Drag to rotate the camera in **动作练习**. Face [潇洒哥](https://xiaozilee.github.io/SheepGames/?player=38&clip=Idle) to see his grin, or swing around behind [黑大帅](https://xiaozilee.github.io/SheepGames/?player=39&clip=Sprint) to watch his cape lift as he sprints. Select an athlete below to study a move in slow motion.

<table>
  <tr>
    <td width="33%" align="center"><a href="https://xiaozilee.github.io/SheepGames/?player=8&amp;clip=Crawl"><img src="docs/screens/swimmer.png" alt="Mountain Goat in a blue swim cap and gold-rimmed goggles"><br><strong>Mountain Goat<br>Front crawl</strong></a></td>
    <td width="34%" align="center"><a href="https://xiaozilee.github.io/SheepGames/?player=9&amp;clip=Somersault"><img src="docs/screens/prince.png" alt="Prince Antelope with a crown and yellow scarf"><br><strong>Prince Antelope<br>Somersault</strong></a></td>
    <td width="33%" align="center"><a href="https://xiaozilee.github.io/SheepGames/?player=10&amp;clip=Arabesque"><img src="docs/screens/princess.png" alt="Princess Antelope in purple slippers"><br><strong>Princess Antelope<br>Arabesque</strong></a></td>
  </tr>
</table>

[Full controls in Chinese](docs/controls.txt) · [Stadium at sunset](https://xiaozilee.github.io/SheepGames/#dusk) · [Release notes](https://github.com/XiaoziLee/SheepGames/releases) · [Developer guide](docs/development.md#development)

## Credits

This unofficial fan game is based on 《喜羊羊与灰太狼之羊羊运动会》. The [original Simplified Chinese title logo](https://xyy.huijiwiki.com/wiki/文件:羊羊运动会.png) and [series reference](https://xyy.huijiwiki.com/wiki/羊羊运动会) come from 羊羊百科. The original characters and logo belong to their respective rights holders. Athlete ratings, abilities and scoring rules were designed for this game.

[Three.js license](THREE-LICENSE.txt) · [Font license](src/OFL.txt) · [Cityloom](https://github.com/XiaoziLee/Cityloom) · [Breezebrook](https://github.com/XiaoziLee/breezebrook)
