import {T,group,paint,ball,box,rod,line,tube,ring,batch,sheet,mesh,texture,random,V,PI,TAU,blob} from '../kit.js'
import {meadowStage} from './meadow.js'
import {meadow,venuePaint} from './theme.js'

export const team=['#0988de','#ec4060'],trims=['#54f1ff','#ffb184']
const white='#fffafa',navy='#143560',honey='#ffbe27',gold=paint('#ffb11e','satin')
function arc(p,r,y,a,b,color,width,z=0){
 const pts=[]
 for(let i=0;i<=40;i++){
  const theta=a+(b-a)*i/40
  pts.push([Math.cos(theta)*r,y,z+Math.sin(theta)*r])
 }
 tube(p,color,pts,width,54,7)
}
function plinth(p,x,z,i){
 const g=group(p,x,0,z)
 rod(g,navy,0,-.206,0,1.26,1.23,.26,96)
 rod(g,paint(team[i],'satin'),0,-.131,0,1.27,1.28,.18,96)
 rod(g,paint(trims[i],'lit'),0,-.071,0,1.282,1.284,.037,96)
 rod(g,paint(white,'satin'),0,-.002,0,1.236,1.269,.063,96)
 rod(g,i?'#ffe2d9':'#daf9ff',0,.027,0,1.065,1.065,.011,96)
 for(const [r,s,c] of [[1.02,.011,team[i]],[1.219,.021,team[i]],[1.138,.013,gold]]){
  const a=ring(g,c,0,.031,0,r,s,96);a.rotation.x=-PI*.5
 }
 for(let k=0;k<32;k++){
  const a=TAU*k/32
  box(g,team[i],1.147*Math.sin(a),.032,1.147*Math.cos(a),k%4?.019:.091,.009,.082).rotation.y=a
 }
 blob(g,0,0,3.9,3.7,.71,-.223)
}
function banner(p,x,y,z,w,c){
 const g=group(p,x,y,z)
 const pts=[]
 for(let i=-5;i<=5;i++)pts.push([i*w/10,.86*i*i/25,0])
 tube(g,white,pts,.035,26,6)
 for(let i=-5;i<=5;i++){
  const flag=group(g,i*w/11,.86*i*i/30-.27,0)
  flag.rotation.z=i*.065
  const o=rod(flag,paint([honey,c,white,'#1ccaa8','#ff735e'][(i+5)%5],'satin'),0,-.04,0,w*.052,0,.69,3)
  o.rotation.y=-PI/3
 }
}
function cloud(p,x,y,z,k){
 const g=group(p,x,y,z);g.scale.setScalar(k)
 for(const [a,b,r] of [[-2,0,1],[0,.6,1.54],[1.6,.44,1.1],[2.6,-.15,.79],[.1,-.24,1.1]]){
  ball(g,paint('#fffdf8','lit'),a,b,0,r*1.22,r,r,12)
 }
}
function garden(p,R,x,y,z,s){
 const g=group(p,x,y,z);g.scale.setScalar(s)
 rod(g,'#9e593f',0,.63,0,.17,.24,1.35,8)
 ball(g,paint('#0f9a75','soft'),0,1.65,0,.95,1.13,.91,12)
 for(let j=0;j<6;j++){
  const a=j*2.4
  ball(g,['#31c074','#89d237','#bde635'][j%3],Math.sin(a)*.58,1.69+.75*R(),Math.cos(a)*.58,.69,.78,.66,12)
 }
}
function horizon(p){
 const R=random(81276)
 for(let j=0;j<32;j++){
  const a=TAU*j/32
  const g=group(p,Math.sin(a)*63,0,Math.cos(a)*63)
  g.rotation.y=a+PI
  const h=5+R()*13
  ball(g,j%2?'#44baa3':'#449bc4',0,-5,-4,17,9+h,13,14)
  if(j%2===0)cloud(g,4,12+R()*11,-26,1.3+R())
  ball(g,'#71cf63',0,-6,9,14,10+R()*5,6,12)
  for(let k=-1;k<=1;k++)garden(g,R,k*3.8,.4,17+R()*5,1.3+R()*1.4)
 }
 // Cheering stands with striped eaves, trusses and strings of pennants.
 for(const [side,x,z,w] of [[0,0,-16,12],[1,0,16,12],[2,-34,0,7],[3,34,0,7]]){
  const g=group(p,x,0,z)
  g.rotation.y=[0,PI,PI/2,-PI/2][side]
  for(let row=0;row<4;row++){
   const y=1.14+row*.83,d=-row*.98
   box(g,row%2?'#b7d8f8':'#8dc8ef',0,y*.5-.19,d,w*6,y,1.27)
   for(let k=0;k<w*6;k++){
    const px=k-w*3+.5,py=y+.31+R()*.19
    if(k%12===6||R()<.1)continue
    const coat=R()<.12?'#52537c':R()<.26?'#ffe2bd':'#fff8e7'
    ball(g,coat,px,py,d,.45,.454,.438,8)
    ball(g,coat==='#52537c'?'#a591b3':k%3?'#fbb171':'#ba7857',px,py-.048,d+.223,.33,.299,.242,8)
    for(const s of [-1,1]){
     ball(g,navy,px+s*.135,py-.066,d+.447,.046,.061,.046,6)
     ball(g,'#9d6545',px+s*.326,py+.256,d,.082,.177,.079,6).rotation.z=-s*.63
    }
    box(g,[team[0],team[1],'#fcbb2f','#04c88f'][k%4],px,py-.417,d+.098,.49,.23,.39)
   }
  }
  for(let j=-3;j<=3;j++){
   const px=j*w
   box(g,white,px-.05,1.82,-1.8,.73,.32,5.1).rotation.x=.69
   line(g,white,[px,0,-5],[px,6.65,-4],.12,.1)
   line(g,white,[px,4.5,-4.33],[px,6.68,-.9],.09)
   if(j!==3){
    const col=j%2?'#0ca5cd':'#0870b6'
    box(g,col,px+w/2,6.41,-3.32,w,.44,4.84,.11).rotation.x=-.12
    box(g,white,px+w/2,6.74,-.91,w,.24,.3,.07)
    banner(g,px+w/2,5.12,-.63,w,team[side%2])
   }
  }
  box(g,navy,0,.32,1.26,w*6,1.54,.41)
  box(g,'#efffff',0,1.09,1.24,w*6,.138,.52)
  box(g,'#5ddfe1',0,.95,1.48,w*6,.106,.068)
  for(let j=-9;j<=9;j++){
   for(let k=0;k<3;k++){
    const o=box(g,k===0?honey:k===1?'#f5ffff':'#10c8de',j*4+k*.52,.55,1.48,.33,.56,.057)
    o.rotation.z=-.51
   }
  }
 }
}
// The home lens sees a miniature sunlit festival, at enough distance to
// separate the silhouettes even on a very narrow display.
function frontGarden(g){
 const R=random(352)
 for(let j=-4;j<=4;j++){
  const h=R()*5
  ball(g,j%2?'#63cbbb':'#3cb5be',j*11,-6,-31,14,9+h,12)
  cloud(g,j*10,4.77+4*R(),-29,1.17+R())
  ball(g,j%2?'#80cf4f':'#afe051',j*8,-5,-17,10,6+R()*1.9,9)
 }
 for(let j=-12;j<=12;j++)garden(g,R,j*2,-1.5,-9+R()*2,1+R()*.55)
 for(const x of [-10.1,10.1]){
  const t=group(g,x,0,-3)
  rod(t,'#fff4cd',0,2.01,0,1.52,1.78,5.03,48)
  for(let i=0;i<3;i++){
   rod(t,[team[x>0?1:0],white,honey][i],0,4.1+.31*i,0,1.76,1.76,.35,48)
  }
  rod(t,team[x>0?1:0],0,6.36,0,.32,2.18,3.08,48)
  ball(t,gold,0,7.97,0,.32)
  for(const side of [-1,1]){
   box(t,'#0f749e',side*.56,2.76,1.5,.43,1.4,.18,.084)
   ball(t,'#0f749e',side*.56,3.46,1.5,.22,.31,.11)
  }
 }
 // Arched garlands, friendly round shrubs and a shell of puffy clouds.
 for(const x of [-5.72,5.72]){
  banner(g,x,4.75,-.2,11.44,'#08a0d4')
  ball(g,white,x,1.13,-1,2.54,1.12,1.64)
  for(let j=0;j<5;j++)ball(g,j%2?'#a5df56':'#3ec770',x+j-2,.33,.05,.93,.64+R()*.77,1.11)
 }
 box(g,'#04a9c6',0,-.92,3.2,70,2.3,.61,.12)
 box(g,honey,0,-.1,3.52,70,.082,.1)
 box(g,white,0,.28,3.23,70,.25,.7,.094)
 for(let j=-12;j<=12;j++)ball(g,j%3===1?'#fff8c1':'#ffffff',j*.77,-.31,3.55,.141,.141,.043,12)
}
function floating(g,x,y,z,col,k){
 const f=group(g,x,y,z)
 f.scale.setScalar(k)
 const mat=paint(col,'satin')
 ball(f,mat,0,0,0,.57,.72,.57,28);rod(f,mat,0,-.73,0,.021,.11,.14)
 tube(f,white,[[0,-.8,0],[.14,-1.29,.05],[-.085,-1.84,0]],.009,8,4)
 ball(f,paint(white,'lit'),-.282,.29,.412,.071,.141,.042,12).rotation.z=-.6
 f.userData.base=y
 return f
}
export function pavilion(scene,env,twilight){
 const hillside=meadowStage(scene,env,twilight)
 const home=group(scene),garden=group(env),live=group(env)
 const stage=group(home),back=group(garden)
 frontGarden(back);batch(back)
 const floats=[[-4.46,2.39,6.22,'#ff566a',.83],[-4.49,3.31,6.11,honey,.61],[4.68,2.57,6.13,'#0caee9',.91],[5.57,2.21,6.5,'#ffb71c',.58],[-2.47,3.86,-3,'#4bb7fa',.85],[1.61,4.21,-1,'#ff6271',.66]].map(args=>floating(garden,...args))
 box(stage,'#3cbbcd',0,-.575,14.33,100,.602,24)
 for(const [r,col] of [[7.72,'#8bebe6'],[6.91,white],[6.47,honey],[6.31,'#78deda'],[5.35,'#2fbdc5']]){
  rod(stage,col,0,-.38+(8-r)*.009,11.45,r,r,.232,128)
 }
 for(const a of [0,PI])arc(stage,4.54,-.221,a+.19,a+PI-.19,white,.042,11.45)
 for(let j=0;j<88;j++){
  const a=TAU*j/88
  box(stage,j%4?white:honey,5.78*Math.cos(a),-.24,11.45+5.78*Math.sin(a),.214,.04,.063).rotation.y=-a
 }
 batch(stage,false,true)
 const disks=group(home)
 const stands=[0,1].map(i=>{
  const g=group(disks);plinth(g,0,11.45,i);batch(g,false,true)
  return g
 })
 let built=false
 const confetti=group(home)
 for(let j=0;j<69;j++){
  const o=box(confetti,paint([honey,'#fa4c60','#69eeff',white][j%4],'lit'),0,0,0,.086,.046,.012)
  o.position.set(Math.sin(j*61.27)*6,j%7,3+(j%9)*.6)
 }
 return {home,live,disks,update(t,active,front,training,gap){
  hillside(t,front&&meadow.value===1,training,gap)
  live.visible=active;home.visible=front&&!meadow.value
  garden.visible=home.visible&&training
  if(active&&!built){horizon(live);batch(live);venuePaint(live);built=true}
  if(!home.visible)return
  disks.visible=confetti.visible=!training
  stands[0].position.x=-gap;stands[1].position.x=gap
  stage.scale.z=training?1:.36
  stage.position.z=11.45*(1-stage.scale.z)
  floats.forEach((f,j)=>{f.position.y=f.userData.base+.21*Math.sin(t*.94+j);f.rotation.z=Math.cos(t*.68+j)*.17})
  confetti.children.forEach((f,i)=>{
   f.position.y=5.5-(i*.437+t*(.31+.23*(i%3)))%6;f.rotation.set(i+t*2.5,i*.7+t,Math.cos(i+2*t))
  })
 }}
}

