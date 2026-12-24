import {T,V,clamp,PI} from '../kit.js'

const smooth=T.MathUtils.smoothstep
const eyes=['Eyes','Focus','Blink'],mouths=['Smile','Effort','Breath']
const faces=new Set([...eyes,...mouths])
const impacts=new Set(['Jab','Cross','Hook','Counter','Dodge','Forehand','Backhand','NetDrop','Smash','Dig','Spike','Set','Block','BirdServe','VolleyServe'])
const wave=(t,a,b)=>Math.sin(PI*clamp((t-a)/(b-a)))
const spring=t=>t<0||t>.44?0:Math.sin(32*t)*Math.exp(-9.8*t)
const stepKeys=new Set(['Sprint','Bend','Run'])

// Blend from the last *displayed* skeletal pose, including a partially
// completed transition. Discrete expression layers and props never scale
// through one another. A marked contact ends the blend early.
export function poseBridge(model,rig){
 const links=[]
 model.traverse(j=>{
  if(j.isBone&&!faces.has(j.name)&&!['Ball','Shuttle','Root'].includes(j.name))
   links.push({j,p:V(),q:new T.Quaternion(),start:V(),turn:new T.Quaternion()})
 })
 let last='',at=-1,time=-1,duration=0,owner
 return function bridge(id,t,scene,locked=false,exact=false){
  if(scene!==owner||t<time||t-time>.24||exact){duration=0;last=''}
  if(last&&id!==last){
   at=t
   duration=impacts.has(id)?.085:stepKeys.has(id)&&stepKeys.has(last)?.074:id==='Start'?.095:.155
   for(const l of links){l.start.copy(l.p);l.turn.copy(l.q)}
  }
  if(locked||t-at>=duration)duration=0
  const w=duration?1-smooth(t,at,at+duration):0
  for(const {j,p,q,start,turn} of links){
   if(w){
    rig.save(j)
    j.position.lerp(start,w)
    j.quaternion.slerp(turn,w)
   }
   p.copy(j.position);q.copy(j.quaternion)
  }
  last=id;time=t;owner=scene
  return w
 }
}

