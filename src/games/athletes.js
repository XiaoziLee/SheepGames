import guests from '../guests/roster.json' with {type:'json'}
import {traits} from '../guests/traits.js'
// The source descriptions and race results are from 羊羊百科. Heights,
// ratings and bonuses below are game design choices, not canon statistics.
// Measured Idle height of each GLB at the original .86 studio scale.
export const axes=['速度','力量','耐力','技巧','反应']
const roster=[
 ['pleasant','喜羊羊',2.434,100,'轻快',[10,6,6,6,8],'飞驰起跑','100 米、400 米','完美起跑时，起步冲力提高 40%。','族群里跑得最快的羊，曾获 100 米亚军。'],
 ['strong','沸羊羊',2.423,106,'健壮',[7,10,8,5,6],'重拳连发','拳击','重拳少耗 25% 体力，更容易接着出拳。','热爱健身，曾获 110 米跨栏冠军。'],
 ['wolf','灰太狼',2.344,108,'高挑',[6,6,9,7,8],'绝地反击','拳击','成功闪避后打出反击，伤害从 4 点升至 5 点。','勤于钻研技巧，遇到挫折也不轻易认输。'],
 ['mech','机械羊',2.473,105,'结实',[8,6,7,10,5],'精准锁定','羽毛球、排球','挥拍和垫球时，金区由整拍的 26% 扩至 36%。','由芯片操纵，曾获射击冠军。'],
 ['mei','美羊羊',2.428,96,'纤巧',[8,4,5,9,10],'轻盈步法','羽毛球','每次回球累积的疲劳减半，前后场调动更轻松。','擅长体操，曾获女子艺术体操冠军。'],
 ['lazy','懒羊羊',2.299,84,'小巧',[5,5,7,9,10],'巧打网前','羽毛球','在金区轻吊，球到达网前的时间缩短 12%。','曾以睡姿拿下高台跳水金牌，也获过乒乓球男单冠军。'],
 ['warm','暖羊羊',2.498,117,'高大',[4,9,10,6,7],'强力拦网','排球','猜对线路并在金区起跳，连完美重扣也能拦住。','曾在斗角和链球两项比赛中夺冠。'],
 ['elder','慢羊羊',2.282,94,'敦实',[4,5,8,10,9],'提前预判','羽毛球、排球','挥拍和垫球时，绿区提前约十分之一拍开放。','羊村村长，博览群书，擅长发明。'],
 ...guests.map(p=>{
  const [event,how,mods]=traits[p.perk]
  return [p.key,p.name,p.idle,p.height,p.build,p.stats,p.skill,event,how,p.story,p.perk,p.group,mods]
 })
]
export const athletes=Object.fromEntries(roster.map(([key,name,idle,height,build,stats,skill,event,how,story,perk,group='经典阵容',mods])=>{
 const [speed,power,stamina,tech,reflex]=stats.map(v=>v-7)
 return [key,{key,group,perk,name,height,build,stats,skill,event,how,story,
  // Uniform model scale preserves joint proportions and authored props.
  scale:2.39*height/100/idle,
  run:1+speed*.020,drive:1+power*.047,tank:1+stamina*.044,paceTank:1+stamina*.01,
  reach:1+speed*.017,aim:tech*.008,react:reflex*.006,
  launch:key==='pleasant'?1.4:1,heavy:key==='strong'?.75:1,
  counter:key==='wolf'?5:4,fatigue:key==='mei'?.5:1,drop:key==='lazy'?.88:1,
  lock:key==='mech'?.05:0,read:key==='elder'?.09:0,block:key==='warm',...mods
 }]
}))
// A neutral pair keeps the rules usable in isolation, including replays.
const neutral={run:1,drive:1,tank:1,paceTank:1,reach:1,aim:0,react:0,launch:1,heavy:1,counter:4,fatigue:1,drop:1,lock:0,read:0,block:false}
export const neutralPair=[neutral,neutral]
export function trigger(m,i){
 m.activeUntil[i]=m.time+1.06
}

