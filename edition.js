// NOEMA — the new chambers use progressively enhanced, local WebGL scenes.
;(()=>{
 const still=()=>reduced.matches||document.documentElement.classList.contains('motion-off')
 const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,v)=>a+(b-a)*v
 const quiet=()=>document.hidden||viewer.open||info.open
 const bio=[
 {id:'specimen',title:'The Sentient Shell',name:'知觉外壳',type:['AI 数字雕塑','AI digital sculpture'],alt:['钛合金仿生人体雕塑','A titanium biomechanical humanoid sculpture'],note:['外骨骼并非盔甲，而是身体本身。层叠的金属鳞片沿着关节生长，光线划过每一层曲面，形成介于生物组织与精密机械之间的纹理。','The exoskeleton is not armor; it is the body itself. Layered metal scales grow around the joints, their contours caught between living tissue and precision machinery.']},
 {id:'fossil',title:'A Future Fossil',name:'未来化石',type:['AI 概念雕塑','AI conceptual sculpture'],alt:['有机金属骨骼与仿生化石','An organic metallic skeletal fossil'],note:['假如机器也会留下化石，它的骨骼会保留怎样的记忆？光从孔洞之中溢出，记录结构与空隙的共生关系。','If a machine could leave a fossil, what memories would its skeleton retain? Light spills through the openings, tracing a symbiosis of structure and absence.']}
 ]
 const prints=bio.map((w,i)=>{
  const b=document.createElement('button');b.className='bio-print'
  b.innerHTML='<span class="pic"><img loading="lazy" src="images/'+w.id+'.webp" width="'+(i?1448:1122)+'" height="'+(i?1086:1402)+'"></span><span class="bio-label"><strong>'+w.title+'</strong><small></small></span>'
  b.onclick=()=>openArt(bio,i)
  $('#bio-prints').append(b);return b
 })
 function bioLabels(){prints.forEach((b,i)=>{b.querySelector('small').textContent=en?bio[i].type[1]:bio[i].name;b.querySelector('img').alt=t(bio[i].alt);b.setAttribute('aria-label',t(['查看作品 ','View artwork '])+(en?bio[i].title:bio[i].name))})}
 bioLabels();window.addEventListener('localechange',bioLabels)
 // Procedural three-dimensional exoskeleton, generated locally from a closed mesh.
 const stage=$('#spec-stage'),model=$('#spec-model'),auto=$('#spec-auto'),zoom=$('#spec-zoom'),light=$('#spec-light')
 let draw,visible=false,raf=0,clock=0,previous=0,rx=.22,ry=.34,finish=0,turn=true,drag
 function specLabels(){auto.textContent=t(turn&&!still()?['暂停旋转','Pause rotation']:['自动旋转','Auto-rotate']);auto.setAttribute('aria-pressed',String(turn&&!still()));auto.disabled=still()}
 function specWake(){if(visible&&!raf)raf=requestAnimationFrame(specFrame)}
 function fallback(){model.classList.remove('lit');$('#spec-controls').hidden=true;$('#spec-fallback').hidden=false;$('.spec-instruction').hidden=true;$('#spec-reset').hidden=true}
 function specFrame(now){raf=0;if(!visible||quiet()){previous=0;return}
  if(draw===undefined){draw=window.matter?.createModel(model)||null;if(!draw){fallback();return}}
  if(turn&&!drag&&!still()&&previous)clock+=Math.min(.05,(now-previous)/1000)
  previous=now;draw(rx+clock*.16,ry+clock*.09,-.34,1.06*Number(zoom.value),{clock,finish,lightShift:Number(light.value),pulse:0})
  if(turn&&!still()&&draw)specWake()
 }
 function rotate(e){if(e.target.closest('button')||!draw||e.button!==0)return;drag={x:e.clientX,y:e.clientY,rx,ry};if(e.pointerType==='mouse')stage.setPointerCapture(e.pointerId);specWake()}
 stage.addEventListener('pointerdown',rotate)
 stage.addEventListener('pointermove',e=>{if(!drag)return;rx=drag.rx+(e.clientX-drag.x)*.009;ry=drag.ry+(e.clientY-drag.y)*.009;specWake()})
 for(const event of ['pointerup','pointercancel','pointerleave'])stage.addEventListener(event,()=>{drag=null;previous=0;specWake()})
 for(const input of [light,zoom])input.addEventListener('input',specWake)
 all('[data-mat]').forEach(b=>b.onclick=()=>{finish=Number(b.dataset.mat);all('[data-mat]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));specWake()})
 auto.onclick=()=>{turn=!turn;previous=0;specLabels();specWake()}
 $('#spec-reset').onclick=()=>{rx=.22;ry=.34;clock=0;zoom.value=1;light.value=0;specWake()}
 model.querySelector('canvas').addEventListener('webglcontextlost',()=>{draw=null;fallback()})
 if(window.IntersectionObserver)new IntersectionObserver(([e])=>{visible=e.isIntersecting;previous=0;specWake()},{rootMargin:'100px'}).observe(stage)
 else{visible=true;specWake()}
 specLabels()
 // The architectural plate is projected onto a curved 3D shell with a separate floor.
 const nave=$('#nave'),sticky=$('.nave-sticky'),scene=$('.nave-scene'),canvas=$('#vault'),nav=$('#nave-nav'),planes=$('#nave-planes'),detail=$('#nave-detail')
 let inView=false,render,frame=0,active=-1,lookX=0,lookY=0,grip
 const slides=rooms.map((w,i)=>{
  const b=document.createElement('button');b.className='nave-plane';b.style.setProperty('--reflection','url(images/'+w.id+'.webp)')
  b.innerHTML='<img src="images/'+w.id+'.webp" loading="lazy" width="1600" height="900">';b.onclick=()=>openArt(rooms,i);planes.append(b)
  const tab=document.createElement('button');tab.onclick=()=>{const top=scrollY+nave.getBoundingClientRect().top+(nave.offsetHeight-sticky.offsetHeight)*i/(rooms.length-1);window.scrollTo({top,behavior:still()?'auto':'smooth'})};nav.append(tab);return {b,tab}
 })
 function roomLabels(){slides.forEach(({b,tab},i)=>{const w=rooms[i];tab.textContent=pad(i+1)+' / '+(en?w.title:w.name);b.querySelector('img').alt=t(w.alt);b.setAttribute('aria-label',t(['鉴赏展品 ','View artwork '])+w.title);tab.setAttribute('aria-current',String(i===active))})
  if(active>=0){detail.querySelector('strong').textContent=rooms[active].title;detail.querySelector('span').textContent=t([rooms[active].name+' · 查看作品','View artwork ↗'])}}
 function naveWake(){if(inView&&!frame)frame=requestAnimationFrame(naveFrame)}
 function naveFrame(){frame=0;if(!inView||quiet())return
  const travel=clamp(-nave.getBoundingClientRect().top/Math.max(1,nave.offsetHeight-sticky.offsetHeight)),p=travel*(rooms.length-1),next=Math.round(p)
  if(next!==active){active=next;roomLabels()}
  if(render===undefined){try{render=makeSpace(canvas,naveWake)}catch{render=null;canvas.style.visibility='hidden'}}
  const v=still()?active/(rooms.length-1):travel
  if(render)render(v,lookX,lookY,sticky.clientWidth,sticky.clientHeight)
  slides.forEach(({b},i)=>{
   const d=i-(still()?active:p),a=Math.abs(d),visible=a<.98,fade=clamp(1-Math.pow(a,1.35)*1.68)
   b.style.visibility=visible?'visible':'hidden';b.style.opacity=fade.toFixed(3);b.style.zIndex=String(10-Math.round(a*5))
   b.style.pointerEvents=i===active?'auto':'none';b.tabIndex=i===active?0:-1;b.setAttribute('aria-hidden',String(i!==active))
   b.style.transform='translate(-50%,-50%) translate3d('+(d*62-lookX*2.4)+'vw,'+(-a*2-lookY*1.2)+'vh,'+(-a*260)+'px) rotateY('+(-d*13-lookX*2)+'deg) scale('+mix(1,.72,clamp(a))+')'
  })
  sticky.style.setProperty('--transition',still()?0:Math.sin(Math.PI*(p%1))*.33)
 }
 detail.onclick=()=>openArt(rooms,Math.max(0,active))
 scene.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button!==0)return;grip={x:e.clientX,y:e.clientY,lx:lookX,ly:lookY};if(e.pointerType==='mouse')scene.setPointerCapture(e.pointerId)})
 scene.addEventListener('pointermove',e=>{if(!grip)return;lookX=clamp(grip.lx+(e.clientX-grip.x)/180,-1,1);lookY=clamp(grip.ly+(e.clientY-grip.y)/180,-1,1);naveWake()})
 for(const event of ['pointerup','pointercancel','pointerleave'])scene.addEventListener(event,()=>grip=null)
 if(window.IntersectionObserver)new IntersectionObserver(([e])=>{inView=e.isIntersecting;naveWake()},{rootMargin:'100px'}).observe(nave)
 else{inView=true;naveWake()}
 roomLabels()
 for(const event of ['scroll','resize','motionchange','localechange'])window.addEventListener(event,()=>{if(event==='motionchange'||event==='localechange'){specLabels();roomLabels()}specWake();naveWake()},{passive:true})
 document.addEventListener('visibilitychange',()=>{previous=0;specWake();naveWake()})
 for(const d of [viewer,info])d.addEventListener('close',()=>{specWake();naveWake()})
 if(matchMedia('(hover: hover) and (pointer: fine)').matches)all('.cta,.mat-buttons button').forEach(b=>{b.classList.add('magnet');b.addEventListener('pointermove',e=>{if(still())return;const r=b.getBoundingClientRect();b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.12)+'px,'+((e.clientY-r.top-r.height/2)*.16)+'px)'});b.addEventListener('pointerleave',()=>b.style.transform='')})
})()