// All impulses use match time. Their amplitudes vanish outside a short
// interval so a dropped frame or pause cannot accumulate a spring offset.
export function cues(key,t,phase,beat,m,i,id,practice=false){
 const offset=(id*.61803399%1)*2.67
 let squeeze=0,trail=0,eye='',mouth='',nod=0,joy=0,lock=false
 const pulse=practice&&!m?.festival?phase*2*PI-PI*.5:t*3.8+offset
 const breath=Math.sin(pulse)
 let blink=t>=0&&!practice?wave((t+offset)%3.77,2.54,2.692):0
 if(key==='Breathe'||key==='Idle'||key==='Clap'){
  squeeze=.012*breath;trail=.13*Math.sin(pulse-.6)
 }
 if(key==='Jump'){
  squeeze=.075*wave(phase,.02,.20)-.059*wave(phase,.16,.41)+.093*wave(phase,.69,.88)-.043*wave(phase,.84,1)
  trail=-.72*wave(phase,.12,.48)+.78*wave(phase,.52,.82)
  if(phase>.71&&phase<.8)eye='Blink'
 }
 if(key==='Victory'||key==='Clap'){
  joy=.65+.35*Math.cos(phase*PI*4)
  squeeze+=.045*Math.cos(phase*PI*4)
  nod=.04*Math.sin(phase*PI*4)
  mouth='Smile'
 }
 if(key==='Miss'||key==='Tired'){
  mouth=key==='Tired'?'Breath':'Effort';nod=.052*breath
 }
 if(impacts.has(key)){
  const d=phase-beat
  const wind=wave(d,-.27,-.025)
  squeeze+=.07*wind-.048*wave(d,-.06,.095)+.062*spring(d-.12)
  trail=.49*wind-.52*wave(d,-.01,.23)
  lock=Math.abs(d)<.035
  if(Math.abs(d)<.24){eye='Focus';mouth=d>.015&&d<.16?'Breath':'Effort';blink=0}
 }
 if(m?.runners||practice&&!m?.festival){
  const r=m?.runners?.[i],v=m?.speed?.[i]??10
  if(key==='Ready'){
   const load=practice?wave(phase,.25,.91):r.charge===null?0:smooth(t-r.charge,0,.29)
   squeeze+=.061*load;nod=.046*load
   if(load>.25){eye='Focus';mouth='Effort'}
  }
  if(key==='Start'){
   const launch=practice?phase*1.12-.28:t
   squeeze+=.057*(1-smooth(launch,0,.068))-.069*wave(launch,.03,.30)+.071*spring(launch-.245)
   trail=-.88*wave(launch,0,.4);eye='Focus';mouth='Effort'
  }
  if(stepKeys.has(key)){
   const cadence=practice?phase*4*PI:m.distance[i]*2*PI/2.36
   squeeze+=.033*Math.cos(cadence)*clamp(v/8)
   trail=.32*Math.cos(cadence-.79)-.31*clamp(v/9)
   nod=.022*Math.sin(cadence)
   eye='Focus';mouth=r?.stamina<.3||Math.sin(phase*2*PI)>.72?'Breath':'Effort'
   if(r?.burst>0)blink=0
  }
 }else if(m?.kind==='boxer'&&m.finish===null){
  const f=m.people[i],age=t-m.impact,dash=t-f.dash
  const landing=wave(dash,.147,.276)
  squeeze+=.05*f.plant+.047*landing-.048*wave(dash,.012,.18)+.052*spring(dash-.256)
  trail+=.72*spring(dash-.09)-.55*wave(dash,.03,.25)+.28*f.walk*Math.sin(f.stride*PI)
  if(f.stamina<.23)mouth='Breath'
  if(f.evade>t){eye='Focus';mouth='Effort';blink=0}
  if(m.attacker>=0&&age>=0&&age<.36){
   lock=lock||age<(m.strike?.hold||0)+.034
   if(m.attacker!==i){
    const k=m.damage?clamp(.51+.155*m.damage):.32
    squeeze+=k*(.106*wave(age,-.02,.132)-.074*spring(age-.115))
    nod=-.124*k*wave(age,0,.226);trail+=k*.9*spring(age-.04)
    if(m.damage&&age<.127){eye='Blink';mouth='Breath'}
   }else if(m.damage&&age>.136&&key==='Counter')mouth='Smile'
  }
 }else if(m?.festival){
  const local=m.local
  if(m.swimming){
   squeeze+=.027*Math.cos((t-1.45)*PI/.68)
   trail=.24*Math.sin(t*9.24);blink=0
  }else if(m.kind==='dive'){
   squeeze+=.078*wave(local,.8,1.42)-.06*wave(local,1.28,1.8)+.06*wave(local,4.06,4.43)
   trail=.56*wave(local,1.39,3.96)
   if(local>4.07&&local<4.41){eye='Blink';mouth='Effort'}
  }else if(m.round===1){
   squeeze+=.082*wave(local,1.33,2.21)-.057*wave(local,2.17,2.65)+.11*wave(local,4.66,4.98)-.08*spring(local-4.96)
   nod=.105*wave(local,4.67,5.12);trail=.88*spring(local-4.72)
   if(local>4.67&&local<4.78)eye='Blink'
  }
 }else if(m){
  if(m.to?.actor===i&&m.phase>.72){eye='Focus';blink=0}
  if(m.from?.actor===i&&m.strike&&m.elapsed<.095)lock=true
 }
 if(blink>.61)eye='Blink'
 return {squeeze:clamp(squeeze,-.085,.119),trail,eye,mouth,nod,joy,lock,blink,breath}
}

function openLayer(nodes,names,wanted,rig){
 const present=names.filter(name=>nodes[name])
 if(!present.length)return ''
 const which=nodes[wanted]?wanted:present.reduce((a,b)=>nodes[a].scale.x>=nodes[b].scale.x?a:b)
 for(const name of present){
  const j=nodes[name],s=name===which?1:.00001
  if(j.scale.x!==s){rig.save(j);j.scale.setScalar(s)}
 }
 return which
}

