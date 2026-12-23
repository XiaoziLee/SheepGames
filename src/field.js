import {T,V,PI,TAU,texture,paint,group,ball,rod,ring,line,mesh,box,blob,batch,sheet,random} from './kit.js'
const h=26,r=18,outer=30,steps=9
const green='#188578',navy='#144763',tile='#fcf4db',teal='#37bcaf',gold='#ffb733'
const colors=['#ec6649','#ffca44','#49c5bc','#398cb4','#fff5df']
const rng=random(2121)
function curve(g,rad,coords){
 // Stadium cross-section swept around two straights and two semicircles
 for(let j=1;j<coords.length;j++){
  let [a,b]=coords[j-1], [c,d,color]=coords[j],points=[],tri=[]
  for(const sign of [1,-1]){
   for(let i=0;i<=90;i++){
    const t=i*PI/90
    for(const [e,f] of [[a,b],[c,d]])points.push(sign*(h+Math.sin(t)*(rad+e)),f,sign*Math.cos(t)*(rad+e))
   }
  }
  for(let i=0;i<points.length/3;i+=2){
   const k=(i+2)%(points.length/3)
   tri.push(i,i+1,k,k,i+1,k+1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(tri);geo.computeVertexNormals()
  if(color.map?.isTexture){
   const uv=[]
   for(let i=0;i<points.length;i+=3)uv.push(points[i]/5,points[i+2]/5)
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
  mesh(g,geo,color).receiveShadow=true
 }
}
function band(g,r1,r2,y,c){curve(g,0,[[r1,y],[r2,y,c]])}
function stripeTexture(){
 return texture(2504,1024,(ctx,width,d)=>{
  const w=1480,offset=512
  ctx.beginPath();ctx.roundRect(0,0,width,d,512);ctx.clip();ctx.translate(offset,0)
  const R=random(1001)
  ctx.fillStyle='#64bd67';ctx.fillRect(-offset,0,width,d)
  for(let i=-5;i<17;i++){
   ctx.fillStyle=['#64be64','#79c963'][(i+6)%2];ctx.fillRect(i*w/12,0,w/12+1,d)
  }
  for(let i=0;i<142000;i++){
   ctx.fillStyle=R()>.5?'#60874025':'#ebffa545';ctx.fillRect(R()*width-offset,R()*d,1+R()*3,R()*4)
  }
  const shade=ctx.createRadialGradient(w*.49,d*.45,w*.03,w*.5,d*.5,w*.97)
  shade.addColorStop(0,'#ffe78232');shade.addColorStop(.57,'#1b9f5315');shade.addColorStop(1,'#17645068')
  ctx.fillStyle=shade;ctx.fillRect(-offset,0,width,d)
  ctx.fillStyle='#caffc043'
  for(let j=0;j<3;j++){
   const a=w/2-84+j*19,b=d/2-64+j*46
   ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(w-a,b);ctx.lineTo(w-a-24,b+34);ctx.lineTo(a+22,b+34);ctx.fill()
  }
  ctx.strokeStyle='#f7f6d8';ctx.lineWidth=5
  ctx.strokeRect(76,105,w-152,d-210)
  ctx.beginPath();ctx.moveTo(w/2,105);ctx.lineTo(w/2,d-105);ctx.stroke()
  const circle=(x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.stroke()}
  circle(w/2,d/2,145);circle(w/2,d/2,6)
  for(const s of [1,-1]){
   const x= s===1?76:w-76
   ctx.strokeRect(x,258,s*209,508);ctx.strokeRect(x,384,s*92,256)
   circle(x+s*149,512,4)
   ctx.beginPath();ctx.arc(x+149*s,512,117,(-1.03)+(s<0?PI:0),1.03+(s<0?PI:0));ctx.stroke()
  }
 })
}
function field(scene,finish){
 const field=group(scene)
 // Cross-section winding points upward for the track, inward for the stands.
 const sand=finish?null:texture(512,512,(c,w,h)=>{
  const rand=random(7134)
  c.fillStyle='#f3c76c';c.fillRect(0,0,w,h)
  for(let i=0;i<22000;i++){
   c.fillStyle=rand()>.5?'#99693420':'#fffbe745'
   c.fillRect(rand()*w,rand()*h,.55+rand()*1.65,.55+rand()*1.65)
  }
 },1)
 band(field,r,outer,.015,finish?.track??new T.MeshLambertMaterial({map:sand}))
 band(field,outer,32,.002,finish?'#1e978e':'#51b264')
 if(finish){
  band(field,30.3,30.35,.017,'#9ae8d3')
  band(field,31.54,31.62,.017,'#fbeab9')
 }
 band(field,.02,r,.001,'#398f50')
 box(field,'#398f50',0,-.07,0,2*h,.14,r*2)
 for(let i=0;i<=6;i++)band(field,18+i*2-.06,18+i*2+.06,.028,tile)
 for(let j=0;j<6;j++){
  const z=19+2*j
  for(let i=0;i<4;i++)box(field,tile,-23+i*.34,.031,z,.13,.012,i===0?1:.35)
  for(let i=0;i<11;i++)box(field,tile,-25+5*i,.03,z+.88,.083,.01,.25)
 }
 box(field,tile,-25,.028,24,.17,.02,12)
 box(field,tile,25,.028,24,.2,.021,12)
 for(let i=0;i<60;i++)box(field,(i%4===0||i%4===3)?navy:tile,25.3+(i%2)*.4,.035,18.2+Math.floor(i/2)*.4,.403,.018,.403)
 const numbers=texture(1536,256,ctx=>{
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='italic 900 194px Arial'
  ctx.fillStyle='#fffbea'
  for(let i=0;i<6;i++)ctx.fillText(i+1,128+i*256,137)
 })
 for(const x of [-26,23.7]){
  const s=sheet(field,new T.MeshBasicMaterial({map:numbers,transparent:true,depthWrite:false}),x,.052,24,12,2,true);s.rotateZ(-PI/2)
 }
 for(const x of [-1,1]){
  const goal=group(field,x*23.55,.035,0);goal.rotation.y=x===1?0:PI
  for(const z of [-3.25,3.25]){
   line(goal,tile,[0,0,z],[0,2.92,z],.105)
   line(goal,'#d5ede2',[0,2.9,z],[1.6,.04,z],.08)
   for(let i=1;i<6;i++)line(goal,'#cae5db',[.251*i,0,z],[.251*i,2.86-i*.455,z],.026)
  }
  for(let i=0;i<12;i++)line(goal,'#daefe4',[i*.14,2.9-i*.25,-3.25],[i*.14,2.9-i*.25,3.25],.023)
  for(let i=-12;i<=12;i++)line(goal,'#d5e5e4',[0,2.9,i*.26],[1.63,.04,i*.26],.023)
  box(goal,tile,0,2.9,0,.2,.2,6.7)
  for(let z of [-16.1,16.1]){
   rod(field,tile,23.55*x,1.22,z,.04,.05,2.45)
   box(field,'#ed5932',23.55*x+.35,2.23,z,.7,.44,.03)
  }
 }
 batch(field,false,true)
 const turf=sheet(scene,finish?.turf??new T.MeshStandardMaterial({map:stripeTexture(),alphaTest:.42,roughness:.97}),0,.017,0,88,36,true);turf.receiveShadow=true
}
const kitColor=['#fcfaf3','#fff6dc','#e1b585','#734c3e','#eee6d9','#624d48']
function crowd(scene){
 const base=group(scene)
 const section=[[0,-.2],[0,.88,'#c6e6e2'],[.13,1.13,'#fffdec'],[.65,1.13,'#c9ede7']]
 for(let i=0;i<steps;i++){
  const z=.65+i*1.16,y=1.16+i*.79
  section.push([z,y+.77,i%2?'#709cb0':'#62899f'],[z+1.16,y+.77,i%2?'#b0cfcb':'#bad7d6'])
 }
 section.push([11.1,9.2,'#8ab3c3'],[11.1,9.68,navy],[11.74,9.68,tile],[12,9.23,'#cbe2d9'],[12,.02,'#7ba4b6'])
 curve(base,32,section)
 const people=[],dummy=new T.Object3D(),tmp=new T.Color()
 const pose=(t,w)=>{
  // Four aisles on each straight, five on each bend.
  const part=Math.floor(t),u=t-part,R=32+w
  if(part%2===0){
   let s=part===0?1:-1;return [s*h*(2*u-1),s*R,part===0?0:PI]
  }
  let a=(part===1?0:PI)+u*PI;return [(part===1?1:-1)*h+Math.sin(a)*R,Math.cos(a)*R,a]
 }
 for(let part=0;part<4;part++){
  let count=part%2?6:3
  for(let j=0;j<count;j++){
   const a=part+(j+.5)/count,[x,z,ang]=pose(a,0)
   const stair=group(base,x,0,z);stair.rotation.y=ang
   for(let k=0;k<steps*2;k++){
    box(stair,k%2?'#f4ebd5':'#e2e6d6',0,1.735+.395*k,1.01+k*.58,2.2,.57,.66)
   }
   for(const dx of [-1,1]){
    line(stair,tile,[dx,2.83,.67],[dx,9.9,11.1],.075)
    for(let k=0;k<=4;k++)rod(stair,tile,dx,2.14+1.745*k,.78+2.54*k,.055,.055,1.25,7)
   }
  }
  for(let j=0;j<steps;j++){
   const rad=1.08+j*1.16,len=part%2?PI*(32+rad):2*h
   const n=Math.floor(len/1.19)
   for(let k=0;k<n;k++){
    const u=(k+.5)/n
    if(Math.abs((u*count%1)-.5)*len/count<1.61||rng()<.065)continue
    const [x,z,a]=pose(part+u,rad)
    if(part===2&&Math.abs(x-11)<9.3)continue
    const size=.405+rng()*.09
    const col=kitColor[rng()<.68?(rng()>.4?0:1):(2+rng()*4|0)]
    const skin=col==='#734c3e'||col==='#624d48'?'#c5865e':rng()<.58?'#f6cb96':'#ab704c'
    people.push({x,y:1.88+j*.79+rng()*.15,z,a,size,col,skin,kit:colors[rng()<.69?(Math.floor(u*count+.5)+part)%4:Math.floor(rng()*colors.length)]})
   }
  }
  for(let k=0;k<(part%2?39:18);k++){
   const n=part%2?39:18,[x,z,a]=pose(part+(k+.5)/n,-.024)
   const f=group(base,x,0,z);f.rotation.y=a
   box(f,k%2?'#9fdad9':'#fff5d5',0,.47,0,(part%2?PI*32:52)/n,.85,.1)
  }
  const num=part%2?17:7
  for(let k=0;k<num;k++){
   if(part%2&&Math.abs((k+.5)/num-.48)<.24)continue
   const [x,z,a]=pose(part+(k+.5)/num,11.55)
   let f=group(base,x,9.4,z);f.rotation.y=a+.08
   rod(f,'#fff9e4',0,1.4,0,.052,.067,3.6,7)
   let c=colors[(k+part*2)%colors.length]
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,3.15,0,2.28,2.55,-.17,0,1.77,0,0,3.15,0,0,1.77,0,2.28,2.55,-.17],3));g.computeVertexNormals()
   mesh(f,g,paint(c,'lit'));ball(f,gold,0,3.28,0,.11,.11,.11,6)
  }
 }
 batch(base,false,true)
 const blocks=Array.from({length:12},()=>[])
 for(const p of people){
  const a=Math.atan2(p.x/1.42,p.z)
  blocks[Math.floor((a+PI)*12/TAU)%12].push(p)
 }
 const cloth=new T.MeshLambertMaterial()
 function parts(block,geometry,dx,dy,dz,sx,sy,sz,color){
  const m=new T.InstancedMesh(geometry,cloth,block.length)
  block.forEach((p,i)=>{
   const {x,y,z,a,size:q}=p,ca=Math.cos(a),sa=Math.sin(a)
   dummy.position.set(x+q*(dx*ca+dz*sa),y+dy*q,z+q*(-dx*sa+dz*ca))
   dummy.rotation.y=a;dummy.scale.set(sx*q,sy*q,sz*q);dummy.updateMatrix()
   m.setMatrixAt(i,dummy.matrix);m.setColorAt(i,tmp.set(color(p)))
  })
  m.receiveShadow=true;scene.add(m)
 }
 // Each stand can be culled independently in the tracking cameras.
 function instances(dx,dy,dz,sx,sy,sz,color,n=6){
  const geometry=n===4?new T.OctahedronGeometry(1):new T.SphereGeometry(1,n,n>=7?4:3)
  for(const block of blocks)parts(block,geometry,dx,dy,dz,sx,sy,sz,color)
 }
 instances(0,.56,0,.81,1,.67,p=>p.kit,7)
 instances(0,1.6,0,1.06,1.06,.94,p=>p.col,8)
 instances(0,1.56,-.56,.86,.81,.64,p=>p.skin)
 for(let s of [-1,1]){
  instances(s*.81,2.24,0,.32,.47,.29,()=> '#92633f')
  instances(s*.32,1.64,-1.14,.088,.14,.092,()=> '#362228',4)
 }
}

export {field,crowd}
