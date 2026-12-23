import {T,texture,random,TAU} from '../kit.js'

// Repeatable height and colour tiles. Filtering down to a uniform tint at
// distance prevents individual blades or rubber granules from shimmering.
function tile(size,draw){
 const t=texture(size,size,draw,1)
 t.colorSpace=T.NoColorSpace
 return t
}
function grass(){
 return tile(512,(ctx,w,h)=>{
  const r=random(18161)
  ctx.fillStyle='#757575';ctx.fillRect(0,0,w,h)
  // Larger, feathered clumps break up the short bright cut tips.
  for(let k=0;k<350;k++){
   const x=r()*w,y=r()*h,s=5+17*r()
   const shade=ctx.createRadialGradient(x,y,.0,x,y,s)
   shade.addColorStop(0,k%2?'#eeeeee72':'#1818185c');shade.addColorStop(1,'#77777700')
   ctx.fillStyle=shade;ctx.fillRect(x-s,y-s,s*2,s*2)
  }
  const tones=['#29292988','#dededea8','#393939bc','#fafafa9c','#07070777','#eeeeee5f','#aaaaaab7']
  for(let i=0;i<14500;i++){
   const x=r()*w,y=r()*h,q=1+1.7*r()
   for(let j=-1;j<=1;j++){
    const a=(j+r()-.5)*.6+.33*Math.sin(.11*y),u=(5+7*r())*Math.sin(a),v=3+7*r()
    ctx.fillStyle=tones[r()*tones.length|0]
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+u-q*.24,y-v)
    ctx.quadraticCurveTo(x+u*.63+q,y-v*.32,x+q,y+.4);ctx.fill()
   }
  }
 })
}
function rubber(){
 return tile(512,(ctx,w,h)=>{
  const r=random(451)
  const pix=ctx.createImageData(w,h)
  for(let i=0;i<pix.data.length;i+=4){
   pix.data[i]=pix.data[i+1]=pix.data[i+2]=70+116*r()
   pix.data[i+3]=255
  }
  ctx.putImageData(pix,0,0)
  const tones=['#fafafa97','#dededeee','#fdfdfde0','#1f1f1faa','#646464ba','#5353539e']
  for(let k=0;k<22000;k++){
   const x=r()*w,y=r()*h,s=.6+r()*1.8
   ctx.fillStyle=tones[r()*6|0];ctx.beginPath()
   ctx.ellipse(x,y,s,.66*s,TAU*r(),0,TAU);ctx.fill()
  }
 })
}
const relief=`
 vec3 dxSurf=dFdx(-vViewPosition),dySurf=dFdy(-vViewPosition);
 vec3 txSurf=cross(dySurf,normal),tySurf=cross(normal,dxSurf);
 float surfaceArea=dot(dxSurf,txSurf);
 vec3 gradSurf=(txSurf*dFdx(grain)+tySurf*dFdy(grain))*sign(surfaceArea)/max(.0000001,abs(surfaceArea));
 normal=normalize(normal-clamp(gradSurf*heightScale,vec3(-.13),vec3(.13)));
`
const lines=`
 float chalk(float distanceToLine,float thickness){
   float aa=max(.001,fwidth(distanceToLine)*.64);
   return 1.-smoothstep(thickness-aa,thickness+aa,abs(distanceToLine));
 }
 float rectLine(vec2 p,vec2 size){
   vec2 d=abs(p)-size;
   return max(d.x,d.y);
 }
`
const turfSource=`
 vec2 p=(vMapUv-.5)*vec2(88.,36.);
 vec2 q=abs(p);
 float trackR=length(vec2(max(q.x-26.,0.),p.y));
 if(trackR>17.998)discard;
 vec2 st=p*.314;
 vec2 nst=mat2(.8,-.6,.6,.8)*p;
 float detail=texture2D(map,st).r-.50;
 float grassTone=texture2D(map,nst*.037).r-.50;
 float grain=detail+.34*(texture2D(map,nst*.18).r-.5);
 float heightScale=.0039;
 // Two mowing directions and a soft transition towards the apron.
 float band=sin((p.x+grassTone*.042)*.725);
 float turn=smoothstep(-.06,.06,band);
 float crossCut=smoothstep(-.075,.075,sin(.88*p.y));
 float fade=1.-smoothstep(8.,37.,length(p*vec2(1.,1.55)));
 vec3 green=mix(vec3(.047,.393,.134),vec3(.104,.484,.149),turn);
 green+=vec3(.051,.087,-.015)*fade+vec3(.011,.024,.004)*crossCut;
 green*=.91+.09*fade+.17*grassTone+.035*sin(p.y*5.6+p.x*.34);
 green*=1.+vec3(1.04,.74,.51)*grain;
 green=mix(green,vec3(.025,.289,.118)*(1.+.58*grain),smoothstep(15.8,18.45,trackR)*.72);
 // Field markings are evaluated at pixel scale even at shoe level.
 float pitch=rectLine(p,vec2(23.33,14.31));
 float area=rectLine(vec2(q.x-19.66,p.y),vec2(3.67,8.94));
 float goal=rectLine(vec2(q.x-21.71,p.y),vec2(1.62,4.5));
 float spot=length(vec2(q.x-18.1,p.y));
 float arc=chalk(spot-4.11,.068)*(1.-step(16.,q.x));
 float line=max(max(chalk(pitch,.082),max(chalk(area,.071),chalk(goal,.078))),arc);
 float radius=length(p);
 line=max(line,1.-smoothstep(.083,.155,spot));
 line=max(line,1.-smoothstep(.104,.19,radius));
 line=max(line,simCenter(p,radius));
 line=max(line,chalk(trackR-17.79,.047));
 vec3 white=vec3(.92,.95,.78)*(1.+.24*grain);
 diffuseColor.rgb*=mix(green,white,line*(.94+.06*detail));
`
const trackSource=`
 vec2 p=vMapUv*5.;
 float distLane=length(vec2(max(abs(p.x)-26.,0.),p.y))-18.;
 float lane=clamp(floor(distLane*.5),0.,5.);
 float across=fract(distLane*.5);
 float grain=texture2D(map,p*.41).r-.5;
 float heightScale=.003;
 float noiseBig=texture2D(map,p*.094).r-.5;
 vec3 race=mix(vec3(.79,.174,.089),vec3(.886,.231,.106),mod(lane,2.));
 race=mix(race,vec3(.91,.294,.113),.34*(1.-smoothstep(1.,5.,distLane)));
 race*=1.-.12*smoothstep(.29,.5,abs(across-.5));
 race*=1.+.64*grain+.18*noiseBig;
 float edge=max(1.-smoothstep(.23,.25,distLane),smoothstep(11.75,11.77,distLane));
 diffuseColor.rgb*=mix(race,vec3(.985,.52,.087)*(1.+.44*grain),edge);
`
function surface(kind,map,paint,roughness){
 const mat=new T.MeshStandardMaterial({map,roughness})
 mat.customProgramCacheKey=()=>kind
 mat.onBeforeCompile=s=>{
  s.fragmentShader=lines+`
   float simCenter(vec2 p,float radius){
    float mid=chalk(p.x,.075)*(1.-step(14.31,abs(p.y)));
    return max(mid,chalk(radius-5.09,.077));
   }
  `+s.fragmentShader.replace('#include <map_fragment>',paint)
   .replace('#include <normal_fragment_maps>',relief)
 }
 return mat
}
export function athletics(){
 return {
  turf:surface('grass-v2',grass(),turfSource,.914),
  track:surface('track-v2',rubber(),trackSource,.79)
 }
}