export function acting(model,rig,meta){
 const nodes=Object.fromEntries(['Head',...faces].map(n=>[n,model.getObjectByName(n)]))
 const smile=meta.key==='dadi'&&model.getObjectByName('细节 · 笑弧 · dadi')
 const bridge=poseBridge(model,rig)
 const face=new T.Vector4(),body=new T.Vector4()
 const aim=V(),look=V(),stretch=V(),expression=new T.Vector2()
 let previous=NaN,scene
 function act({key,t,phase,beat,match,i,id,owner,target,practice=false}){
  // Authored stills stay neutral. Other drills are sampled from clip time,
  // so dragging backwards gives exactly the same pose as slow playback.
  const exact=practice&&!match?.festival&&(key==='Idle'||key==='Portrait')
  const c=cues(key,t,phase,beat,match,i,id,practice)
  if(owner==='roam'&&stepKeys.has(key)){
   const cycle=phase*4*PI
   c.squeeze+=.038*Math.cos(cycle)
   c.trail=.36*Math.cos(cycle-.77)-.32
   c.nod=.024*Math.sin(cycle)
   if(key==='Sprint'){c.eye='Focus';c.mouth='Effort'}
  }
  const pose=match?.festival&&!match.swimming?match.kind+match.round:key
  const mix=bridge(pose,t,owner,c.lock,practice)
  const head=nodes.Head
  const eye=openLayer(nodes,eyes,exact?'':c.eye,rig)
  const mouth=openLayer(nodes,mouths,exact?'':c.mouth,rig)
  if(smile)smile.morphTargetInfluences[0]=mouth==='Smile'?c.joy:0
  if(exact){
   face.set(0,0,0,0);body.set(0,0,0,0);expression.set(0,0);previous=NaN
   return {eye,mouth,mix,squeeze:0}
  }
  const k=meta.key==='mech'?.34:meta.key==='lazy'?1.12:1
  const springScale=c.squeeze*k
  const h=1-springScale*.54,w=1/Math.sqrt(h)
  rig.save(head)
  head.scale.multiply(stretch.set(w,h,w))
  head.rotateX(c.nod-.053*c.trail)
  head.rotateZ(.026*c.trail)
  // Look at the ball or the opponent in the head's own frame, including
  // after the athletes circle each other. Highlights move with the iris.
  if(practice)aim.set(0,0,0)
  else if(target){
   aim.copy(target)
   head.worldToLocal(aim)
   aim.normalize()
   aim.set(clamp(aim.x*2,-1,1),clamp(aim.y*1.55,-1,1),0)
  }else{
   const glance=wave((t+(i<0?id:i)*.61)%8,2.82,5.18)
   aim.set((i===1?-1:1)*glance,.17*Math.sin(t*2.1+id),0)
  }
  const dt=!Number.isFinite(previous)||scene!==owner||t<previous?1:t-previous
  previous=t;scene=owner
  if(practice)look.copy(aim)
  else look.lerp(aim,1-Math.exp(-dt*21))
  // Brows lead the strike and relax more slowly than the snap of the arm.
  const tension=c.eye==='Focus'||eye==='Focus'?1:mouth==='Effort'?.62:0
  if(practice)expression.x=tension
  else expression.x+=(tension-expression.x)*(1-Math.exp(-dt*(tension?32:13)))
  expression.y=mouth==='Smile'?c.joy+.17*c.breath:0
  const pupil=eye==='Blink'?0:1
  face.set(look.x*.019*pupil,look.y*.012*pupil,
   (mouth==='Breath'?.163* c.breath:mouth==='Smile'?.07*c.joy:.033*c.breath),c.blink)
  body.set(springScale,c.trail*k,c.joy,c.breath)
  return {eye,mouth,mix,squeeze:springScale,look:look.x,trail:c.trail,tension:expression.x}
 }
 return {act,face,body,expression,key:meta.key}
}

