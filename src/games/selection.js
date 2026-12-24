
import {comparison} from './compare.js'
import {T,PI,V} from '../kit.js'
import data from '../village/motions.json'
import {preview,greeting,practiceRows} from './routines.js'
import {rhythmicBall} from './gym.js'
const rows=data.concat(practiceRows)
import {sound,unlock} from './lobby.js'
import {meadow} from './theme.js'
const $=id=>document.getElementById(id)
const pressed=(b,a)=>b.setAttribute('aria-pressed',String(a))
const make=(s,f)=>{const b=document.createElement('button');b.textContent=s;b.onclick=f;return b}
export const startingPair=initial=>[initial,initial===8?9:initial===2?0:2]
export function selection(cast,players,camera,controls,focus,select,onchange,initial){
 const ids=startingPair(initial)
 let duo=false,view='home',side=0,elapsed=0,action=rows[7],fraction=0,playing=true,speed=1
 let pointer=0,hero=cast[initial],gap=1.42
 let rehearsal=null

 const ballRoutine=rhythmicBall(cast[0].root.parent)
 const cards=cast.map((p,i)=>{
  const b=make('',()=>choose(side,i));b.dataset.id=i
  const pic=document.createElement('img')
  pic.alt='';pic.src=p.portrait;pic.draggable=false
  b.style.setProperty('--card',p.color)
  const name=document.createElement('span');name.textContent=p.name
  b.append(pic,name);$('roster').append(b)
  $('actor').add(new Option(p.name,i))
  return b
 })
 const groups=[...new Set(cast.map(a=>a.profile.group))]
 const teams=groups.map(g=>{
  const tab=make(g,()=>{switchGroup(g);sound('step');face()})
  tab.dataset.group=g;tab.title=g+' · '+cast.filter(a=>a.profile.group===g).length+' 人'
  $('teams').append(tab)
  return tab
 })
 let currentGroup
 function switchGroup(group){
  currentGroup=group
  let total=0
  cards.forEach((b,i)=>{b.hidden=cast[i].profile.group!==group;if(!b.hidden)total++})
  $('roster').style.setProperty('--count',total)
  teams.forEach((el,i)=>pressed(el,groups[i]===group))
  const tab=teams[groups.indexOf(group)]
  const row=$('teams')
  if(tab.offsetLeft<row.scrollLeft||tab.offsetLeft+tab.offsetWidth>row.scrollLeft+row.clientWidth)row.scrollLeft=tab.offsetLeft-(row.clientWidth-tab.offsetWidth)/2
 }
 comparison(cast,players,choose)
 const sides=[$('human'),$('cpu')]
 sides.forEach((el,i)=>el.onclick=()=>{side=i;switchGroup(cast[ids[i]].profile.group);reflect();face()})
 function reflect(){
  const play=$('play')
  const e=['princess','prince'].includes(players[0].key)?'gym':players[0].key==='lazy'?'dive':players[0].key==='swimmer'?'swim':'sprint'
  play.dataset.event=e
  play.firstChild.nodeValue=({swim:'游泳 50 米',dive:'高台跳水',gym:'体操比赛',sprint:'开跑 100 米'})[e]+' '
  sides.forEach((el,i)=>{
   pressed(el,i===side)
   el.innerHTML='<small>'+(duo?i?'红方':'蓝方':i?'电脑':'我方')+'</small><span>'+cast[ids[i]].name+'<em>'+cast[ids[i]].profile.skill+'</em></span><svg viewBox="0 0 24 24"><path d="m5 10 7 7 7-7"/></svg>'
   el.title=duo?'选择'+(i?'红':'蓝')+'方选手':i?'选择电脑对手':'选择自己的角色'
  })
  cards.forEach((b,i)=>{
   pressed(b,ids[side]===i)
   b.dataset.team=ids.indexOf(i)
   b.title=(duo?side?'红方':'蓝方':side?'电脑':'我方')+'选用'+cast[i].name+' · '+cast[i].profile.skill
  })
 }
 function choose(who,i,quiet=false){
  if(ids[1-who]===i)ids.reverse()
  else ids[who]=i
  players.splice(0,players.length,...ids.map(index=>cast[index]))

  switchGroup(cast[i].profile.group);hero=players[0];$('actor').value=ids[0]
  cast.forEach(a=>{a.team=players.indexOf(a);a.root.visible=a.team===0||a.team===1&&view!=='practice'})
  players.forEach((a,j)=>a.equip(j));reflect();onchange(...players)
  if(!quiet){unlock();sound('step');elapsed=0;face()}
 }
 function face(){
  if(view==='arena')return select(0)
  if(view==='live'||view==='roam')return
  const training=view==='practice'
  const head=document.querySelector('header').getBoundingClientRect()
  const bottom=$(training?'practice':'lineup').getBoundingClientRect().top
  const upper=head.bottom+Math.min(12,innerHeight*.012)
  const area=Math.max(.23,(bottom-upper)/innerHeight)
  const center=(bottom+upper)/(2*innerHeight)
  const ball=['排球','羽毛球'].includes(action.category)
  const tall=ball||action.live||['Victory','Jump'].includes(action.id)
  const extent=training?hero.profile.height:Math.max(...players.map(a=>a.profile.height))
  const rise=Math.max(0,(extent-100)*.024)
  const height=Math.max(((training?(action.live?5.39:tall?3.76:3.01):3.01)+rise)/area,(training?ball||action.live?5:3.5:6.36)/camera.aspect)
  // Leave a sightline to the track between athletes, with room for both plinths.
  const width=height*camera.aspect
  if(!training)gap=Math.max(1.42,Math.min(4.38,width*.30,width*.5-1.39))
  const dist=8.95
  const at=V(0,(training&&action.live?1.86:training&&tall?1.24:training?1.02:1.24)+rise*.5,11.45)
  controls.enableDamping=false;controls.update();controls.enableDamping=true
  camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*(.5-center),innerWidth,innerHeight)
  const still=training&&['Idle','Portrait','Breathe'].includes(action.id)
  focus(at.clone().add(V(0,still?.38:training?1.38:meadow.value?.55:1.01,dist)),at,2*Math.atan(height/(2*dist))*180/PI)
  if(training)controls.update()
 }
 function show(k){
  ballRoutine(null,0,false)
  view=k
  document.body.dataset.view=k
  controls.enabled=k==='arena'||k==='practice'
  controls.maxDistance=k==='arena'?395:16
  camera.clearViewOffset()
  for(const [j,a] of players.entries()){a.root.visible=!j||k!=='practice'&&k!=='roam';a.equip(j)}
  elapsed=0
  if(k==='practice')use(action)
  else face()
 }
 function animate(dt,t){
  elapsed+=dt
  if(view==='arena'){controls.update();return}
  if(view==='practice'){
   controls.update()
   if(playing)fraction=(fraction+dt*30*speed/action.frames)%1
   hero.root.position.set(0,-.213,11.45);hero.root.rotation.y=-PI/2
   if(action.live){
    rehearsal=preview(hero,action.id,fraction)
    hero.root.position.y-=.246
   }else{
    const key=action.id==='$'?hero.special:action.id
    rehearsal={time:fraction*action.frames/30}
    hero.sample(key,fraction,t,true)
   }
   ballRoutine(hero,fraction*6,action.id==='Rhythm')
   $('seek').value=Math.round(1000*fraction)
  }else{
   for(const [i,a] of players.entries()){
    a.root.position.set(i?gap:-gap,.035,11.45)
    a.root.rotation.y=-PI*.5+(i?-.24:.24)
    const phase=(elapsed+i*.52)%10
    if(phase<2)greeting(a,phase)
    else a.play('Breathe',t+i*.44,.87)
    const q=elapsed+i*.61,glance=Math.sin(PI*T.MathUtils.smoothstep(q%8,3,5.28))
    const head=a.model.getObjectByName('Head')
    a.rig.save(head)
    const dir=i?-1:1
    head.rotateY(.052*dir*Math.sin(q*1.9)+dir*.24*glance)
    head.rotateX(-.037-.025*Math.sin(3.74*q))
    head.rotateZ(.061*Math.cos(q*2.9))
   }
  }
 }
 function pause(on){
  playing=!on
  $('motionPause').textContent=playing?'暂停':'播放'
 }
 function use(row){
  action=row;fraction=0;pause(false)
  const tabs=[...new Set(rows.map(r=>r.category))].map(c=>{
   const b=make(c,()=>use(rows.find(r=>r.category===c)))
   pressed(b,c===row.category);b.dataset.category=c
   return b
  })
  const choices=rows.filter(r=>r.category===row.category).map(r=>{
   const b=make(r.id==='$'?hero.label:r.label,()=>use(r))
   b.dataset.clip=r.id;pressed(b,r===row);return b
  })
  $('cats').replaceChildren(...tabs);$('clips').replaceChildren(...choices)
  $('beat').textContent=row.event||'定格'
  face()
 }
 $('actor').onchange=()=>{choose(0,Number($('actor').value));use(action)}
 $('beat').onclick=()=>{fraction=action.beat?action.beat/action.frames:.5;pause(true)}
 $('motionPause').onclick=()=>pause(playing)
 $('seek').oninput=()=>{fraction=Number($('seek').value)/1000;pause(true)}
 $('speed').onclick=()=>{speed=[1,.5,.25][++pointer%3];$('speed').textContent=speed+'×'}
 $('resetView').onclick=face
 $('back').onclick=()=>show('home')
 $('drill').onclick=()=>show('practice')
 $('browse').onclick=()=>show('arena')
 addEventListener('keydown',e=>{
  if(e.repeat||document.querySelector('dialog[open]')||view==='live'||view==='roam')return
  if(e.code==='Escape'&&view!=='home')show('home')
  else if(view==='home'&&/^[1-8]$/.test(e.key))cards.filter(b=>!b.hidden)[Number(e.key)-1]?.click()
  else if(view==='home'&&['BracketLeft','BracketRight'].includes(e.code))teams[(groups.indexOf(currentGroup)+groups.length+(e.code==='BracketLeft'?-1:1))%groups.length].click()
 })
 function toggle(local){
  duo=local;side=0
  pressed($('solo'),!local);pressed($('duo'),local)
  document.body.classList.toggle('duo',duo)
  document.querySelector('.keyText').textContent=local?'蓝方用左侧按键，红方用右侧按键。拳击可同时移动和出招。':'按屏幕提示操作，比赛中按空格查看规则。'
  reflect();onchange(...players);unlock();sound('ready');face()
 }
 $('solo').onclick=()=>toggle(false);$('duo').onclick=()=>toggle(true)
 choose(0,initial,true)
 function practice(id){
  action=rows.find(r=>r.id===id||r.id==='$'&&id===hero.special)||rows[2]
  show('practice')
 }
 return {show,animate,face,practice,get gap(){return gap},get duo(){return duo},get view(){return view},get rehearsal(){return rehearsal}}
}
