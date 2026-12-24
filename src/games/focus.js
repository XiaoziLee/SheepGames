import {T,mesh} from '../kit.js'
import {meadow} from './theme.js'

// Keep the whole silhouettes (including horns, medals and moving fingers)
// on the sharp pass. Only the far stands and gardens use this soft lens.
export function depthLens(scene,renderer,main,target){
 const env=new T.Scene(),sky=scene.children.find(o=>o.material?.uniforms?.uSun)
 const farSky=sky.clone()
 env.add(farSky)
 const lights=scene.children.filter(o=>o.isLight).map(src=>{
  const clone=src.clone()
  clone.castShadow=false;env.add(clone)
  if(clone.target)env.add(clone.target)
  return {src,clone}
 })
 env.fog=new T.Fog(0xafe2f6,8,61)
 env.environment=scene.environment
 const tex=new T.WebGLRenderTarget(8,8,{colorSpace:T.SRGBColorSpace,
   generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,depthBuffer:true})
 const u={sky:{value:tex.texture},size:{value:new T.Vector2()},uMeadow:meadow,opening:{value:0}}
 const panel=mesh(scene,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  depthTest:false,depthWrite:false,toneMapped:false,uniforms:u,
  vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 st;uniform vec2 size;uniform sampler2D sky;uniform float uMeadow,opening;
  void main(){
    float lod=mix(1.2,.32,uMeadow)*(1.-opening);
    vec3 sum=textureLod(sky,st,lod).rgb*.20;
    for(int i=0;i<8;i++){
     float a=float(i)*.785398;
     sum+=textureLod(sky,st+vec2(cos(a),sin(a))*size,lod).rgb*.10;
    }
    gl_FragColor=vec4(sum,1.);
    #include <colorspace_fragment>
  }`
 }))
 panel.frustumCulled=false;panel.renderOrder=-500;panel.visible=false
 const backgroundLens=new T.PerspectiveCamera()

 let lastView='',lastRender=-Infinity
 function draw(camera,active,home,orbit=null){
  sky.visible=!active
  panel.visible=active

  // Cap the distant scenery at 30 Hz. Keep the athletes at display cadence.
  const now=performance.now()
  const view=orbit?[innerWidth,innerHeight,camera.view?.offsetY,meadow.value,scene.fog.color.getHex(),orbit.blend].join('/'):''
  const redraw=active&&(!view||view!==lastView||(orbit.moving&&now-lastRender>=31))
  lastView=view
  if(redraw){
   lastRender=now
   u.opening.value=orbit?1-orbit.blend:0
   for(const {src,clone} of lights){
    clone.position.copy(src.position)
    if(clone.target)clone.target.position.copy(src.target.position)
    clone.color.copy(src.color);clone.intensity=src.intensity
    if(src.groundColor)clone.groundColor.copy(src.groundColor)
   }
   env.fog.color.copy(scene.fog.color);env.environmentIntensity=scene.environmentIntensity
   const f=home?0:Math.min(18,camera.position.y)
   env.fog.near=home?12:8+f;env.fog.far=home?52:60+f
   if(meadow.value&&home){env.fog.near=14;env.fog.far=64}
   const w=innerWidth,h=innerHeight,k=orbit?Math.min(1,1536/Math.max(w,h)):meadow.value?Math.min(.82,1240/Math.max(w,h)):Math.min(.51,870/Math.max(w,h))
   const samples=orbit?2:0
   if(samples!==tex.samples){tex.dispose();tex.samples=samples}
   tex.setSize(Math.max(8,Math.round(w*k)),Math.max(8,Math.round(h*k)))
   const radius=orbit ? .42+.16*orbit.blend : meadow.value?(home?.83:1.16):(home?2.43:1.89)
   u.size.value.set(radius/tex.width,radius/tex.height)
   const update=renderer.shadowMap.autoUpdate,need=renderer.shadowMap.needsUpdate
   renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false
   backgroundLens.copy(camera)
   if(orbit){
    orbit.place(backgroundLens,camera,w,h)
    env.fog.near=125;env.fog.far=285
   }else if(!home){
    backgroundLens.near=main===camera?Math.max(.3,camera.position.distanceTo(target)-4.1):.3
    backgroundLens.updateProjectionMatrix()
   }
   renderer.setRenderTarget(tex);renderer.render(env,backgroundLens);renderer.setRenderTarget(null)
   renderer.shadowMap.autoUpdate=update;renderer.shadowMap.needsUpdate=need
  }
  // The near hill enters the shot faster than the distant track. Shift
  // only the foreground lens so the athletes and their bases stay solid.
  const projection=camera.projectionMatrix.elements,offset=projection[9]
  if(orbit?.entering)projection[9]+=2*(1-orbit.reveal)
  renderer.render(scene,camera)
  projection[9]=offset
 }
 return {env,draw}
}
