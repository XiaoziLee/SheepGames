import {paintJaw} from './boar.js'
import {Color} from 'three'
import {proportions} from './proportions.js'
import {needle} from './needle.js'
import {village} from './village-details.js'
import {teams} from './team-details.js'
import {pack} from './wolf-details.js'
import {guests} from './guest-details.js'
import {prepare,drawExpression} from './expressions.js'

// Color families sampled separately from the supplied artwork. Shared paint
// names have different meanings on different athletes (a horn or a vest).
const pigments={
 pleasant:{栗棕:0x845a3e,晴空蓝:0x1781bd,鞋面:0x167bb9,铃铛:0xffc250},
 strong:{麦色:0xb98456,眉峰:0x331d15,运动绑带:0x145bc1,栗棕:0x875c40},
 wolf:{烟灰:0x7b797e,南瓜橙:0xf47742,麦黄:0xffda79,炭灰:0x473842,耳内:0x979097},
 mech:{沙杏:0x525560,镜片:0xc0e88b,镜下:0x709453,镜架:0x656970,能量石:0x9ba0aa,棕角:0x795339},
 mei:{'波点蝴蝶结 · 野莓色':0xee789c,糖果粉:0xf7a9bd,樱桃红:0xd64872},
 lazy:{围嘴:0xffcf43,栗棕:0x855c40,眉眼:0x53311e},
 warm:{心袋:0xf9a5c2,糖果粉:0xf787a6,樱桃红:0xd93566,栗棕:0x896041},
 elder:{栗棕:0x885733,黑圆眼镜:0x3b2924},
 swimmer:{碧草绿:0xe8bd49,角质:0xa28268,泳镜:0xe7f1ff,深水:0x294dc5,金冠:0xffcb32,鼻头:0x100e12},
 prince:{琥珀黄:0xffc637,角质:0x624339,金冠:0xffce4f},
 princess:{角质:0x755042,金冠:0xffcd69,缎面:0xa381dc},
 xiaodao:{紫檀:0x542a50,胭脂:0xde455e,角质:0x8e6743},
 daoyang:{紫檀:0x37366c,靛蓝:0x36366b,角质:0x91673f},
 coach:{角质:0x885b36,生长纹:0x473027,石榴红:0xb52923,湖蓝:0x50c5eb,鼻头:0x110e14},
 ben:{黑曜石:0x30251f,胭脂:0xb96176},
 huyou:{黑曜石:0x493730,湖蓝:0x509044,鼻头:0x18131a},
 blackgoat:{头盔:0x634c2d,靛蓝:0x334752,精钢:0x414851},
 ramchief:{角质:0x82593e,生长纹:0x563928},
 ramplayer:{角质:0x925b3f,生长纹:0x59351e},
 mechlead:{王冠:0xfbd76c,玫瑰红:0xf4676d,精钢:0x838398,角质:0x795442},
 flower:{糖果粉:0xf6a9bd,缎带:0xe5749e},
 angel:{湖蓝:0x3c9fc3,王冠:0xffdb72},
 plane:{靛蓝:0x293d9e,胭脂:0xe33939,琥珀黄:0xffb235},
 slim:{碧草绿:0x4a9456,角质:0x946849},
 dadi:{糖果粉:0xffb968,玫瑰莓果:0xe19854,角质:0x8d6857,生长纹:0x745340,鼻头:0x40222c},
 suo:{胭脂:0xcc6579,紫檀:0xa684bb,靛蓝:0xeca1ad,角质:0x815d4e,生长纹:0x906755,玫瑰莓果:0xb74b60,糖果粉:0xd67686},
 ying:{角质:0x806555,生长纹:0x685030},
 redwolf:{石榴红:0xc90836,王冠:0xffcc3f,侧毛:0x79777c,内耳:0xb8aeb4},
 littlewolf:{背带裤:0x176ba6,侧毛:0x8b8a8c,内耳:0xb1aeb8},
 banana:{侧毛:0x717175,内耳:0xaaa9ac,胸腹绒:0x9d9c9f,鼻头:0x060709},
 night:{角质:0x945a36,侧毛:0x878388,靛蓝:0x62617c,铃口:0x382535},
 uncle:{琥珀黄:0xb47d46,精钢:0x535152,内耳:0xaaa2a6},
 boxwolf:{石榴红:0xdf4322,王冠:0xffc553,靛蓝:0x362536},
 whitewolf:{包头:0xf9f7f1,琥珀黄:0xd59117},
 wizard:{紫檀:0x633962,靛蓝:0x3e2648},
 knives:{侧毛:0x747479,镀银:0xb1b9be},
 fork:{胭脂:0x921e28,靛蓝:0x2c294e},
 elephant:{碧草绿:0x318350,青苹果绿:0xafd34b,角质:0x805734,生长纹:0x684633},
 duck:{云白:0xf0c9a6,糖果粉:0xe76591,碧草绿:0x478260,王冠:0xffce49,琥珀黄:0xeb993a},
 rabbit:{墨绿:0x295463,精钢:0x657597,暖杏:0xc7cbd3},
 egg:{王冠:0xffe52d,湖蓝:0x57d5fa},
 toad:{暖杏:0xa49758,浅腹:0xe2daaf},
 tiger:{靛蓝:0x39344c,鼻头:0x35221b},
 bull:{吻部:0x434347,角质:0x716347,铃铛:0xecbd4b},
 boar:{吻部:0x855536,角质:0xf4c8a0,暖杏:0xa37042},
 hippo:{吻部:0xc4cfd0,胭脂:0xb4273b},
 rhino:{暖杏:0xc9c8c7,琥珀黄:0xff9f00,云白:0x7b7672},
 frog:{暖杏:0xc1e9e0,蛙腹:0xffc5e6}
}

