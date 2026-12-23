import {events} from './rules.js'
const $=id=>document.getElementById(id)
const icons={
 swim:['#0e9dc9','','<path d="m16 34 9-18 13-3m-12 5 13 17" stroke-width="7" stroke-linecap="round"/><circle fill="#ffe57b" cx="45" cy="26" r="7"/><path d="M7 39q6 6 13 0t13 0t13 0t12 0M7 49q6 6 13 0t13 0t13 0t12 0" stroke-width="4"/>'],
 dive:['#3f70cf','','<path d="M5 17h21m-12 1v28M24 13q21-11 25 18m-16-12L50 41" stroke-width="5" stroke-linecap="round"/><circle fill="#ffe57b" cx="38" cy="29" r="5"/><path d="M21 50q5 5 11 0t12 0t13 0" stroke-width="4"/>'],
 gym:['#bd55ad','','<circle fill="#ffe483" cx="23" cy="12" r="6"/><path d="m8 37 16-14 17 7 12-14M25 24l8 9-4 17m-5-26 19-12" stroke-width="5" stroke-linecap="round"/><path d="M8 53h47" stroke="#ffe579" stroke-width="4"/>'],
 sprint:['#f26844','交替点按，冲过终点','<path d="M10 41h28M6 49h17M10 34h12" stroke="#ffd059" stroke-width="3"/><path d="M23 13v4l-8 9 12 14h27q1-9-9-9l-9-4z" fill="white"/><path d="m30 20-5 6 9 8 10-3M16 31l10 13h28" stroke="#253f62" stroke-width="3"/><path d="m36 23-5 4m10 0-4 4" stroke="#ff703a" stroke-width="3"/>'],
 lap:['#1a9a90','分配体力，跑完一圈','<g transform="rotate(-27 32 32)"><rect x="5" y="14" width="54" height="36" rx="18" fill="#f5ac43"/><rect x="11" y="20" width="42" height="24" rx="12"/><rect x="17" y="26" width="30" height="12" rx="6" fill="#108574"/><path d="M41 38v12" stroke-width="4"/></g>'],
 bird:['#2284be','看落点，接后场或网前球','<g transform="rotate(35 32 32)"><path d="M23 42 12 13q20-7 40 0L41 42" fill="white"/><path d="M27 39 21 13m11 26V12m5 27 6-26M19 24h26" stroke="#9bdde6"/><path d="M23 39h18v7a9 9 0 0 1-18 0Z" fill="#ffd355"/><path d="M23 42h18" stroke-width="5" stroke="#143c59"/></g>'],
 volley:['#e7962e','先垫球，再起跳扣球','<circle cx="32" cy="32" r="23" fill="white"/><path d="M17 15q5 15 15 17 1-14 18-14Q35 0 17 15M54 26q-17 1-22 6 6 10-1 23 24 0 23-29M22 52q8-9 10-20-11 11-23 3 0 10 13 17" fill="#2777b4"/><path d="M32 32q1-10 16-13l6 8q-16 0-22 5M32 32q-5 10-11 19l9 4q9-12 2-23M32 32Q20 28 17 15l-7 9q5 11 22 8" fill="#ffc739"/>'],
 boxer:['#7352ac','移动控距，侧步避拳','<g transform="rotate(20 32 32)"><path d="M21 42V22Q20 7 35 7t15 15q0 17-7 22Z" fill="#ff604c"/><path d="M35 32q-8 0-11-6-5-7-10 0t9 19h19l4-7" fill="#e8404c"/><rect x="21" y="43" width="23" height="11" rx="3" fill="#fffbe9"/><path d="M30 14q8-6 13 1" stroke-width="4"/></g>']
}
export {sound,unlock} from './sound.js'
function read(){
 try{return JSON.parse(localStorage.getItem('sheep.party.results')||'{}')||{}}catch{return {}}
}
let data=read()
export function record(id,won,time){
 const old=data[id]||{wins:0,best:0,plays:0}
 old.plays++;if(won)old.wins++
 if(time&&(!old.best||old.best>time))old.best=time
 data[id]=old
 try{localStorage.setItem('sheep.party.results',JSON.stringify(data))}catch{}
 return time?'个人最佳 '+old.best.toFixed(2)+' 秒':'已赢 '+old.wins+' 场，共 '+old.plays+' 场'
}
export function lobby(start){
 const d=$('choose')
 $('sports').onclick=()=>{
  $('options').replaceChildren()
  for(const [key,{title,hint}] of Object.entries(events)){
   const el=document.createElement('button'),[color,,art]=icons[key],stats=document.body.classList.contains('duo')?null:data[key]
   const info=stats?.best?stats.best.toFixed(2)+' 秒':stats?stats.wins+' 胜':key==='gym'?'3 套':key==='dive'?'3 跳':key==='boxer'?'45 秒':['bird','volley'].includes(key)?'先得 3 分':'计时赛'
   el.dataset.game=key
   el.innerHTML='<svg viewBox="0 0 64 64" style="background:'+color+';stroke:white">'+art+'</svg><span><strong>'+title+'</strong>'+hint+'</span><b>'+info+'</b><i>›</i>'
   el.onclick=()=>{d.close();start(key)}
   $('options').append(el)
  }
  d.showModal()
 }
 $('exit').onclick=()=>d.close()
}
