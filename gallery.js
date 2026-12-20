// Each bilingual field is [Chinese, English]. Images live in images/<id>.webp.
const works = [
 {id:'metal', title:'Liquid Orbit', name:'液态轨道', focal:'78%', type:['数字雕塑','Digital sculpture'],
 alt:['悬在水面上方的银色金属环','A silver loop suspended over ripples'],
 line:['天窗的直线沿着金属曲面首尾相接。','A straight skylight folds into a loop on polished metal.'],
 note:['沿着最亮的那条白线走一圈，它会在金属的背面消失，又在水面出现。两道反光之间，藏着整座展厅的轮廓。','Trace the brightest stripe. It vanishes behind the metal and returns in the pool. Between those two reflections lies the outline of the entire room.']},
 {id:'echo', title:'Afterimage', name:'残像', focal:'50%', type:['实验摄影','Experimental photography'],
 alt:['女性侧脸透过波纹玻璃折射出光带','A profile streaked with light through rippled glass'],
 line:['隔着一层波纹玻璃，一次眨眼被拉长。','A sheet of rippled glass stretches a blink across the frame.'],
 note:['玻璃把眉骨和眼睑的高光拉向画面右侧。面孔静止在原地，光却像一段尚未结束的曝光，仍在向前移动。','Glass pulls the highlights of the brow and eyelid to the right. The face stays still while the light seems to move on, as if the exposure had never ended.']},
 {id:'stone', title:'Strata', name:'断层', focal:'78%', type:['数字雕塑','Digital sculpture'],
 alt:['光束照亮断层石像的侧脸','A shaft of light on a fractured stone face'],
 line:['石像错开几寸，光从缝隙中穿过。','Layers of stone shift apart to let light pass.'],
 note:['从下颌往上看，每一层石片都投下自己的影子。到了眼睑，你或许已经在心里补齐了那张脸。','Look up from the chin. Each stone layer casts its own shadow. By the time you reach the eyelid, you may have already filled in the missing pieces.']},
 {id:'glass', title:'Light Passage', name:'光廊', focal:'50%', type:['空间装置','Spatial installation'],
 alt:['阳光在层叠玻璃与水面间折射','Light refracting through glass slabs in a flooded hall'],
 line:['一扇门在层层玻璃里获得了许多条边。','One doorway acquires many edges in successive panes of glass.'],
 note:['先看远处的门，再看脚下的倒影。每一片玻璃都让门框偏移一点，只有最深处的黑暗还停在原位。','Look at the distant door and then its reflection at your feet. Each pane moves the frame a little. Only the deepest patch of darkness stays in place.']}
]
const rooms = [
 {id:'silence',title:'The Opening',name:'空心',alt:['立在静水中的巨大石环','A monumental stone ring in still water'],note:['第一间展室从一片空白开始。试着只看石环中央的雾，再把目光移到水面。倒影让环中的空白又延伸了一倍。','Begin with the mist framed by the stone circle. Lower your gaze to the water. The reflection doubles the height of the empty space.']},
 {...works[3],title:'The Threshold',name:'门槛'},
 {...works[2],title:'The Interval',name:'间隙'}
]
const extras=[
 ['scarlet','Red Shell','红壳','时尚影像','Fashion study','硬亮的衣领几乎把面孔包裹起来。眼睛留在阴影里，嘴唇却借到一抹衣服的红。','The lacquered collar nearly encloses the face. One eye stays in shadow while the lips borrow the red of the coat.'],
 ['crane','Updraft','上升气流','自然影像','Nature study','白羽在蓝色里张开。试着沿翼尖的弧度移动视线，跟上一只鹤乘风而起的瞬间。','A white wing opens against blue. Follow the arc of the feathers to catch the instant the bird finds a rising current.'],
 ['cobalt','Blue Spines','钴蓝之刺','数字雕塑','Digital sculpture','抛光表面在几处突然收紧，向外长出尖刺。蓝色映进银色最深的弯折处。','A polished surface draws tight and stretches into spines. Blue gathers in the deepest bends of the silver.'],
 ['sand','The Crossing','穿行','观念摄影','Conceptual image','远处的一道沙脊和脚边的影子指向不同方向。一位行人让起伏的沙丘显出尺度。','A ridge and a shadow point in different directions. A lone walker gives the dunes their scale.'],
 ['sun','Low Sun','低日','数字景观','Digital landscape','太阳是完整的圆，海里却只剩一连串碎片。每一道浪都重新画一次落日。','A perfect disc becomes a scatter of fragments on the sea. Each wave draws the sun again.'],
 ['iris','Glass Bloom','琉璃花','数字雕塑','Digital sculpture','花瓣薄到几乎消失，只靠边缘的粉色与蓝色显出轮廓。花心看上去比周围的玻璃更重。','The petals almost disappear. Blue and pink along their edges reveal the contours of the glass.'],
 ['poppy','Paper Skin','纸肤','植物研究','Botanical study','花瓣在透光处变薄，在折叠处转为深红。把视线移近，花朵就成了一片有褶皱的地形。','Light thins each petal. Folds turn it a deeper red. Up close, the flower becomes a landscape of ridges.'],
 ['wind','Crosswind','侧风','实验摄影','Experimental image','发丝横过面孔，眼神却稳稳停在镜头上。风把这一瞬间拉出了画框。','Hair cuts across the frame while the gaze stays still. The wind carries this moment beyond the image.'],
 ['silence','Still Water','静水','空间装置','Spatial installation',...rooms[0].note],
 ['veil','Red Shift','红移','织物装置','Textile installation','光让红绸最薄的地方发亮，最厚的地方几乎隐入黑暗。地面上的一道红色勾出了空气的路径。','Light catches the thinnest folds. The densest fade to black. A streak of red on the floor traces the path of the air.'],
 ['drift','Breakwater','云隙','数字景观','Digital landscape','风暴退到海岸的一侧，云层里开了一扇窗。顺着水面的光往回看，能找到那道裂口。','The storm moves to one side of the coast. Follow the reflection across the water to find the opening in the clouds.']
].map(([id,title,name,zh,en,cn,text])=>({id,title,name,focal:id==='veil'?'75%':'50%',type:[zh,en],note:[cn,text],alt:[name,title]}))
const collection=[...works,...extras]
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const hero=$('.hero'), header=$('header'), viewer=$('#viewer'), info=$('#info')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let en=false, list=works, page=0
const t=pair=>pair[+en], pad=n=>String(n).padStart(2,'0')
function bindPaging(el,go){
 el.querySelector('.prev').onclick=()=>go(-1)
 el.querySelector('.next').onclick=()=>go(1)
 let start
 el.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true})
 el.addEventListener('touchend',e=>{
  if(!start||e.touches.length||el.querySelector('.zoomed')){start=null;return}
  const end=e.changedTouches[0], dx=end.clientX-start.clientX
  if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(end.clientY-start.clientY))go(dx<0?1:-1)
  start=null
 })
}

