import {depthLens} from './focus.js'
import {stadiumOrbit} from './orbit.js'
import {Festival,festivalEvents} from './festival.js'
import {festivalStage,swimmingFrame} from './aquatics.js'
import {athletics,timber,entranceGlass} from './surfaces.js'
import {T,V,PI,clamp,ball,batch,group,paint} from '../kit.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {field,crowd} from '../field.js'
import {outdoors} from '../valley.js'
import {arena} from '../arena.js'
import {daylightRig} from './lighting.js'
import {landmarks} from '../landmarks.js'
import {makeCast} from './cast.js'
import {selection,startingPair} from './selection.js'
import {Track,Boxing,events,Rally} from './rules.js'
import {dashboard} from './hud.js'
import {bindInput} from './input.js'
import {ceremony} from '../podium.js'
import {runnerFrame} from './scale.js'
import {competition} from './sports.js'

import {lobby,unlock,sound,record} from './lobby.js'
import {initSound,sceneSound,contactSound,cameraMotion,haptics} from './sound.js'
import {recoil} from './impact.js'
import {cartoon} from './fabric.js'
import {appearance,meadow,venuePaint} from './theme.js'
import {ranges} from './meadow.js'
import {explorer} from './explore.js'
import {followShot} from './follow.js'

const $=id=>document.getElementById(id)
const loading=$('loading'),loadingText=$('loadingText'),progress=$('loadProgress')
async function boot(){
loadingText.textContent='正在布置场馆'
appearance(key=>{
 if(key==='theme'){
  daylight(night)
  if(mode==='preview'&&lineup.view==='home')lineup.face()
  updatePortraits()
 }
 idleFrame=false
})
const canvas=$('stage'),scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.12,540)
let renderer
try{
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
}catch(err){
 loading.dataset.error='webgl'
 $('menu').hidden=$('hint').hidden=$('tip').hidden=true
 throw err
}
renderer.toneMapping=T.NeutralToneMapping
renderer.toneMappingExposure=1.0
const twilight={value:0},waterClock={value:0}
const light=daylightRig(scene,renderer,twilight)
const controls=new OrbitControls(camera,canvas)
controls.enableDamping=true;controls.dampingFactor=.12;controls.enablePan=false
controls.maxPolarAngle=PI*.493;controls.minDistance=3;controls.maxDistance=395
controls.addEventListener('start',()=>{
 $('hint').style.opacity='0'
 for(const b of cams)b.classList.remove('on')
})
const stadium=group(scene)
stadium.name='Stadium'
const clouds=group(stadium)
for(let i=0;i<15;i++){
 const a=i*2.4
 const p=group(clouds,Math.cos(a)*102,23+i%5*4,Math.sin(a)*102)
 p.rotation.y=PI/2-a
 for(let k=-2;k<=2;k++)ball(p,paint('#fffef4','lit'),k*3.8,-k*k*.65,0,6,5-.52*k*k,3.7,12)
}
batch(clouds)
const distantHills=outdoors(stadium,{time:waterClock,dusk:twilight,timber})
const mountains=ranges(stadium,twilight)
mountains.scale.set(4.42,5.25,4.42)
mountains.position.z=-11.45*4.42
field(stadium,athletics());crowd(stadium)
const balloons=landmarks(stadium)
const venue=arena(stadium,entranceGlass)
venuePaint(scene)
light.stadium()
const params=new URLSearchParams(location.search)
let night=false
function daylight(dusk){
 night=dusk
 $('timeOfDay').setAttribute('aria-pressed',String(night))
 $('timeOfDay').querySelector('span').textContent=night?'晚霞':'日光'
 light.toggle(night,clouds,venue.lamps)
}
$('timeOfDay').onclick=()=>daylight(!night)
daylight(location.hash==='#dusk')
const lens=depthLens(scene,renderer,camera,controls.target)
const orbit=stadiumOrbit(loading)
lens.env.add(stadium)
mountains.visible=!!meadow.value
clouds.visible=distantHills.visible=!meadow.value
let clock=0
function scenery(){
 // The classic clouds sit inside the camera path at track height. Move
 // them beyond the orbit, keeping the original positions for races.
 const stretch=stadium.parent===lens.env?1.8:1
 clouds.scale.set(stretch,1,stretch)
 waterClock.value=clock
 balloons.forEach((m,i)=>{m.position.y=m.userData.height+Math.sin(clock*.86+i*1.4)*.49})
}
// Start the live panorama as soon as the program arrives. The parser can
// continue receiving the audio and character data while this camera runs.
let opening,previous=-Infinity,cast
const requestedPlayer=Number(params.get('player')??8)
const openingPair=startingPair(requestedPlayer)
function approach(){
 const now=performance.now()
 const resized=canvas.width!==innerWidth||canvas.height!==innerHeight
 if(resized)renderer.setSize(innerWidth,innerHeight,false)
 if(resized||previous===-Infinity||(orbit.moving&&now-previous>=31)){
  orbit.update(now)
  clock+=Number.isFinite(previous)?Math.min(.08,(now-previous)/1000):0
  previous=now
  scenery()
  lens.draw(camera,true,true,orbit)
  loading.dataset.live=''
 }
 opening=requestAnimationFrame(approach)
}
try{
 approach()
 if(document.readyState==='loading')await new Promise(done=>document.addEventListener('DOMContentLoaded',done,{once:true}))
 initSound()
 const data=JSON.parse($('models').textContent)
 $('models').remove()
 progress.max=data.length
 cast=await makeCast(scene,renderer,data,async(i,root)=>{
  // Compile the home lighting during cast preparation, before the camera lifts.
  if(openingPair.includes(i-1))await renderer.compileAsync(root,camera,scene)
  progress.value=i
  loadingText.textContent=i===data.length?'即将开赛':'选手入场中　'+i+' / '+data.length
 },twilight)
}finally{
 cancelAnimationFrame(opening)
}
const players=[]
let team,opponent
const colors=['#087abc','#db4551']
function change(a,b){
 team=a.name;opponent=b.name
 $('pair').textContent=(document.body.classList.contains('duo')?'蓝方 · '+team+'　　 红方 · ':'我方 · '+team+'　　 电脑 · ')+opponent
 $('p1').style.background=colors[0];$('p2').style.background=colors[1]
}
const cams=[...document.querySelectorAll('[data-cam]')]
let shot=0,aspect=1,mode='preview',race=new Track(),lastFrame=0,prev=0
const lineup=selection(cast,players,camera,controls,focus,select,change,cast[requestedPlayer]?.id??0)
const stage=festivalStage(scene,lens.env,players,camera,twilight,stadium,focus)
const sports=competition(scene,players,focus,cast)
sports.select('sprint')
const tour=['sprint','bird','swim','volley','dive','lap','boxer','gym']
let results=null,podium,podiumWinner=-1
function startTour(){
 $('choose').close()
 $('awards').hidden=true
 if(podium)podium.root.visible=false
 results=[]
 start(tour[0])
}
function celebrate(){
 sceneSound('awards')
 parallel=null;split.hidden=true
 dialog.close()
 mode='awards';$('hud').hidden=true;$('awards').hidden=false
 match=null;sports.select('sprint')
 const wins=results.filter(v=>v===0).length,losses=results.filter(v=>v===1).length
 podiumWinner=wins===losses?-1:wins>losses?0:1
 balloons.update(wins+' / '+tour.length)
 podium??=ceremony(scene,players,focus)
 set($('champion'),wins===losses?'双方平手！':lineup.duo?(wins>losses?team:opponent)+'夺冠！':wins===tour.length?'八项全胜！':wins>losses?team+'夺冠！':'获得亚军')
 const tiles=results.map((win,i)=>{
  const row=document.createElement('span')
  row.className=win===0?'won':win===1?'redWin':''
  row.textContent=['短跑','羽毛球','游泳','排球','跳水','环跑','拳击','体操'][i]+(win===-1?' 平':lineup.duo?(win?' 红':' 蓝'):win?' ×':' ✓')
  return row
 })
 $('breakdown').replaceChildren(...tiles)
 sound(wins>losses||lineup.duo?'win':'loss')
}
$('series').onclick=startTour
$('leave').onclick=back;$('replay').onclick=startTour
let idleFrame=false
function showLook(){
 $('look').textContent=cartoon.value?'卡通光影':'立体光影'
 $('look').setAttribute('aria-pressed',String(!!cartoon.value))
}
function toggleLook(){
 cartoon.value=1-cartoon.value
 try{localStorage.setItem('sheep.look',cartoon.value?'cartoon':'studio')}catch{}
 showLook()
 updatePortraits()
 idleFrame=false
}
function updatePortraits(){
 document.querySelectorAll('#roster button').forEach((el,i)=>el.querySelector('img').src=cast[i].portrait)
 document.querySelectorAll('.teamLine img').forEach((el,i)=>el.src=players[i].portrait)
}
showLook()
$('look').onclick=toggleLook
addEventListener('keydown',e=>{
 if(e.code==='KeyV'&&!e.repeat&&!e.metaKey&&!e.altKey&&!e.ctrlKey&&!$('skills').open)toggleLook()
})
let kind='sprint',match=null
const game=()=>match||race
function focus(position,target,fov){
 camera.fov=fov;camera.position.copy(position);camera.lookAt(target)
 controls.target.copy(target);camera.updateProjectionMatrix()
}
function overhead(){
 const narrow=aspect<1.1
 const dist=narrow?Math.max(171,136/aspect):Math.max(166,262/aspect)
 const v=(narrow?V(1,1.04,.16):V(.27,.85,1)).setLength(dist)
 const at=V(0,narrow?-5:-2,0)
 focus(v.add(at),at,narrow?49:37)
}
function select(i){
 shot=i
 cams.forEach((b,k)=>{b.classList.toggle('on',i===k);b.setAttribute('aria-pressed',String(i===k))})
 $('hint').style.opacity=1
 // Reset any pending orbit motion before setting a new viewpoint.
 controls.enableDamping=false;controls.update();controls.enableDamping=true
 const phone=aspect<.93
 if(!i)overhead()
 if(i===1)focus(V(29,phone?57:46,17),V(45,0,6),phone?58:43)
 if(i===2)focus(V(-20.32,2.26,29.52),V(-24.94,1.23,24),phone?65:34)
 if(i===3)focus(V(31.9,5.34,30.4),V(24.65,.32,23.83),phone?64:44)
 if(i===4)focus(V(-3,11,20),V(-3,8,-36),phone?66:41)
 if(i===5)focus(V(5,7,phone?92:76),V(0,4.88,45),phone?61:39)
 controls.update()
}
cams.forEach((b,i)=>b.addEventListener('click',()=>select(i)))
function resize(){
 aspect=camera.aspect=innerWidth/innerHeight
 renderer.setPixelRatio(Math.max(.83,Math.min(Math.max(1.42,devicePixelRatio),2.36,Math.sqrt(4410000/(innerWidth*innerHeight)))))
 renderer.setSize(innerWidth,innerHeight,false)
 if(mode==='awards')podium.frame(clock,aspect,podiumWinner===0,podiumWinner===-1)
 else if(mode==='roam')trail.frame()
 else if(mode==='preview'){if(lineup.view==='arena')select(shot);else lineup.face()}
 else track()
 camera.updateProjectionMatrix()
}
const lenses=[camera.clone(),camera.clone()],split=$('split')
let parallel=null
function track(){
 if(!lineup.duo)return
 if(match?.festival)return
 if(match)return sports.matchCamera(kind,aspect,match)
 const layout=sports.trackCamera(race,aspect)
 const useSplit=parallel?layout.gap>12.9||layout.height>14.95:layout.gap>15.7||layout.height>17.5
 parallel=useSplit?layout.lanes:null
 split.hidden=!parallel
 if(parallel)race.distance.forEach((d,i)=>set(split.children[i],players[i].name+'　'+Math.floor(d)+' 米'))
}
function render(){
 const dist=parallel?11:camera.position.distanceTo(controls.target)
 const closeup=['home','practice'].includes(lineup.view)
 scene.fog.near=closeup?11:mode==='preview'?Math.max(79,dist-18):dist+4
 scene.fog.far=scene.fog.near+(closeup?72:mode==='preview'?night?145:173:94)
 if(match?.festival||closeup){
  scene.fog.near=closeup?9.7:dist+1
  scene.fog.far=scene.fog.near+(closeup?33:39)
 }
 if(meadow.value&&!closeup){
  // Cool valley haze behind the playable area, clear air on the court.
  scene.fog.far=scene.fog.near+(match?.festival?37:mode==='preview'?132:75)
 }
 if(mode==='roam'){scene.fog.near=19;scene.fog.far=84}
 if(!parallel){
  const kick=mode==='running'&&cameraMotion()&&recoil(game())
  if(kick){
   camera.zoom=kick.zoom
   camera.updateProjectionMatrix()
   const mat=camera.projectionMatrix
   mat.elements[8]+=kick.dx;mat.elements[9]+=kick.dy
   camera.projectionMatrixInverse.copy(mat).invert()
  }
  lens.draw(camera,!!match?.festival||closeup,closeup,lineup.view==='home'?orbit:null)
  if(kick){camera.zoom=1;camera.updateProjectionMatrix()}
  return
 }
 const stacked=aspect<1,w=innerWidth,h=innerHeight
 const cut=Math.floor((stacked?h:w)*.5)
 const regions=stacked?[[0,cut,w,h-cut],[0,0,w,cut]]:[[0,0,cut,h],[cut,0,w-cut,h]]
 const update=renderer.shadowMap.autoUpdate
 renderer.setScissorTest(true)
 for(const [i,rect] of regions.entries()){
  const frame=match?.swimming?swimmingFrame:runnerFrame
  frame(lenses[i],parallel[i],rect[2]/rect[3],stacked,i)
  renderer.setViewport(...rect);renderer.setScissor(...rect)
  lens.draw(lenses[i],!!match?.festival,false)
  renderer.shadowMap.autoUpdate=false
 }
 renderer.shadowMap.autoUpdate=update
 renderer.setScissorTest(false);renderer.setViewport(0,0,w,h)
}
const set=(obj,msg)=>{if(obj.textContent!==msg)obj.textContent=msg}
const dash=dashboard(press)
// Two transitions may arrive in the same task after a slow frame. Advance
// the old direction up to each event's own time before applying the new one.
// Gamepads are sampled at poll time. A delayed event cannot rewind a fight.
function inputTick(stamp){
 const now=performance.now()
 tick(kind==='boxer'&&stamp>0&&stamp<=now?Math.max(prev,stamp):now)
}
function steer(i,x,z,stamp){
 if(mode!=='running'||kind!=='boxer'||i&&!lineup.duo)return
 inputTick(stamp)
 if(mode==='running')match.steer(i,x,z,!lineup.duo)
}
let fromPark=false
const trail=explorer({scene,twilight,canvas,camera,players,focus,pause,quit:back,
 race:k=>{fromPark=true;start(k)},rumble:force=>controlsIn.rumble(0,force)})
