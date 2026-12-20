'use strict'
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const clamp=(a,x,b)=>Math.max(a,Math.min(b,x)), pad=i=>('0'+(i+1)).slice(-2)
const works=[
 ['face','仿生机体','Biomechanical Intelligence','眼睑合拢，耳后的涡轮里还亮着一点红光。沿着脸颊的细纹往下看，瓷面的裂缝渐渐接上了颈部的金属关节。','The eyelid is closed. A red light still burns in the turbine behind the ear. Trace the cracks in the porcelain cheek to the metal joints of the neck.'],
 ['wings','逆光之翼','Wings of Light','数百片金属薄刃在逆光中展开。翼尖几乎融进拱顶，脚尖与水面的倒影之间，却还留着一线空气。','Hundreds of metal blades unfurl against the light. The wingtips almost meet the vault, yet a sliver of air separates the toes from their reflection.'],
 ['egg','赤色孵化','Red Incubation','一枚黑色的茧悬在水面上。站在它下方的身影只有一道剪影，头顶的红光把两者的倒影连在了一起。','A black cocoon hangs above the water. A lone figure stands in silhouette beneath it. Red light from the opening overhead joins their reflections.'],
 ['heart','螺旋之心','Spiral Heart','螺壳的每一层都由骨片和铰链咬合而成。越靠近中心，缝隙里的红光越亮，仿佛整座展厅都从这里生长出来。','Bone plates interlock with hinges in each turn of the shell. Light intensifies toward the core, as if the entire gallery had grown outward from this point.']
]
const img=i=>'bio/'+works[i][0]+'.webp'
const header=$('header'),viewer=$('dialog'),stage=$('#stage'),art=$('#stage img'),space=$('#space'),scene=$('#scene'),home=$('#home')
let en=false,current=0,shown=0,stop=-1,lookX=0,lookY=0,x=0,y=0,panX=0,panY=0,frame=0,drawHall
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const t=(zh,eng)=>en?eng:zh,title=i=>works[i][1+Number(en)],sub=i=>works[i][2-Number(en)]
const go=top=>window.scrollTo({top,behavior:reduced.matches?'instant':'smooth'})
const loop=i=>(i+4)%4
const span=()=>space.offsetHeight-$('.sticky').offsetHeight
const jump=i=>go(space.offsetTop+loop(i)*span()/3)
const bits=all('[data-en]'),labels=all('[data-label]')
bits.forEach(el=>el.dataset.zh=el.textContent)
labels.forEach(el=>el.dataset.zhLabel=el.ariaLabel)
works.forEach((w,i)=>{
 if(i)$('#slides').insertAdjacentHTML('beforeend','<img alt="" src="'+img(i)+'">')
 $('#thumbs').insertAdjacentHTML('beforeend','<button><img alt="" src="'+img(i)+'"></button>')
 $('#grid').insertAdjacentHTML('beforeend','<button class="card"><div><img src="'+img(i)+'" alt=""></div><strong></strong><small></small></button>')
 $('#planes').insertAdjacentHTML('beforeend','<button class="plane"><img draggable="false" src="'+img(i)+'" alt=""></button>')
 $('.stops').insertAdjacentHTML('beforeend','<button></button>')
})
const thumbs=all('#thumbs button'),cards=all('.card'),planes=all('.plane'),stops=all('.stops button')
let suppress=false
works.forEach((w,i)=>{
 thumbs[i].onclick=()=>select(i)
 cards[i].onclick=()=>openWork(i)
 planes[i].style.setProperty('--picture','url('+new URL(img(i),document.baseURI).href+')')
 planes[i].onclick=()=>{if(!suppress)openWork(i)}
 stops[i].onclick=()=>jump(i)
})
function select(i,animate=true){
 current=loop(i)
 $('#titles h1').textContent=title(current)
 $('#titles p').textContent=sub(current)
 $('#index').textContent=pad(current)
 $('.line b').style.width=(current+1)*25+'%'
 all('#slides img').forEach((el,j)=>{
  el.classList.toggle('active',j===current)
  thumbs[j].classList.toggle('active',j===current)
  thumbs[j].setAttribute('aria-pressed',j===current)
 })
 if(animate&&!reduced.matches)$('#titles').animate([{opacity:.1,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}],{duration:540,easing:'ease-out'})
}
function translate(){
 document.documentElement.lang=en?'en':'zh-CN'
 $('#language').ariaLabel=t('Switch to English','切换至中文')
 bits.forEach(el=>el.textContent=t(el.dataset.zh,el.dataset.en))
 labels.forEach(el=>el.ariaLabel=t(el.dataset.zhLabel,el.dataset.label))
 works.forEach((w,i)=>{
  cards[i].querySelector('strong').textContent=title(i)
  cards[i].querySelector('small').textContent=sub(i)
  thumbs[i].ariaLabel=title(i)
  planes[i].ariaLabel=title(i)
  stops[i].ariaLabel=t('前往','Go to ')+title(i)
 })
 select(current,false)
 stop=-1;queue()
}
function toggleMenu(open){
 header.classList.toggle('open',open)
 $('#menu').setAttribute('aria-expanded',open)
}
$('#language').onclick=()=>{en=!en;translate()}
$('#menu').onclick=()=>toggleMenu(!header.classList.contains('open'))
document.addEventListener('click',e=>{if(!header.contains(e.target))toggleMenu(false)})
if(!document.fullscreenEnabled)$('#fullscreen').style.display='none'
$('#fullscreen').onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
document.onfullscreenchange=()=>{
 const on=!!document.fullscreenElement
 $('#fullscreen use').setAttribute('href',on?'#reduce':'#expand')
 $('#fullscreen').setAttribute('aria-pressed',on)
}
all('a[href^="#"]').forEach(a=>a.onclick=e=>{
 e.preventDefault();toggleMenu(false)
 const id=a.getAttribute('href')
 history.pushState(null,'',id)
 if(id==='#space')jump(current)
 else go($(id).offsetTop)
})
function prevNext(scope,f){
 $(scope+' .prev').onclick=()=>f(-1)
 $(scope+' .next').onclick=()=>f(1)
}
prevNext('#home',d=>select(current+d));prevNext('#space',d=>jump(stop+d));prevNext('#viewer',d=>openWork(shown+d))
$('#inspect').onclick=()=>openWork(current)
$('#hallName').onclick=()=>openWork(Math.max(0,stop))
$('#close').onclick=()=>viewer.close()
let zoom=1,dx=0,dy=0
function position(){
 const mw=Math.max(0,(art.offsetWidth*zoom-stage.clientWidth)/2),mh=Math.max(0,(art.offsetHeight*zoom-stage.clientHeight)/2)
 dx=clamp(-mw,dx,mw);dy=clamp(-mh,dy,mh)
 art.style.transform='translate('+dx+'px,'+dy+'px) scale('+zoom+')'
}
function magnify(z=1,px=innerWidth/2,py=stage.clientHeight/2){
 const old=zoom
 zoom=clamp(1,z,10)
 viewer.classList.toggle('zoomed',zoom>1)
 $('#zoom use').setAttribute('href',zoom>1?'#reduce':'#plus')
 dx=(dx+stage.clientWidth/2-px)*zoom/old+px-stage.clientWidth/2
 dy=(dy+stage.clientHeight/2-py)*zoom/old+py-stage.clientHeight/2
 position()
}
function flipZoom(e){
 magnify(zoom>1?1:Math.max(2.2,innerHeight/art.offsetHeight*.89),e?.clientX,e?.clientY)
}
$('#zoom').onclick=()=>flipZoom()
function openWork(i){
 shown=loop(i)
 art.src=img(shown);art.alt=title(shown)
 $('#workTitle').textContent=title(shown)
 $('#workIndex').textContent=pad(shown)+' / 04   ·   '+t('数字影像','Digital image')
 $('.description p').textContent=works[shown][en?4:3]
 if(!viewer.open)viewer.showModal()
 magnify(1)
}
function drag(el,onMove,onEnd){
 let start
 el.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return
  start=[e.clientX,e.clientY,e.clientX,e.clientY]
  e.target.setPointerCapture(e.pointerId)
  suppress=false
 })
 el.addEventListener('pointermove',e=>{
  if(!start||!e.isPrimary)return
  const [a,b,c,d]=start
  if(Math.hypot(e.clientX-a,e.clientY-b)>6)suppress=true
  if(suppress)onMove(e.clientX-c,e.clientY-d)
  start=[a,b,e.clientX,e.clientY]
 })
 el.addEventListener('pointerup',e=>{
  if(!start||!e.isPrimary)return
  onEnd(e.clientX-start[0],e.clientY-start[1],e)
  start=null
  setTimeout(()=>suppress=false,100)
 })
 el.addEventListener('pointercancel',()=>{start=null;suppress=false})
}
drag(stage,(u,v)=>{if(zoom>1){dx+=u;dy+=v;position()}},(u,v,e)=>{
 if(!suppress)flipZoom(e)
 else if(zoom===1&&Math.abs(u)>55)openWork(shown+(u<0?1:-1))
})
stage.onwheel=e=>{
 e.preventDefault()
 magnify(zoom*Math.exp(-e.deltaY*.0018),e.clientX,e.clientY)
}
drag(scene,(u,v)=>{panX=clamp(-1.5,panX-u*.004,1.5);panY=clamp(-1,panY-v*.006,1);queue()},()=>{})
let touch
home.addEventListener('touchstart',e=>touch=e.touches[0],{passive:true})
home.addEventListener('touchend',e=>{
 if(!touch)return
 const u=e.changedTouches[0].clientX-touch.clientX,v=e.changedTouches[0].clientY-touch.clientY
 if(Math.abs(u)>55&&Math.abs(u)>Math.abs(v)*1.5)select(current+(u<0?1:-1))
 touch=null
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!viewer.open){toggleMenu(false);panX=panY=0;queue()}
 const dir=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0
 if(!dir)return
 if(viewer.open)openWork(shown+dir)
 else if(scrollY<space.offsetTop*.65)select(current+dir)
 else if(scrollY<$('#collection').offsetTop-innerHeight*.4)jump(stop+dir)
})
function queue(){if(!frame)frame=requestAnimationFrame(update)}
let lastMotion=0
function update(time){
 frame=0
 const h=$('.sticky').offsetHeight,w=scene.offsetWidth,top=scrollY
 const section=top+innerHeight*.35
 const active=top+innerHeight>=document.documentElement.scrollHeight-5?3:section<space.offsetTop?0:section<$('#collection').offsetTop?1:section<$('#about').offsetTop?2:3
 header.classList.toggle('down',top>home.offsetHeight*.77)
 all('nav a').forEach((a,i)=>a.classList.toggle('active',i===active))
 const ease=reduced.matches?1:clamp(.06,(time-lastMotion)*.005,.24)
 lastMotion=time
 x+=(lookX-x)*ease;y+=(lookY-y)*ease
 if(Math.abs(x-lookX)+Math.abs(y-lookY)>.002)queue()
 if(top<home.offsetHeight)$('.artwork').style.transform='translate3d('+(-x*.88)+'%,'+(-y*.9)+'%,0)'
 if(top+h<space.offsetTop-50||top>space.offsetTop+space.offsetHeight)return
 const p=clamp(0,3*(top-space.offsetTop)/span(),3),idx=Math.min(3,Math.floor(p+.58))
 if(idx!==stop){
  stop=idx
  $('#hallName strong').textContent=title(idx)
  $('#hallName span').textContent=sub(idx)
  stops.forEach((el,i)=>el.classList.toggle('active',i===idx))
 }
 const f=clamp(0,(p%1-.17)/.66,1)
 const z=reduced.matches?idx:Math.floor(p)+f*f*(3-2*f)
 const tx=x*.34+panX,ty=y*.38+panY
 const travel=.48-.46*Math.cos(z*Math.PI*2)
 drawHall?.(travel,tx,ty,w,h)
 const focal=Math.min(w*1.5,h*1.15),size=Math.min(w*.54,h*1.045)
 const width=w<h?Math.min(w*.85,h*1.1):size
 $('#planes').style.perspective=focal+'px'
 planes.forEach((el,i)=>{
   const dist=i-z
   const visible=dist>-.55&&dist<1.07
   el.style.display=visible?'block':'none'
   el.inert=idx!==i
   if(!visible)return
   const close=clamp(0,-dist*2,1)
   const opacity=clamp(0,1-close*close*1.55,1)*clamp(0,(1.05-dist)*1.55,1)
   const depth=-focal*(dist>0?dist*1.85:dist*.90)
   el.style.opacity=opacity
   el.style.width=width+'px'
   el.style.transform='translate(-50%,-50%) translate3d('+(-tx*.12*width)+'px,'+(-ty*h*.07-close*close*h*.66)+'px,'+depth+'px) rotateY('+(tx*12)+'deg) rotateX('+(-ty*9-close*38)+'deg)'
   el.style.zIndex=5-i
 })
}
try{drawHall=makeSpace($('#vault'),queue)}catch{ $('#vault').hidden=true }
document.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||reduced.matches||viewer.open)return
 lookX=2*e.clientX/innerWidth-1;lookY=2*e.clientY/innerHeight-1;queue()
},{passive:true})
window.addEventListener('scroll',queue,{passive:true})
window.addEventListener('resize',()=>{queue();if(viewer.open)position()})
translate()
const dust=$('#motes'),ctx=dust.getContext('2d')
const points=Array.from({length:85},()=>[Math.random(),Math.random(),Math.random(),Math.random()])
let last=0,dustID
function drift(ms){
 dustID=requestAnimationFrame(drift)
 if(ms-last<40)return
 last=ms
 const w=home.offsetWidth,h=home.offsetHeight
 if(dust.width!==w||dust.height!==h){dust.width=w;dust.height=h}
 ctx.clearRect(0,0,w,h)
 for(const [a,b,c,d] of points){
  ctx.globalAlpha=(.23+.17*Math.sin(ms*.001+a*100))*(.35+.65*c)
  ctx.fillStyle=d>.87?'#fd6a57':'#efebe6'
  ctx.beginPath();ctx.arc(a*w+Math.sin(b*46+ms*.0002)*14+x*c*7,((1+b-ms*.000012*(c+.3))%1+1)%1*h,c*1.15+.25,0,6.29);ctx.fill()
 }
}
new IntersectionObserver(([entry])=>{cancelAnimationFrame(dustID);if(entry.isIntersecting&&!reduced.matches)dustID=requestAnimationFrame(drift)}).observe(home)