// A four-byte mask per affected vertex keeps the eye artwork together.
// Torso volume changes happen before skinning, leaving the hands, feet,
// collision probes and the rigid lengths of the limb chains untouched.
export function attachMotion(model,performer){
 const shapes=[]
 const extent=new Map()
 const bodyY=model.getObjectByName('Body').position.y
 model.traverse(o=>{
  if(!o.isSkinnedMesh)return
  const {position,skinIndex}=o.geometry.attributes,name=o.material.name
  const bones=o.skeleton.bones.map(b=>b.name)
  const regions=bones.map(b=>mouths.includes(b)?b:eyes.includes(b)&&b!=='Blink'?'eyes':b==='Body'?'body':b==='Head'?'head':'')
  const iris=/虹膜|瞳孔|眼神光|反射|倒影|星芒/.test(name)||name==='细节 · 贴面 · egg'
  const lid=iris||/眼白|眼缘|眼线|眼睑/.test(name)||name==='细节 · 造型 · redwolf'
  const cloth=/羊绒|狼毛|罗纹|绒面|蝴蝶结|裙|缎面|围巾|缎带|围嘴/.test(name)
  const brow=/眉睫|眉峰|眉 •|灰眉/.test(name)
  shapes.push({o,regions,iris,lid,cloth,brow})
  for(let n=0;n<position.count;n++){
   const tag=regions[skinIndex.getX(n)]
   if(tag==='eyes'?!lid:!mouths.includes(tag))continue
   const range=extent.get(tag)||[Infinity,-Infinity],y=position.getY(n)
   range[0]=Math.min(range[0],y);range[1]=Math.max(range[1],y);extent.set(tag,range)
  }
 })
 const center=Object.fromEntries([...extent].map(([k,[a,b]])=>[k,(a+b)/2]))
 for(const {o,regions,iris,lid,cloth,brow} of shapes){
  const {position,skinIndex}=o.geometry.attributes
  const mask=new Int8Array(position.count*4)
  let active=false
  for(let n=0;n<position.count;n++){
   const tag=regions[skinIndex.getX(n)]
   if(!tag)continue
   const x=position.getX(n),y=position.getY(n),z=position.getZ(n),s=n*4
   if((tag==='head'||tag==='eyes')&&brow){
    mask[s]=-64
    mask[s+1]=Math.round(clamp((Math.abs(x)-.27)*5,-1,1)*127)
   }else if(tag==='eyes'&&lid){
    if(iris)mask[s]=127
    mask[s+1]=Math.round(clamp((y-center.eyes)*3,-1,1)*127)
   }else if(mouths.includes(tag)){
    mask[s+2]=Math.round(clamp((y-center[tag])*4,-1,1)*127)
    if(tag==='Smile'){
     mask[s]=-127
     mask[s+1]=Math.round(127*clamp(Math.abs(x)*4)**2)
    }
   }else if(tag==='body'&&o.material.name.includes('紫檀披风')){
    mask[s+3]=-Math.round(127*clamp((1.46-y)/1.12)**2)
   }else if(tag==='body'){
    mask[s+3]=127
   }else if(tag==='head'&&cloth){
    mask[s+3]=-Math.round(127*clamp((Math.abs(x)-.28)*2.2+Math.max(0,y-2.06))*clamp((z+.64)*1.35))
   }
   if(mask[s]||mask[s+1]||mask[s+2]||mask[s+3])active=true
  }
  if(!active)continue
  o.geometry.setAttribute('aMotion',new T.Int8BufferAttribute(mask,4,true))
  const m=o.material,compile=m.onBeforeCompile,cache=m.customProgramCacheKey()
  const cape=m.name.includes('紫檀披风')
  const shell=performer.key==='sun'||performer.key==='dark'
  m.customProgramCacheKey=()=>cache+'-acting2'+Number(cape)+Number(shell)
  m.onBeforeCompile=function(shader,renderer){
   compile.call(this,shader,renderer)
   shader.uniforms.uFace={value:performer.face}
   shader.uniforms.uBody={value:performer.body}
   shader.uniforms.uExpression={value:performer.expression}
   shader.uniforms.uHip={value:bodyY}
   shader.vertexShader='attribute vec4 aMotion; uniform vec4 uFace, uBody; uniform vec2 uExpression; uniform float uHip;\n'+
    shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec2 glance=uFace.xy*max(aMotion.x,0.);
     float blink=aMotion.x>=0.?-.16*aMotion.y*uFace.w:0.;
     float brow=aMotion.x<-.25 && aMotion.x>-.75?
       (.028*aMotion.y-.009)*uExpression.x+.012*uExpression.y:0.;
     float lip=.25*aMotion.z*uFace.z;
     if(aMotion.x<-.75)lip+=.024*aMotion.y*uExpression.y;
     transformed.xy+=glance+vec2(0.,blink+lip+brow);
     transformed.z+=-.84*dot(glance,vec2(position.x,position.y-1.62))
                   +${shell?'-.31*lip-1.04*brow':'.68*lip-.36*brow'}+.08*(abs(glance.x)+abs(glance.y));
     float pulse=max(0.,aMotion.w)*uBody.x;
     transformed.xz*=inversesqrt(1.-pulse);
     transformed.y-=(position.y-uHip)*pulse;
     float tuft=max(0.,-aMotion.w);
     transformed.x+=tuft*uBody.y*.028;
     transformed.y+=tuft*(.016*uBody.y+.009*uBody.z+.002*uBody.w);
     ${cape?`
     transformed.z-=tuft*(.151*abs(uBody.y)+.046*uBody.z+.032*uBody.w*sin(position.x*8.));
     transformed.y+=tuft*(.087*abs(uBody.y)+.026*uBody.w);
     transformed.x+=tuft*.056*uBody.y;
     `:''}
    `)
  }
 }
}
