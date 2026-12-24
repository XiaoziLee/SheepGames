// Keep appearance independent of controls, saved results and audio settings.
export const meadow={value:1}
// Shared materials are batched across the grandstands, gym and courts. Install
// the two light bands once and keep the existing grain, line and shadow passes.
const styled=new WeakSet()
export function venuePaint(root){
 root.traverse(o=>{
  const m=o.material
  if(!m||o.isSkinnedMesh||m.transparent||styled.has(m)||!(m.isMeshLambertMaterial||m.isMeshStandardMaterial))return
  styled.add(m)
  const compile=m.onBeforeCompile,cache=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>cache+'-venue'
  m.onBeforeCompile=function(s,renderer){
   compile.call(this,s,renderer)
   s.uniforms.uFieldLook=meadow
   s.fragmentShader='uniform float uFieldLook;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    if(uFieldLook>.5){
     vec3 dye=diffuseColor.rgb;
     float hueBlue=smoothstep(.011,.43,dye.b-dye.r);
     float hueGrass=smoothstep(.039,.36,dye.g-max(dye.r,dye.b));
     vec3 base=mix(dye,vec3(.08,.25,.203)+dye*vec3(.36,.56,.34),hueBlue*.66);
     base=mix(base,vec3(.10,.16,.014)+dye*vec3(1.29,.78,.68),hueGrass*.74);
     float plane=dot(normal,normalize(vec3(-.52,.74,.52)));
     float feather=clamp(fwidth(plane),.015,.12);
     float lightstep=smoothstep(.17-feather,.17+feather,plane);
     vec3 wash=base*mix(vec3(.54,.68,.78),vec3(1.13,1.09,.92),lightstep);
     vec3 reflected=outgoingLight*(base+.04)/(dye+.04);
     outgoingLight=mix(reflected,wash,.22);
    }
    #include <opaque_fragment>`)
  }
 })
}
const read=(name,fallback)=>{
 try{return localStorage.getItem('sheep.'+name)??fallback}catch{return fallback}
}
const write=(name,value)=>{
 try{localStorage.setItem('sheep.'+name,value)}catch{}
}
export function appearance(refresh){
 const body=document.body
 function choose(key,value,save=true){
  body.dataset[key]=value
  if(key==='theme')meadow.value=Number(value==='meadow')
  for(const b of document.querySelectorAll('[data-setting="'+key+'"]'))
   b.setAttribute('aria-pressed',String(value===b.value))
  if(save){write(key,value);refresh(key)}
 }
 for(const b of document.querySelectorAll('[data-setting]'))b.onclick=()=>choose(b.dataset.setting,b.value)
 choose('theme',read('theme')==='classic'?'classic':'meadow',false)
 choose('hud',read('hud')==='compact'?'compact':'full',false)
 addEventListener('keydown',e=>{
  if(e.code!=='KeyI'||e.repeat||e.metaKey||e.altKey||e.ctrlKey||body.dataset.view!=='live'||document.querySelector('dialog[open]'))return
  choose('hud',body.dataset.hud==='compact'?'full':'compact')
 })
}
