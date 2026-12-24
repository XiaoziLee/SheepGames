import {Reflector} from 'three/addons/objects/Reflector.js'
import {T,V,PI,TAU,group,paint,rod,mesh,ring,box,line,tube,sheet,texture,batch,clamp,random} from '../kit.js'
import {team,trims} from './pavilion.js'
import {meadow} from './theme.js'

const white='#f8feff',navy='#123e76',metal=paint('#b4d6ed','satin')
const ripple=`
 varying vec3 world;
 varying vec4 projected;uniform sampler2D tDiffuse;
 uniform float t;
 uniform float twilight;
 uniform float uMeadow;
 uniform vec4 lane[2];
 uniform vec2 dim;
 // Interference between two bent wave fields. The tile pattern belongs
 // to the pool bottom rather than the view, including during camera travel.
 float gleam(vec2 uv){
    vec2 p=uv+vec2(sin(uv.y*1.7+t*.72),cos(uv.x*1.4+t*.86))*.23;
    float a=sin(p.x*3.9+.84*t)+sin(p.y*4.2-t*.95)+cos(dot(p,vec2(2.8,3.5))+.56*t);
    return pow(max(0.,1.-abs(a)*.48),9.);
 }
 vec3 normalAt(vec2 p){
   float x=sin(p.y*4.3+p.x*2.2+t*1.68)+.48*cos(p.x*9.-t*2.2);
   float z=sin(p.x*3.6-p.y*1.9-t*1.5)+.31*sin(p.y*11.+t*3.);
   return normalize(vec3(x*.09,1.,z*.09));
 }
 void main(){
   vec2 p=world.xz;
   vec3 v=normalize(cameraPosition-world);
   vec3 n=normalAt(p);
   float view=clamp(dot(n,v),.0,1.);
   vec2 uv=p-1.68*v.xz/sqrt(.75+v.y*v.y)+n.xz*.96;
   vec2 grout=abs(fract(uv*1.25)-.5);
   float line=smoothstep(.465,.498,max(grout.x,grout.y));
   float stripe=dim.x>20.?1.-smoothstep(.13,.18,abs(mod(uv.y,3.8)-1.9)):0.;
   float foam=0.,shade=0.,r=0.,dist=100.;
   for(int i=0;i<2;i++){
    vec2 d=p-lane[i].xy;
    vec2 f=d*vec2(lane[i].z>0.?.7:1.,1.);
    float h=length(f);
    float power=lane[i].w;
    float wave=sin(h*17.-t*7.+sin(d.x*6.+d.y*7.+t)*.8);
    r+=power*pow(max(0.,wave),7.)*max(0.,1.-.42*h);
    shade+=power*exp(-1.54*h*h);
    dist=min(dist,h);
    if(lane[i].z>0.){
      float a=max(0.,-d.x);
      float edge=abs(abs(d.y)-.29-a*.235);
      float wash=(1.-smoothstep(.04,.33,edge))*smoothstep(.04,1.,a)*(1.-smoothstep(1.,5.,a));
      foam+=power*wash*(.56+.44*sin(d.x*6.+t*10.+d.y*5.));
    }
   }
   float caustic=gleam(uv*.95)+gleam(uv*1.27-t*.22)*.66;
   vec3 base=mix(vec3(.006,.22,.59),vec3(.016,.73,.77),.43+.42*sin(p.y*.77+p.x*.15+t*.47));
   base+=.043*line+caustic*vec3(.087,.148,.139);
   base=mix(base,vec3(.01,.118,.38),stripe*.69);
   base*=1.-.49*shade;
   vec3 refl=reflect(-v,n);
   float sun=pow(max(dot(refl,normalize(vec3(-.42,.74,-.62))),0.),145.);
   float sun2=pow(max(dot(refl,normalize(vec3(-.8,.44,-.21))),0.),98.);
   float fresnel=pow(1.-view,2.45);
   if(uMeadow>.5){
    vec3 jade=vec3(.015,.119,.086)+base*vec3(.89,.81,.62);
    float rippleEdge=smoothstep(.71,.77,caustic+.05*sin(uv.x*7.+t));
    base=mix(base,jade,.81)+vec3(.151,.164,.111)*rippleEdge;
   }
   base=mix(base,vec3(.63,.94,1.),.085+.74*fresnel);
   vec2 mirror=projected.xy/projected.w+n.xz*vec2(.106,.143);
   vec4 sheen=texture2D(tDiffuse,mirror);
   float covered=step(.001,min(min(mirror.x,mirror.y),min(1.-mirror.x,1.-mirror.y)));
   base=mix(base,clamp(sheen.rgb,0.,1.)*vec3(.72,.92,1.),covered*sheen.a*clamp(.25+.71*fresnel,.2,.68));
   base+=(sun+sun2)*.42+vec3(.66,.95,1.)*(foam*.69+r*.58);
   base=mix(base,base*vec3(.53,.405,.66)+vec3(.55,.17,.06)*fresnel,twilight);
   float mask=smoothstep(.55,1.74,dist);
   gl_FragColor=vec4(base,.59+.41*mask);
   #include <colorspace_fragment>
 }`
