import {T,V,PI,TAU,random,mesh,box,ball,rod,ring,line,tube,sheet,batch,group,paint,texture,blob} from './kit.js'
const white='#fff9e5',navy='#163550',red='#ee4546',blue='#1464ba',gold='#ffc349'
const satin=c=>paint(c,'satin')
function matPrint(kind,width,depth){
 const bird=kind==='bird',boxing=kind==='boxer'
 const map=texture(1536,boxing?1536:896,(c,w,h)=>{
  const rng=random(693)
  c.save()
  c.scale(w/width,h/depth);c.translate(width/2,depth/2)
  const r=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b)}
  const x=bird?7:8.5,y=bird?3.45:4.25
  r(-width/2,-depth/2,width,depth,boxing?'#165493':bird?'#11598a':'#06999f')
  if(boxing){
   r(-3.19,-3.19,6.38,6.38,'#2f88c5')
   for(let i=-1;i<=1;i+=2){
    r(i*2.88-.31,-3.15,.62,6.3,i<0?red:'#1565c6')
    r(i*2.62-.022,-3.15,.044,6.3,white)
   }
   c.beginPath();c.arc(0,0,2.12,0,TAU);c.fillStyle='#0d62a6';c.fill()
   c.lineWidth=.041;c.strokeStyle='#c3eafb';c.stroke()
   c.fillStyle='#ffe16b';c.beginPath()
   for(let i=0;i<10;i++){
    const t=PI/5*i,l=i%2?.74:1.56
    c.lineTo(Math.sin(t)*l,-Math.cos(t)*l)
   }
   c.closePath();c.fill()
  }else{
   r(-x,-y,x*2,y*2,bird?'#0fa283':'#e99650')
   r(bird?-2.07:-2.85,-y,bird?4.14:5.7,2*y,bird?'#159b88':'#f9b869')
   for(const i of [-1,1]){
    if(bird){
     r(i*6.21-.031,-y,.062,2*y,white)
     r(-x,i*2.9-.031,x*2,.062,white)
     r(i*2.07,-.031,i*(x-2.07),.062,white)
    }
    r((bird?2.07:2.85)*i-.035,-y,.07,2*y,white)
    r(i*x-.038,-y,.076,2*y,white);r(-x,i*y-.038,2*x,.076,white)
    r(-.039,-y,.078,2*y,white)
    // Two woven sideline marks.
    c.save();c.translate(0,(y+.71)*i);if(i<0)c.rotate(PI)
    c.scale(.012,.012);c.font='italic 900 52px Arial';c.textAlign='center'
    c.fillStyle=white;c.fillText('SKY   CUP',0,16)
    for(const s of [-1,1])for(let k=0;k<3;k++)r(s*(159+23*k),-17,s*11,31,gold)
    c.restore()
   }
  }
  c.restore()
  for(let k=0;k<82000;k++){
   c.fillStyle=k%2?'#ffffdf18':'#122a5310'
   c.fillRect(rng()*w,rng()*h,rng()*3+.5,1.3)
  }
  for(let k=0;k<h;k+=4){c.fillStyle='#e6efef0a';c.fillRect(0,k,w,1)}
 })
 return new T.MeshStandardMaterial({map,roughness:.75})
}
function fence(scene,boxing,teamColors){
 for(let s of [-1,1]){
  const x=boxing?0:s*4.75,z=boxing?-5.1:-6.05
  const a=group(scene,boxing?s*3.33:x,.45,z)
  const span=boxing?6.54:9.45
  box(a,navy,0,0,0,span,.88,.33,.07)
  const map=texture(1024,96,c=>{
   c.fillStyle=teamColors?s<0?blue:red:s<0?red:blue;c.fillRect(0,0,1024,96)
   c.font='italic 900 55px Arial';c.textAlign='center';c.fillStyle=white
   for(const x of [190,832])c.fillText('SKY CUP',x,67)
   for(let j=-2;j<=2;j++){
    c.fillStyle=j===0?gold:white;c.beginPath()
    const x=495+j*43
    c.moveTo(x,23);c.lineTo(x+20,23);c.lineTo(x+35,48);c.lineTo(x+20,73);c.lineTo(x,73);c.lineTo(x+15,48);c.fill()
   }
  })
  sheet(a,new T.MeshLambertMaterial({map}),0,0,.177,span-.09,.79)
 }
}
function court(parent,bird,sizes){
 const z=bird?3.64:4.38,y=bird?(sizes?.badmintonNet??2.07):(sizes?.volleyNet??2.65)
 // Cords have a shallow catenary. White bindings follow the same edge.
 const points=height=>Array.from({length:13},(_,i)=>[0,height+.075*((i-6)/6)**2,z*(i-6)/6])
 for(const s of [-1,1]){
  const post=group(parent,0,0,s*z)
  box(post,navy,0,.085,.19*s,.48,.17,.77,.055)
  rod(post,white,0,y*.51,0,.06,.072,y*1.02)
  rod(post,s>0?blue:red,0,.65,0,.12,.133,1.26,22)
  for(const h of [.25,1.1])rod(post,white,0,h,0,.137,.136,.06)
  rod(post,gold,0,y+.09,0,.085,.087,.19)
  ball(post,white,0,y+.183,0,.086)
  if(!bird){
   rod(post,white,0,y+.52,-s*.16,.024,.024,1.13)
   for(let i=0;i<5;i++)rod(post,red,0,y+.188+i*.2,-s*.16,.026,.026,.105)
  }
 }
 const bottom=y-(bird?.78:.98),meshColor=bird?'#163e53':'#1c4164'
 for(let i=1;i<6;i++)tube(parent,meshColor,points(bottom+(y-bottom)*i/6),.009,12,4)
 for(let i=-24;i<=24;i++){
  const d=z*i/24,h=.075*(i/24)**2
  line(parent,meshColor,[0,bottom+h,d],[0,y+h,d],.009,.009,4)
 }
 tube(parent,white,points(y),.044,24,8)
 tube(parent,white,points(bottom),.019,24,8)
}
function boxingRing(parent,teamColors){
 // Independent rail sections let a shoulder camera cross the ropes without
 // hiding a jab. Keep the shared side view for two local players.
 const sides=[]
 function side(x,z){
  const g=group(parent)
  sides.push({g,x,z});return g
 }
 for(const s of [-1,1]){
  const col=teamColors?s<0?blue:red:s<0?red:blue
  for(const z of [-2.98,2.98]){
   const post=group(side(s,Math.sign(z)),3.05*s,0,z)
   rod(post,navy,0,.84,0,.089,.111,1.8)
   ball(post,gold,0,1.74,0,.114)
   box(post,satin(col),-s*.072,.965,0,.33,1.51,.37,.107,3)
   for(let j=0;j<2;j++)box(post,white,-s*.072,.492+j*.935,0,.344,.09,.38,.041)
  }
  const end=side(s,0),long=side(0,s)
  for(let i=0;i<3;i++){
   const h=.46+i*.49
   line(end,[blue,white,red][i],[s*3.05,h,-3],[s*3.05,h,3],.035)
   line(long,[blue,white,red][i],[-3.05,h,s*3],[3.05,h,s*3],.035)
  }
  for(let j=-1;j<=1;j++)line(end,white,[s*3.05,.42,j*1.37],[s*3.05,1.48,j*1.37],.032)
 }
 line(parent,'#163f66',[-3.05,-.11,3.39],[3.05,-.11,3.39],.047)
 const ghost=group(parent)
 const front=new T.MeshStandardMaterial({color:white,transparent:true,opacity:.14,depthWrite:false})
 for(let i=0;i<3;i++)line(ghost,front,[-3.05,.46+i*.49,3],[3.05,.46+i*.49,3],.026)
 for(const {g} of sides)batch(g,true)
 function update(eye){
  ghost.visible=!eye
  const sx=eye?eye.x/parent.scale.x:0,sz=eye?eye.z/parent.scale.z:0
  for(const {g,x,z} of sides)g.visible=eye?sx*x<3.04&&sz*z<2.99:!!x||z!==1
 }
 update(null)
 return update
}
function volante(g){
 ball(g,white,0,-.114,0,.127,.139,.127,20)
 rod(g,'#213344',0,-.046,0,.133,.132,.076,18)
 for(let k=0;k<12;k++){
  const part=group(g);part.rotation.y=k*TAU/12
  line(part,white,[.108,-.018,0],[.227,.346,0],.015)
  const q=ball(part,k%2?white:'#e2f4fd',.196,.254,0,.022,.144,.073,10)
  q.rotation.z=-.34;q.rotation.x=.18
 }
 for(const [h,r] of [[.067,.142],[.14,.168]])ring(g,white,0,h,0,r,.012,20).rotation.x=PI/2
}
function volleyball(g){
 const map=texture(768,384,(c,w,h)=>{
  c.fillStyle=white;c.fillRect(0,0,w,h)
  for(let k=-2;k<13;k++){
   c.beginPath()
   for(let i=0;i<=72;i++)c.lineTo(k*64+72*Math.sin(i*PI/72),i*h/72)
   c.lineWidth=64;c.strokeStyle=[white,'#1258bc','#ffbe1c'][(k+3)%3];c.stroke()
   c.lineWidth=2;c.strokeStyle='#232d5f36';c.stroke()
  }
 })
 ball(g,new T.MeshStandardMaterial({map,roughness:.57}),0,0,0,.313,.313,.313,32)
}
export function handProps(player,kind,color){
 const props=[]
 for(const {s,elbow} of player.joints){
  if(kind==='bird'&&s!==(player.team?1:-1))continue
  const hand=group(elbow,0,-.26,0)
  if(kind==='bird'){
   // Racket head & crossed strings share one local frame.
   rod(hand,navy,0,-.04,0,.052,.044,.45)
   for(let k=0;k<7;k++)rod(hand,white,0,-.19+k*.047,0,.053,.053,.012)
   rod(hand,white,0,-.475,0,.022,.024,.48)
   rod(hand,color,0,-.25,0,.046,.027,.13)
   const hoop=group(hand,0,-1.09,0)
   hoop.rotation.y=.93
   ring(hoop,satin(color),0,0,0,.363,.032).scale.y=1.26
   ring(hoop,white,0,0,0,.331,.011).scale.y=1.26
   for(let k=-4;k<=4;k++){
    const x=.069*k,h=Math.sqrt(.341**2-x*x)
    line(hoop,white,[x,-h*1.26,0],[x,h*1.26,0],.008,.008,4)
    line(hoop,white,[-h,x*1.26,0],[h,x*1.26,0],.008,.008,4)
   }
  }else{
   ball(hand,satin(color),0,-.118,0,.226,.249,.236,28)
   rod(hand,white,0,.053,0,.163,.181,.119,22)
   rod(hand,navy,0,.074,0,.165,.169,.036)
   ball(hand,satin(color),-s*.151,-.078,.11,.112,.162,.125,18)
  }
  batch(hand,true,true);props.push(hand)
 }
 return props
}
export function ground(scene,kind,finish,sizes){
 const boxing=kind==='boxer',bird=kind==='bird'
 const height=boxing?(sizes?.ringHeight??.768):(sizes?.ballFloor??.24)
 const root=group(scene,0,height,0),base=group(root)
 const w=boxing?6.8:bird?17.6:20.6,d=boxing?6.8:bird?9.65:11.34
 box(base,navy,0,-height*.5,0,w,height-.03,d,.095)
 box(base,boxing?blue:'#efc881',0,-.067,0,w,.114,d,.042)
 const floor=sheet(base,(finish??matPrint)(kind,w,d),0,.003,0,w-.04,d-.04,true)
 floor.receiveShadow=true
 if(!boxing)court(base,bird,sizes)
 fence(base,boxing,!!finish)
 batch(base,true,true)
 const ropes=boxing?boxingRing(base,!!finish):null
 if(boxing&&sizes){
  const factor=sizes.ring/6.8
  base.scale.set(factor,1,factor)
  const platform=group(root)
  box(platform,'#102d4e',0,-height+.061,0,14.75,.124,13.84,.06)
  for(const s of [-1,1]){
   const team=s<0?blue:red
   box(platform,team,s*5.98,-height+.133,0,2.62,.021,13.55)
   box(platform,gold,s*4.78,-height+.151,0,.056,.028,13.49)
   for(let j=0;j<3;j++){
    box(platform,navy,s*(5.38-.264*j),-height+.24+.21*j,1.67,1.46-.52*j,.205,2.21,.044)
    box(platform,'#b0cee0',s*(5.38-.264*j),-height+.349+.21*j,1.67,1.46-.52*j,.04,2.21)
   }
   box(platform,team,s*sizes.ring/4,-.43,sizes.ring*.5+.01,sizes.ring*.49,.59,.046,.016)
   box(platform,gold,0,-.107,s*sizes.ring*.5,sizes.ring-.19,.078,.065)
  }
  batch(platform,true,true)
 }
 const obj=group(root),ballShadow=blob(root,0,0,.87,.68,.37,.015)
 if(!boxing){if(bird)volante(obj);else volleyball(obj);batch(obj,true)}
 const landing=group(root)
 for(const [r,t,col] of [[.64,.048,'#fffede'],[.52,.075,'#ffce42']])
  ring(landing,paint(col,'lit'),0,.024,0,r,t,38).rotation.x=PI/2
 landing.scale.y=.14
 const flash=group(root)
 for(let i=0;i<10;i++){
  const p=group(flash);p.rotation.z=i*TAU/10
  rod(p,paint(i%2?gold:white,'lit'),0,.51,0,.008,.066,.33,6)
 }
 batch(flash)
 return {root,height,obj,ballShadow,landing,flash,ropes}
}
