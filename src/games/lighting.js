import {T,V,texture} from '../kit.js'
import {softbox} from '../sculpt.js'
import {meadow} from './theme.js'

function skyDome(scene,twilight,direction){
 const sky=new T.Mesh(new T.SphereGeometry(435,32,18),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,toneMapped:false,
  uniforms:{uDusk:twilight,uSun:{value:direction},uMeadow:meadow},
  vertexShader:`
   varying vec3 ray;
   void main(){
    ray=position;
    vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
    gl_Position=p.xyww;
   }`,
  fragmentShader:`
   varying vec3 ray;
   uniform float uDusk,uMeadow;
   uniform vec3 uSun;
   float hash21(vec2 p){
    vec3 k=fract(p.xyx*vec3(.1031,.103,.0973));
    k+=dot(k,k.yzx+33.33);
    return fract((k.x+k.y)*k.z);
   }
   float cloudNoise(vec2 p){
    vec2 u=fract(p),g=floor(p);
    u=u*u*(3.-2.*u);
    return mix(mix(hash21(g),hash21(g+vec2(1,0)),u.x),
               mix(hash21(g+vec2(0,1)),hash21(g+1.),u.x),u.y);
   }
   void main(){
    vec3 d=normalize(ray);
    float v=max(0.,d.y);
    vec3 day=mix(vec3(.69,.947,1.),vec3(.079,.51,.965),smoothstep(.0,.48,v));
    day=mix(day,vec3(.024,.248,.816),smoothstep(.4,1.,v));
    vec3 dusk=mix(vec3(1.,.554,.26),vec3(.97,.237,.239),smoothstep(.025,.31,v));
    dusk=mix(dusk,vec3(.116,.109,.42),smoothstep(.24,.68,v));
    float s=max(.0,dot(d,normalize(uSun)));
    vec3 color=mix(day,dusk,uDusk);
    vec3 honey=mix(vec3(1.,.987,.78),vec3(1.,.52,.165),uDusk);
    color+=honey*(.27*pow(s,8.)+.60*pow(s,145.)+1.75*smoothstep(.9985,.9989,s));
    if(uMeadow>.5){
     float fade=smoothstep(.015,.345,v);
     vec3 noon=mix(vec3(.72,.91,.84),vec3(.108,.548,.806),fade);
     noon=mix(noon,vec3(.033,.215,.513),smoothstep(.2,.89,v));
     vec3 sunset=mix(vec3(1.,.60,.29),vec3(.525,.285,.394),fade);
     sunset=mix(sunset,vec3(.052,.092,.244),smoothstep(.17,.7,v));
     color=mix(noon,sunset,uDusk);
     vec2 p=d.xz/(v+.18)*vec2(1.15,1.75);
     float fleck=cloudNoise(4.9*p);
     float mass=cloudNoise(p)*.64+cloudNoise(2.6*p)*.25+fleck*.11;
     float fringe=smoothstep(.528,.59,mass)*smoothstep(.02,.12,v);
     vec3 warm=mix(vec3(1.,.986,.856),vec3(1.,.704,.408),uDusk);
     vec3 bottom=mix(vec3(.64,.843,.887),vec3(.658,.35,.396),uDusk);
     color=mix(color,mix(bottom,warm,smoothstep(.55,.598,mass+.036*fleck)),fringe*.92);
     float shine=max(0.,dot(d,normalize(vec3(-.41,.18,-1.))));
     color+=warm*(.36*pow(shine,21.)+.32*pow(shine,320.)+.93*smoothstep(.99958,.99968,shine));
    }
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`
 }))
 sky.renderOrder=100
 sky.frustumCulled=false
 scene.add(sky)
}
export function daylightRig(scene,renderer,twilight){
 const hemi=new T.HemisphereLight(),key=new T.DirectionalLight()
 const fill=new T.DirectionalLight(),rim=new T.DirectionalLight()
 fill.position.set(.57,.08,1);rim.position.set(.64,.77,-1.15)
 scene.add(hemi,key,key.target,fill,rim)
 for(const lamp of [hemi,key,fill,rim])lamp.layers.enable(2)
 softbox(renderer,scene,.21)
 scene.fog=new T.Fog('#b7dff5',92,240)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 const sun=V(-.84,1.29,.72).normalize(),at=V()
 skyDome(scene,twilight,sun)
 key.castShadow=true
 const shadow=key.shadow,camera=shadow.camera
 const size=renderer.capabilities.maxTextureSize>=2048?2048:1024
 shadow.mapSize.set(size,size)
 let span=0,evening=false
 const lightRight=V(),lightUp=V(),up=V(0,1,0)
 const lights=[],structures=[]
 function stadium(){scene.traverse(m=>{if(m.isMesh&&m.castShadow)structures.push(m)})}
 function fit(mode,view,kind,pair,eye){
  const visit=mode==='preview'&&view==='arena'
  const wide=visit&&eye.distanceToSquared(pair[0].root.position)>20*20
  // Keep detailed shadows close to the action. A long lead must still cast
  // both runners' shadows. Wide orbit views reuse a full stadium map.
  const a=pair[0].root.position,b=pair[1].root.position
  let half
  if(wide){at.set(0,0,0);half=86}
  else if(mode==='roam'){at.copy(a);at.y=1.5;half=13}
  else if(mode==='awards'){at.set(0,1,-14);half=6}
  else if(visit){at.set(-25,1,24);half=7.6}
  else if(mode==='preview'){at.set(0,1,11.45);half=5.6}
  else if(['swim','gym','dive'].includes(kind)){at.lerpVectors(a,b,.5);at.y+=.7;half=kind==='swim'?Math.max(7,Math.ceil(a.distanceTo(b)*.64)):7.4}
  else if(kind==='sprint'||kind==='lap'){
   at.lerpVectors(a,b,.5);at.y=1
   half=6+Math.floor(a.distanceTo(b)*.5)
  }else{at.set(0,1,0);half=kind==='boxer'?10.4:13.8}
  // Light-space texel alignment stops sub-pixel movement on the floor.
  if(!wide){
   const step=half*2/size
   const x=at.dot(lightRight),y=at.dot(lightUp)
   at.addScaledVector(lightRight,Math.round(x/step)*step-x).addScaledVector(lightUp,Math.round(y/step)*step-y)
  }
  if(half!==span||shadow.autoUpdate===wide){
   for(const m of structures)m.castShadow=wide
   span=half
   const unit=span*2/size
   Object.assign(camera,{left:-span,right:span,top:span,bottom:-span,near:1,far:wide?244:span*2+44})
   camera.updateProjectionMatrix()
   shadow.normalBias=unit*(wide?.61:1.35)
   shadow.bias=-unit*(wide?.32:.50)/camera.far
   shadow.radius=(wide?1.45:Math.max(1.55,Math.min(4.1,.023/unit)))*(evening?1.08:1)
   shadow.needsUpdate=true;shadow.autoUpdate=!wide
  }
  key.target.position.copy(at)
  key.position.copy(at).addScaledVector(sun,wide?120:span+20)
 }
 function toggle(dusk,clouds,lamps){
  span=0;evening=dusk;twilight.value=dusk?1:0
  sun.set(dusk?-.91:-.86,dusk?.57:1.20,dusk?-.55:.71).normalize()
  key.position.copy(key.target.position).addScaledVector(sun,20)
  lightRight.crossVectors(up,sun).normalize();lightUp.crossVectors(sun,lightRight)
  key.color.set(dusk?'#ffab61':'#ffedcc')
  key.intensity=dusk?3.21:2.09
  shadow.intensity=dusk?.82:.68
  hemi.color.set(dusk?'#bcbffa':'#d4e8ff')
  hemi.groundColor.set(dusk?'#df8ba1':'#ffe2ce')
  hemi.intensity=dusk?.98:1.18
  fill.color.set(dusk?'#ffe2da':'#f5f9ff');fill.intensity=dusk?.93:.51
  rim.color.set(dusk?'#ccaaff':'#fff2c7');rim.intensity=dusk?.89:1.48
  scene.environmentIntensity=dusk?.162:.209
  scene.fog.color.set(dusk?'#ffb390':'#b1def0')
  if(meadow.value){
   scene.fog.color.set(dusk?'#ffc698':'#b2dae1')
   key.color.set(dusk?'#ffb573':'#fff0bf')
   key.intensity=dusk?2.95:2.3
   rim.color.set(dusk?'#ffcf8d':'#fff6ca')
   rim.intensity=dusk?1.32:1.12
   hemi.color.set(dusk?'#aba9dd':'#bfdff2')
   hemi.groundColor.set(dusk?'#ee9e8a':'#c7dcac')
   fill.color.set(dusk?'#ffd9bf':'#d8f2ef')
   shadow.intensity=dusk?.73:.61
  }
  lamps.color.set(dusk?'#ffefb1':'#f2ffff')
  clouds.traverse(o=>{
   if(!o.isMesh)return
   if(!o.userData.skyTint){o.material=o.material.clone();o.userData.skyTint=true}
   o.material.color.set(dusk?'#ffcfb0':'#fffef7')
  })
  if(!lights.length){
   const halo=texture(192,192,c=>{
    const g=c.createRadialGradient(96,96,0,96,96,96)
    for(const [r,col] of [[0,'#fffbe4ee'],[.22,'#fff3c6bd'],[.48,'#ffcf7e56'],[1,'#ffbf6000']])g.addColorStop(r,col)
    c.fillStyle=g;c.fillRect(0,0,192,192)
   })
   const glow=new T.SpriteMaterial({map:halo,depthWrite:false,fog:false,transparent:true,blending:T.AdditiveBlending,opacity:.77})
   for(const x of [-1,1])for(const z of [-1,1]){
    const s=new T.Sprite(glow)
    s.position.set(x*(26+Math.sin(.15*Math.PI)*43.86),19,z*Math.cos(.15*Math.PI)*43.86)
    s.scale.set(11.1,8.3,1);clouds.parent.add(s);lights.push(s)
   }
  }
  for(const s of lights)s.visible=dusk
 }
 return {fit,toggle,shadow,stadium}
}

