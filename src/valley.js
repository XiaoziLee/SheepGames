import {T,PI,TAU,group,sheet,texture,box,ball,line,rod,tube,mesh,paint,batch,random} from './kit.js'
const river=x=>60.6+Math.sin(x*.064)*4+Math.sin(x*.13)*1.4
function map(polish){
 const rng=random(55)
 return texture(2048,2048,(c,w,h)=>{
  c.fillStyle='#8fc958';c.fillRect(0,0,w,h)
  c.translate(w/2,h/2);c.scale(8,8)
  for(let i=0;i<670;i++){
   const x=rng()*254-127,y=rng()*254-127,r=3+rng()*12
   const fill=c.createRadialGradient(x,y,0,x,y,r)
   fill.addColorStop(0,i%2?'#288a5e9f':'#d1ec578d');fill.addColorStop(1,'#6bb96000')
   c.fillStyle=fill;c.fillRect(x-r,y-r,r*2,r*2)
  }
  const edge=(pad,color,width)=>{
   c.strokeStyle=color;c.lineWidth=width;c.beginPath()
   c.roundRect(-26-pad,-pad,52+2*pad,2*pad,pad);c.stroke()
  }
  edge(45,'#377f4b',2.2);edge(47.8,'#fce0a1',4);edge(48.2,'#f3c67f',2)
  c.fillStyle='#f7d08e';c.fillRect(-7.8,44,15.6,85)
  for(let j=-1;j<=1;j+=2){c.fillStyle='#fff0b5';c.fillRect(j*7.1-.23,48,.46,83)}
  for(let i=0;i<93000;i++){
   c.fillStyle=(polish?['#183f211c','#f7ffd829','#fff8b734']:['#183f2130','#f7ffd85c','#fff8b768'])[i%3]
   c.fillRect(256*rng()-128,256*rng()-128,.12+rng()*.37,.12+rng()*.23)
  }
  for(const [width,col] of [[12.2,'#779c4b'],[11.3,'#f9dc9a'],[9.9,'#b7f5d1'],[9.2,'#44d6cc'],[7.2,'#26c2c9'],[4,'#18b8c748']]){
   c.beginPath();c.moveTo(-128,river(-128));c.lineWidth=width;c.strokeStyle=col
   for(let x=-127;x<=128;x++)c.lineTo(x,river(x))
   c.stroke()
  }
  for(let j=0;j<580;j++){
   const x=rng()*256-128,y=river(x)+rng()*7.8-3.9
   c.fillStyle='#ffffefa8';c.fillRect(x,y,rng()*1.6+.15,rng()*.116+.06)
  }
 })
}
function bridge(land,finish){
 const deck=group(land,0,0,60.4),boards=finish?group(deck):deck
 for(let i=-12;i<=12;i++){
  const z=i*.823,y=1.22-.011*z*z
  box(boards,i%2?'#d59255':'#e4a965',0,y,z,15.67,.42,.847).rotation.x=.022*z
  if(i%3===0)for(let s of [-1,1]){
   rod(deck,'#bd6142',s*7.31,y+.71,z,.157,.23,1.91,9)
   ball(deck,'#ffc02e',s*7.31,y+1.79,z,.247,.23,.248,10)
  }
 }
 if(finish){batch(boards,true,true);finish(boards.children[0])}
 for(let s of [-1,1])for(let h of [.55,1.41]){
  const p=Array.from({length:9},(_,i)=>[7.31*s,1.22+h-.011*(2.47*i-9.88)**2,2.47*i-9.88])
  tube(deck,h===.55?'#fdcf73':'#c25836',p,.123,28,8)
 }
}
export function outdoors(scene,park){
 const terrain=map(!!park)
 const ground=sheet(scene,new T.MeshLambertMaterial({map:terrain}),0,-.129,0,256,256,true)
 const ctx=terrain.image.getContext('2d')
 if(park){
  ground.material.customProgramCacheKey=()=>'parkWater'
  ground.material.onBeforeCompile=s=>{
   s.uniforms.uTime=park.time;s.uniforms.uDusk=park.dusk
   s.fragmentShader='uniform float uTime,uDusk;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec2 bank=(vMapUv-.5)*vec2(256.,-256.);
    float along=bank.x;
    float crossStream=bank.y-(60.6+4.*sin(along*.064)+1.4*sin(along*.13));
    if(abs(crossStream)<4.97){
     float flow=along*.87-uTime*.9;
     float v=crossStream*7.9+1.23*sin(flow*.82)+.74*sin(flow*1.4+crossStream+uTime*.26);
     float glint=pow(clamp(.50+.29*sin(v)+.21*sin(1.6*v+.73*flow),0.,1.),9.0);
     float foam=smoothstep(4.03,4.43,abs(crossStream)+.095*sin(flow*2.));
     vec3 deep=mix(vec3(.016,.415,.539),vec3(.126,.367,.482),uDusk);
     vec3 tint=mix(deep,vec3(.051,.665,.622),smoothstep(.0,4.4,abs(crossStream)));
     tint=mix(tint,vec3(.55,.96,.85),foam*.88);
     tint+=glint*mix(vec3(.62,.67,.6),vec3(.96,.59,.28),uDusk);
     diffuseColor.rgb=mix(diffuseColor.rgb,tint,1.-smoothstep(4.43,4.97,abs(crossStream)));
    }
   `)
  }
 }
 ground.receiveShadow=true
 const far=group(scene),land=group(scene)
 const groves=Array.from({length:10},()=>group(land))
 const rng=random(7923)
 sheet(scene,new T.MeshLambertMaterial({color:'#88be64'}),0,-.15,0,900,900,true)
 for(let i=0;i<48;i++){
  const a=i*2.39,d=124+rng()*68,s=19+rng()*28
  const g=group(far,Math.cos(a)*d,-8,Math.sin(a)*d)
  const size=s*(.47+rng()*.56)
  ball(g,['#39968b','#55b88c','#70bb67','#359585'][i%4],0,0,0,s*1.25,size,s,20)
  if(size>35)ball(g,'#daf8e3',0,.77*size,0,.725*s,size*.27,.56*s,20)
 }
 bridge(land,park?.timber)
 const blossom=['#ffd064','#ff826e','#ffffce','#ffc2c8']
 const greens=['#4a9e50','#379c62','#468d41','#6fb344','#329969']
 for(let i=0;i<200;i++){
  const a=i*2.39,d=51.6+rng()*48
  const x=Math.cos(a)*d*1.44,z=Math.sin(a)*d*1.055
  if(Math.abs(x)<17&&z>0||Math.abs(z-river(x))<8.4)continue
  const s=1.2+rng()*2.05,f=group(groves[Math.floor((Math.atan2(x,z)+PI)*10/TAU)%10],x,-.17,z)
  f.scale.setScalar(s)
  if(park){
   const rad=2.13*s
   const shade=ctx.createRadialGradient(x,z,0,x,z,rad)
   shade.addColorStop(0,'#153938bf');shade.addColorStop(.42,'#17564066');shade.addColorStop(1,'#1e673900')
   ctx.fillStyle=shade;ctx.fillRect(x-rad,z-rad,rad*2,rad*2)
  }
  rod(f,'#a66540',0,1,0,.155,.282,2.8,9)
  if(i%5===0){
   for(let k=0;k<3;k++)rod(f,['#1a7957','#2c9363','#56b263'][k],0,2.51+k,0,.09,1.48-k*.27,2.7,10)
  }else{
   const rose=i%9===0,color=rose?'#ee8d79':greens[i%5]
   ball(f,color,0,2.64,0,1.39,1.5,1.395,11)
   for(let k=0;k<4;k++){
    const a=k*1.56+i*1.7
    ball(f,rose?(k%2?'#ffb392':'#ffbaaf'):greens[(i+2+k)%5],.85*Math.cos(a),2.04+(k%3)*.43,.85*Math.sin(a),.94,1.03,1.02,8)
   }
   ball(f,rose?'#ffccab':'#85c54f',-.33,3.7,0,1.08,.871,.987,9)
  }
 }
 for(let i=0;i<226;i++){
  const x=rng()*156-78,z=rng()*129-63
  const d=Math.hypot(Math.max(Math.abs(x)-26,0),z)
  if(d<50.04||Math.abs(z-river(x))<5.5||Math.abs(x)<11&&z>0)continue
  const s=.52+rng()*1.29
  for(let j=0;j<3;j++){
   const v=s*(.48+.41*rng())
   ball(land,greens[(i+j)%5],x+.83*j,.28*v,z-.51*j,v*1.3,v,v*1.3,9)
   if(j===2)for(let l=0;l<7;l++)ball(land,blossom[(i+l%2)%4],x+.41*l,.41+v*.48,z+.71* Math.cos(l*4),.23,.227,.224,6)
  }
 }
 for(let k=-17;k<=17;k++)for(let s of [-1,1]){
  const x=k*1.33,z=45.42*s
  if(Math.abs(x)<10&&s>0)continue
  ball(land,greens[(k+18)%5],x,.25,z,1.18,.729,.79,10)
  for(let i=-1;i<=1;i++)ball(land,blossom[(k+18)%4],x+.43*i,.944-.18*Math.abs(i),z+.34*s,.22,.225,.225,6)
 }
 for(const g of groves)batch(g,true,true)
 batch(far);batch(land,true,true)
 return far
}