const upgraded=!!$('#biomechanical');let artSource=null;
if(upgraded)document.addEventListener('pointerdown',e=>{const b=e.target.closest('button');artSource=b?.querySelector('img')||null},{capture:true,passive:true});
function displayArt(delta){
 page=(page+delta+list.length)%list.length
 const w=list[page]
 $('.pager .prev').setAttribute('aria-label',list===rooms?t(['上一间展室','Previous room']):t(['上一幅','Previous work']))
 $('.pager .next').setAttribute('aria-label',list===rooms?t(['下一间展室','Next room']):t(['下一幅','Next work']))
 const label=list===rooms?t(['寂静的形状 · 展室 ','The Shape of Silence · Room '])+pad(page+1):t(['AI 概念作品','AI concept study'])+' · '+t(w.type)+' · 2026'
 const picture=`<img src="images/${w.id}.webp" alt="${t(w.alt)}" draggable="false">`
 const copy=`<div aria-live="polite" class="art-copy"><div class="micro">${label}</div><h2 id="art-title">${w.title}</h2><div class="zh sub">${w.name}</div><p class="bodytext">${t(w.note)}</p>${upgraded?`<div class="art-tools"><button id="art-zoom" aria-pressed="false">${t(['查看细节','Inspect details'])}</button><a href="images/${w.id}.webp" target="_blank" rel="noopener">${t(['查看原图','View original'])} ↗</a></div>`:''}</div>`
 $('#art').innerHTML=(upgraded?`<div class="art-stage">${picture}</div>`:picture)+copy
 if(upgraded){
  const stage=$('.art-stage'),image=stage.querySelector('img'),button=$('#art-zoom')
  let zoomed=false,x=0,y=0,drag=null
  function paint(){image.style.transform='translate('+x+'px,'+y+'px) scale('+(zoomed?2.35:1)+')'}
  function zoom(){zoomed=!zoomed;stage.classList.toggle('zoomed',zoomed);button.textContent=t(zoomed?['退出放大','Reset zoom']:['查看细节','Inspect details']);button.setAttribute('aria-pressed',String(zoomed));x=y=0;paint()}
  button.onclick=zoom
  stage.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,ox:x,oy:y};if(zoomed)stage.setPointerCapture(e.pointerId)})
  stage.addEventListener('pointermove',e=>{if(!zoomed||!drag)return;const lim=stage.clientWidth*.6,limY=stage.clientHeight*.6;x=Math.max(-lim,Math.min(lim,drag.ox+e.clientX-drag.x));y=Math.max(-limY,Math.min(limY,drag.oy+e.clientY-drag.y));paint()})
  stage.addEventListener('pointerup',e=>{if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)zoom();drag=null})
  stage.addEventListener('pointercancel',()=>drag=null)
 }
 $('#index').textContent=pad(page+1)+' / '+pad(list.length)
 viewer.scrollTop=0
}
function openArt(series,index){
 const source=artSource&&artSource.src.endsWith('/'+series[index].id+'.webp')?artSource:document.activeElement?.querySelector('img');
 const rect=source?.getBoundingClientRect();artSource=null
 list=series
 page=index
 displayArt(0)
 viewer.showModal()
 document.documentElement.classList.add('showing-art')
 if(upgraded&&rect&&rect.width>5&&source.src.endsWith('/'+series[index].id+'.webp')&&!reduced.matches&&!document.documentElement.classList.contains('motion-off')){
  const image=$('.art-stage img'),dst=image.getBoundingClientRect();
  if(image.animate&&dst.width){const clone=image.cloneNode();clone.className='art-flight';Object.assign(clone.style,{left:dst.left+'px',top:dst.top+'px',width:dst.width+'px',height:dst.height+'px'});viewer.append(clone);image.style.opacity='0';const ani=clone.animate([{transform:'translate('+(rect.left-dst.left)+'px,'+(rect.top-dst.top)+'px) scale('+rect.width/dst.width+','+rect.height/dst.height+')',opacity:.9},{transform:'none',opacity:1}],{duration:580,easing:'cubic-bezier(.22,.77,.24,1)'});const end=()=>{clone.remove();image.style.opacity=''};ani.onfinish=end;ani.oncancel=end;setTimeout(end,800)}
 }
}
bindPaging(viewer,displayArt)
$('#visit').onclick=()=>openArt(rooms,0)
all('dialog').forEach(d=>{
 d.addEventListener('close',()=>document.documentElement.classList.remove('showing-art'))
 d.querySelector('.close').onclick=()=>d.close()
 d.onclick=e=>{
  const rect=d.getBoundingClientRect()
  if(e.target===d&&(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom))d.close()
 }
})
all('.room').forEach(b=>b.onclick=()=>openArt(rooms,Number(b.dataset.room)))
$('#look').onclick=()=>openArt(collection,collection.findIndex(w=>w.id==='echo'))
let resetShare
$('#share').onclick=async()=>{
 const link=new URL('.',window.location.href).href
 try {
  await navigator.clipboard.writeText(link)
  const status=$('#share-status')
  status.textContent=t(['链接已复制','Link copied'])
  clearTimeout(resetShare)
  resetShare=setTimeout(()=>status.textContent='',2400)
 } catch {
  $('#link-url').value=link
  info.showModal()
  document.documentElement.classList.add('showing-art')
  $('#link-url').select()
 }
}
function menu(open){
 header.classList.toggle('open',open)
 $('#menu').setAttribute('aria-expanded',open)
}
$('#menu').onclick=()=>menu(!header.classList.contains('open'))
document.addEventListener('click',e=>{if(!header.contains(e.target)||e.target.closest('a'))menu(false)})
header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget))menu(false)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&header.classList.contains('open')){menu(false);$('#menu').focus()}
 if(e.altKey||e.ctrlKey||e.metaKey||info.open||!['ArrowLeft','ArrowRight'].includes(e.key))return
 const delta=e.key==='ArrowLeft'?-1:1
 if(viewer.open&&!$('.art-stage.zoomed')){e.preventDefault();displayArt(delta)}
})
document.addEventListener('error',e=>{
 if(e.target.tagName==='IMG')e.target.style.visibility='hidden'
},true)
$('.foot nav').innerHTML=$('#primary').innerHTML
const translated=all('[data-en]')
translated.forEach(el=>el.dataset.zh=el.innerHTML)
const reveal=window.IntersectionObserver&&new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){e.target.classList.remove('waiting');reveal.unobserve(e.target)}
}),{rootMargin:'50px'})
function observe(el){
 if(!reveal||reduced.matches||el.getBoundingClientRect().top<innerHeight)return
 el.classList.add('waiting')
 requestAnimationFrame(()=>el.classList.add('ready'))
 reveal.observe(el)
}
all('.reveal').forEach(observe)
function render(){
 document.documentElement.lang=en?'en':'zh-CN'
 translated.forEach(el=>el.innerHTML=en?el.dataset.en:el.dataset.zh)
 for(const [selector,words] of Object.entries({'.prev':['上一幅','Previous'],'.next':['下一幅','Next'],'.close':['关闭','Close'],'#sound':['环境音','Ambient sound'],'#menu':['菜单','Menu'],'#language':['Switch to English','切换至中文']})){
  all(selector).forEach(el=>el.setAttribute('aria-label',t(words)))
 }
 $('.word').setAttribute('aria-label',t(['返回顶部','Back to top']))
 $('.intro .cta').setAttribute('aria-label',t(['探索作品','Explore the collection']))
 $('#look').setAttribute('aria-label',t(['观看残像','View Afterimage']))
 $('#share-status').textContent=''
 if(viewer.open)displayArt(0)
 window.dispatchEvent(new Event("localechange"))
}
$('#language').onclick=()=>{en=!en;render()}
render()
// Slowly beating sine tones, initiated only by an explicit sound toggle.
let audio
$('#sound').onclick=async()=>{
 const on=!audio
 if(on){
  try{audio=new (window.AudioContext||window.webkitAudioContext)()}catch{ $('#sound').hidden=true;return }
  const master=audio.createGain()
  master.gain.value=0
  master.connect(audio.destination)
  audio.master=master
  for(const freq of [110,110.12,164.81,220.15,277.18,329.64,440]){
   const osc=audio.createOscillator(),gain=audio.createGain(),lfo=audio.createOscillator(),depth=audio.createGain()
   gain.gain.value=depth.gain.value=3.8/freq
   lfo.frequency.value=.028+freq*.00015
   lfo.connect(depth).connect(gain.gain)
   osc.frequency.value=freq
   osc.connect(gain).connect(master)
   lfo.start();osc.start()
  }
  audio.resume()
  master.gain.setTargetAtTime(.72,audio.currentTime,.55)
 }else{
  const fading=audio
  fading.master.gain.setTargetAtTime(0,fading.currentTime,.09)
  setTimeout(()=>fading.close(),600)
  audio=null
 }
 $('#soundText').textContent=on?'SOUND ON':'SOUND OFF'
 $('#sound').setAttribute('aria-pressed',on)
}