// A separate print layer is laid on top of the boards or cloth. It leaves the
// grain visible through the coloured zones and gives every court crisp lines.
function courtPrint(kind,width,depth){
 const ring=kind==='boxer',bird=kind==='bird'
 return texture(ring?1536:2048,ring?1536:1152,(c,w,h)=>{
  const R=random(2187)
  c.save()
  c.scale(w/width,h/depth);c.translate(width*.5,depth*.5)
  const rect=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b)}
  function circle(x,y,r,color,thick=0){
   c.beginPath();c.arc(x,y,r,0,TAU)
   if(thick){c.lineWidth=thick;c.strokeStyle=color;c.stroke()}
   else{c.fillStyle=color;c.fill()}
  }
  function star(x,y,size,color){
   c.beginPath()
   for(let k=0;k<10;k++){
    const a=k*Math.PI/5,l=size*(k%2?.49:1)
    c.lineTo(x+Math.sin(a)*l,y-Math.cos(a)*l)
   }
   c.closePath();c.fillStyle=color;c.fill()
  }
  function shade(x,y,ra,rb,a,b){
   const v=c.createRadialGradient(x,y,ra,x,y,rb)
   v.addColorStop(0,a);v.addColorStop(1,b);return v
  }
  const ivory='#fffbe6',gold='#ffd468',blue='#1174dc',red='#ef4555'
  const wall=ring?'#103266':bird?'#0a487e':'#097b91'
  rect(-width/2,-depth/2,width,depth,wall)
  c.save();c.rotate(.48)
  for(let k=-60;k<=60;k++)rect(k*.34,-14,.112,28,'#77dfff14')
  c.restore()
  c.lineWidth=.042;c.strokeStyle='#b2fbf4a1';c.strokeRect(-width*.5+.11,-depth*.5+.11,width-.22,depth-.22)
  if(ring){
   rect(-3.13,-3.13,6.26,6.26,shade(0,0,.4,4.1,'#389acf','#1153a0'))
   for(const s of [-1,1]){
    rect(s*2.63,-3.13,s*.51,6.26,s<0?blue:red)
    rect(s*2.54,-3.13,s*.035,6.26,ivory)
    for(const q of [-1,1])for(let i=0;i<3;i++){
     c.save();c.translate(2.875*s,q*(1.22+i*.29));c.rotate(q>0?0:Math.PI)
     c.beginPath();c.moveTo(-.15,.1);c.lineTo(0,0);c.lineTo(.15,.1);c.lineTo(.15,-.01);c.lineTo(0,-.11);c.lineTo(-.15,-.01)
     c.closePath();c.fillStyle='#fff7dcba';c.fill();c.restore()
    }
   }
   circle(0,0,2.135,'#e1fdffad',.033)
   circle(0,0,2.05,'#105797')
   circle(0,0,1.824,'#194b85')
   circle(0,0,1.78,'#ffe589',.019)
   circle(0,0,1.7,shade(-.6,-.55,0,2.4,'#349ed2','#1358a2'))
   for(let k=0;k<60;k++){
    const a=k*TAU/60
    circle(Math.cos(a)*1.94,Math.sin(a)*1.94,k%5?.014:.037,'#fff1c6cc')
   }
   star(0,.049,1.535,'#103b7661')
   star(0,0,1.50,ivory)
   star(0,0,1.401,shade(.05,-.72,0,2.27,'#ffe779','#ffa72e'))
   for(let k=0;k<5;k++){
    c.save();c.rotate(k*TAU/5);c.beginPath()
    c.moveTo(0,-1.399);c.lineTo(0,0);c.lineTo(.404,-.555)
    c.closePath();c.fillStyle='#fff7b257';c.fill();c.restore()
   }
  }else{
   const x=bird?7:8.5,y=bird?3.45:4.25,front=bird?2.07:2.85
   const zone=bird?'#10b488':'#ffbd66'
   rect(-x-.125,-y-.125,2*x+.25,2*y+.25,'#063d66a6')
   rect(-x,-y,x*2,y*2,bird?'#0c9977':'#eba458')
   rect(-front,-y,front*2,2*y,zone)
   c.save();c.beginPath();c.rect(-x,-y,x*2,y*2);c.clip()
   if(bird){
    for(let k=-4;k<=4;k++){
     rect(k*1.58,-y,.022,2*y,'#0648584d')
     rect(k*1.58+.022,-y,.012,2*y,'#acffa93b')
    }
    for(let j=-12;j<=12;j++)rect(-x,j*.634,x*2,.315,'#a2fcb609')
    rect(-x,-y,x*2,y*2,shade(0,-2.,0,8.5,'#6fff9d31','#06377143'))
   }else{
    // Staggered maple boards, ends, varnish and curved growth lines.
    for(let row=-10;row<10;row++){
     const v=row*.462
     let u=-x-R()*2.81
     while(u<x){
      const l=1.98+R()*2.6
      c.globalAlpha=.03+.118*R()
      rect(u,v,l,.462,R()<.42?'#713005':'#fff4b8')
      c.globalAlpha=1
      rect(u,v,l,.012,'#8f42195a');rect(u,v,.014,.462,'#7c361747')
      rect(u,v+.013,l,.012,'#ffffed6b')
      for(let i=0;i<16;i++){
       const t=v+.015+.42*R(),b=(R()-.5)*.095
       c.beginPath();c.moveTo(u,t);c.bezierCurveTo(u+.57,t+b,u+l*.52,t-b,u+l,t+b*.42)
       c.strokeStyle=i%3?'#fff9dd2b':'#9c401720';c.lineWidth=.006+R()*.013;c.stroke()
      }
      u+=l
     }
    }
    rect(-x,-y,x*2,y*2,shade(-.6,-2,1.1,9,'#ffe69f28','#bc421927'))
   }
   c.restore()
   for(const i of [-1,1]){
    if(bird){
     rect(i*6.21-.031,-y,.062,2*y,ivory)
     rect(-x,i*2.9-.031,x*2,.062,ivory)
     rect(i*2.07,-.031,i*(x-2.07),.062,ivory)
    }
    rect(front*i-.035,-y,.07,2*y,ivory)
    rect(i*x-.043,-y,.086,2*y,ivory);rect(-x,i*y-.042,2*x,.084,ivory)
    rect(-.039,-y,.078,2*y,ivory)
    for(const side of [-1,1]){
     c.save();c.translate(i*(x+.72),side*(y-.81));c.rotate(i*Math.PI/2)
     for(let k=0;k<3;k++){
      const d=k*.225-.24
      c.beginPath();c.moveTo(-.63,d);c.lineTo(.63,d);c.lineTo(.47,d+.125);c.lineTo(-.47,d+.125)
      c.closePath();c.fillStyle=k===0?gold:'#95f4edc4';c.fill()
     }
     c.restore()
    }
    c.save();c.translate(0,(y+.68)*i);if(i<0)c.rotate(Math.PI)
    c.scale(.012,.012);c.font='italic 900 51px Arial';c.textAlign='center'
    c.fillStyle=ivory;c.fillText('羊羊运动会',0,16)
    for(const j of [-1,1]){
     star(j*172,0,24,gold)
     for(let k=0;k<3;k++)rect(j*206,-15+k*12,j*(76-14*k),6,'#ffeca5ce')
    }
    c.restore()
   }
  }
  c.restore()
  const pixels=c.getImageData(0,0,w,h)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const a=4*(j*w+i)
   const n=(R()-.5)*(ring?15:bird?12:9)+(ring?((i+j)%4===1?6:-2):0)
   pixels.data[a]+=n;pixels.data[a+1]+=n;pixels.data[a+2]+=n
  }
  c.putImageData(pixels,0,0)
 })
}
export function gameFloor(kind,w,d){
 const maple=kind==='volley',boxing=kind==='boxer'
 const m=new T.MeshStandardMaterial({map:courtPrint(kind,w,d),roughness:maple?.46:boxing?.8:.69,metalness:.015})
 if(maple){
  // Broad window highlights on the varnish follow viewing direction.
  m.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 xy=abs(vMapUv-.5)*vec2(20.6,11.34);
    float wood=(1.-smoothstep(8.43,8.48,xy.x))*(1.-smoothstep(4.19,4.24,xy.y));
    vec3 viewRay=normalize(vViewPosition);
    float streak=pow(max(0.,dot(viewRay,normalize(vec3(.216,.091,1.)))),88.);
    float glaze=pow(max(0.,dot(viewRay,normalize(vec3(-.205,.018,1.)))),50.);
    outgoingLight+=wood*vec3(1.,.919,.786)*(.10*streak+.055*glaze);
    #include <opaque_fragment>`)
  }
 }
 return m
}