const controlsIn=bindInput(canvas,()=>lineup.duo,()=>mode==='running',press,()=>mode==='paused'||mode==='result'||dialog.open?resume():pause(),steer,trail)
const pending=[]
function flushContacts(){
 const m=game()
 for(const event of pending){
  // A backgrounded or slow frame must never replay an entire rally at once.
  if(m.time-event.at>.14)continue
  const cpu=event.side===1&&!m.duo
  if(!cpu||!m.festival)contactSound(cpu&&m.runners?{...event,force:.08}:event)
  if(haptics()&&event.type!=='step'&&event.type!=='bounce'){
   if(!cpu)controlsIn.rumble(event.side??0,event.force)
   if(event.side==null&&m.duo)controlsIn.rumble(1,event.force)
   if(m.kind==='boxer'&&event.type!=='dash'&&(m.duo||cpu))controlsIn.rumble(1-event.side,event.force*.81)
  }
 }
 pending.length=0
}
function running(on){
 parallel=null;split.hidden=true
 $('hud').hidden=!on
 for(const el of [document.querySelector('header'),$('menu'),$('hint')])el.hidden=on
 lineup.show(on?'live':'home')
 if(on)controls.enabled=false
 canvas.style.cursor=on?'default':''
}
const dialog=$('box')
function message(title,desc,next){
 set($('label'),title);set($('copy'),desc)
 set($('again'),next)
 set($('home'),results?'退出挑战':fromPark?'返回原野':'返回选人')
 $('home').hidden=mode==='preview'
 dialog.showModal()
 $('again').focus({preventScroll:true})
}
function explore(reset=true){
 unlock();controlsIn.clear();pending.length=0
 mode='roam';fromPark=false;parallel=null;split.hidden=true
 $('hud').hidden=true
 for(const el of [document.querySelector('header'),$('menu'),$('hint')])el.hidden=true
 lineup.show('roam');canvas.style.cursor='grab'
 sceneSound('preview');idleFrame=false
 trail.show(reset);light.shadow.needsUpdate=true
 lastFrame=performance.now()
}
$('explore').onclick=()=>explore()
function start(next='sprint'){
 if(mode==='roam')trail.hide()
 unlock();dialog.close()
 sceneSound('running');pending.length=0
 kind=next
 const profiles=players.map(p=>p.profile)
 race=new Track(kind==='lap',lineup.duo,profiles)
 match=festivalEvents[kind]?new Festival(kind,lineup.duo,profiles):kind==='sprint'||kind==='lap'?null:kind==='boxer'?new Boxing(lineup.duo,Math.random,profiles):new Rally(kind,lineup.duo,Math.random,profiles)
 game().onImpact=e=>pending.push(e)
 sports.select(match?.festival?'sprint':kind)
 light.shadow.needsUpdate=true
 balloons.update(kind==='lap'?'400 m':match?'CUP':'100 m')
 controlsIn.clear()
 dash.reset(game(),players)
 running(true);mode='running'
 // The first visit to a court can compile a new GPU program. Draw the
 // opening pose before the countdown begins, so it costs no receiving time.
 idleFrame=false;track();paintScene()
 prev=performance.now()
 dash.draw(game(),players)
}
function back(){
 if(mode==='roam')trail.hide()
 controlsIn.clear()
 sceneSound('preview')
 if(podium)podium.root.visible=false
 $('awards').hidden=true;results=null
 dialog.close()
 race=new Track();match=null;kind='sprint';mode='preview'
 sports.select('sprint');balloons.update('100 m')
 if(fromPark)return explore(false)
 running(false)
 light.shadow.needsUpdate=true
 lineup.face()
}
function finish(){
 if(fromPark)trail.finish(kind)
 mode='result'
 sceneSound(mode)
 const m=game(),w=m.winner,tie=w===-1,local=lineup.duo
 const champion=tie?'平局':players[w].name+'获胜！'
 const title=events[kind].title
 const fmt=i=>race.times[i]===null?race.distance[i].toFixed(1)+' 米':race.times[i].toFixed(2)+' 秒'
 const summary=m.swimming?title+'　'+players.map((p,i)=>p.name+' '+m.scores[i].toFixed(2)+' 秒').join('　'):m.festival?title+'　'+[team,opponent].map((n,i)=>n+' '+m.scores[i]+' 分（'+m.sideState[i].totals.join(' + ')+'）').join('\n'):match?title+'　'+team+' '+m.scores.join(' 比 ')+' '+opponent:title+'　'+team+' '+fmt(0)+'　'+opponent+' '+fmt(1)
 const detail=local?(m.best?'最长对打 '+m.best+' 拍':'蓝方与红方同屏对战'):record(kind,w===0,m.swimming?m.scores[0]:match?undefined:race.times[0])
 sound(w===0||local?'win':'loss')
 if(results){
  results.push(w)
  const next=tour[results.length],wins=results.filter(v=>v===0).length,losses=results.filter(v=>v===1).length
  message('第 '+results.length+' 项 · '+champion,summary+'\n'+detail+'\n累计胜场　蓝方 '+wins+'　红方 '+losses+(next?'\n\n下一项 · '+events[next].title+'\n'+events[next].how:'\n八项比赛已结束。'),next?'下一项':'去领奖')
  return
 }
 message(champion,summary+'\n'+detail+'\n\n'+events[kind].how,'再来一场')
}
function tick(now){
 if(mode!=='running')return
 const dt=Math.max(0,(now-prev)*.001)
 prev=now
 game().advance(dt);flushContacts()
 if(match?.active&&match.keys[match.side]?.q&&match.duration-match.elapsed<.115&&match.swing!==match.serial){
  match.swing=match.serial
  if(match.bird||match.state==='spike')sound('swish')
 }
 if(game().done)finish()
}
function pause(){
 if(mode==='roam'){
  if(!trail.active())return
  trail.clear();sceneSound('paused')
  return message('自由探索','用 WASD 或方向键移动，按住 Shift 冲刺。轻点空格小跳，长按跳高，空中再按一次可二段跳。跳上石台收集八颗星星。\n\n拖动画面或按 J / L 转动视角，按 Q 看向前方。按 G 打开地图，在入口按 E 或点「参加」报名。\n\n触屏拖动左摇杆，推到外圈就能冲刺。手柄用左右摇杆移动和转向，下键跳跃、左键冲刺、上键看地图，右肩键参赛。','继续探索')
 }
 if(mode!=='running')return
 tick(performance.now())
 if(mode!=='running')return
 controlsIn.clear()
 match?.stop?.()
 for(const f of match?.people||[])f.held=f.blocking=false
 for(const r of race.runners)r.charge=null
 for(const i of [0,1])for(const k of [0,1,2])dash.blink(i,k,false)
 mode='paused'
 sceneSound(mode)
 message('比赛暂停',events[kind].how+'\n\n'+keysHelp(),'继续比赛')
}
function resume(){
 if(mode==='roam'){trail.clear();sceneSound('preview');lastFrame=performance.now()}
 if(mode==='result'){
  if(!results)start(kind)
  else if(results.length===tour.length)celebrate()
  else start(tour[results.length])
  return
 }
 if(mode==='paused'){prev=performance.now();mode='running';sceneSound(mode)}
 dialog.close()
}
dialog.oncancel=e=>{e.preventDefault();if(mode==='result')back();else resume()}
$('play').onclick=()=>start($('play').dataset.event||'swim');$('pause').onclick=pause
$('home').onclick=back;$('again').onclick=resume
function keysHelp(){
 const connected=!$('padStatus').hidden&&$('padStatus').textContent.includes('×')
 if(kind==='boxer'&&mode==='paused')return (lineup.duo?'蓝方用 WASD 移动，F / G / H 刺拳、防守、重拳。红方用方向键移动，J / K / L 出招。':'W 靠近对手，S 后撤，A / D 绕步，也可用方向键。按 Shift 快步。F / G / H 或 J / K / L 分别为刺拳、防守、重拳。')+'\n触屏拖动圆盘移动，在同一方向点两下可快步。手柄用左摇杆或方向键移动，左、下、右面键出招。'
 return (connected?'手柄用 ← ↓ → 或面键的左、下、右。开始键暂停或继续。\n':'')+(lineup.duo?'蓝方用 A S D，红方用 ← ↓ →。也可各点一组屏幕按钮。':'左、中、右对应 A S D 或 ← ↓ →，也可直接点按。单人打羽毛球时，上划高远，横划轻吊，下划跳杀。')
}
$('tip').onclick=()=>message('怎么玩','选好角色后点「自由探索」，用 WASD 移动，按住 Shift 冲刺，空格跳跃。按 G 查看地图，到入口按 E 参赛。也可直接选比赛项目。\n\n单人拳击用 W / S 进退、A / D 绕步，Shift 快步，F / G / H 刺拳、防守、重拳。红方用方向键移动，J / K / L 出招。触屏可拖动圆盘移动。快速连按两次同一方向可快步。\n\n其他项目\n'+keysHelp()+'\n\n游泳、跳水和体操看节拍条，白线进入金区时按下高亮的键。跑步按住中键蓄力，发令松开。球类在绿区内按键，金区效果最佳。\n\n按空格暂停并查看本项规则。','知道了')
lobby(start)
function press(i,k,down,stamp){
 if(mode!=='running'||i&&!lineup.duo)return
 inputTick(stamp)
 if(mode!=='running')return
 const fx=game().press(i,k,down)
 flushContacts()
 if(fx&&!(game().runners&&fx==='step')&&!['stroke','breath','power'].includes(fx))sound(fx==='hit'?'step':fx)
 dash.blink(i,k,down)
 dash.draw(game(),players)
}
addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||$('mixer').open)return
 if(mode==='awards'&&e.code==='Escape')return back()
 if(mode==='paused'&&e.code==='Space'){e.preventDefault();return resume()}
 if(mode!=='running')return
 if(kind==='boxer'&&!lineup.duo&&(e.code==='ShiftLeft'||e.code==='ShiftRight')){
  inputTick(e.timeStamp)
  if(mode!=='running')return
  const {dx,dz}=match.people[0]
  match.steer(0,dx,dx||dz?dz:-1,true,true)
  if(!dx&&!dz)match.steer(0,0,0,true)
  return
 }
 if(e.code==='Escape'||e.code==='Space'){e.preventDefault();return pause()}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
