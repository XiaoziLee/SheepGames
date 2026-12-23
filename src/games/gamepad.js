// Use physical positions, so the same prompts work with different button labels.
const $=id=>document.getElementById(id)
const spot=e=>{const b=e.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]}
const visible=e=>e&&!e.disabled&&e.getClientRects().length
function menu(){
 let focus=null
 function clear(){focus?.classList.remove('padFocus');focus=null}
 function put(b){
  clear()
  if(!visible(b))return
  focus=b;focus.classList.add('padFocus')
  focus.focus({preventScroll:true});focus.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 addEventListener('pointerdown',clear,true)
 addEventListener('keydown',clear,true)
 function move(input,i){
  const dialog=document.querySelector('dialog[open]'),home=!dialog&&document.body.dataset.view==='home'
  const base=dialog||document.body
  const choices=[...base.querySelectorAll('button,select')].filter(visible)
  if(!choices.includes(focus))put(dialog?dialog.id==='box'?$('again'):dialog.id==='skills'?$('closeSkills'):$('series'):home?$('play'):visible($('replay'))?$('replay'):$('back'))
  if(input==='back'){
   if(dialog?.id==='box')return (visible($('home'))?$('home'):$('again')).click()
   if(dialog?.id==='skills')return dialog.close()
   if(dialog)return $('exit').click()
   if(visible($('back')))return $('back').click()
   if(visible($('leave')))return $('leave').click()
   put($('play'));return
  }
  if(home&&['prev','next'].includes(input)){
   const n=document.body.classList.contains('duo')?i:Number($('cpu').getAttribute('aria-pressed')==='true')
   ;(n?$('cpu'):$('human')).click()
   const cards=[...$('roster').children]
   const k=cards.findIndex(b=>b.dataset.team===String(n))
   const item=cards[(k+cards.length+(input==='next'?1:-1))%cards.length]
   item.click();put(item);return
  }
  if(!focus)return
  if(input==='ok'){
   if(focus.tagName==='SELECT'){
    focus.selectedIndex=(focus.selectedIndex+1)%focus.options.length
    focus.dispatchEvent(new Event('change'));return
   }
   const b=focus;clear();b.click()
   if($('choose').open)put($('series'))
   else if($('skills').open)put(visible(b)?b:$('closeSkills'))
   else if($('box').open)put($('again'))
   else if(visible(b))put(b)
   return
  }
  if(input==='start'&&home){$('sports').click();put($('series'));return}
  if(!['left','right','up','down'].includes(input))return
  // A full-width series button has its centre between the columns. Follow
  // visual rows instead of distance, including in the scrolling phone menu.
  if(dialog?.id==='choose'){
   const cards=[...$('options').children],index=cards.indexOf(focus)
   if(focus===$('series')&&input==='down')return put(cards[0])
   if(index>=0){
    const cols=cards.filter(b=>b.offsetTop===cards[0].offsetTop).length
    if(input==='up')return put(index<cols?$('series'):cards[index-cols])
    if(input==='down')return put(cards[index+cols]||focus)
    if(input==='right')return put(index%cols===cols-1?focus:cards[index+1]||focus)
    return put(index%cols===0?focus:cards[index-1])
   }
  }
  const [x,y]=spot(focus),vertical=input==='up'||input==='down',sign=input==='left'||input==='up'?-1:1
  let closest,dist=Infinity
  for(const b of choices){
   const [bx,by]=spot(b),dx=bx-x,dy=by-y
   const along=(vertical?dy:dx)*sign,cross=Math.abs(vertical?dx:dy)
   if(along<5)continue
   const score=along+cross*2.36+cross*cross/Math.max(along,19)*.38
   if(score<dist){closest=b;dist=score}
  }
  if(closest)put(closest)
 }
 return {move,clear}
}
export function gamepads(duo,playing,pause,edge){
 const status=document.createElement('div')
 status.id='padStatus';status.hidden=true;status.setAttribute('role','status')
 document.body.append(status)
 const ui=menu(),last=new Map()
 let unavailable=false,label='',layout=''
 function lost(index){
  const state=last.get(index)
  if(!state)return
  last.delete(index)
  if(state.i===0||duo()&&state.i===1){
   if(playing())pause()
   for(let k=0;k<3;k++)edge('pad'+index+'/'+k,0,k,false)
  }
 }
 addEventListener('gamepaddisconnected',e=>lost(e.gamepad.index))
 function poll(){
  if(unavailable||!navigator.getGamepads||!document.hasFocus())return
  let available
  try{available=Array.from(navigator.getGamepads()).filter(Boolean)}catch{unavailable=true;return}
  const standard=available.filter(p=>p.mapping==='standard')
  for(const index of last.keys())if(!standard.some(p=>p.index===index))lost(index)
  // Keep a surviving player on their own team, even if the other pad reconnects last.
  const slots=[null,null]
  for(const p of standard){
   const i=last.get(p.index)?.i
   if(i!==undefined)slots[i]=p
  }
  if(!duo()&&!slots[0]&&slots[1]){slots[0]=slots[1];slots[1]=null}
  for(const p of standard){
   const free=slots.indexOf(null)
   if(free>=0&&!slots.includes(p))slots[free]=p
  }
  const pads=slots.filter(Boolean)
  const text=pads.length?'手柄 × '+pads.length+'　肩键选人 · 开始键选项目':available.length?'手柄未使用标准映射':''
  if(text!==label){
   label=text;status.textContent=text;status.hidden=!text
   if(!pads.length)ui.clear()
  }
  const signature=slots.map(p=>p?.index??'-').join('/')
  if(signature!==layout){
   layout=signature
   slots.forEach((pad,i)=>{
    const labels=pad||i?['←','↓','→']:['A','S','D']
    document.querySelectorAll('#controls'+i+' kbd').forEach((el,k)=>el.textContent=labels[k])
   })
  }
  const inGame=playing()
  for(const [i,pad] of slots.entries()){
   if(!pad)continue
   const down=n=>!!pad.buttons[n]?.pressed
   const x=pad.axes?.[0]||0,y=pad.axes?.[1]||0
   const keys={left:down(14)||x<-.61,right:down(15)||x>.61,up:down(12)||y<-.61,down:down(13)||y>.61,
    prev:down(4),next:down(5),ok:down(0),back:down(1),start:down(9)}
   const buttons=[keys.left||down(2),keys.down||keys.up||down(0)||down(3),keys.right||down(1)]
   const before=last.get(pad.index)||{keys:{},buttons:[]}
   last.set(pad.index,{keys,buttons,i})
   if(i&&!duo())continue
   if(inGame){
    ui.clear()
    if(keys.start&&!before.keys.start){pause();continue}
    for(let k=0;k<3;k++)if(buttons[k]!==!!before.buttons[k])edge('pad'+pad.index+'/'+k,i,k,buttons[k])
   }else if(!playing()){
    for(const k of Object.keys(keys)){
     if(!keys[k]||before.keys[k])continue
     if(k==='start'&&$('box').open)pause()
     else ui.move(k,i)
     break
    }
   }
  }
 }
 return poll
}
