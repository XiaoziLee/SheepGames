import {athletes} from './athletes.js'
import {boxingRig} from './ringside.js'
import {sculptModel} from './forms.js'
import {stylePoses} from './posture.js'
import {acting,attachMotion} from './acting.js'
import {meadow} from './theme.js'
import {sizes} from './scale.js'
import {dress,cartoon} from './fabric.js'
import {T,PI,V,group,blob,clamp} from '../kit.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import rows from '../village/motions.json'

// The game and the practice room use the same skeletons and frame numbers.
// Keep only two athletes visible and bind the match ball to the authored hits.
export async function makeCast(scene,renderer,data,progress,twilight){
 const loader=new GLTFLoader()
 const cast=[]
 const studio=new T.Scene(),lens=new T.OrthographicCamera(-1.24,1.24,1.04,-1.04,.05,14)
 studio.environment=scene.environment;studio.environmentIntensity=.21
 const key=new T.DirectionalLight(0xfff2e4,2.32)
 key.position.set(-4,6,5)
 studio.add(key,new T.HemisphereLight(0xe3f3ff,0xf6d4cb,1.26))
 lens.position.set(0,1.84,6)
 const rt=new T.WebGLRenderTarget(214,180,{samples:4})
 rt.texture.colorSpace=T.SRGBColorSpace
 const buffers=Array.from({length:3},()=>new Uint8Array(214*180*4))
 // A model can take longer than one frame to parse, dress and pose. Leave
 // the browser a chance to present the camera between these CPU phases.
 const yieldFrame=()=>new Promise(done=>setTimeout(done,0))
 const tile=document.createElement('canvas');tile.width=214;tile.height=180
 const ctx=tile.getContext('2d')
 for(const [id,meta] of data.entries()){
  const raw=atob(meta.gzip),bytes=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
  delete meta.gzip
  const blobStream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  const glb=await new Response(blobStream).arrayBuffer()
  const {scene:model,animations}=await loader.parseAsync(glb,'')
  await yieldFrame()
  sculptModel(model,athletes[meta.key])
  stylePoses(animations,athletes[meta.key])
  const gloves=[]
  const root=group(studio);root.add(model);model.rotation.y=PI*.5
  root.name=meta.name
  root.rotation.y=-PI*.5+.12
  model.traverse(o=>{
   if(!o.isMesh)return
   o.layers.enable(2)
   o.frustumCulled=false
   if(o.material.name.includes('拳套'))gloves.push([o.material,o.material.color.clone(),new T.Color(o.material.name.includes('酒红')?0x073a82:0x1984e9)])
   o.castShadow=o.receiveShadow=!/眼白|眼缘|眼神光|次级反光|鼻尖|瞳仁|眉睫|瞳孔|虹膜|口腔|笑弧|眼线|舌尖|牙齿|涡纹|镜面|颊红|柔光|灰眉|唇线|^细节 · 贴面/.test(o.material.name)
   dress(o,meta.contact,twilight)
  })
  delete meta.contact
  const mixer=new T.AnimationMixer(model),actions={},info={},offset={}
  for(const clip of animations)actions[clip.name]=mixer.clipAction(clip)
  for(const row of rows){
   const k=row.id==='$'?meta.special:row.id
   if(!actions[k])throw Error(meta.name+' 缺少 '+k)
   info[k]=row
  }
  const moving=['Ball','Shuttle'].map(name=>({node:model.getObjectByName(name),scale:V(1,1,1)}))
  const rig=boxingRig(model)
  const performer=acting(model,rig,meta)
  attachMotion(model,performer)
  let current='',hidden=false,fraction=0,sampled=false,frameState
  // Normalised phase is controlled by race distance, rally time or the scrubber.
  function sample(k,p,t=0,practice=false){
   rig.reset()
   if(hidden)for(const a of moving)a.node.scale.copy(a.scale)
   if(k!==current){
    if(current)actions[current].stop()
    current=k;actions[k].reset().play()
   }
   const a=actions[k]
   fraction=clamp(p);sampled=true
   a.time=Math.min(a.getClip().duration-1e-6,fraction*a.getClip().duration)
   mixer.update(0)
   hidden=!practice
   if(hidden)for(const e of moving){e.scale.copy(e.node.scale);e.node.scale.setScalar(.00001)}
  }
  function perform(t,match,i,owner,target,practice=false){
   if(!sampled)return
   const row=info[current]
   frameState=performer.act({key:current,t,phase:fraction,beat:row.beat/row.frames,match,i,id,owner,target,practice})
   sampled=false
  }
  for(const [k,row] of Object.entries(info)){
   if(!['排球','羽毛球'].includes(row.category))continue
   sample(k,row.beat/row.frames,0,true)
   const target=moving[row.category==='排球'?0:1].node
   offset[k]=model.worldToLocal(target.getWorldPosition(V()))
  }
  sample('Idle',0,0,true)
  // Render selection portraits from the very models that will enter the stadium.
  const rawHeight=.0239*athletes[meta.key].height/athletes[meta.key].scale/.86
  lens.position.y=rawHeight*.683
  lens.zoom=2.94/rawHeight
  lens.updateProjectionMatrix()
  if(id===0)await renderer.compileAsync(studio,lens)
  else await yieldFrame()
  const look=cartoon.value,theme=meadow.value
  // Queue the three readbacks before waiting. Keep the shared lighting
  // restored while the GPU finishes so the orbit can paint in between.
  const readbacks=buffers.map((buf,value)=>{
   cartoon.value=Number(value>0)
   meadow.value=Number(value===2)
   renderer.setClearColor(0,0);renderer.setRenderTarget(rt);renderer.render(studio,lens)
   return renderer.readRenderTargetPixelsAsync(rt,0,0,214,180,buf)
  })
  renderer.setRenderTarget(null)
  cartoon.value=look;meadow.value=theme
  await Promise.all(readbacks)
  const portraits=buffers.map(buf=>{
   const img=ctx.createImageData(214,180)
   for(let y=0;y<180;y++)img.data.set(buf.subarray((179-y)*856,(180-y)*856),y*856)
   for(let j=0;j<img.data.length;j+=4)if(img.data[j+3]<135)img.data[j+3]=0
   ctx.putImageData(img,0,0)
   return tile.toDataURL()
  })
  scene.add(root);root.visible=false
  const profile=athletes[meta.key]
  model.scale.setScalar(sizes.model*profile.scale)
  const shade=blob(root,0,0,2.14,1.58,.28,.012)
  const feet=['L','R'].map(s=>({joint:model.getObjectByName('Foot'+s)||model.getObjectByName('Foot.'+s),stamp:blob(root,0,0,.62,.73,.39,.015)}))
  const point=V(),local=new T.Matrix4()
  const mark=new T.Mesh(new T.RingGeometry(.715,.765,56),new T.MeshBasicMaterial({transparent:true,opacity:.84,depthWrite:false}))
  mark.rotation.x=-PI/2;mark.position.y=.026;mark.visible=false
  root.add(mark)
  function ground(height){
   shade.visible=height!==null
   if(height===null){for(const {stamp} of feet)stamp.visible=false;return}
   // Net actions lift the entire player root, while running, practice and
   // jumps animate the bones. Keep both types of shadow on the same floor.
   const radius=model.scale.x/sizes.model
   const base=height-root.position.y
   shade.position.y=base+.011
   mark.position.y=base+.019
   root.updateWorldMatrix(true,false)
   local.copy(root.matrixWorld).invert()
   let lowest=Infinity
   for(const {joint,stamp} of feet){
    if(!joint){stamp.visible=false;continue}
    joint.localToWorld(point.set(0,0,.04)).applyMatrix4(local)
    const dy=Math.max(0,point.y-base-.146*radius)
    lowest=Math.min(lowest,dy)
    stamp.position.set(point.x,base+.013,point.z)
    stamp.material.opacity= .69*Math.exp(-8.1*dy)
    stamp.visible=stamp.material.opacity>.014
    stamp.scale.set(.59*radius+.37*dy,.68*radius+.5*dy,1)
   }
   const h=clamp(lowest)
   shade.material.opacity= .38-.27*h
   shade.scale.set(2.12*radius+h*.52,1.57*radius+h*.37,1)
  }
  function equip(idx,racing=false){
   for(const [m,red,blue] of gloves)m.color.copy(idx===0?blue:red)
   mark.material.color.set(idx===0?0x0985ff:0xff3c45)
   mark.visible=racing
  }
  function play(k,t,rate=1){sample(k,t*30*rate/info[k].frames%1,t)}
  function pose(t,step,speed,cheer){
   mark.visible=false
   if(cheer>.5)play('Victory',t)
   else if(t%9>6.87)sample('Bow',(t%9-6.87)/2.13,t)
   else play('Clap',t)
  }
  cast.push({...meta,profile,id,root,model,info,get portrait(){return portraits[cartoon.value?1+meadow.value:0]},sample,play,pose,equip,ground,rig,
   perform,get expression(){return frameState},get clip(){return current},
   contact(k){return offset[k].clone().multiplyScalar(model.scale.x).applyQuaternion(model.quaternion)},
   get frame(){return Math.round(actions[current].time*30)}
  })
  await progress(id+1,root)
 }
 rt.dispose()
 return cast
}
