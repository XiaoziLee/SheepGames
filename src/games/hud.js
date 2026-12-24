import {events} from './rules.js'
import {sound} from './lobby.js'
const $=id=>document.getElementById(id)
const set=(el,s)=>{if(el.textContent!==s)el.textContent=s}
const pct=x=>100*Math.max(0,Math.min(1,x))+'%'
const names=['蓝方','红方']
const clamp=x=>Math.max(0,Math.min(1,x))
const cleanShot={clear:'高远',drop:'轻吊',smash:'跳杀',receive:'垫球',spike:'扣球',slam:'重扣',block:'拦网'}
export function dashboard(input){
 const lines=[...document.querySelectorAll('.teamLine')]
 let last=-1,lastCount='',duo=false
 let active=[false,false]
 const pads=[0,1].map(i=>{
  const bar=document.createElement('div')
  bar.className='keys';bar.id='controls'+i
  const hint=document.createElement('div')
  hint.id=i?'feedback2':'feedback';hint.className='padHint'
  const fill=document.createElement('i'),rail=document.createElement('div')
  rail.className='tempo';rail.innerHTML='<i></i><b></b>'
  const stick=document.createElement('div')
  stick.id='stick'+i;stick.className='stick';stick.dataset.label=i?'方向键':'WASD'
  stick.setAttribute('aria-label',names[i]+'移动，按住并拖动')
  stick.innerHTML='<i></i>'
  bar.append(fill,stick,hint,rail)
  const buttons=['left','center','right'].map((key,k)=>{
   const button=document.createElement('button')
   button.id=key+(i?'2':'')
   const name=document.createElement('span'),legend=document.createElement('kbd')
   legend.textContent=(i?['←','↓','→']:['A','S','D'])[k]
   button.append(legend,name)
   const release=e=>{
    if(button.hasPointerCapture(e.pointerId))button.releasePointerCapture(e.pointerId)
    input(i,k,false,e.timeStamp)
   }
   button.onpointerdown=e=>{
    if(e.button!==0)return
    e.preventDefault();button.setPointerCapture(e.pointerId);input(i,k,true,e.timeStamp)
   }
   button.onpointerup=button.onpointercancel=release
   button.oncontextmenu=e=>e.preventDefault()
   button.onclick=e=>{if(!e.detail){input(i,k,true,e.timeStamp);input(i,k,false,e.timeStamp)}}
   bar.append(button)
   return {button,name,legend}
  })
  $('controllers').append(bar)
  return {hint,bar,fill,buttons,rail,stick}
 })
 function reset(m,players){
  $('deckCut').style.opacity='0'
  duo=m.duo;last=-1;lastCount=''
  $('hud').dataset.sport=m.kind
  $('meter').hidden=!m.runners
  $('timing').hidden=true
  for(const [i,a] of players.entries()){
   lines[i].querySelector('img').src=a.portrait
   set(lines[i].querySelector('b'),a.name)
   pads[i].rail.hidden=!m.festival
   pads[i].bar.classList.remove('inactive');pads[i].bar.hidden=i===1&&!duo
   for(const {button} of pads[i].buttons)button.className=''
  }
 }
 function blink(i,k,on){
  const b=pads[i].buttons[k].button
  b.classList.toggle('held',on)
  if(on){
   clearTimeout(b.stop);b.classList.add('tap')
   b.stop=setTimeout(()=>b.classList.remove('tap'),126)
  }
 }
 function card(i,title,amount,low=false){
  const line=lines[i]
  set(line.querySelector('b'),active[i]||title)
  line.classList.toggle('skillOn',!!active[i])
  line.querySelector('i').style.width=pct(amount)
  line.classList.toggle('low',low)
 }
 function keys(i,labels,text,highlight=[],selected=-1,bar=0){
  const o=pads[i]
  const pad=o.bar.hasAttribute('data-gamepad'),boxing=$('hud').dataset.sport==='boxer'
  const layout=pad?boxing?'左下右':'←↓→':boxing?i?'JKL':'FGH':i?'←↓→':'ASD'
  if(o.layout!==layout){
   o.layout=layout
   o.stick.dataset.label=pad?'摇杆':i?'方向键':'WASD'
   o.buttons.forEach(({legend},k)=>set(legend,layout[k]))
  }
  set(o.hint,text)
  o.fill.style.width=pct(bar)
  o.buttons.forEach(({button,name},k)=>{
   set(name,labels[k]||'—')
   button.classList.toggle('quiet',!labels[k])
   button.classList.toggle('go',highlight.includes(k)&&!!labels[k])
   button.classList.toggle('good',selected===k)
  })
 }
 function announce(msg,tone=''){
  set($('counter'),msg)
  if($('counter').dataset.tone!==tone)$('counter').dataset.tone=tone
 }
 const countdown=t=>{
  const s=t<0?String(Math.ceil(-t)):t<.47?'跑！':''
  if(lastCount!==s){if(s)sound(t<0?'ready':'start');lastCount=s}
  return s
 }
 function track(m,players){
  const t=m.time,count=countdown(t)
  set($('dist'),m.length+' 米')
  set($('timer'),Math.max(0,m.times[0]??t).toFixed(2)+' 秒')
  const notice=m.runners[0].until>t?m.runners[0].notice:''
  announce(count||(!duo?notice:'')||(m.finished!==null?'冲线！':''),count?'count':'power')
  for(const [i,r] of m.runners.entries()){
   $(i?'p2':'p1').style.left=pct(m.distance[i]/m.length)
   const charged=r.charge!==null,boost=r.burst>0,ready=m.canBurst(i),lean=m.length-m.distance[i]<=5
   const fuel=t<0?charged?clamp((t-r.charge)/1.12):0:boost?r.burst/(m.lap?2.75:1.48):r.meter
   const finish=m.times[i]!==null
   let subtitle=finish?m.times[i].toFixed(2)+' 秒':t<0?players[i].name:m.lap?'体力 '+Math.round(100*r.stamina)+'%':Math.floor(m.distance[i])+' 米'
   card(i,subtitle,m.lap?r.stamina:m.distance[i]/m.length,m.lap&&r.stamina<.24)
   if(i&&!duo)continue
   const middle=finish||r.lean?'':charged?'松开':t<0?'蓄力':lean?'压线':boost?'爆发中':ready?'爆发':Math.floor(r.meter*100)+'%'
   let text=finish?'完赛 · '+m.times[i].toFixed(2)+' 秒':r.until>t?r.notice:charged?t<0?'看到「跑」松开中键':'松开中键！':t<0?'按住中键蓄力':lean?'点中键压线':boost?'继续交替加速':ready?'能量满 · 中键爆发':m.lap&&r.stamina<.25?'慢下来恢复体力':r.foot<0||t-r.last>.76?m.lap?'交替每秒 2 至 3 下':'左右交替加速':m.lap&&r.frequency>3.4?'放慢步频':r.chain>1?'连续 '+r.chain+' 步':'保持节奏'
   keys(i,['左脚',middle,'右脚'],text,t<0||charged||lean||ready?[1]:r.foot>=0?[2-r.foot]:[0,2],boost?1:-1,fuel)
  }
 }
 function boxing(m,players){
  const t=m.time
  set($('dist'),m.scores.join('　:　'))
  set($('timer'),Math.ceil(45-clamp(t/45)*45)+' 秒')
  let msg=t<0?'拳击 · '+Math.ceil(-t):t<.46?'开打！':''
  if(!duo&&t>=0){
   const op=m.people[1],f=m.people[0]
   if(f.counter>t)msg='反击机会！'
   else if(t-m.impact<.35&&m.damage>=3)msg='重击！'
   else if(op.impact>t&&op.dam>=3&&!op.landed)msg='重拳来了！'
   else if(op.blocking)msg='对手防守中'
  }
  announce(msg)
  for(const [i,f] of m.people.entries()){
   card(i,players[i].name,f.hp/12,f.hp<=3)
   if(i&&!duo)continue
   const counter=t<f.counter
   const stick=pads[i].stick.firstChild
   stick.style.transform='translate('+f.dx*72+'%,'+f.dz*72+'%)'
   const range=m.gap>m.reach('Cross')?'靠近对手':m.gap>m.reach('Jab')?'重拳距离':'刺拳距离'
   const help=t<0?(duo?'连按方向快步':'上前进 · 左右绕步'):f.until>t?f.notice:f.blocking?'防守中':f.stamina<.17?'体力不足':counter?'立即反击':range
   keys(i,[counter?'反击':'刺拳','防守',counter?'反击':'重拳'],help,counter?[0,2]:[],f.blocking||f.evade>t?1:-1,f.stamina)
  }
 }
 function court(m,players){
  const a=m.side,st=m.state,bird=m.bird,act=m.active
  const turn=duo?names[a]:a?'对方':'我方'
  set($('dist'),m.scores.join('　:　'));set($('timer'),m.hits?'第 '+m.hits+' 拍':'先得 3 分')
  const human=duo||!a||st==='spike'
  const k=m.keys[duo||!a?a:0]
  const wait=act&&human
  let msg=st==='serve'?(m.moves?names[m.server]+'发球':events[m.kind].title):st==='point'||st==='end'?names[m.pointSide]+'得分！':st==='block'?'拦到了！':st==='set'?turn+(m.quick?'快传':'二传'):bird?turn+(m.high?' · 高球':'接球'):st==='spike'?turn+'扣球':turn+'垫球'
  if(!duo&&k)msg=k.q?k.label:k.when<m.window?'太早了':'太晚了'
  const cue=m.strike,clean=cue?.perfect&&m.time-cue.at<.28&&cleanShot[cue.type]&&(duo||!cue.side)
  if(clean)msg='完美'+cleanShot[cue.type]+'！'
  announce(msg,clean?'power':st==='point'?'side'+m.pointSide:act?'side'+a:'')
  $('timing').hidden=!wait
  if(wait){
   $('zone').style.left=pct(m.window)
   $('sweet').style.left=pct(.635-m.bonus)
   $('sweet').style.width=pct(.21+2*m.bonus)
   $('needle').style.left=pct(m.phase)
   $('timing').classList.toggle('perfect',m.sweet)
  }
  for(const i of [0,1]){
   card(i,players[i].name,m.scores[i]/3)
   if(i&&!duo)continue
   const defense=i!==a,choice=m.keys[i]
   const spike=st==='spike'
   const playing=act&&(!defense||spike)
   const labels=bird?['高远',m.high?'跳杀':'','轻吊']:spike?defense?['拦直','','拦斜']:['直线',m.power?'重扣':'','斜线']:['稳垫','','快攻']
   let detail=st==='point'?m.reason:st==='set'?defense?'准备拦网':m.power?'准备重扣':'准备扣球':st==='serve'?'绿区出手 · 金区完美':st==='block'?'拦网':!playing?'等待回球':choice?choice.q?choice.label:choice.when<m.window?'出手太早':'出手太晚':defense?'猜线路 · 拦网':m.help
   if(playing&&!choice&&m.open)detail=(defense?'拦网':st==='dig'?'垫球':spike?'扣球':'挥拍')+' · '+(m.sweet?'完美区':'现在！')
   keys(i,labels,detail,playing&&!choice&&m.open?[0,1,2]:[],choice?.q?choice.k:-1)
   pads[i].bar.classList.toggle('inactive',!playing&&act)
  }
 }
 function festival(m,players){
  const t=m.time,u=m.local,swim=m.swimming,diving=m.kind==='dive'
  const wait=diving?4.25:5.09
  const summary=u>=wait&&!swim
  // Let a quick soft wipe cover the change of apparatus, including while paused.
  const cut=!swim&&t>5.8&&t<12.2?Math.min(Math.abs(t-6),Math.abs(t-12)):2
  $('deckCut').style.opacity=String(clamp((.2-cut)*8))
  const a=m.sideState[0],msg=swim?'50 米游泳':m.title
  set($('dist'),swim?'50 米':m.scores.join(' : '))
  set($('timer'),swim?Math.max(0,a.finish??t).toFixed(2)+' 秒':(m.round+1)+' / 3')
  let cry=t<0?msg+' · '+Math.ceil(-t):swim?t<.73?'出发！':a.finish?'触壁！':a.surge>0&&!duo?'换气冲刺！':'':summary?(diving?'本跳 ':'本套 ')+m.sideState.map(s=>s.totals[m.round]).join(' : '):msg
  announce(cry,summary?'power':'')
  for(const [i,s] of m.sideState.entries()){
   const c=m.cue(i),r=pads[i].rail,pressed=c&&s.index in s.grades,good=pressed&&s.earned>0
   const result=swim?s.finish?s.finish.toFixed(2)+' 秒':Math.floor(s.dist)+' 米':s.totals[m.round]+' 分'
   card(i,t<0?players[i].name:result,swim?s.dist/50:s.totals[m.round]/(diving?30:40))
   if(i&&!duo)continue
   const row=swim?['左划','换气','右划']:diving?['抱膝',c?.n===2||u>=2.85?'伸直':'起跳','屈体']:m.round===0?['展臂','转体',c?.n===3?'亮相':'燕式']:m.round===1?['预摆',u>=2.8?'落地':'起跳','空翻']:['抛球','接球',u>=2?'转体':'旋球']
   const intro=t<0||!c&&u<1
   const start=swim?'看金区 · 左右左右换气':'白线到金区时按提示键'
   const next=c?.phase>=.455?'现在按':'准备'
   const feedback=s.notice+(s.earned?swim?' · '+s.chain+' 连':' +'+s.earned:'')
   const prompt=s.finish?'触壁 · '+result:summary?'本轮 '+result:pressed||s.until>t&&(!c||c.phase<.29)?feedback:c?next+' · '+c.label:intro?start:diving?'入水':'准备下一拍'
   keys(i,row,prompt,c&&!pressed?[c.k]:[],good?c.k:-1,0)
   r.classList.toggle('idle',!c)
   r.style.setProperty('--sweet',pct(c?.width??.106))
   r.lastChild.style.left=pct(c?.phase||0)
   r.classList.toggle('on',!!c&&Math.abs(c.phase-.72)<=c.width)
  }
 }
 function draw(m,players){
  if(last!==m.serial){
   last=m.serial
   if(['ready','start','point','miss','swish'].includes(m.sound))sound(m.sound)
  }
  for(let i=0;i<2;i++)active[i]=m.activeUntil[i]>m.time?players[i].profile.skill:''
  if(m.festival)festival(m,players)
  else if(m.runners)track(m,players)
  else if(m.kind==='boxer')boxing(m,players)
  else court(m,players)
 }
 return {reset,draw,blink}
}
