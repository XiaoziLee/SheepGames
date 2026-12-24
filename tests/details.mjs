// Sample real rendered colours, then identify the foremost material at each
// pixel in a separate unlit pass with the same camera and pose. No snapshots
// or private debug objects are included in the game itself.
import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
import {mkdirSync,writeFileSync} from 'node:fs'
const before=process.argv.includes('--before')
const base=new URL('../checks/qa/',import.meta.url)
mkdirSync(base,{recursive:true})
const b=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=metal']})
const report=[],errors=[]
try {
 const p=await b.newPage({offline:true,deviceScaleFactor:1.5,viewport:{width:1100,height:940},locale:'zh-CN'})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})
 await p.addInitScript(()=>{
  const events=window.__THREE_DEVTOOLS__=new EventTarget()
  events.addEventListener('observe',e=>{
   const o=e.detail
   if(o.isWebGLRenderer)window.renderer=o
   if(o.isScene)o.onAfterRender=(renderer,scene,camera)=>{
    if(!renderer.getRenderTarget()&&scene.children.some(c=>c.name==='山羊'))window.stageView={scene,camera}
   }
  })
 })
 const t=new Date('2026-01-01T00:00:00Z')
 await p.clock.install({time:t})
 await p.goto(new URL(before?'../checks/sculpt/before/index.html?stats':'../dist/SheepGames/index.html?stats',import.meta.url).href,{timeout:60000})
 await p.waitForSelector('#loading',{state:'hidden',timeout:50000})
 await p.clock.pauseAt(new Date(+t+90000))
 const tick=()=>p.clock.fastForward(64)
 if(process.argv.includes('--studio')){await p.keyboard.press('v');await tick()}
 const click=async s=>{await p.click(s);await tick()}
 const measure=async(name,light)=>p.evaluate(({name,light,before})=>{
  const {scene,camera}=window.stageView,renderer=window.renderer
  const root=scene.children.find(o=>o.name===name)
  const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  function read(){
   renderer.render(scene,camera)
   const data=new Uint8Array(w*h*4)
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
   return data
  }
  const colors=read()
  // Exercise the production vertex shader from a still practice frame. Read
  // the rendered pixels, then restore the exact pose before the material pass.
  let glance,compression
  if(!before){
   let uniforms
   root.traverse(o=>{
    if(o.isSkinnedMesh&&o.geometry.getAttribute('aMotion'))uniforms=renderer.properties.get(o.material).uniforms
   })
   const face=uniforms.uFace.value,body=uniforms.uBody.value
   if(face.length()||body.length())throw Error('Practice pose is moving')
   try{
    face.set(.019,.012,0,0)
    glance=read()
    face.set(0,0,0,0)
    body.set(.10,0,0,0)
    compression=read()
   }finally{face.set(0,0,0,0);body.set(0,0,0,0)}
  }
  const mats=[],visibility=[],lamps=renderer.shadowMap.enabled
  const tag=root.children.find(o=>o.material?.isMeshBasicMaterial&&!o.material.map).material
  const lut=new Map(),map=new Map()
  const clear=renderer.getClearColor(tag.color.clone()),alpha=renderer.getClearAlpha()
  let mask
  try{
   renderer.shadowMap.enabled=false
   for(const c of scene.children)if(c!==root&&c.visible){visibility.push(c);c.visible=false}
   for(const c of root.children)if(!c.getObjectByProperty('isSkinnedMesh',true)&&c.visible){visibility.push(c);c.visible=false}
   root.traverse(o=>{
    if(!o.isSkinnedMesh)return
    const orig=o.material,key=orig.name
    if(!map.has(key)){
     const id=map.size+1
     // Scatter material IDs across RGB. On the old regular grid an
     // antialiased edge between two paints could match a third ID.
     if(id>=223)throw Error('Material ID palette exhausted')
     const rgb=((16+(id*61)%223)<<16)|((16+(id*id*89)%223)<<8)|(16+(id*id*id*137)%223)
     const m=tag.clone()
     m.transparent=false;m.depthWrite=true;m.toneMapped=false;m.fog=false;m.opacity=1;m.side=orig.side
     m.color.setHex(rgb)
     map.set(key,m);lut.set(rgb,key)
    }
    mats.push([o,orig]);o.material=map.get(key)
   })
   renderer.setClearColor(0,1)
   mask=read()
  }finally{
   renderer.shadowMap.enabled=lamps
   renderer.setClearColor(clear,alpha)
   for(const [o,orig] of mats)o.material=orig
   for(const c of visibility)c.visible=true
   for(const m of map.values())m.dispose()
   renderer.render(scene,camera)
  }
  const data={},motion={iris:0,glint:0,torso:0}
  const differs=(a,i)=>Math.abs(a[i]-colors[i])+Math.abs(a[i+1]-colors[i+1])+Math.abs(a[i+2]-colors[i+2])>42
  let count=0,left=w,right=0,top=h,bottom=0
  for(let i=0;i<mask.length;i+=4){
   const key=lut.get(mask[i]*65536+mask[i+1]*256+mask[i+2])
   if(!key)continue
   const o=data[key]??={n:0,r:0,g:0,b:0,min:w,max:0,up:h,down:0,white:0}
   const x=i/4%w,y=h-1-Math.floor(i/4/w)
   if(!before){
    if(differs(glance,i)&&(name==='羚羊王子'||key.startsWith('细节 · '))){
     if(/瞳孔|虹膜/.test(key))motion.iris++
     if(/眼神光/.test(key))motion.glint++
    }
    if(y>.5*h&&differs(compression,i))motion.torso++
   }
   const r=colors[i],g=colors[i+1],b=colors[i+2]
   o.n++;o.r+=r;o.g+=g;o.b+=b;o.white+=Number(Math.min(r,g,b)>249)
   o.min=Math.min(o.min,x);o.max=Math.max(o.max,x);o.up=Math.min(o.up,y);o.down=Math.max(o.down,y)
   left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);count++
  }
  const css=v=>Math.round(v*innerHeight/h)
  for(const o of Object.values(data)){
   o.rgb=[o.r,o.g,o.b].map(v=>Math.round(v/o.n))
   o.clip=+(100*o.white/o.n).toFixed(1)
   delete o.r;delete o.g;delete o.b;delete o.white
  }
  const clearance=Math.round(Math.min(css(top)-document.querySelector('header').getBoundingClientRect().bottom,document.querySelector('#practice').getBoundingClientRect().top-css(bottom),css(left),css(w-right)))
  return {name,light,triangles:sceneCost.triangles,width:w,height:h,count,clearance,data,motion}
 },{name,light,before})
 await click('#drill');await click('[data-category="日常"]');await click('[data-clip="Idle"]')
 for(const [i,name] of [[8,'山羊'],[24,'大迪羊'],[9,'羚羊王子'],[10,'羚羊公主']]){
  await p.selectOption('#actor',String(i));await tick();await click('#beat')
  for(const light of ['日光','晚霞']){
   if(light==='晚霞')await click('#timeOfDay')
   const r=await measure(name,light)
   report.push(r)
   console.log(name,light,r.count,'px, clearance',r.clearance,'px',Object.entries(r.data).filter(([k])=>/金冠|眼神光.*白|眼白|瞳孔|虹膜|羊绒|杏桃|蓝水晶|碧草|罗纹|香芋/.test(k)).map(([k,v])=>k+' '+v.n+'@'+v.rgb.join('/')).join(' '))
   if(light==='晚霞')await click('#timeOfDay')
  }
 }
 writeFileSync(new URL(before?'detail-before.json':process.argv.includes('--studio')?'detail-studio.json':'detail.json',base),JSON.stringify(report,null,1))
 for(const r of report){
  assert(r.clearance>0&&r.count>100000,r.name+' '+r.light)
  if(before)continue
  assert(r.motion.iris>60&&r.motion.glint>20&&r.motion.torso>75,r.name+' '+JSON.stringify(r.motion))
  // Only the prince uses the source eyes. On the other three rigs
  // the same ivory paint can appear elsewhere, including the waistband.
  const find=re=>Object.entries(r.data).find(([k])=>{
   if(r.name!=='羚羊王子'&&/瞳孔|虹膜|眼神光|眼白/.test(re.source)&&!k.startsWith('细节 · '))return false
   return re.test(k)
  })?.[1]
  const trim={
   山羊:[/金冠/,/蓝水晶/,/镜带/,/镜桥/,/下颌须/],
   大迪羊:[/心形发卡/,/金珠项链/,/辫梢/],
   羚羊王子:[/金冠/,/罗纹/],
   羚羊公主:[/金冠/,/香芋/]
  }
  for(const re of [/瞳孔/,/眼白/,/眼神光.*雪白/,/虹膜/,/短羊绒/,/杏桃/,...trim[r.name]]){
   assert(find(re)?.n>30,r.name+' '+r.light+' '+re)
  }
  assert(find(/眼白/).rgb[1]-find(/瞳孔/).rgb[1]>80,r.name+' eye contrast')
  if(r.name==='山羊'||r.name==='大迪羊'){
   const shine=find(/眼神光.*雪白/),pupil=find(/瞳孔/)
   assert(shine.up>=pupil.up&&shine.down<=pupil.down,r.name+' catchlight above lid')
   assert(shine.rgb[1]-pupil.rgb[1]>150,r.name+' catchlight contrast')
  }
  assert(find(/杏桃/).clip<5&&find(/短羊绒/).clip<10,r.name+' clipped highlights')
 }
 if(!before){
  const sample=()=>p.evaluate(()=>sceneCost.acting[0])
  const seek=async value=>{
   await p.locator('#seek').evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))},value)
   await tick()
   return sample()
  }
  await click('[data-category="拳击"]');await click('[data-clip="Jab"]');await click('#beat')
  const strike=await sample()
  assert(strike.squeeze<0&&strike.eye==='Focus'&&strike.mix===0)
  await p.clock.fastForward(975)
  assert.deepEqual(await sample(),strike)
  await seek(823)
  assert.deepEqual(await seek(375),strike)
  await click('[data-category="体操"]');await click('[data-clip="Somersault"]')
  const landing=await seek(805)
  assert(landing.squeeze>.08)
  assert((await seek(838)).squeeze<0)
  assert.deepEqual(await seek(805),landing)
  await click('#speed');await click('#motionPause');await tick()
  assert.notDeepEqual(await sample(),landing)
 }
 assert.deepEqual(errors,[])
 console.log('PASS visibility, framing, contrast, eye movement, torso elasticity and practice scrubbing')
}finally{await b.close()}