function poolFloor(g,w,d,twilight){
 const plane=new T.PlaneGeometry(w,d,Math.round(w*5),Math.round(d*5))

 const u={t:{value:0},dim:{value:new T.Vector2(w*.5,d*.5)},twilight,lane:{value:[new T.Vector4(),new T.Vector4()]}}
 const o=new Reflector(plane,{textureWidth:512,textureHeight:360,multisample:0,shader:{uniforms:{...u,color:{value:null},textureMatrix:{value:null},tDiffuse:{value:null}},fragmentShader:ripple,vertexShader:`
 uniform float t;uniform mat4 textureMatrix;varying vec3 world;varying vec4 projected;
 void main(){
  projected=textureMatrix*vec4(position,1.);vec3 p=(modelMatrix*vec4(position,1.)).xyz;
  p.y=.022*sin(p.x*2.+t*1.65)+.016*cos(p.z*4.+p.x*1.5-t*1.74);
  world=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`}})
 o.rotation.x=-PI/2;g.add(o)
 const before=o.onBeforeRender
 o.onBeforeRender=function(renderer,scene,camera){
  this.getReflectionCamera(camera).layers.set(2)
  before.call(this,renderer,scene,camera)
 }
 o.getRenderTarget().texture.type=T.UnsignedByteType
 Object.assign(o.material,{transparent:true,depthWrite:false,toneMapped:false})
 o.material.uniforms.twilight=twilight
 o.material.uniforms.uMeadow=meadow
 o.renderOrder=2
 box(g,'#0784ad',0,-2.66,0,w,.15,d)
 return o.material.uniforms
}
function numbers(g,i,x,y,z){
 const map=texture(192,128,(c,w,h)=>{
  c.fillStyle=team[i];c.fillRect(0,0,w,h);c.fillStyle='white'
  c.textAlign='center';c.font='italic 900 119px Arial';c.fillText(i+1,90,109)
 })
 return sheet(g,new T.MeshBasicMaterial({map}),x,y,z,.88,.586)
}
function floatLine(g,x1,x2,z){
 line(g,'#c8e3fa',[x1,-.022,z],[x2,-.022,z],.04)
 const n=Math.floor((x2-x1)/.28)
 for(let j=0;j<n;j++){
  const x=x1+(x2-x1)*(j+.5)/n,end=j<16||j>=n-16
  const hue=end?'#ff523a':z===0?'#ffc217':'#036acc'
  const c=paint(j%10<4&&!end?white:hue,'satin')
  rod(g,c,x,.05,z,.11,.11,.26,12).rotation.z=PI/2
  rod(g,c,x,.05,z,.142,.142,.178,12).rotation.z=PI/2
  rod(g,paint('#ffffff','soft'),x,.05,z,.144,.144,.025,12).rotation.z=PI/2
 }
}
export function pool(scene,diving,twilight){
 const root=group(scene),g=group(root),w=diving?24:54,d=diving?22:18
 const u=poolFloor(root,w,d,twilight)
 const start=-25
 for(const sign of [-1,1]){
  const edge=d/2*sign
  box(g,white,0,-1.08,edge+sign*3.55,80,2.58,7.1,.094)
  box(g,'#37ccc3',0,.216,edge+sign*3.95,80,.048,6.43)
  box(g,'#0b8cc9',0,.064,edge,80,.115,.136)
  for(let j=-36;j<=36;j++){
   box(g,'#a9cfe9',j,.21,edge+.36*sign,.016,.02,.68)
   if(j%3===0){
    box(g,'#d5f5ff',j,.23,edge+sign*2.85,.016,.04,4.41)
   }
  }
  const side=w*.5*sign
  box(g,'#effaff',side+sign*3.6,-1,0,7.22,2.4,d,.09)
  for(let j=-7;j<=7;j++){
   box(g,'#bbe6ff',side+sign*3.24,.196,j*1.25,6.4,.038,.039)
  }
 }
 if(!diving){
  for(const z of [-7.6,-3.8,0,3.8,7.6])floatLine(g,-27,27,z)
  for(const i of [0,1]){
   const z=i?-1.9:1.9
   box(g,white,start-1.34,.19,z,2.72,.42,3.74,.09)
   box(g,navy,start-.55,.62,z,.95,.6,1.21,.114)
   box(g,white,start-.42,.9,z,1.47,.13,1.54,.046)
   box(g,team[i],start-.42,.985,z,1.46,.064,1.56,.028)
   numbers(g,i,start-.062,.61,z).rotation.y=PI/2
   box(g,team[i],26.44,.08,z,.6,.69,3.69,.04)
   box(g,'#ffe447',26.44,.43,z,.6,.043,3.61)
  }
  for(let x=-20;x<=20;x+=5){
   for(const k of [-1,1]){
    const map=texture(256,88,(c,w,h)=>{
     c.fillStyle='#103772';c.fillRect(0,0,w,h);c.font='italic 900 73px Arial'
     c.textAlign='center';c.fillStyle='#fff9df';c.fillText((25+x)+' m',w*.5,70)
    })
    sheet(g,new T.MeshBasicMaterial({map}),x,.28,k*10.26,2.86,1.02,true)
   }
  }
 }else{
  for(const i of [0,1]){
   const x=i?2.4:-2.4
   box(g,navy,x,3.43,-9.57,2.51,8.1,2,.32)
   box(g,'#cbdfff',x,3.42,-9.33,1.78,8.12,2.13,.23)
   box(g,team[i],x,3.42,-8.36,.58,8.12,.32,.13)
   box(g,white,x,7.03,-7.17,2.96,.69,8.79,.136)
   box(g,team[i],x,7.365,-7.17,2.98,.144,8.79,.044)
   box(g,navy,x,7.44,-6.96,2.72,.067,8.04,.028)
   for(const k of [-1,1]){
    const a=x+k*1.32
    tube(g,metal,[[a,7.44,-5.41],[a,8.55,-5.41],[a,8.72,-5.74],[a,8.72,-10.73],[a,8.54,-10.93],[a,7.43,-10.93]],.068)
    for(const d of [-7.1,-9.24])line(g,metal,[a,7.46,d],[a,8.72,d],.06)
   }
   numbers(g,i,x,7.015,-2.765)
  }
  for(const k of [-1,1]){
   floatLine(g,-12,12,k*7)
   for(let j=0;j<3;j++){
    const r=group(g,k*(9+j*.44),0,4+j*.79)
    ring(r,paint(j===1?'#ffb500':team[j%2],'satin'),0,0,0,.74,.24).rotation.x=PI*.51
   }
  }
 }
 batch(g,false,true)
 return {root,draw(t,points){
  u.t.value=t
  points.forEach(({x,z,power,amount},i)=>u.lane.value[i].set(x,z,diving?0:amount,power))
 }}
}
// Recycle the same beads. Ballistic arcs and ripples branch from the
// moving hand or the actual entry point, not random screen coordinates.
export function spray(g){
 const R=random(2881)
 const geom=new T.SphereGeometry(1,7,5)
 const mat=new T.MeshBasicMaterial({transparent:true,opacity:.71,depthWrite:false})
 const beads=new T.InstancedMesh(geom,mat,172)
 beads.frustumCulled=false;beads.renderOrder=4;g.add(beads)
 const details=Array.from({length:beads.count},(_,j)=>{
  beads.setColorAt(j,new T.Color(['#ffffff','#dbfdff','#fffdeb','#8bf5ff'][j%4]))
  return [R(),R(),R(),R()]
 })
 const ripple=Array.from({length:3},()=>{
  const r=new T.Mesh(new T.RingGeometry(.92,1,66),new T.MeshBasicMaterial({color:0xeeffff,transparent:true,depthWrite:false}))
  r.rotation.x=-PI/2;g.add(r);r.renderOrder=3;return r
 })
 const o=new T.Object3D()
 return (age,x,z,intensity,burst=false,speed=1)=>{
  beads.visible=age>=0&&intensity>0
  ripple.forEach((r,j)=>{
   const p=(age-j*.127)*.81
   r.visible=burst&&beads.visible&&p>=0&&p<1
   if(r.visible){
    r.position.set(x,.057,z);r.scale.setScalar(.18+p*2)
    r.material.opacity=.69*(1-p)
   }
  })
  if(!beads.visible)return
  let total=0
  for(const [j,[a,b,c,d]] of details.entries()){
   const u=burst?(age-d*.18)/(.41+a*.62):(age*(1.72+c*.6)+a)%1
   if(u<0||u>1)continue
   const jump=u*(1-u)*4,sz=(.014+c*.047)*(.4+.67*jump)*intensity
   let dx,dz,dy
   if(burst){
    const radius=(.24+u*(.49+.94*b))*intensity
    dx=radius*Math.cos(b*TAU*4);dz=radius*Math.sin(b*TAU*4)
    dy=(.25+1.7*a)*jump*intensity
   }else{
    const tail=j%3===0
    dx=(tail?-1.18:-.21)-u*(tail?2.61:1.61)*speed+b*.62
    dz=(j%2?1:-1)*((tail?.22:.56)+u*.67+d*.278)
    dy=(.022+.36*jump*b)*intensity
   }
   o.position.set(x+dx,dy+.052,z+dz)
   o.rotation.set(.2,b,.52-u)
   o.scale.set(sz,sz*(burst?2.4-u:1.47),sz)
   o.updateMatrix();beads.setMatrixAt(total++,o.matrix)
  }
  beads.count=total;beads.instanceMatrix.needsUpdate=true
 }
}

