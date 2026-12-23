import {axes} from './athletes.js'
const $=id=>document.getElementById(id)
const node=(tag,text,css)=>{
 const el=document.createElement(tag)
 if(text)el.textContent=text
 if(css)el.className=css
 return el
}
export function comparison(cast,players,choose){
 const dialog=$('skills'),tops=$('portraits'),notes=$('abilities'),bars=$('ratings')
 const portrait=[],facts=[],stat=[]
 for(const i of [0,1]){
  const section=node('section'),portraitImage=node('img'),name=node('strong'),desc=node('div')
  const arrow=(direction)=>{
   const b=node('button',direction>0?'›':'‹')
   b.setAttribute('aria-label',(i?'红方':'蓝方')+(direction>0?'下一位':'上一位'))
   b.onclick=()=>{choose(i,(players[i].id+direction+cast.length)%cast.length);refresh()}
   return b
  }
  const row=node('div',null,'profilePick')
  row.append(arrow(-1),portraitImage,arrow(1))
  section.append(row,name,desc);tops.append(section)
  portrait.push({portraitImage,name,desc})
  const card=node('section'),skill=node('h3'),event=node('b'),how=node('p'),source=node('div')
  card.append(skill,event,how,source);notes.append(card)
  facts.push({skill,event,how,source})
 }
 for(const [index,label] of axes.entries()){
  const left=node('i'),right=node('i'),values=[node('b'),node('b')]
  const track=node('div'),other=node('div')
  track.append(left);other.append(right)
  bars.append(values[0],track,node('span',label),other,values[1])
  stat.push({values,markers:[left,right]})
 }
 function refresh(){
  for(const [i,a] of players.entries()){
   const p=a.profile,{portraitImage,name,desc}=portrait[i]
   portraitImage.src=a.portrait;portraitImage.alt=''
   name.textContent=a.name
   desc.textContent=p.build+' · 相对身高 '+p.height
   const {skill,event,how,source}=facts[i]
   skill.textContent=p.skill;event.textContent=p.event
   how.textContent=p.how;source.textContent=p.story
   for(const [k,v] of p.stats.entries()){
    stat[k].markers[i].style.width=10*v+'%'
    stat[k].values[i].textContent=v
   }
  }
 }
 $('compare').onclick=()=>{refresh();dialog.showModal();dialog.scrollTop=0}
 $('closeSkills').onclick=()=>dialog.close()
 dialog.addEventListener('close',()=>$('compare').focus({preventScroll:true}))
}
