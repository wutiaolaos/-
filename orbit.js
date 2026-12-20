// Project a moving helix onto the stage, then ease the same prints into a flat index.
(()=>{
 const air=$('#air'), grid=$('#index-grid'), wall=$('.wall')
 const idea=$('#idea'), anchor=$('#collection')
 const title=$('h1'), intro=$('.intro'), controls=$('.base')
 const play=$('#motion'), expand=$('#expand'), root=document.documentElement
 const order=[4,8,2,11,10,6,12,0,5,3,13,1,7,9,14]
 const tiles=[],plates=[],spots=[]
 const N=15, PI=Math.PI, circle=2*PI
 const clamp=n=>Math.min(1,Math.max(0,n)), mix=(a,b,t)=>a+(b-a)*t
 const smooth=a=>(a=clamp(a),a*a*(3-2*a))
 let W,H,portrait,travel,visible=true,gridMode=false,cinema=false
 let paused=reduced.matches, clock=0, last=0, raf=0,hot=null,mouseX=0,mouseY=0,dx=0,dy=0
 function thumb(w){
  const img=new Image()
  img.draggable=false; img.alt='';img.src='images/'+w.id+'.webp'
  img.style.objectPosition=w.focal+' center'
  return img
 }
 const piece=(i,front=false)=>{
  const w=collection[i], el=document.createElement('div')
  el.className='tile'+(front?' front':'')
  el.append(thumb(w));air.append(el)
  if(!front){
   el.addEventListener('pointerenter',e=>{
    if(e.pointerType!=='mouse'||scrollY>3||(!e.movementX&&!e.movementY))return
    hover(el)
   })
   el.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&scrollY<3)hover(el)})
   el.addEventListener('pointerleave',()=>{if(hot===el)hover(null)})
   el.addEventListener('click',()=>{if(!gridMode)openArt(order.map(id=>collection[id]),order.indexOf(i))})
  }
  return el
 }
 function hover(el){
  if(hot===el)return
  hot?.classList.remove('hot');hot=el;el?.classList.add('hot')
 }
 // The lower density of the inner prints reveals the central vanishing point.
 for(let i=0;i<N;i++)tiles.push(piece(order[(i*7+6)%15]))
 order.forEach((id,index)=>{
  const b=document.createElement('button'),w=collection[id]
  b.className='plate';b.append(thumb(w),document.createElement('span'))
  b.onclick=()=>openArt(order.map(id=>collection[id]),index)
  plates.push(b);grid.append(b)
 })
 function label(b,pair){b.title=b.ariaLabel=t(pair)}
 function labels(){
  label(play,paused?['播放动画','Play motion']:['暂停动画','Pause motion'])
  play.classList.toggle('paused',paused)
  label(expand,cinema?['退出沉浸模式','Exit immersive view']:['沉浸模式','Immersive view'])
  plates.forEach((b,i)=>{
    const w=collection[order[i]]
    b.lastChild.textContent=en?w.title:w.name+'  /  '+w.title
    b.setAttribute('aria-label',b.lastChild.textContent)
  })
 }
 window.addEventListener('localechange',labels)
 labels()
 function size(){
  if(cinema&&getComputedStyle(expand).display==="none")immersive(false)
  const bounds=hero.getBoundingClientRect()
  W=bounds.width;H=bounds.height;portrait=W/H<=.9
  travel=anchor.offsetTop
  plates.forEach((b,i)=>{
   const r=b.getBoundingClientRect()
   spots[i]=[r.left-bounds.left+r.width*.5,r.top-bounds.top+r.height*.5,r.width,r.height]
  })
  draw()
 }
 function place(el,x,y,w,h,spin,yaw,pitch,opacity,layer,focus){
  const s=el.style
  if(el.settle){
    const ratio=w/h
    s.height=(240/ratio)+'px'
    s.top=(90-120/ratio)+'px'
    h=180*w/240
  }else if(s.height){s.height=s.top=''}
  s.transform='translate3d('+(x-120).toFixed(2)+'px,'+(y-90).toFixed(2)+'px,0) perspective(820px) rotateZ('+spin.toFixed(2)+'deg) rotateY('+yaw.toFixed(2)+'deg) rotateX('+pitch.toFixed(2)+'deg) scale('+(w/240).toFixed(5)+','+(h/180).toFixed(5)+')'
  s.opacity=opacity.toFixed(3)
  if(el.layer!==layer){s.zIndex=layer;el.layer=layer}
  if(el.focusBand!==focus){s.filter=focus?'blur('+focus+'px)':'';el.focusBand=focus}
 }
 function wallState(active){
  if(active!==gridMode){
   gridMode=active;wall.inert=!active;wall.classList.toggle('live',active)
   air.style.visibility=active?'hidden':''
  }
 }
 // Placement of the six remaining prints, in landscape and portrait order.
 // Coordinates refer to the centre of each work within the sticky stage.
 const edges={
  0:[[.107,.242,.155,-18,23],[.23,.204,.31,-16,16]],
  3:[[.869,.18,.151,14,-32],[.814,.177,.27,15,-24]],
  5:[[.014,.551,.142,15,26],[-.067,.41,.20,11,20]],
  9:[[.959,.51,.174,-17,-30],[1.069,.572,.2,-13,-16]],
  11:[[.158,.851,.159,14,25],[.162,.851,.32,19,26]],
  13:[[.817,.833,.155,-12,-32],[.755,.879,.33,-13,-19]]
 }
 function scatter(a){
  // Handoff happens only after the two index links have left the stage.
  const u=clamp((a-.14)/.86),v=smooth((u-.42)/.49)
  idea.style.opacity=v
  idea.style.transform='translate3d(0,'+((1-v)*H*.042)+'px,0) scale('+(.89+.11*v)+')'
  idea.inert=v<.75
  for(let i=0;i<15;i++){
   const j=(i*7+6)%15,el=tiles[i],to=edges[j]?.[+portrait]
   const [x,y,w,h]=spots[j]
   const k=smooth(u*(to?1.08:1.32)-.018*(j%5))
   const theta=Math.atan2(y-H*.45,x-W*.5)+.12*Math.sin(j)
   const tx=to?to[0]*W:W*(.5+1.18*Math.cos(theta))
   const ty=to?to[1]*H:H*(.5+1.18*Math.sin(theta))
   const tw=to?Math.min(to[2]*W,.31*H):w*1.62
   const ar=portrait?1.55:1.36
   const opacity=to?1-.14*k:1-smooth((k-.13)/.7)
   el.settle=true
   place(el,mix(x,tx,k),mix(y,ty,k)-Math.sin(k*PI)*H*.045,
    mix(w,tw,k),mix(h,tw/ar,k),k*(to?to[3]:40*Math.sin(i)),
    k*(to?to[4]:56*Math.cos(i)),k*9*Math.cos(j*2),opacity,to?10:12,0)
  }
  for(const el of tiles.slice(15))el.style.opacity=0

 }
 function draw(){
  const p=reduced.matches?Number(scrollY/travel>.48):clamp(scrollY/travel), eased=smooth(p)
  const leave=reduced.matches?Number(scrollY>travel+H*.65):clamp((scrollY-travel-.29*H)/(.96*H))
  const lock=(reduced.matches?p>.48:p>=.912)&&leave<=.14
  wallState(lock)
  air.inert=leave>0
  // Keep the grid fully opaque while only its header and links fade.
  wall.style.setProperty('--wall-labels',1-smooth(leave/.115))
  wall.inert=!lock||leave>=.085
  wall.style.opacity=leave>.14?0:lock?1:smooth((p-.8)/.112)
  if(leave<=.14){idea.style.opacity=0;idea.inert=true}
  const inv=reduced.matches?1-p:1-smooth(p*3.4)
  const letter=$('.orbit-letter');if(letter){letter.style.opacity=.57*inv;letter.style.transform='translate(-50%,-50%) scale('+(1+p*.3)+')'}
  const op=1-smooth(p/.39)
  const cast=$('#cast')
  cast.style.opacity=op
  cast.style.transform='translate(-50%,-50%) scale('+(cinema?1.48:1+p*1.9+(paused?0:.023*Math.sin(clock*.31)))+')'
  if(op>0)window.matter?.hero(clock,dx,dy,p)
  air.classList.toggle('silver',p<.28)
  title.style.opacity=intro.style.opacity=controls.style.opacity=inv
  title.style.visibility=inv?'':'hidden'
  intro.inert=cinema||inv<.18;controls.inert=inv<.18
  intro.style.visibility=controls.style.visibility=inv?'':'hidden'
  if(lock)return
  if(leave>.14){scatter(leave);return}
  title.style.transform='scale('+(1+p*.42)+')'
  intro.style.transform='translateY('+p*H*.3+'px)'
  const t=clock
  const cx=W*(.5+.012*dx),cy=H*(.459+.014*dy)
  const rx=portrait?Math.min(.463*W,.31*H):Math.min(.243*W,.455*H)
  const ry=portrait?Math.min(.178*H,.452*W):Math.min(.325*H,.21*W)
  // The first fifteen prints resolve into a pinwheel before separating row by row.
  const fan=smooth((p-.07)/.316)
  const rim=Math.min(W*.292,H*.308)
  const beat=t*.105+eased*4.1
  for(let i=0;i<N;i++){
   const el=tiles[i],q=i/N
   const angle=q*circle+.09+t*.046+eased*3.9
   const c=Math.cos(angle),s=Math.sin(angle)
   const z=.73+.21*Math.sin(angle*3+.4)+.085*Math.cos(i*4.7)
   const target=(i*7+6)%15
   const k=smooth((p-.408-.12*target/14)/.375)
   const [gx,gy,gw,gh]=spots[target]
   const radius=.97+.085*Math.sin(i*66+t*.22)
   let x=cx+rx*c*radius*(portrait?1:1-.16*c**6)+dx*z*W*.018
   const y=cy+ry*s*radius+dy*z*H*.013
   const w=Math.min(rx,ry*1.45)*z*(portrait?.37:.34)
   // Reserve the two title areas even at the widest point of the orbit.
   if(!portrait){
    const band=smooth((Math.abs(y/H-.46)-.10)/.09)
    const bound=W*(x<W/2?.304:.274)+w*.53
    x=mix(Math.max(bound,Math.min(W-bound,x)),x,band)
   }
   const active=el===hot
   const tilt=24*Math.sin(2*angle+1)+13*Math.cos(i*137)
   const yaw=c*35+dx*8
   const pitch=-s*30-dy*8
   const depth=.21+.6*z
   const a=circle*i/15+beat
   const rise=i<15?fan:0
   const alpha=i<15?mix(depth,1,fan):depth*(1-fan)
   const fade=i<15?k:0
   const fanWidth=rim*.76
   const f=0
   const fx=mix(x,W*.5+rim*Math.cos(a),rise)
   const fy=mix(y,H*.52+rim*Math.sin(a),rise)
   const fw=mix(w,fanWidth,rise)
   const turn=mix(tilt,Math.sin(2*a)*42+25,rise)
   const lift=Math.sin(k*PI)
   el.settle=fade>.002
   place(el,mix(fx,gx,fade),mix(fy,gy,fade)-lift*H*.035,
     mix(fw,gw,fade),mix(fw*.75,gh,fade),
     turn*(1-fade),mix(yaw,18*Math.cos(a),rise)*(1-fade)-lift*24,
     mix(pitch,-10*Math.sin(a),rise)*(1-fade),active?1:alpha,
     Math.round(mix(z*40,20+Math.sin(a)*10,rise)+lift*30),active||p>.12?0:f)
   el.style.pointerEvents=alpha<.32?'none':''
  }
 }
 function frame(now){
  raf=0
  if(!visible||document.hidden||viewer.open||info.open){last=0;return}
  const dt=last?Math.min(.05,(now-last)/1000):0
  last=now
  if(!paused&&!gridMode&&scrollY<travel){
   clock+=dt*(hot?.03:1)
   dx+=(mouseX-dx)*(1-Math.exp(-dt*3.7));dy+=(mouseY-dy)*(1-Math.exp(-dt*3.7))
  }
  draw()
  if(!paused&&!gridMode&&scrollY<travel)wake()
 }
 function wake(){if(!raf)raf=requestAnimationFrame(frame)}
 function immersive(x){
  cinema=x;root.classList.toggle('cinema',cinema)
  header.inert=cinema;intro.inert=cinema;labels();wake()
 }
 function motionState(){
  root.classList.toggle('motion-off',paused)
  window.dispatchEvent(new Event('motionchange'))
 }
 play.onclick=()=>{paused=!paused;motionState();labels();wake()}
 motionState()
 expand.onclick=()=>immersive(!cinema)
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&cinema&&!viewer.open)immersive(false)
 })
 const preferenceChanged=()=>{paused=reduced.matches;motionState();labels();wake()}
 if(reduced.addEventListener)reduced.addEventListener('change',preferenceChanged)
 else if(reduced.addListener)reduced.addListener(preferenceChanged)
 window.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'){mouseX=e.clientX/W*2-1;mouseY=e.clientY/H*2-1}
 },{passive:true})
 window.addEventListener('scroll',()=>{hover(null);if(visible)wake()},{passive:true})
 document.addEventListener('visibilitychange',wake)
 ;[viewer,info].forEach(d=>d.addEventListener('close',()=>{hover(null);wake()}))
 if(window.ResizeObserver)new ResizeObserver(size).observe(hero)
 if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(hero)
 if(document.fonts && document.fonts.ready)document.fonts.ready.then(size)
 window.addEventListener('resize',size)
 size();wake()
})()
