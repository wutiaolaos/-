;(()=>{
 const section=document.getElementById('kinetic');if(!section)return
 const stage=document.getElementById('kinetic-stage'),guide=document.getElementById('kinetic-guide'),fallback=document.getElementById('kinetic-static')
 const phases=[
 ['Suspension','构件悬浮，形态等待你的触碰。','Fragments drift, waiting for your touch.'],
 ['Convergence','相互吸引，独立构件汇成整体。','Independent bodies converge into one sculpture.'],
 ['Dispersion','结构松开，物质重新获得自由。','The structure opens; matter finds its freedom.'],
 ['Reformation','形态重生，秩序从运动中浮现。','Form returns; order emerges from motion.']]
 const steps=[0,.34,.67,.94],buttons=[...section.querySelectorAll('[data-phase]')]
 const prefers=matchMedia('(prefers-reduced-motion: reduce)')
 const still=()=>prefers.matches||document.documentElement.classList.contains('motion-off')
 let progress=0,current=-1,scene,loading=false,failed=false,visible=false,trigger=null,manual=0
 function labels(){
  const isEN=document.documentElement.lang==='en'
  const p=phases[Math.max(0,current)]
  document.getElementById('kinetic-phase-name').textContent=p[0]
  document.getElementById('kinetic-phase-copy').textContent=p[isEN?2:1]
  document.getElementById('kinetic-reset').setAttribute('aria-label',isEN?'Reset sculpture':'重置雕塑')
 }
 function update(p){
  progress=Math.max(0,Math.min(1,p));let phase=progress<.18?0:progress<.48?1:progress<.8?2:3
  if(still())phase=manual
  section.style.setProperty('--kinetic-progress',still()?manual/3:progress);section.style.setProperty('--kinetic-exit',still()?0:Math.max(0,(progress-.965)/.035))
  if(current!==phase){current=phase;section.dataset.phase=String(phase);buttons.forEach((b,i)=>i===phase?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));labels()}
  scene?.setProgress(still()?steps[manual]:progress)
 }
 function nativeProgress(){const len=section.offsetHeight-stage.offsetHeight;update(len>1?-section.getBoundingClientRect().top/len:steps[manual])}
 function onScroll(){if(!trigger)nativeProgress()}
 function state(){const quiet=still();section.dataset.fallback=String(failed||quiet);guide.hidden=failed||quiet;fallback.hidden=!(failed||quiet);scene?.setPaused(quiet);if(quiet)section.dataset.ready='false';else if(scene&&!failed)section.dataset.ready='true';nativeProgress()}
 function script(src){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s)})}
 async function init(){
  if(loading||scene||failed||still())return
  loading=true
  try{
   const timeline=script('kinetic/vendor/gsap.min.js').then(()=>script('kinetic/vendor/ScrollTrigger.min.js')).then(()=>{
    window.gsap.registerPlugin(window.ScrollTrigger)
    trigger=window.ScrollTrigger.create({trigger:section,start:'top top',end:'bottom bottom',onUpdate:self=>update(self.progress),onRefresh:self=>update(self.progress)})
   }).catch(()=>{trigger=null;nativeProgress()})
   const module=await import('./kinetic.js')
   scene=await module.createKinetic({section,stage,canvas:document.getElementById('kinetic-canvas'),onFailure:()=>{failed=true;state()}})
   scene.setVisible(visible);scene.setProgress(progress);state();await timeline
  }catch(err){console.warn('Kinetic Matter: static fallback',err);failed=true;state()}
 }
 const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;scene?.setVisible(visible);if(visible)init()},{rootMargin:'0px'})
 observer.observe(stage)
 const prefetch=new IntersectionObserver(([e])=>{if(e.isIntersecting)init()},{rootMargin:'600px'});prefetch.observe(section)
 window.addEventListener('scroll',onScroll,{passive:true})
 window.addEventListener('resize',nativeProgress,{passive:true})
 window.addEventListener('load',()=>{trigger?.refresh();nativeProgress()},{once:true})
 window.addEventListener('localechange',labels)
 window.addEventListener('motionchange',()=>{state();trigger?.refresh();if(!still()&&visible)init()})
 prefers.addEventListener?.('change',()=>{state();if(!still()&&visible)init()})
 buttons.forEach((b,i)=>b.addEventListener('click',()=>{manual=i;if(still()){update(steps[i]);return}const top=window.scrollY+section.getBoundingClientRect().top;const destination=top+(section.offsetHeight-stage.offsetHeight)*steps[i];update(steps[i]);try{window.scrollTo({top:destination,behavior:'instant'})}catch{window.scrollTo(0,destination)}}))
 document.getElementById('kinetic-reset').addEventListener('click',()=>scene?.reset())
 const mode=document.getElementById('kinetic-mode')
 mode.addEventListener('click',()=>{const enabled=mode.getAttribute('aria-pressed')!=='true';mode.setAttribute('aria-pressed',String(enabled));section.dataset.touch=String(enabled);scene?.release()})
 document.addEventListener('visibilitychange',()=>scene?.setVisible(visible&&!document.hidden))
 state()
})()
