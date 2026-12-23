import {T,V,PI,TAU,texture,paint,group,ball,rod,ring,line,mesh,box,blob,batch,sheet,random,tube} from './kit.js'
const dark='#1e5460',cream='#fff3ce',copper='#bc6542',orange='#fb6843',sun='#ffba2b',green='#05988c',aqua='#68cebe'

function flame(p,sz){
 const part=group(p);part.scale.setScalar(sz)
 rod(part,copper,0,0,0,.89,.45,.5,20)
 rod(part,sun,0,.24,0,1.04,.94,.18,24)
 for(let k=0;k<6;k++){
  const g=group(part);g.rotation.y=k*TAU/6
  const m=group(g,.42,.33,0);m.rotation.z=.16+k%2*.13
  const c=paint(k%2?'#ff691c':'#ff9832','lit')
  ball(m,c,0,.29,0,.34,.55,.39)
  rod(m,c,.01,.95,0,.009,.34,1.41,10)
 }
 ball(part,paint('#ffde49','lit'),0,1,0,.54,1,.54)
 rod(part,paint('#ffbd2e','lit'),0,1.75,0,.015,.51,1.9,13)
 return part
}
function entry(p){
 box(p,'#d49148',0,6.35,0,17.5,13.2,9.5,.8)
 box(p,'#ffbd5d',0,8.8,-.75,16.2,12,9,.64)
 box(p,copper,0,11.7,0,18.8,.6,10.3,.22)
 box(p,cream,0,12.33,0,19.2,.8,11.4,.33)
 box(p,green,0,13.1,0,18,.96,10.5,.33)
 for(let s of [-1,1]){
  box(p,sun,7.7*s,6.4,4,1.7,12.4,2.4,.37)
  box(p,cream,7.7*s,6.6,5.26,1,11.8,.32,.09)
  box(p,copper,7.7*s,2.2,4.8,2.15,4.6,1.9,.22)
  for(let i=0;i<3;i++)box(p,green,5.12*s,5.3+i*1.68,4.86,2.25,.85,.6,.2)
 }
 for(let k=0;k<3;k++){
  const depth=5+k*.19,R=4.3-k*.44
  const c=[cream,green,'#163e4d'][k]
  box(p,c,0,1.83,depth,R*2,3.9,.55,.22)
  rod(p,c,0,3.58,depth,R,R,.51,36).rotation.x=PI/2
 }
 for(let i=-1;i<=1;i++)box(p,'#338994',i*1.85,2.12,5.69,1.6,4.45,.1,.03)
 for(let s of [-1,1]){
  const q=group(p,0,10.25,6)
  const pts=[[1.3,.1,0],[3.9,.3,0],[5.48,1,0],[6.1,2.6,0],[5.2,3.48,0],[4.1,2.97,0],[4.3,2.2,0],[4.9,2.25,0]]
  tube(q,cream,pts.map(([x,y,z])=>[s*x,y,z]),.46,28,12)
 }
 const t=group(p,0,10.35,6.15)
 rod(t,dark,0,0,0,2,2,.7,40).rotation.x=PI/2
 ring(t,sun,0,0,.31,2,.19,42)
 const clock=texture(384,384,ctx=>{
  ctx.fillStyle='#fff8db';ctx.beginPath();ctx.arc(192,192,186,0,TAU);ctx.fill()
  ctx.translate(192,192)
  for(let j=0;j<12;j++){ctx.fillStyle='#215263';ctx.fillRect(-5,-160,10,29);ctx.rotate(PI/6)}
  ctx.beginPath();ctx.lineCap='round';ctx.lineWidth=15;ctx.strokeStyle='#12434a';ctx.moveTo(-70,-44);ctx.lineTo(0,0);ctx.lineTo(84,-67);ctx.stroke()
  ctx.fillStyle='#f95d41';ctx.beginPath();ctx.arc(0,0,17,0,TAU);ctx.fill()
 })
 sheet(t,new T.MeshBasicMaterial({map:clock,transparent:true}),0,0,.39,3.72,3.72)
 for(let j=0;j<4;j++)box(p,j%2?'#d38b42':'#ffad43',0,13.75+.49*j,0,12-j*1.2,.57,8-j*.84,.2)
 rod(p,cream,0,15.79,0,2.74,3.52,1.18,20)
 flame(group(p,0,16.72,0),3.07)
}
function score(p){
 for(let s of [-6,6])box(p,cream,s,-4.8,0,1.1,8,1.3,.25)
 box(p,green,0,0,0,19,8,1.45,.51)
 box(p,cream,0,0,.51,18.5,7.45,.79,.36)
 box(p,dark,0,0,.74,17.91,7.02,.71,.3)
 const flags=texture(1024,384,ctx=>{
  ctx.fillStyle='#123e49';ctx.fillRect(0,0,1024,384)
  ctx.fillStyle='#fff3c7';ctx.textAlign='center';ctx.font='italic 900 159px Arial'
  ctx.fillText('100 m',512,243)
  for(let i=0;i<2;i++){ctx.save();ctx.translate(i?858:166,175);ctx.rotate((i?1:-1)*.13)
   for(let j=0;j<16;j++){ctx.fillStyle=(j%4+Math.floor(j/4))%2?'#ffc439':'#f2714d';ctx.fillRect(-67+j%4*33,-78+Math.floor(j/4)*33,33,33)}
   ctx.restore()
  }
  ctx.fillStyle='#6ccbbe';ctx.fillRect(76,292,872,6)
 })
 sheet(p,new T.MeshBasicMaterial({map:flags}),0,0,1.12,17.6,6.58)
 return label=>{
  const ctx=flags.image.getContext('2d')
  ctx.fillStyle='#123e49';ctx.fillRect(253,65,517,215)
  ctx.fillStyle='#fff3c7';ctx.fillText(label,512,243,470);flags.needsUpdate=true
 }
}
function balloon(scene,x,y,z,r,c,accent){
 const p=group(scene,x,y,z)
 const map=texture(768,384,ctx=>{
  for(let j=0;j<12;j++){
   ctx.fillStyle=j%2?c:accent;ctx.fillRect(j*64,0,64,384)
  }
  ctx.fillStyle=c;ctx.fillRect(0,244,768,17);ctx.fillRect(0,287,768,97)
  ctx.fillStyle='#ffe183';ctx.fillRect(0,277,768,10)
 })
 const geo=new T.SphereGeometry(1,48,32),a=geo.attributes.position
 for(let k=0;k<a.count;k++){
  const y=a.getY(k),f=1+Math.min(y,0)*.53
  a.setXYZ(k,a.getX(k)*f,y*(y<0?1.38:1),a.getZ(k)*f)
 }
 geo.computeVertexNormals()
 mesh(p,geo,new T.MeshLambertMaterial({map}))
 rod(p,green,0,-1.22,0,.39,.29,.26)
 box(p,copper,0,-1.9,0,.59,.42,.59,.07)
 box(p,sun,0,-1.74,0,.68,.105,.68,.04)
 for(const a of [-.26,.26])for(const b of [-.26,.26])line(p,dark,[a,-1.85,b],[a,-1.05,b],.022)
 batch(p);p.scale.setScalar(r);p.userData.height=y;return p
}
export function landmarks(scene){
 let towers=group(scene)
 const gate=group(towers,11,0,-38)
 entry(gate)
 const board=group(towers,-16,12.15,-40)
 const update=score(board)
 for(const s of [-1,1]){
  const gate=group(towers,s*40.5,0,32.1);gate.rotation.y=s*.46
  rod(gate,'#d4823c',0,6.2,0,1.52,2.55,12.6,10)
  for(let i=0;i<5;i++)rod(gate,i%2?green:cream,0,3+i*1.6,0,2.37-i*.135,2.4-i*.135,.47,10)
  rod(gate,sun,0,12,0,2.32,1.59,1.64)
  flame(group(gate,0,13,0),2.32)
 }
 for(let i=0;i<9;i++){
  const x=(i-4)*5.5
  const y=8.7+.014*x*x
  const g=group(towers,x,y,42)
  if(i%4===0)rod(g,dark,0,-1.2,0,.105,.15,4.2)
 }
 for(let k=0;k<4;k++){
  const x=-22+11*k, points=[0,1,2,3,4].map(i=>[x+2.75*i,10.98+.29*(i-2)**2,42])
  tube(towers,dark,points,.054)
  for(let j=0;j<7;j++){
   const g=group(towers,x+.9+j*1.5,10.33+.105*(j-3)**2,42)
   g.rotation.y=.15;g.rotation.z=.13*(j-3)
   rod(g,[orange,sun,green,cream][(k+j)%4],0,0,0,.79,.01,1.4,4).scale.z=.1
  }
 }
 batch(towers,true,true)
 const list=[balloon(scene,-38,21,-12,4.8,'#f45537','#ffe6a1'),balloon(scene,32,18,-17,4.25,'#009c97','#fff0bd'),balloon(scene,19,21,-54,3.9,'#ffb719','#fffadd')]
 list.update=update;return list
}
