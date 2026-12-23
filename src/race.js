// Time in seconds, distance in metres. Advance to an input's timestamp before
// applying it. Small substeps keep the acceleration independent of display FPS.
export class Sprint {
 constructor(lap=false){
  this.lap=lap
  this.length=lap?400:100
  this.stamina=1
  this.cadence=0
  this.time=-2.4
  this.distance=[0,0]
  this.speed=[0,0]
  this.times=[null,null]
  this.lead=0
  this.power=0
  this.side=0
  this.last=-1
 }
 press(side){
  if (this.time<0||this.times[0]!==null||this.side===side||this.time-this.last<.075)return false
  if(this.lap){
   const interval=this.time-this.last
   this.cadence=this.cadence*.38+.62/interval
   this.stamina=Math.max(0,this.stamina-.015-.023*Math.max(0,1-interval/.345)*2)
  }
  this.side=side
  this.power=Math.min(1,this.lap?Math.max(this.power+.475,Math.min(.942,1.39-.998*(this.time-this.last))):this.power+.47)
  this.last=this.time
  return true
 }
 advance(dt){
  const end=this.time+dt
  this.time=Math.min(end,Math.max(0,this.time))
  while(this.time<end){
   const d=Math.min(1/120,end-this.time)
   const startPower=this.power
   this.power=Math.max(0,this.power-(this.lap?1.08:1.04)*d)
   const drive=(startPower+this.power)*.5
   if(this.lap)this.stamina=Math.min(1,this.stamina+d*(this.time-this.last>.48?.089:.022))
   for(let i=0;i<2;i++){
    if(this.times[i]!==null)continue
    const v=this.speed[i],goal=this.lap
     ? (i?8.57+.2*Math.sin((this.time+.5*d)*.59)+(this.distance[1]>333?.58:0):5.33+4.82*drive*(.41+.59*Math.min(1,this.stamina*6)))
     : (i?7.85:5.8+4.48*drive)
    const next=goal+(v-goal)*Math.exp(-d*3.55)
    const step=.5*d*(v+next),left=this.length-this.distance[i]
    if(step>=left){
     this.times[i]=this.time+d*left/step
     this.distance[i]=this.length
     this.speed[i]=0
    }else{
     this.distance[i]+=step
     this.speed[i]=next
    }
   }
   if(this.times[0]!==null&&this.times[0]>this.time){
    const spare=this.time+d-this.times[0]
    this.lead=Math.max(0,this.length-this.distance[1]+this.speed[1]*spare)
   }
   this.time+=d
  }
 }
 get done(){return this.times[0]!==null}
 get won(){return this.done&&(this.times[1]===null||this.times[0]<this.times[1])}
}

// The outer lane has a staggered start. Both lanes cover exactly the
// inner lane's length, meeting the same finish line at x = 25.
export function lanePoint(metres,index){
 const radius=index?23:25,turn=Math.PI*radius
 const length=104+2*turn
 let path=length-(104+46*Math.PI)*(1-metres/400)-1
 if(path<0)return {x:26+path,z:radius,a:0}
 if(path<turn)return {x:26+radius*Math.sin(path/radius),z:radius*Math.cos(path/radius),a:path/radius}
 path-=turn
 if(path<52)return {x:26-path,z:-radius,a:Math.PI}
 path-=52
 if(path<turn)return {x:-26-radius*Math.sin(path/radius),z:-radius*Math.cos(path/radius),a:Math.PI+path/radius}
 return {x:-26+path-turn,z:radius,a:2*Math.PI}
}
