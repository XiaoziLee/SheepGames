import {T,PI,TAU,group,mesh,paint,random,ball,box,rod,ring,line,batch,blob} from '../kit.js'

const {sin,cos,abs,max,min,hypot}=Math
const color=hex=>new T.Color(hex)
const hue=(a,b,t)=>color(a).lerp(color(b),t)
const center=11.45
const floor=(x,z)=>{
 const d=hypot(x,z-center)
 return -.214+T.MathUtils.smoothstep(d,3.15,7.6)*(.17*sin(x*.83+z*.51)+.12*sin(z*1.47)+.06*cos(2.6*x))
}

// Three continuous rings of peaks, with a lit plane, broken snow line and
// shaded foot on each ridge. Parallax comes from the actual orbit camera.
export function ranges(parent,twilight){
 const coords=[],pigment=[],idx=[]
 function point(x,y,z,c){coords.push(x,y,z);pigment.push(c.r,c.g,c.b)}
 const palettes=[
  ['#aacccd','#82acb8','#a9cbd0','#faf1d5'],
  ['#9cc5c3','#588c99','#86afb2','#e1e7d8'],
  ['#93b88d','#4f847a','#7ea484','#aec484']
 ]
 for(let k=0;k<3;k++){
  const [foot,shade,lit,snow]=palettes[k],r=[72,47,31][k]
  const n=512
  for(let j=0;j<=n;j++){
   const a=j*TAU/n
   const h=2.1+r*(.041+.036*sin(a*13+2.84*k)+.047*abs(sin(24*a+3.9*k))+
    .016*sin(51*a+k)+.008*sin(a*103+.6*k)+.004*cos(171*a)-k*.014)
   const x=sin(a),z=-cos(a)
   const exposure=sin(a*51+1.4*k)+.64*cos(a*18)
   const side=hue(shade,lit,exposure>0?.9:.13)
   const snowLine=2.1+r*(.086-.018*k+.012*cos(19*a)+.006*sin(154*a))
   const cap=k<2&&h>snowLine?min(.28,(h-snowLine)/h):0
   const start=coords.length/3
   for(const [t,c] of [[0,color(foot)],[.43,hue(foot,side,.36)],[1-cap,side],[1-cap*.94,cap?hue(lit,snow,exposure>0?1:.48):side],[1,cap?color(snow):side]]){
    const d=r-(1-t)*r*.18
    point(d*x-1.8*(1-t),-2+(h+2)*t,d*z+center,c)
   }
   if(!j)continue
   for(let i=0;i<4;i++){
    const b=start+i
    idx.push(b-5,b,b+1,b+1,b-4,b-5)
   }
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(pigment,3))
 geometry.setIndex(idx)
 const peaks=mesh(parent,geometry,new T.ShaderMaterial({
  vertexColors:true,side:T.DoubleSide,uniforms:{uDusk:twilight},toneMapped:false,
  vertexShader:`varying vec3 ink; varying float height;
  void main(){ink=color; height=position.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float uDusk; varying vec3 ink; varying float height;
  void main(){
   vec3 evening=ink*vec3(1.03,.59,.59)+vec3(.089,.02,.031);
   vec3 air=mix(vec3(.64,.83,.806),vec3(1.,.58,.33),uDusk);
   vec3 shade=mix(ink,evening,uDusk);
   gl_FragColor=vec4(mix(shade,air,.31*(1.-smoothstep(.4,4.8,height))),1.);
   #include <colorspace_fragment>
  }`
 }))
 peaks.name='Ridgelines'
 return peaks
}

export function windmill(parent,x,z,scale){
 const tower=group(parent,x,0,z)
 tower.scale.setScalar(scale)
 rod(tower,'#e4dbb5',0,1.29,0,.49,.71,2.65,16)
 rod(tower,'#808576',0,.17,0,.76,.78,.38,16)
 rod(tower,'#785943',0,2.61,0,.64,.61,.13,16)
 rod(tower,'#56766d',0,3.02,0,.05,.78,.78,16)
 for(let i=0;i<6;i++){
  const a=i*PI/3
  box(tower,'#364d48',.59*sin(a),1.37,.59*cos(a),.14,.31,.095).rotation.y=a
 }
 const wheel=group(tower,0,2.39,.73)
 for(let i=0;i<4;i++){
  const sail=group(wheel);sail.rotation.z=i*PI*.5
  box(sail,'#745033',0,.89,0,.055,1.81,.061)
  box(sail,'#fff5ca',.166,1.151,0,.289,1.18,.03)
  box(sail,'#cf7042',.166,1.623,.003,.29,.104,.036)
  for(let j=0;j<5;j++)box(sail,'#b9a16a',.151,.57+.293*j,.025,.33,.021,.026)
 }
 ball(wheel,'#db9e51',0,0,.08,.17,.17,.14,12)
 batch(wheel)
 return wheel
}

function orchard(parent){
 const R=random(6015),trees=group(parent)
 for(let j=0;j<90;j++){
  const a=TAU*j/90,r=17+R()*12,x=r*sin(a),z=center-r*cos(a)
  const s=.83+R()*1.9
  ball(trees,j%2?'#89a958':'#76a569',x,-2.2,z,5.6,1.9+s*.57,6.4,10)
  if(Math.abs(x)<3.45&&z<0||Math.abs(x+6.55)<1.5&&z<1)continue
  const y=s*.53
  for(let k=0;k<3;k++){
   const h=.62+R()*.63
   rod(trees,'#6b6251',x+k*.55,y,z,.064,.104,1.84*h,6)
   for(let q=0;q<3;q++)rod(trees,['#27655c','#367962','#539068'][q],x+k*.55,y+h*(.35+q*.62),z,.063,h*(.64-.095*q),1.54*h,7)
  }
 }
 // A low orchard lines the opposite side of the training field.
 for(let i=0;i<28;i++){
  const a=i*TAU/28
  if(cos(a)>.73)continue
  const x=15*sin(a),z=center-15*cos(a)
  line(trees,'#624c3a',[x,0,z],[x+.19,1.8,z],.18,.12)
  for(let j=0;j<7;j++){
   ball(trees,['#447350','#70a257','#b3c859'][j%3],x+sin(4*j),1.35+j*.188,z+cos(4*j),1.41,.89,1.3,10)
  }
 }
 batch(trees)
}

function terrace(parent){
 const geo=new T.PlaneGeometry(31,31,86,86),pos=geo.attributes.position
 geo.rotateX(-PI/2);geo.translate(0,0,center)
 const R=random(3619),rgb=[]
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i)
  const y=floor(x,z)
  pos.setY(i,y)
  const light=.47+.18*cos(1.51*x+z*.71)+.13*sin(4*z-x*2)+.11*R()+.13*sin(x-z)
  const c=hue('#43835b','#adc956',light)
  c.lerp(color('#c5b07e'),.74*(1-T.MathUtils.smoothstep(hypot(x,z-center),2.16,3.35)))
  rgb.push(c.r,c.g,c.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.computeVertexNormals()
 const lawn=mesh(parent,geo,new T.MeshLambertMaterial({vertexColors:true}))
 lawn.receiveShadow=true
 lawn.name='Hillside'
}

// Bending at the tip only keeps every root attached to the uneven ground.
export function wildflowers(parent,t,twilight,field){
 const coords=[],pigment=[],bends=[],R=random(14052)
 function vertex(x,y,z,c,bend){
  coords.push(x,y,z);pigment.push(c.r,c.g,c.b);bends.push(bend)
 }
 for(let n=0;n<(field?21600:6400);n++){
  const a=TAU*R(),r=field?Math.sqrt(25+884*R()):2.66+9.56*R()
  const x=r*sin(a),z=(field?0:center)-r*cos(a)
  if(field?field.road(x,z)<.24:z>11.63&&abs(x)<2.95)continue
  const y=(field?field.lawn:floor)(x,z)-.035,k=.11+R()*.22
  const c=hue('#4f9854','#c7d75b',.46+.25*cos(x*1.22+z*.62)+.25*R())
  for(let i=0;i<3;i++){
   const px=x+R()*.19,w=.018+R()*.038,h=k*(.67+.54*R())
   const base=c.clone().multiplyScalar(.52)
   vertex(px-w,y,z,base,0);vertex(px+w,y,z,base,0)
   vertex(px+(R()-.5)*.24,y+h,z+.07,c,h)
  }
  if(n%7)continue
  const head=y+k*1.26,petal=color(n%3?'#fff5c3':'#efaa35')
  for(let j=0;j<5;j++){
   const u=TAU*j/5,s=.035+R()*.022
   vertex(x,head,z,color('#efaf24'),k)
   for(const offset of [0,.86])vertex(x+cos(u+offset)*s,head+sin(u+offset)*s,z-.027,petal,k)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 g.setAttribute('color',new T.Float32BufferAttribute(pigment,3))
 g.setAttribute('bend',new T.Float32BufferAttribute(bends,1))
 const grass=mesh(parent,g,new T.ShaderMaterial({
  vertexColors:true,side:T.DoubleSide,toneMapped:false,uniforms:{t,uDusk:twilight},
  vertexShader:`attribute float bend;uniform float t;varying vec3 dye;
   void main(){
    vec3 p=position;
    float breeze=sin(p.x*1.97+p.z*1.4+t*1.63)+.53*sin(p.z*2.18+t*2.18);
    p.x+=.34*bend*breeze;
    p.y-=.044*bend*breeze*breeze;
    dye=color*(.94+.08*breeze);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`varying vec3 dye; uniform float uDusk;
   void main(){
    gl_FragColor=vec4(dye*mix(vec3(1.),vec3(.98,.58,.45),uDusk),1.);
    #include <colorspace_fragment>
   }`
 }))
 grass.name='Windblown grass'
}

function stone(parent,x,side){
 const z=center
 const tile=group(parent,x,0,z),stripe=side?'#bf5840':'#2589a7'
 rod(tile,'#625f52',0,-.159,0,1.215,1.25,.163,64)
 rod(tile,'#bba171',0,-.081,0,1.223,1.21,.078,64)
 rod(tile,stripe,0,-.032,0,1.208,1.218,.062,64)
 rod(tile,'#f2e5c7',0,.015,0,1.18,1.21,.033,64)
 for(const [radius,width,tint] of [[1.126,.015,'#987d50'],[.966,.009,stripe],[.927,.006,'#ba985f']]){
  ring(tile,tint,0,.032,0,radius,width,76).rotation.x=-PI*.5
 }
 for(let i=0;i<28;i++){
  const a=TAU*i/28
  const g=group(tile,1.048*sin(a),.034,1.048*cos(a))
  g.rotation.y=a
  for(const dir of [-1,1]){
   const leaf=ball(g,i%7?'#ba985d':stripe,.021*dir,0,0,.018,.003,.063,7)
   leaf.rotation.y=dir*.46
  }
 }
 batch(tile,false,true)
 blob(parent,x,z,3.4,3.4,.55,-.211)
}

export function meadowStage(scene,env,twilight){
 const front=group(scene),distance=group(env),pads=group(front),t={value:0}
 front.name='Meadow';distance.name='Valley'
 ranges(distance,twilight);orchard(distance)
 const west=windmill(distance,-6.63,-1.62,.91),east=windmill(distance,9.52,-6.35,.71)
 const ground=group(front)
 terrace(ground);wildflowers(ground,t,twilight)
 const stands=[0,1].map(i=>{const pad=group(pads);stone(pad,0,i);return pad})
 const motes=new T.BufferGeometry(),positions=new Float32Array(72*3)
 motes.setAttribute('position',new T.BufferAttribute(positions,3))
 const seeds=new T.Points(motes,new T.PointsMaterial({color:'#fff6c9',transparent:true,opacity:.72,depthWrite:false,size:.026}))
 seeds.frustumCulled=false;front.add(seeds)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 return function update(clock,show,training,gap){
  distance.visible=show&&training
  front.visible=show
  if(!show)return
  pads.visible=!training
  stands[0].position.x=-gap;stands[1].position.x=gap
  // Tilt the hill about the plinths so the lawn still fills the foreground.
  const slope=training?0:-.114
  ground.scale.x=training?1:Math.max(1,gap/1.65)
  ground.rotation.x=slope
  ground.position.set(0,center*sin(slope),center*(1-cos(slope)))
  const u=t.value=reduce.matches?0:clock
  west.rotation.z=u*.35+.28;east.rotation.z=u*.29-.13
  for(let i=0;i<72;i++){
   const x=((i*5.217+.29*u)%14)-7
   positions.set([x,.21+((i*.417+u*.059)%3.67)+.14*sin(i+u),1+(i*1.631)%8.4],i*3)
  }
  motes.attributes.position.needsUpdate=true
 }
}
