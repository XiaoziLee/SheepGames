import {trigger,neutralPair} from './athletes.js'
import {impact} from './impact.js'

export const festivalEvents={
 swim:{title:'50 米游泳',hint:'左右交替划水，第四划后换气',how:'出发后看下方的节拍条。跟随亮键，左、右、左、右各划一次，再点中键换气加速。白线到金区最有力。漏拍时直接跟下一拍，先触壁获胜。'},
 dive:{title:'高台跳水',hint:'起跳、空中变姿、伸展入水',how:'三跳比总分。每跳看白线靠近金区，点中键起跳，跟提示按左键抱膝或右键屈体，再点中键伸直。落水前越稳，水花越小。每跳满分 30 分。'},
 gym:{title:'体操',hint:'平衡木、空翻落地、艺术球操',how:'平衡木、自由体操、艺术球操各有四拍。每拍等白线到金区，按亮起的动作键。绿区也能得分，按错键或漏拍不得分。每套满分 40 分，总分高者胜。'}
}
export const sets=['平衡木','自由体操','艺术球操']
export const jumps=['抱膝翻腾','屈体翻腾','向前两周半']
const gymMoves=[
 [[0,'展臂'],[2,'燕式'],[1,'转体'],[2,'亮相']],
 [[0,'预摆'],[1,'起跳'],[2,'空翻'],[1,'落地']],
 [[2,'旋球'],[0,'抛球'],[2,'转体'],[1,'接球']]
]
const strokes=[[0,'左划'],[2,'右划'],[0,'左划'],[2,'右划'],[1,'换气']]
const clamp=x=>Math.max(0,Math.min(x,1))
// All inputs and the AI share this single event clock. Exact timestamps
// at stroke, buoy and landing boundaries survive coarse render frames.
function schedule(kind){
 const list=[]
 const add=(at,span,k,label,round,n)=>list.push({at,span,k,label,round,n})
 if(kind==='swim'){
  for(let j=0;j<48;j++)add(1.45+.68*j,.68,...strokes[j%5],0,j%5)
 }else for(let j=0;j<3;j++){
  const start=j*6
  if(kind==='gym')gymMoves[j].forEach(([k,l],i)=>add(start+1.05+1.21*i,1.21,k,l,j,i))
  else{
   add(start+1.3,1.35,1,'起跳',j,0)
   add(start+2.5,1.2,j===1?2:0,j===1?'屈体':'抱膝',j,1)
   add(start+3.68,1.18,1,'伸直',j,2)
  }
 }
 return list
}
function create(){
 return {dist:0,finish:null,chain:0,impulse:0,surge:0,last:-2,until:-2,earned:0,grades:[],notice:'',index:0,totals:[0,0,0]}
}
export class Festival{
 constructor(kind,duo=false,profiles=neutralPair,rng=Math.random){
  this.kind=kind;this.duo=duo;this.profiles=profiles;this.festival=true
  this.time=-2.5;this.serial=0;this.activeUntil=[-10,-10];this.scores=[0,0]
  this.list=schedule(kind);this.sideState=[create(),create()]
  this.ai=this.list.map(c=>c.at+(rng()-.42)*c.span*.47)
  this.impact=-1
 }
 get round(){return Math.max(0,Math.min(2,Math.floor(this.time/6)))}
 get local(){return this.time-this.round*6}
 get swimming(){return this.kind==='swim'}
 get done(){return this.swimming?this.sideState.every(s=>s.finish!==null)&&this.time>=Math.max(...this.sideState.map(s=>s.finish))+.72:this.time>=18}
 get winner(){
  const [a,b]=this.scores
  return a===b?-1:(this.swimming?a<b:a>b)?0:1
 }
 cue(i){
  const s=this.sideState[i],c=this.list[s.index]
  if(!c||s.finish!==null||this.time<c.at-c.span*.72)return
  const p=this.profiles[i]
  const regal=this.kind==='gym'&&((p.perk==='beam'&&c.round===0)||(p.perk==='flip'&&c.round===1&&c.n>=1))
  const width=.106+(p.aim||0)*.46+(regal?.085:0)
  return {...c,width,regal,phase:clamp((this.time-c.at)/c.span+.72)}
 }
 get title(){return this.swimming?'50 米游泳':(this.kind==='gym'?sets:jumps)[this.round]}
 press(i,k,down=true){
  const c=this.cue(i),s=this.sideState[i],p=this.profiles[i]
  if(!down||!c||s.index in s.grades||this.done)return
  const delta=Math.abs(c.phase-.72),perfect=delta<=c.width,ok=delta<=.265
  const pts=k!==c.k||!ok?0:perfect?10:7
  s.last=this.time;s.until=this.time+(this.swimming?.32:.54);s.earned=pts
  s.notice=!pts?k!==c.k?'按错了':c.phase<.72?'太早了':'太晚了':pts===10?'完美':'稳住'
  s.grades[s.index]=pts
  s.chain=pts?s.chain+1:0
  if(this.swimming){
   const breath=k===1,boost=breath&&s.chain>=5
   const fast=p.perk==='stream'&&pts&&s.chain>=2
   if(fast)trigger(this,i)
   if(boost){s.surge=1.18;s.notice='换气冲刺'}
   if(pts){
    impact(this,boost?'surge':breath?'breath':'stroke',i,boost?.67:perfect?.4:.22,perfect)
    s.strokeAt=this.time
   }
   if(pts)s.impulse=Math.min(3.6,s.impulse+pts*.13*(fast?1.28:1)*(.8+.2*p.tank))
   return !pts?'miss':boost?'power':breath?'breath':'stroke'
  }
  if(c.regal&&perfect)trigger(this,i)
  this.scores[i]+=pts;s.totals[c.round]+=pts
  return !pts?'miss':pts===10?'sweet':'hit'
 }
 signal(sound){this.serial++;this.sound=sound}
 step(dt){
  const t=this.time
  this.time+=dt
  if(t<0&&this.time>=0)this.signal('start')
  if(this.swimming&&t<.58&&this.time>=.58)impact(this,'splash',null,.62,false,.58)
  if(this.kind==='dive'&&t<this.round*6+1.27&&this.local>=1.27)impact(this,'launch',null,.35,false,this.round*6+1.27)
  if(this.kind==='dive'&&this.local>=4.21&&this.impact!==this.round){
   const quality=this.sideState[0].totals[this.round]/30
   impact(this,'splash',null,1-.58*quality,quality===1,this.round*6+4.21)
   this.signal('splash');this.impact=this.round
  }
  if(this.kind==='gym'){
   // gymPose touches the mat at 2.19 + 2.49, and the ball returns at 2.25 + 2.43.
   if(t<8.19&&this.time>=8.19)impact(this,'launch',null,.33,false,8.19)
   if(t<10.68&&this.time>=10.68){
    impact(this,'land',null,.72,false,10.68);this.signal('land')
   }
   if(t<16.68&&this.time>=16.68&&this.sideState[0].grades[11]>0)impact(this,'catch',0,.41,false,16.68)
   if(t<17.08&&this.time>=17.08&&!this.sideState[0].grades[11])impact(this,'bounce',0,.33,false,17.08)
  }
  this.sideState.forEach((s,i)=>{
   if(s.finish!==null)return
   const c=this.list[s.index],j=s.index
   if(c){
    if(!this.duo&&i===1&&this.time>=this.ai[j]&&!(j in s.grades))this.press(i,c.k)
    if(this.time>=c.at+.28*c.span-1e-7){
     if(!(j in s.grades)){
      s.grades[j]=0;s.chain=0;s.notice='漏拍';s.earned=0;s.last=this.time;s.until=this.time+.22
     }
     s.index++
    }
   }
   if(!this.swimming||this.time<=0)return
   const span=Math.min(dt,this.time),launch=Math.max(0,Math.min(this.time,.91)-Math.max(0,t))
   const decay=Math.exp(-span*1.65)
   const d=1.84*span+2.04*launch+s.impulse*(1-decay)/1.65+.96*Math.min(span,s.surge)
   const v=d/span
   s.impulse*=decay
   s.surge=Math.max(0,s.surge-span)
   if(s.dist+d>=50){
    s.finish=this.time-(s.dist+d-50)/v
    this.scores[i]=+s.finish.toFixed(2)
    this.signal('point')
   }
   s.dist=Math.min(50,s.dist+d)
  })
 }
 advance(dt){
  for(let left=dt;left>1e-9&&!this.done;){
   const delta=Math.min(1/120,left)
   this.step(delta);left-=delta
  }
 }
}

