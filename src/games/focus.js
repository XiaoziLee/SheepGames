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
 const u={sky:{value:tex.texture},size:{value:new T.Vector2()},uMeadow:meadow}
 const panel=mesh(scene,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  depthTest:false,depthWrite:false,toneMapped:false,uniforms:u,
  vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 st;uniform vec2 size;uniform sampler2D sky;uniform float uMeadow;
  void main(){
    float lod=mix(1.2,.32,uMeadow);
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
 // The home camera is fixed. Reuse this pass while only the athletes animate.
 let lastView=''
 function draw(camera,active,home,showcase=false){
  sky.visible=!active
  panel.visible=active
  const view=showcase?[innerWidth,innerHeight,camera.view?.offsetY,meadow.value,scene.fog.color.getHex()].join('/'):''
  const redraw=active&&(!view||view!==lastView)
  lastView=view
  if(redraw){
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
   const w=innerWidth,h=innerHeight,k=showcase?Math.min(1,1536/Math.max(w,h)):meadow.value?Math.min(.82,1240/Math.max(w,h)):Math.min(.51,870/Math.max(w,h))
   tex.setSize(Math.max(8,Math.round(w*k)),Math.max(8,Math.round(h*k)))
   const radius=showcase?.58:meadow.value?(home?.83:1.16):(home?2.43:1.89)
   u.size.value.set(radius/tex.width,radius/tex.height)
   const update=renderer.shadowMap.autoUpdate,need=renderer.shadowMap.needsUpdate
   renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false
   backgroundLens.copy(camera)
   if(showcase){
    // Frame the oval in the space above the event menu, even in portrait.
    const aspect=w/h,span=Math.max(124,Math.min(275,aspect*148))
    const y=.5-camera.view.offsetY/h-Math.min(.078,.048/aspect)
    backgroundLens.position.set(26,59,134)
    backgroundLens.lookAt(0,4,0)
    backgroundLens.fov=2*Math.atan(span/(2*aspect*147))*180/Math.PI
    backgroundLens.setViewOffset(w,h,0,(.5-y)*h,w,h)
    env.fog.near=125;env.fog.far=285
   }else if(!home){
    backgroundLens.near=main===camera?Math.max(.3,camera.position.distanceTo(target)-4.1):.3
    backgroundLens.updateProjectionMatrix()
   }
   renderer.setRenderTarget(tex);renderer.render(env,backgroundLens);renderer.setRenderTarget(null)
   renderer.shadowMap.autoUpdate=update;renderer.shadowMap.needsUpdate=need
  }
  renderer.render(scene,camera)
 }
 return {env,draw}
}
