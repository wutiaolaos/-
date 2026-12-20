// The centre and side prints share a continuous position, including across the wrap.
;(()=>{
 const enlarged=!!$('#biomechanical'),stage=$('#works'),caption=$('.caption'),show=$('#selection')
 const mod=(x,n)=>(x%n+n)%n, N=works.length, clamp=v=>Math.min(1,Math.max(0,v))
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
 const still=()=>reduced.matches||document.documentElement.classList.contains('motion-off')
 let width,height,widths=[],position=0,goal=0,current=-1,drag=null,ignoreClick=false,raf=0,last=0
 const buttons=works.map((w,i)=>{
  const b=document.createElement('button'),img=new Image()
  img.loading='lazy';img.src='images/'+w.id+'.webp'
  img.draggable=false
  img.style.objectPosition=w.focal+' center'
  b.className='work';if(enlarged)b.style.setProperty('--work-ar',w.id==='echo'?'.800':'1.777')
  b.append(img)
  b.onclick=e=>{
   if(e.detail&&ignoreClick)return
   const diff=mod(i-goal+N/2,N)-N/2
   if(diff===0)openArt(works,i)
   else step(diff)
  }
  stage.append(b)
  return b
 })
 const at=n=>widths[mod(n,N)]
 function describe(){
  current=mod(goal,N)
  const w=works[current]
  caption.querySelector('strong').textContent=w.title
  caption.querySelector('.metadata').textContent=(en?'':w.name+' · ')+t(w.type)+'　'+pad(current+1)+' / '+pad(N)
  caption.querySelector('.bodytext').textContent=t(w.line)
  buttons.forEach((b,i)=>{
   b.setAttribute('aria-current',String(current===i))
   b.firstChild.alt=t(works[i].alt)
   b.setAttribute('aria-label',(i===current?t(['查看作品','View artwork']):t(['切换到','Select']))+' '+(en?works[i].title:works[i].name))
   b.tabIndex=current===i?0:-1
  })
  show.setAttribute('aria-roledescription',t(['作品轮播','carousel']))
 }
 function layout(){
  if(!width)return
  const base=Math.floor(position),progress=position-base
  const centerWidth=at(base)+(at(base+1)-at(base))*progress
  const mobile=width<=760
  const gap=width*(mobile?.058:.078)
  buttons.forEach((b,i)=>{
   const d=mod(i-position+N/2,N)-N/2
   const a=Math.abs(d),f=clamp(a),s=Math.sign(d)
   const frontW=widths[i],sideW=Math.min(width*(mobile?.42:.34),frontW)
   const w=frontW+(sideW-frontW)*ease(f)
   const turn=(mobile?22:32)*f
   const scale=1-(mobile?.23:.19)*f
   // Perspective shortens the inner edge. Reserve the clear gutter after projection.
   const r=turn*Math.PI/180,perspective=Math.max(width*1.12,720)
   const half=w*.5*scale*Math.cos(r)/(1+w*.5*scale*Math.sin(r)/perspective)
   const distance=(centerWidth/2+gap+half)*f+Math.max(0,a-1)*width*.65
   const alpha=(1-f*.34)*(1-ease((a-1.2)/.62))
   b.style.width=w+'px'
   b.style.transform='translate3d('+(distance*s-w/2)+'px,'+(enlarged?(-.5* (w/(works[i].id==='echo'?.80:1.777))+s*f*height*.07):0)+'px,0) perspective('+perspective+'px) rotateY('+(-s*turn)+'deg) scale('+scale+')'
   b.style.opacity=alpha.toFixed(3)
   b.style.zIndex=String(30-Math.round(a*10))
   b.style.visibility=alpha>.001?'visible':'hidden'
   b.style.pointerEvents=alpha>.15?'':'none'
  })
 }
 function resize(){
  width=stage.clientWidth;height=stage.clientHeight
  widths=works.map(w=>Math.min(width*(width<=760?.78:.59),height*(w.id==='echo'?.80:1.777)))
  layout()
 }
 function tick(now){
  raf=0
  if(drag||document.hidden)return
  const dt=last?Math.min(.06,(now-last)/1000):.016
  last=now
  position+=(goal-position)*(still()?1:1-Math.exp(-dt*10.8))
  if(Math.abs(position-goal)<.0007){position=goal;last=0}
  else raf=requestAnimationFrame(tick)
  layout()
 }
 function step(delta){
  goal+=delta
  const hadFocus=buttons.includes(document.activeElement)
  describe()
  if(hadFocus)buttons[current].focus({preventScroll:true})
  if(!raf&&!drag)raf=requestAnimationFrame(tick)
 }
 caption.onclick=()=>openArt(works,current)
 $('.switcher .prev').onclick=()=>step(-1)
 $('.switcher .next').onclick=()=>step(1)
 stage.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||drag)return
  ignoreClick=false
  drag={x:e.clientX,y:e.clientY,start:position,id:e.pointerId,time:e.timeStamp}
 })
 stage.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!ignoreClick){
   if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(dy))return
   ignoreClick=true
   stage.classList.add('dragging')
   stage.setPointerCapture(e.pointerId)
  }
  position=drag.start-Math.max(-1,Math.min(1,dx/(width*.57)))
  layout()
 })
 function finish(e){
  if(drag?.id!==e.pointerId)return
  const dx=e.clientX-drag.x,base=Math.round(drag.start)
  const threshold=Math.min(76,width*.14)
  const swipe=ignoreClick&&e.type==='pointerup'&&(Math.abs(dx)>threshold||
    (Math.abs(dx)>22&&Math.abs(dx)/Math.max(1,e.timeStamp-drag.time)>.44))
  drag=null
  stage.classList.remove('dragging')
  if(swipe)step(base-Math.sign(dx)-goal)
  else if(position!==goal)step(0)
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(event,finish)
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||viewer.open||info.open||drag||
    header.classList.contains('open')||!['ArrowLeft','ArrowRight'].includes(e.key))return
  const r=stage.getBoundingClientRect(),y=r.top+height/2
  if(y<0||y>innerHeight)return
  e.preventDefault()
  step(e.key==='ArrowRight'?1:-1)
 })
 window.addEventListener('localechange',describe)
 if(window.ResizeObserver)new ResizeObserver(resize).observe(stage)
 else window.addEventListener('resize',resize)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!raf&&position!==goal)step(0)})
 describe()
 resize()

 const silk=$('.thought'),red=silk.querySelector('img'),rooms=all('.room'),ex=$('.rooms')
 const word=$('.word'),sign=$('.constellation')
 const prints=['wind','sun','poppy','crane','scarlet','iris','cobalt','sand'].map(id=>{
  const img=new Image()
  img.alt='';img.loading='lazy';img.src='images/'+id+'.webp'
  sign.append(img)
  return img
 })
 let timer=0
 function compose(){
  timer=0
  const H=innerHeight,W=innerWidth
  const view=el=>{
   const r=el.getBoundingClientRect()
   return Math.max(-1,Math.min(1,(2*r.top+r.height-H)/(H+r.height)))
  }
  const redY=view(silk),ry=view(ex),fy=view(word),quiet=still()
  header.classList.toggle('down',scrollY>H*.94)
  if(Math.abs(redY)<1||quiet)red.style.transform=quiet?'none':'scale('+(1.095+.045*redY)+') translate3d(0,'+(-redY*6)+'%,0)'
  if(Math.abs(ry)<1||quiet){
   const d=quiet?0:ry
   rooms.forEach((b,i)=>{
    const angle=[-7,19,-21][i],twist=[-3,8,9][i]
    const offset=[5,-34,37][i]*d
    b.style.transform='perspective('+Math.max(W*.7,600)+'px) translate3d(0,'+offset+'%,0) rotateY('+(angle+d*10)+'deg) rotateZ('+(twist+d*(i?10:-8))+'deg)'
   })
  }
  if(Math.abs(fy)<1||quiet){
   const travel=quiet?0:fy*.95
   prints.forEach((img,i)=>{
    const angle=i*Math.PI*2/prints.length+travel+.38
    const x=45*Math.cos(angle),y=(W<=760?36:39)*Math.sin(angle)-x*.105
    img.style.left=(50+x)+'%'
    img.style.top=(50+y)+'%'
    img.style.zIndex=Math.sin(angle)>0?'1':'-1'
    img.style.transform='translate(-50%,-50%) perspective(680px) rotateY('+Math.cos(angle)*43+'deg) rotateZ('+(18*Math.cos(angle*2)+12*Math.sin(i*91))+'deg) scale('+(.87+.23*Math.sin(angle))+')'
   })
  }
 }
 function request(){if(!timer)timer=requestAnimationFrame(compose)}
 for(const event of ['scroll','resize','motionchange','localechange'])window.addEventListener(event,request,{passive:true})
 compose()
})()
;(()=>{
 const nav=all('#primary a')
 const sections=nav.map(link=>$(link.hash))
 function track(){
  let index=-1
  sections.forEach((section,i)=>{
   if(section.getBoundingClientRect().top<=innerHeight*.43)index=i
  })
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-5)index=sections.length-1
  nav.forEach((a,i)=>{
   if(i===index&&!a.hasAttribute("aria-current"))a.setAttribute('aria-current','location')
   else if(i!==index)a.removeAttribute('aria-current')
  })
 }
 window.addEventListener('scroll',track,{passive:true})
 window.addEventListener('resize',track)
 track()
})()
