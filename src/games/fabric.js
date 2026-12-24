import {T,random,texture} from '../kit.js'
import {meadow} from './theme.js'

export const cartoon={value:1}
try{if(localStorage.getItem('sheep.look')==='studio')cartoon.value=0}catch{}

// Use the original vertex paint. Lighting uses the skinned normal before
// fabric bump mapping, so the shadow boundary follows the drawing in motion.
const celShader=`
 if(uCartoon>.5){
  vec3 n=nonPerturbedNormal;
  vec3 toViewer=normalize(vViewPosition);
  float angle=abs(dot(n,toViewer));
  float hemi=dot(n,normalize(vec3(-.54,.68,.67)));
  float w=clamp(fwidth(hemi),.014,.085);
  float faceLight=smoothstep(-.055-w,-.055+w,hemi);
  float band=smoothstep(.69-w,.69+w,hemi);
  vec3 lightPaint=mix(vec3(.635,.696,.832),vec3(1.032,1.011,.991),faceLight);
  lightPaint+=vec3(.058,.06,.077)*band;
  lightPaint*=mix(vec3(1.),vec3(.97,.80,.78),uDusk);
  vec3 celPaint=paintBase*lightPaint;
  celPaint+=uPeach*vec3(.034,.058,.046)*mix(1.,.61,uDusk);
  celPaint*=1.-.16*coverInk;
  float feather=clamp(fwidth(angle),.018,.094);
  float line=1.-smoothstep(.146,.146+1.38*feather,angle);
  vec3 ink=mix(vec3(.039,.018,.032),paintBase*.071,.34);
  float gloss=dot(reflect(-toViewer,n),normalize(vec3(-.42,.48,.79)));
  if(uMeadow>.5){
   // Warm lit planes, skylight in the shadows and a fine edge on the sun side.
   float lightBand=smoothstep(-.085-1.35*w,-.085+1.35*w,hemi);
   vec3 tint=mix(vec3(.536,.706,.793),vec3(1.09,1.043,.94),lightBand);
   float faceWash=smoothstep(-.42,.22,hemi);
   tint=mix(tint,mix(vec3(.82,.79,.84),vec3(1.055,1.032,.996),faceWash),uPeach*.87);
   tint=mix(tint,mix(vec3(.72,.85,.97),vec3(1.04,1.055,1.11),faceWash),uVelour*.81);
   tint*=mix(vec3(1.),vec3(1.,.793,.738),uDusk);
   vec3 brushed=paintBase*tint*(1.-coverInk*.19);
   brushed+=vec3(.033,.051,.04)*uPeach+paintBase*vec3(.053,.049,.018)*band;
   float edge=(1.-smoothstep(.14,.44,angle))*smoothstep(.08,.52,hemi);
   brushed+=vec3(.168,.135,.066)*edge*(.42+uVelour*.58);
   celPaint=mix(celPaint,brushed,.87);
   ink=mix(ink,paintBase*vec3(.152,.203,.239)+vec3(.016,.023,.031),.66);
   line=1.-smoothstep(.106,.138+feather*1.08,angle);
  }
  celPaint+=uHard*vec3(.33,.31,.25)*smoothstep(.962,.979,gloss);
  outgoingLight=mix(outgoingLight,mix(celPaint,ink,line*.94),.967);
 }
 #include <opaque_fragment>`

