// Contact timestamps are in simulation seconds. Never stall the match or its input window.
const hold={smash:.042,slam:.051,spike:.030,block:.044,jab:.023,heavy:.055,counter:.060,guard:.022,clear:.016,receive:.015}
export function impact(m,type,side,force,perfect=false,at=m.time){
 const event={type,side,at,force,perfect,hold:hold[type]||0}
 m.strike=event
 m.onImpact?.(event)
}
// Rejoin the untouched trajectory before the receiving player's timing window.
// Launch distance is monotonic. Arc, net crossing and contact endpoints stay exact.
export function flight(m){
 const h=m.strike?.hold||0,p=m.phase
 if(!h||m.state==='point'||m.state==='serve'||m.state==='end')return p
 const end=Math.min(.33,m.duration*.34)
 if(m.elapsed>=end)return p
 const u=Math.max(0,(m.elapsed-h)/(end-h))
 if(m.elapsed<=h)return 0
 return (m.elapsed-h*(1-u)**2+.72*(end-h)*u*(1-u)**2)/m.duration
}
// A short recoil of the lens. The HUD and the score never move.
export function recoil(m){
 const e=m?.strike
 if(!e||e.force<.46)return
 const t=m.time-e.at
 if(t<0||t>.22)return
 const x=e.side==null?0:e.side?-1:1
 const decay=(1-t/.22)**3
 const strength=e.force*e.force*decay
 return {dx:x*strength*.012*Math.sin(48*t),dy:strength*.010*Math.sin(69*t),zoom:1+strength*.028*Math.sin(Math.min(Math.PI,t*27+.4))}
}