addEventListener('blur',pause)
addEventListener('resize',()=>{
 resize()
 if(mode==='preview'&&lineup.view==='home'){
  // Apply the same spacing to the athletes and their plinths before drawing.
  lineup.animate(0,clock)
  paintScene()
 }else render()
})
function draw(){
 controlsIn.poll()
 const now=performance.now(),dt=Math.min(.1,(now-lastFrame)/1000);lastFrame=now
 const idle=mode==='paused'||mode==='result'||$('choose').open||$('skills').open||dialog.open||$('mixer').open||$('routes').open
 if(idle&&idleFrame&&!orbit.entering){requestAnimationFrame(draw);return}
 idleFrame=idle
 if(mode!=='paused')clock+=dt
 if(lineup.view==='home')orbit.update(now)
 else if(orbit.entering)orbit.finish()
 if(mode==='preview'){if(lineup.view==='arena')sports.warmup(clock);lineup.animate(dt,clock)}
 else if(mode==='roam')trail.update(dt)
 else if(mode==='running'){tick(now);dash.draw(game(),players);track()}
 else if(mode==='awards')podium.frame(clock,aspect,podiumWinner===0,podiumWinner===-1)
 paintScene()
 requestAnimationFrame(draw)
}
function boxingPositions(fight){
 return fight.people.map(({x,z,move,stride,blocking,dash})=>({x,z,move,stride,blocking,dash}))
}
function paintScene(){
 const festival=!!match?.festival
 const front=mode==='preview'&&['home','practice'].includes(lineup.view)
 const roaming=mode==='roam'
 stage.setup(festival?kind:'',front,lineup.view==='practice',clock,roaming,lineup.gap)
 scenery()
 mountains.visible=stadium.visible&&!!meadow.value
 clouds.visible=distantHills.visible=stadium.visible&&!meadow.value
 let surface=mode==='preview'&&lineup.view==='practice'?-.213:mode==='preview'&&lineup.view==='home'?.035:sports.surface
 if(roaming)surface=trail.floor
 else if(festival){
  const shot=stage.draw(match,aspect)
  surface=shot.floor;parallel=lineup.duo?shot.parallel:null;split.hidden=!parallel
  if(parallel)for(const [i,p] of players.entries())set(split.children[i],p.name+'　'+Math.floor(match.sideState[i].dist)+' 米')
 }
 else if(match)sports.match(match,clock)
 else if(mode!=='awards'&&mode!=='preview')sports.running(race,clock)
 const practice=mode==='preview'&&lineup.view==='practice'
 const live=practice?lineup.rehearsal:roaming||mode==='preview'||mode==='awards'?null:game()
 for(const a of cast)if(a.root.visible){
  const i=sports.actorIndex(a)
  a.perform(live?.time??clock,live,i,live??(mode==='awards'?mode:lineup.view),roaming?null:sports.lookAt(i,live),practice)
  a.ground(mode==='awards'?a.root.position.y:surface)
 }
 if(live&&!practice&&!lineup.duo){
  followShot(focus,players,live,aspect,innerHeight<490,sports.lookAt(0,live))
 }
 if(live?.kind==='boxer'&&!practice)sports.ropes(lineup.duo?null:camera.position)
 light.fit(mode,lineup.view,kind,players,camera.position)
 render()
 if(params.has('stats'))window.sceneCost={calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,mode,kind,view:lineup.view,players:players.map(p=>[p.name,p.clip,p.frame]),phase:match?.phase,state:match?.state,duo:lineup.duo,side:match?.side,high:match?.high,power:match?.power,who:game().winner,time:game().time,beat:match?.festival?match.cue(0):undefined,pose:match?.sideState?.map(s=>[s.dist,s.earned,s.chain]),score:[...(match?.scores??race.distance)]}
 if(params.has('stats'))window.sceneCost.acting=players.map(p=>p.expression)
 if(params.has('stats')&&roaming)window.sceneCost.trail=trail.stats()
 if(params.has('stats')&&match?.kind==='boxer'){
  // Keep the painted pose separate from input processed between frames.
  const fight=match
  window.sceneCost.drawnBoxers=boxingPositions(fight)
  Object.defineProperties(window.sceneCost,{
   boxers:{enumerable:true,get:()=>boxingPositions(fight)},
   boxerTime:{enumerable:true,get:()=>fight.time}
  })
 }
}
const openingLogo=document.querySelector('header .logo').getBoundingClientRect()
lineup.show('home')
resize()
if(params.get('explore')==='1')explore()
else if(params.has('clip'))lineup.practice(params.get('clip'))
else if(Object.hasOwn(events,params.get('event')))start(params.get('event'))
else if(params.get('start')==='1')start()
orbit.enter(openingLogo)
draw()

}
boot().catch(e=>{
 console.error(e)
 loading.hidden=false
 delete loading.dataset.live
 delete document.body.dataset.arriving
 loading.dataset.error=loading.dataset.error||'boot'
 loadingText.textContent=loading.dataset.error==='webgl'?'运动场载入失败，请使用支持 WebGL 2 的浏览器并开启硬件加速。':'运动场载入失败，请刷新页面后重试。'
})