// All lightweight rigs have positions and bind normals but no UVs.
// Project the same tile from three axes before skinning. Mips soften the pile
// as it gets smaller, and the maps stay pinned to the mesh as the joints turn.
const tiles=new Map()
function relief(kind){
 if(tiles.has(kind))return tiles.get(kind)
 const map=texture(384,384,(c,w,h)=>{
  const R=random(7341)
  c.fillStyle='#808080';c.fillRect(0,0,w,h)
  c.lineCap='round'
  if(kind==='cloth'){
   // Alternating over/under threads with a fine twill crossing the warp.
   for(let y=-1;y<=64;y++)for(let x=-1;x<=64;x++){
    const warp=(x+y)%2===0
    c.save();c.translate(x*6,y*6);if(warp)c.rotate(Math.PI/2)
    c.fillStyle='#303030';c.fillRect(-3,-3,6,6)
    c.fillStyle='#8c8c8c';c.fillRect(-2.8,-2.9,5.6,5.8)
    c.fillStyle='#cfcfcf';c.fillRect(-1.7,-2.4,2.4,4.8)
    c.restore()
   }
  }else if(kind==='leather'){
   for(let j=-1;j<=48;j++)for(let i=-1;i<=48;i++){
    const x=i*8+(j%2)*4,y=j*8
    c.fillStyle='#484848';c.beginPath();c.arc(x,y,3.84,0,7);c.fill()
    c.fillStyle='#b6b6b6';c.beginPath();c.arc(x+.15,y-.74,3.06,0,7);c.fill()
   }
  }else{
   const fleece=kind==='fleece'
   for(let k=0;k<(fleece?4600:12800);k++){
    const cx=R()*w,cy=R()*h,r=1+R()*4.5,t=R()*6.28
    const s=R()*.6+.2
    for(const x of [cx,cx<w/2?cx+w:cx-w])for(const y of [cy,cy<h/2?cy+h:cy-h]){
     if(x<-12||x>w+12||y<-12||y>h+12)continue
     for(const i of [1,0]){
      c.beginPath()
      if(fleece)c.arc(x,y+i*1.2,r,t,t+4.8)
      else{c.moveTo(x,y+i);c.quadraticCurveTo(x+r*.3,y+3+i,x+r*.33+1,y+8+i)}
      c.lineWidth=fleece?2.2:1.12
      c.strokeStyle=i?'rgba(24,24,24,'+s*.68+')':'rgba(240,240,240,'+s*.73+')'
      c.stroke()
     }
    }
   }
  }
  const pixels=c.getImageData(0,0,w,h)
  for(let i=0;i<pixels.data.length;i+=4){
   const h=pixels.data[i]+(R()-.5)*46
   pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=h
  }
  c.putImageData(pixels,0,0)
 },1)
 map.colorSpace=T.NoColorSpace;map.anisotropy=2
 tiles.set(kind,map)
 return map
}
const grainShader=`
 vec3 wt = vAxes*vAxes;
 wt *= wt;
 wt /= max(dot(wt,vec3(1.0)),0.00001);
 vec3 coords = vRest * uScale;
 float grains = dot(wt, vec3(texture2D(uThread,coords.zy).r,
   texture2D(uThread,coords.xz).r,texture2D(uThread,coords.xy).r)) - .54;
 diffuseColor.rgb *= 1.0 + uContrast * grains;
`
const normalShader=`
 // Use screen derivatives of the filtered height, in the deformed tangent plane.
 vec3 dpX=dFdx(-vViewPosition), dpY=dFdy(-vViewPosition);
 vec3 sx=cross(dpY,normal), sy=cross(normal,dpX);
 float area=dot(dpX,sx);
 vec3 slope=(sx*dFdx(grains)+sy*dFdy(grains)) * sign(area) / max(abs(area),.0000001);
 normal=normalize(normal-clamp(slope*uPile,vec3(-.23),vec3(.23)));
`
export function dress(mesh,contact,twilight){
 const m=mesh.material,name=m.name,ao=contact[name]
 const fleece=/羊绒|绒面/.test(name),fur=/狼毛|腹毛/.test(name)
 const cloth=/补丁|帆布|罗纹|缎面|织物|蝴蝶结|缎带|带 ·|平织带|围嘴|护腕|布鞋|绑带/.test(name)
 const leather=/皮革|鞋面|芭蕾鞋|包头/.test(name)
 const type=fleece?'fleece':fur?'fur':cloth?'cloth':leather?'leather':''
 const skin=/杏桃|暖杏|肌肤|肤色|皮肤|手脚/.test(name)
 const glass=/泳镜(?!带)|镜片|能量石/.test(name),metal=/亮银|额带|镜架|铃铛|王冠|金冠|镀银|鎏金/.test(name)
 const ceramic=/鼻头|泳帽|红榴|珐琅|角质|羊角|鞋面|包头/.test(name)
 const ivory=/眼白|牙齿|瓷白/.test(name)
 if(m.isMeshPhysicalMaterial){
  if(type)m.sheen=0
  if(fleece||fur||skin||cloth)m.clearcoat=0
  if(glass||metal){m.clearcoat=glass?.46:.27;m.clearcoatRoughness=glass?.19:.28}
 }
 if(fleece){m.roughness=.91;if(!m.userData.recolored)m.color.set('#fffdf8')}
 if(skin)m.roughness=.67
 if(ivory){m.roughness=.47;m.emissive.setRGB(.14,.16,.2)}
 if(fur){m.roughness=.84;if(name.includes('狼毛')&&!m.userData.recolored)m.color.set('#74727d')}
 if(cloth)m.roughness=.75
 if(leather)m.roughness=.43
 if(glass)m.roughness=.19
 if(metal)m.roughness=.26
 if(ao){
  let bytes=Uint8Array.from(atob(ao),c=>c.charCodeAt(0))
  const old=mesh.geometry.userData.sourcePoints
  if(old)bytes=Uint8Array.from(old,i=>bytes[i])
  if(bytes.length!==mesh.geometry.attributes.position.count)throw Error('遮蔽顶点数不一致 · '+name)
  mesh.geometry.setAttribute('cavity',new T.BufferAttribute(bytes,1,true))
 }
 if(!ao&&!type&&!glass&&!metal&&!ceramic&&!skin&&!/眼白|眼神光|瞳孔|虹膜|眼缘|眉睫|鼻头|眼线|口腔|舌尖|牙齿|蛋壳|^细节/.test(name))return
 const map=type&&relief(type)
 const settings={fleece:[.63,.205,.00062],fur:[.84,.28,.00077],cloth:[1.35,.34,.0008],leather:[2.19,.32,.00092]}[type]
 const declarations=(ao?'varying float vCover;\n':'')+(type?'varying vec3 vRest, vAxes;\n':'')
 const body=!!(fur||fleece||skin||cloth)
 m.customProgramCacheKey=()=>'athlete5'+Number(!!ao)+Number(!!type)+Number(body)+Number(glass)+Number(metal)+Number(ceramic)
 m.onBeforeCompile=shader=>{
  shader.uniforms.uDusk=twilight
  shader.uniforms.uCartoon=cartoon
  shader.uniforms.uMeadow=meadow
  shader.uniforms.uHard={value:glass||metal?1:ceramic?.26:0}
  shader.uniforms.uVelour={value:fleece?1:fur?.64:0}
  shader.uniforms.uPeach={value:skin?1:0}
  if(type)Object.assign(shader.uniforms,{uThread:{value:map},uScale:{value:settings[0]},uContrast:{value:settings[1]},uPile:{value:settings[2]}})
  shader.uniforms.uCavity={value:skin?.57:fleece?.83:.65}
  shader.uniforms.uEdge={value:fleece?.69:skin?.36:fur?.4:.32}
  shader.uniforms.uBounce={value:skin?.31:fur?.14:cloth?.085:.0}
  shader.vertexShader=declarations+(ao?'attribute float cavity;\n':'')+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n'+(type?'vRest=position;vAxes=normal;':'')+(ao?'vCover=cavity;':''))
  shader.fragmentShader=declarations+'uniform float uDusk,uCavity,uEdge,uBounce,uVelour,uPeach;\n'+(type?'uniform sampler2D uThread;uniform float uScale,uContrast,uPile;\n':'')+shader.fragmentShader
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(type?grainShader:'')+(ao?`
   diffuseColor.rgb *= (1.0-uCavity*vCover*vec3(.82,.94,1.0));`:''))
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(type?normalShader:''))
  if(glass)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 gaze=normalize(vViewPosition);
   vec3 refl=reflect(-gaze,normal);
   float stripe=refl.x*.51+refl.y*.86;
   float highlight=.41*(1.-smoothstep(.036,.095,abs(stripe-.60)))+.14*(1.-smoothstep(.018,.05,abs(stripe-.447)));
   outgoingLight+=vec3(1.,.87,.84)*highlight+vec3(.12,.18,.29)*pow(max(0.,1.-abs(dot(normal,gaze))),2.3);
   #include <opaque_fragment>`)
  if(metal||ceramic)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 toEye=normalize(vViewPosition);
   vec3 mr=reflect(-toEye,normal);
   float f=pow(1.-clamp(dot(normal,toEye),0.,1.),2.74);
   float strip=1.-smoothstep(.06,.143,abs(mr.y-.21*mr.x-.38));
   float flag=smoothstep(.424,.61,mr.y);
   float whiteBox=pow(max(0.,dot(mr,normalize(vec3(-.54,.59,.62)))),13.);
   ${metal?`
   outgoingLight+=diffuseColor.rgb*(.29+.26*flag)+
    vec3(1.,.85,.52)*(strip*.47+whiteBox*.73)+vec3(.62,.84,1.)*f*.64;
   `:`
   outgoingLight+=vec3(.92,.9,1.)*(whiteBox*.13+f*.16)+diffuseColor.rgb*.112;
   `}
   #include <opaque_fragment>`)
  if(body)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 eye=normalize(vViewPosition);
   float edge=pow(1.0-clamp(dot(eye,normal),.0,1.),2.4);
   float strand=clamp(.34+.79*normal.y-.36*normal.x,0.,1.);
   vec3 silk=mix(vec3(1.,.96,.78),vec3(1.,.46,.21)*1.65,uDusk);
   float wrap=1.-max(0.,dot(eye,normal));
   outgoingLight*=mix(vec3(.80,.85,1.0),vec3(1.),smoothstep(-.69,.49,normal.y));
   outgoingLight+=silk*edge*strand*uEdge + vec3(.35,.51,.82)*wrap*wrap*uEdge*.48;
   outgoingLight+=diffuseColor.rgb*uBounce*(.46+.54*max(.0,dot(normal,eye)));
   // A continuous soft nap stays stable in wide shots and in the moving reflection.
   float facing=clamp(dot(normal,eye),0.,1.);
   float faceKey=dot(normal,normalize(vec3(-.65,.49,.63)));
   float lower=1.-smoothstep(-.6,.64,faceKey);
   vec3 wrapColour=mix(vec3(.53,.587,.82),vec3(1.18,1.11,.91),1.-lower);
   float fleeceOcclusion=1.;
   ${ao?'fleeceOcclusion*=1.-vCover*.72;':''}
   vec3 velvet=diffuseColor.rgb*(wrapColour+vec3(.15,.09,.092)*pow(1.-facing,1.4));
   outgoingLight=mix(outgoingLight,velvet,uVelour*.46);
   outgoingLight+=uVelour*fleeceOcclusion*(vec3(.54,.63,.9)*pow(1.-facing,3.)+vec3(.15,.11,.05)*strand);
   outgoingLight+=uPeach*(vec3(.095,.025,.009)*lower*(.62+.38*wrap)+vec3(.08,.046,.024)*facing)*mix(1.,.65,uDusk);
   outgoingLight+=vec3(1.,.66,.18)*pow(1.-facing,3.)*.48*max(0.,-.11-normal.x);

   #include <opaque_fragment>`)
  shader.fragmentShader='uniform float uCartoon,uHard,uMeadow;\n'+shader.fragmentShader
   .replace('#include <color_fragment>','#include <color_fragment>\nvec3 paintBase=diffuseColor.rgb;float coverInk='+(ao?'vCover':'0.')+';')
   .replace('#include <opaque_fragment>',celShader)
 }
}

