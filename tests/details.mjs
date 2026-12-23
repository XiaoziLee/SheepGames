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
 const measure=async(name,light)=>p.evaluate(({name,light})=>{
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
     const rgb=(32+(id%6)*36)*65536+(32+(Math.floor(id/6)%6)*36)*256+32+Math.floor(id/36)*36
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
  const data={}
  let count=0,left=w,right=0,top=h,bottom=0
  for(let i=0;i<mask.length;i+=4){
   const key=lut.get(mask[i]*65536+mask[i+1]*256+mask[i+2])
   if(!key)continue
   const o=data[key]??={n:0,r:0,g:0,b:0,min:w,max:0,up:h,down:0,white:0}
   const x=i/4%w,y=h-1-Math.floor(i/4/w)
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
  return {name,light,triangles:sceneCost.triangles,width:w,height:h,count,clearance,data}
 },{name,light})
 await click('#drill');await click('[data-category="日常"]');await click('[data-clip="Idle"]')
 for(const [i,name] of [[8,'山羊'],[9,'羚羊王子'],[10,'羚羊公主']]){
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
  const find=re=>Object.entries(r.data).find(([k])=>re.test(k))?.[1]
  for(const re of [/金冠/,/瞳孔/,/眼白/,/眼神光.*雪白/,/虹膜/,/短羊绒/,/杏桃/,r.name==='山羊'?/蓝水晶/:r.name==='羚羊王子'?/罗纹/:/香芋/]){
   assert(find(re)?.n>30,r.name+' '+r.light+' '+re)
  }
  assert(find(/眼白/).rgb[1]-find(/瞳孔/).rgb[1]>80,r.name+' eye contrast')
  assert(find(/杏桃/).clip<5&&find(/短羊绒/).clip<10,r.name+' clipped highlights')
 }
 assert.deepEqual(errors,[])
 console.log('PASS visibility, framing and contrast')
}finally{await b.close()}