function tint(o,key,height){
 const m=o.material,n=m.name
 const goggles=key==='swimmer'&&n.startsWith('泳镜 ·')
 const swatch=pigments[key]?.[n]||pigments[key]?.[n.split(/[ ·•]/)[0]]
 if(swatch&&!/拳套|运动 ·|排球 ·|拍线/.test(n)){
  const mixed=m.color.clone().lerp(new Color(swatch),key==='mech'||key==='dadi'||goggles?1:.72)
  m.color.copy(mixed);m.userData.recolored=true
 }
 const a=o.geometry.attributes.color
 // This visor carries a second, red tint in the vertex colors. Recover the
 // original falloff before applying the team color to the glass.
 if(key==='mech'&&a&&n.startsWith('镜片')){
  for(let i=0;i<a.count;i++){
   const shade=Math.min(1,.64+.36*a.getX(i))
   a.setXYZ(i,shade,shade,shade)
  }
 }
 // The original lenses have blue paint in both the material and the
 // vertices. Preserve the falloff and place a parallel glint on each lens.
 if(goggles&&a){
  const p=o.geometry.attributes.position,unit=height/100
  m.metalness=.015
  for(let i=0;i<a.count;i++){
   const x=p.getX(i)/unit,y=p.getY(i)/unit
   const stripe=(x-10.5*Math.sign(x))*.71+y-76.7
   const shade=Math.min(1,.55+.34*a.getY(i)+.44*Math.exp(-stripe*stripe/7))
   a.setXYZ(i,shade,shade,shade)
  }
  a.needsUpdate=true
 }
 if(!n.includes('杏桃')||!a)return
 // Move the modal color, preserving the painter's local blush and shading.
 const hist=new Map()
 let peak=0,pivot=0
 for(let i=0;i<a.count;i++){
  const j=i*a.itemSize,code=a.array[j]*4294967296+a.array[j+1]*65536+a.array[j+2]
  const count=(hist.get(code)||0)+1;hist.set(code,count)
  if(count>peak){peak=count;pivot=j}
 }
 const rgb=new Color(proportions[key].at(-1)).toArray()
 const shift=rgb.map((v,j)=>v*65535-a.array[pivot+j])
 const blush=key==='swimmer'?.33:1
 for(let i=0;i<a.array.length;i+=4){
  const h=key==='wizard'?o.geometry.attributes.position.getY(i/4)/height:0
  const shade=1-.945*Math.min(1,Math.max(0,(h-.52)/.143))
  for(let j=0;j<3;j++){
   const value=a.array[i+j]+shift[j]
   a.array[i+j]=Math.max(0,Math.min(65535,Math.round((value*blush+rgb[j]*65535*(1-blush))*shade)))
  }
 }
 a.needsUpdate=true
 if(key==='boar')paintJaw(o.geometry,height)
}

export function embroider(model,key,height){
 prepare(model,key,height)
 const pieces=[]
 model.traverse(o=>{
  if(!o.isSkinnedMesh)return
  pieces.push(o);tint(o,key,height)
  // The headband was grouped with the smiling mouth in
  // this rig. Keep it visible through all three mouth poses.
  if(key==='egg'){
   const names=o.skeleton.bones.map(b=>b.name)
   const {position:p,skinIndex:j}=o.geometry.attributes
   const head=names.indexOf('Head'),smile=names.indexOf('Smile')
   for(let i=0;i<j.count;i++)if(j.getX(i)===smile&&p.getY(i)>.75*height)j.setX(i,head)
   j.needsUpdate=true
  }
 })
 const tools=needle(pieces,height,key)
 const design=village[key]||teams[key]||pack[key]||guests[key]
 if(!design)throw Error('Missing fitting for '+key)
 design(tools)
 drawExpression(tools,key)
 tools.finish()
}
