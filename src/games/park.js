import {T,PI,TAU,group,mesh,ball,box,ring,rod,line,paint,texture,sheet,batch,random} from '../kit.js'
import {ranges,windmill,wildflowers} from './meadow.js'
import {gates,gateRadius,stones,stars,lawn,slope} from './trail.js'
import {venuePaint} from './theme.js'
const {abs,min,sin,cos,hypot}=Math
const ivory='#fff2ca',wood='#875c39',honey='#f8bd48',reed='#386558'
const road=(x,z)=>{
 const r=hypot(x,z)
 const stripe=min(abs(x),abs(z),abs(x-z)*.707,abs(x+z)*.707)
 return min(stripe-1.16,abs(r-23.2)-.97,r-4.1)+.085*sin(x*3.3+z*1.9)
}
function pasture(parent){
 const g=new T.PlaneGeometry(91,91,228,228).rotateX(-PI/2),p=g.attributes.position
 const colors=[],rand=random(32302)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),v=road(x,z)
  p.setY(i,lawn(x,z))
  const hue=.44+.22*sin(.71*x+.26*z)+.14*sin(.88*z)+.18*rand()
  const grass=new T.Color('#639e59').lerp(new T.Color('#b1cb61'),hue)
  const sand=new T.Color('#d9b47b').lerp(new T.Color('#ffe4a4'),.38+.21*cos(v*3)+.15*rand())
  sand.lerp(grass,slope(-.27,.3,v)).toArray(colors,3*i)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 mesh(parent,g,new T.MeshLambertMaterial({vertexColors:true})).receiveShadow=true
 const plaza=group(parent)
 function circle(radius,thick,col,x=0,z=0,y=.023){
  ring(plaza,col,x,y,z,radius,thick,72).rotation.x=-PI/2
 }
 circle(3.67,.083,reed);circle(3.44,.036,ivory);circle(2.08,.026,wood)
 for(const [i,g] of gates.entries()){
  const s=sin(g.angle),c=cos(g.angle)
  circle(2.21,.077,g.color,g.x,g.z,.046)
  circle(1.96,.032,ivory,g.x,g.z)
  const spoke=group(plaza);spoke.rotation.y=-g.angle
  for(const sign of [-1,1]){
   line(spoke,i%2?wood:reed,[sign*.37,.022,-2.24],[0,.022,-3.16],.04,.08,6)
   for(let j=0;j<2;j++)line(spoke,g.color,[sign*.53,.021,-25.34-j*.37],[0,.021,-25.72-j*.37],.05,.07)
  }
  box(plaza,ivory,3.61*s,.045,-3.61*c,.22,.11,.22).rotation.y=PI/4-g.angle
 }
 batch(plaza,false,true)
}
function skyline(parent){
 const rand=random(915),hills=group(parent),spinners=[]
 for(let i=0;i<112;i++){
  const a=i*TAU/112,r=48+rand()*14,x=r*sin(a),z=-r*cos(a)
  const h=1.2+rand()*4.2
  ball(hills,i%2?'#639662':'#94b95f',x,-2.3,z,10,h+2.7,10,10)
  for(let k=0;k<3;k++){
   const f=1.4+rand()*2.5
   const u=x+rand()*7-3.5,v=z+rand()*5-2.5
   rod(hills,k===1?'#32654c':'#4c8265',u,h+f*.22,v,0,f*.47,f*1.72,6)
  }
 }
 for(let i=0;i<8;i++){
  const a=(i+.5)*PI/4,r=i%2?36:39
  if(i%2===1||!i){
   const tower=group(parent,r*sin(a),0,-r*cos(a))
   tower.rotation.y=-a+.43
   spinners.push(windmill(tower,0,0,2.1+rand()*.78))
   batch(tower)
  }
  for(const sign of [-1,1])for(let j=0;j<4;j++){
   const u=a+sign*(.075+rand()*.1),v=33+rand()*7
   const b=group(hills,v*sin(u),0,-v*cos(u))
   const s=.86+rand()*.76
   b.scale.setScalar(s)
   rod(b,wood,0,1.3,0,.17,.32,2.7,7)
   for(let k=0;k<3;k++){
    const c=['#488858','#78a34f','#b1be55'][k]
    ball(b,c,cos(2*k),2.52+k*.65,sin(2*k),1.65,1.6,1.69,9)
   }
  }
 }
 for(let i=0;i<128;i++){
  const a=i*TAU/128
  if(i%16<2||i%16>14)continue
  const x=31*sin(a),z=-31*cos(a)
  box(hills,wood,x,.51,z,.22,1.08,.22).rotation.y=-a
  if(i%16===14)continue
  for(const y of [.37,.83])line(hills,y>.5?ivory:wood,[x,y,z],[31*sin(a+TAU/128),y,-31*cos(a+TAU/128)],.085,.085,5)
 }
 batch(hills)
 return spinners
}
// Each entrance frames its event. Centre the banners above the runner's
// head and keep the stands and sporting equipment beyond the walkable edge.
function venue(parent,g){
 const pavilion=group(parent,g.x,0,g.z)
 pavilion.rotation.y=-g.angle
 const arch=group(pavilion,0,0,-3.9),c=g.color
 for(const side of [-1,1]){
  const x=side*3.6
  rod(arch,'#655344',x,2.42,0,.159,.245,4.84,9)
  rod(arch,'#ac9a7e',x,.47,0,.38,.57,.98,8)
  rod(arch,ivory,x,3.29,0,.19,.21,.18,9)
  rod(arch,honey,x,4.87,0,.25,.32,.24,8)
  ball(arch,honey,x,5.26,0,.22,.36,.22,10)
  line(arch,wood,[x,2.95,0],[x*.59,4.48,0],.118,.119)
  box(arch,wood,x*1.21,4.46,0,1.62,.135,.135)
  box(arch,c,x*1.21,3.25,0,1.06,2.45,.057)
  box(arch,ivory,x*1.21,2.31,.041,1.05,.137,.047)
  box(arch,honey,x*1.21,3.45,.046,.4,.4,.044).rotation.z=PI/4
 }
 box(arch,wood,0,4.54,0,7.81,.34,.35)
 box(arch,honey,0,4.35,.215,5.95,1.74,.22,.11)
 const label=texture(640,168,(ctx,w,h)=>{
  ctx.fillStyle=c;ctx.fillRect(0,0,w,h)
  ctx.strokeStyle=ivory;ctx.lineWidth=2;ctx.strokeRect(8,8,w-16,h-16)
  ctx.fillStyle=ivory;ctx.font='900 102px Meadow,"PingFang SC",sans-serif'
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillText(g.label,w/2,h*.524)
  for(const x of [61,w-61]){
   ctx.save();ctx.translate(x,h/2);ctx.rotate(PI/4)
   ctx.fillStyle=honey;ctx.fillRect(-15,-15,30,30);ctx.restore()
  }
 })
 sheet(arch,new T.MeshBasicMaterial({map:label,toneMapped:false}),0,4.35,.34,5.76,1.53)
 const court=group(arch,0,0,-5.6)
 for(let i=0;i<5;i++){
  const y=i*.69
  box(court,i%2?ivory:c,0,y,-5.5-i*.72,15.9,1.18,.74)
  for(let j=-12;j<=12;j++)box(court,(i+j)%4?c:honey,j*.59,y+.68,-5.5-i*.72,.48,.24,.43)
 }
 for(const side of [-1,1]){
  const x=side*6.3
  rod(court,wood,x,3.22,-7.4,.084,.12,6.46,8)
  box(court,c,x-.73,5.86,-7.4,1.47,.95,.065)
  box(court,honey,x-1.28,5.86,-7.36,.139,.95,.05)
 }
 const key=g.kind
 if(key==='sprint'||key==='lap'){
  if(key==='sprint'){
   box(court,c,0,.02,0,13,.14,8)
   for(let i=-3;i<=3;i++)box(court,ivory,i*2,.102,0,.083,.025,8)
   for(let i=-5;i<=5;i++)box(court,i%2?ivory:reed,i,.1,2,1,.044,.53)
  }else{
   rod(court,c,0,.045,0,4.6,4.6,.11,48).scale.x=1.63
   rod(court,'#739d55',0,.11,0,2.1,2.1,.08,48).scale.x=1.63
   for(let i=0;i<4;i++){
    const r=ring(court,ivory,0,.14,0,2.12+i*.816,.032,48)
    r.rotation.x=-PI/2;r.scale.x=1.63
   }
  }
 }else if(key==='swim'||key==='dive'){
  box(court,ivory,0,.1,0,13,.27,8.65)
  box(court,'#30cbe1',0,.218,0,12.64,.08,8.21)
  if(key==='swim'){
   for(let i=-2;i<=2;i++){
    for(let j=-3;j<=3;j++)box(court,j%2?ivory:honey,i*2.7,.32,j*1.1,.11,.13,1.09)
    if(i!==2)box(court,c,i*2.7+1.35,.42,3.8,.94,.39,.64)
   }
  }else{
   for(let j=0;j<3;j++){
    const h=2+j*1.5,x=j*3-3
    box(court,ivory,x,h/2,-2.8,.83,h,.86)
    box(court,c,x,h,-1.3,1.26,.27,4.34)
   }
  }
 }else if(key==='boxer'){
  box(court,c,0,.44,0,7.4,.91,7.4)
  box(court,'#498fba',0,.95,0,7.34,.18,7.34)
  for(const x of [-3.4,3.4])for(const z of [-3.4,3.4]){
   rod(court,x*z>0?c:'#2560a8',x,1.83,z,.183,.2,2.16)
   for(let j=0;j<3;j++){
    const y=1.34+j*.57
    if(x>0)line(court,j===1?c:ivory,[-x,y,z],[x,y,z],.068)
    if(z>0)line(court,j===1?c:ivory,[x,y,-z],[x,y,z],.068)
   }
  }
 }else if(key==='gym'){
  box(court,c,0,.13,0,12,.28,8)
  for(const x of [-3.2,3.2]){
   box(court,ivory,x,1,0,.26,1.87,.35)
   ring(court,honey,x,2.69,-2.7,1.4,.078)
  }
  box(court,'#e79c58',0,2,0,9,.35,.52)
 }else{
  box(court,key==='bird'?c:'#dd8742',0,.055,0,13,.126,8)
  for(const x of [-5.5,5.5]){
   box(court,ivory,x,.13,0,.087,.025,7.82)
   rod(court,ivory,x,1.41,0,.09,.09,2.82)
  }
  for(let i=-11;i<=11;i++)box(court,reed,i*.49,2.12,0,.042,1.23,.035)
  for(let j=0;j<=4;j++)box(court,j===4?ivory:reed,0,1.51+j*.31,0,11,j===4?.11:.043,.06)
 }
 batch(arch,true)
 return arch
}
function cairns(parent){
 const ledges=group(parent)
 for(const s of stones){
  const {x,z,top,radius:r}=s
  rod(ledges,'#978b73',x,top*.5-.35,z,r*.954,r*1.05,top+.57,12)
  rod(ledges,'#ddc898',x,top-.202,z,r*.99,r*.959,.197,12)
  rod(ledges,s.star===null?'#adc35b':'#a0b953',x,top-.067,z,r*.98,r,.134,12)
  if(s.star!==null)ring(ledges,ivory,x,top+.024,z,.77,.037,30).rotation.x=-PI/2
 }
 batch(ledges,true)
 const stamp=new T.Shape()
 for(let i=0;i<10;i++){
  const a=i*PI/5,r=i%2?.277:.553
  stamp[i?'lineTo':'moveTo'](sin(a)*r,cos(a)*r)
 }
 stamp.closePath()
 const gem=new T.ExtrudeGeometry(stamp,{depth:.12,bevelThickness:.06,bevelSize:.046,bevelSegments:2})
 return stars.map(s=>{
  const star=group(parent,s.x,s.top,s.z)
  mesh(star,gem,paint('#ffb720','satin'),0,0,-.06)
  ring(star,paint('#ffe67d','lit'),0,0,0,.79,.027)
  for(let k=0;k<4;k++)ball(star,ivory,sin(k*PI/2)*.79,cos(k*PI/2)*.79,0,.066)
  batch(star)
  return star
 })
}
function gusts(parent){
 const dust=Array.from({length:9},(_,i)=>{
  const g=group(parent)
  for(let j=0;j<7;j++)ball(g,paint(j%2?'#fff0bc':'#fadc8d','lit'),0,0,0,.1,.1,.1,7)
  g.visible=false
  return g
 })
 let pointer=0
 function burst(p,type,t){
  const q=dust[pointer++%dust.length]
  q.position.set(p.x,p.y+.08,p.z)
  q.visible=true
  q.userData={type,t}
  q.rotation.y=p.angle+t*1.77
 }
 function update(t){
  for(const g of dust)if(g.visible){
   const {type,t:begin}=g.userData,step=type==='step',star=type==='star'
   const u=(t-begin)/(step?.23:star?.64:.36)
   if(u>=1){g.visible=false;continue}
   for(const [j,b] of g.children.entries()){
    b.visible=!step||j<3
    const a=TAU*j/(step?3:7),r=(.23+Math.sqrt(u))*(step?.42:1.15)
    b.position.set(sin(a)*r,(star?1.85:.41)*sin(PI*u)+.06*(j%3)+(star?1:0),cos(a)*r)
    b.scale.setScalar((step?.085:.158)*(1-u))
    if(type==='spin'||star)b.scale.y*=2.8
   }
  }
 }
 return {burst,update}
}
export function park(scene,twilight){
 const root=group(scene),wind={value:0}
 root.name='Festival park'
 const ridge=ranges(root,twilight)
 ridge.scale.set(2.15,2.89,2.15);ridge.position.z=-11.45*2.15
 pasture(root)
 const mills=skyline(root)
 wildflowers(root,wind,twilight,{road,lawn})
 const arches=gates.map(g=>venue(root,g))
 const prizes=cairns(root),fx=gusts(root)
 const pointer=mesh(root,new T.OctahedronGeometry(.36),paint('#ffcb3e','lit'))
 pointer.scale.y=1.5
 venuePaint(root)
 function update(p,t,camera,goal){
  wind.value=t
  for(const wheel of mills)wheel.rotation.z=t*.46
  for(const [i,o] of prizes.entries()){
   o.visible=!p.collected.has(i)
   o.position.y=stars[i].top+1.39+sin(t*2.61+i)*.14
   o.rotation.y=t*1.69+i
  }
  // Cut away only a foreground grandstand when looking back into the park.
  for(const [i,a] of arches.entries()){
   const {x,z}=gates[i]
   const side=(camera.x*z-camera.z*x)/gateRadius
   a.visible=abs(side)>13||(camera.x*x+camera.z*z)/gateRadius<30.8
  }
  pointer.visible=!!goal
  if(goal){
   pointer.position.set(goal.x,6+.26*cos(t*3),goal.z)
   pointer.rotation.y=t*2
  }
  fx.update(t)
 }
 return {root,update,burst:fx.burst}
}