// One draw for the timber deck. Object-space coordinates include the slope
// and give adjacent planks different cuts from the same grain.
export function timber(model){
 const grain=texture(1024,256,(c,w,h)=>{
  const r=random(4587)
  c.fillStyle='#fff3db';c.fillRect(0,0,w,h)
  for(let i=0;i<780;i++){
   const x=r()*w,y=r()*h,len=22+410*r(),b=r()*9-4
   c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+.19*len,y+b,x+.51*len,y-b,x+len,y+b*.5)
   c.lineWidth=r()*1.61+.46;c.strokeStyle=i%3?'#ac542628':'#ffeba2be';c.stroke()
  }
  for(let j=0;j<8;j++){
   const x=r()*w,y=r()*h
   for(let i=1;i<6;i++){
    c.beginPath();c.ellipse(x,y,i*4.6,i*.92,0,0,TAU);c.strokeStyle='#9f371b36';c.lineWidth=.89;c.stroke()
   }
  }
 },1)
 model.material=model.material.clone()
 model.material.onBeforeCompile=s=>{
  s.uniforms.uOak={value:grain}
  s.vertexShader='varying vec3 vBoard;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vBoard=position;')
  s.fragmentShader='uniform sampler2D uOak;varying vec3 vBoard;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float row=floor(vBoard.z/.823+.5);
    vec2 coord=vec2(vBoard.x*.096+row*.381,vBoard.z*.29+row*.54);
    float seam=abs(fract(vBoard.z/.823+.5)-.5);
    float border=smoothstep(.468,.497,seam);
    float edge=smoothstep(.409,.451,seam)*(1.-smoothstep(.454,.47,seam));
    diffuseColor.rgb*=texture2D(uOak,coord).rgb*vec3(1.,1.135,1.365)*(1.-.43*border+.14*edge);
    vec2 stud=vec2(abs(vBoard.x)-6.35,vBoard.z-row*.823);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.215,.125,.073),1.-smoothstep(.041,.06,length(stud)));
  `)
 }
}
export function entranceGlass(){
 const map=texture(1536,320,(c,w,h)=>{
  const sky=c.createLinearGradient(0,0,0,h)
  for(const [y,col] of [[0,'#0a4669'],[.47,'#1e96ab'],[.61,'#48b8bc'],[.64,'#2495a7'],[1,'#176381']])sky.addColorStop(y,col)
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  for(let j=0;j<13;j++){
   c.beginPath();c.ellipse(j*129,226,96,35+24*Math.sin(j*3.7),0,0,TAU)
   c.fillStyle='#16466942';c.fill()
  }
  for(let j=0;j<3;j++)for(const [o,size] of [[80,79],[177,22]]){
   const x=j*512+o
   c.fillStyle='#c0ffff2e';c.beginPath();c.moveTo(x,0);c.lineTo(x+size,0);c.lineTo(x+size-168,h);c.lineTo(x-168,h);c.fill()
  }
  for(let k=0;k<6;k++){
   const x=k*256
   c.lineWidth=12;c.strokeStyle='#123952';c.strokeRect(x,0,256,h)
   c.lineWidth=2;c.strokeStyle='#acf5f580';c.strokeRect(x+9,9,238,h-18)
   c.fillStyle='#b3ffff77';c.fillRect(x+7,189,242,6)
   for(let i=0;i<5;i++){c.fillStyle='#b6f4f492';c.fillRect(x+12+51*i,200,27,3)}
  }
 })
 return new T.MeshStandardMaterial({map,roughness:.28,metalness:.16})
}
