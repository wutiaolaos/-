import * as T from './vendor/three.module.min.js';
import * as C from './vendor/cannon-es.js';
import {buildModules,studioEnvironment} from './geometry.js';
import {createOptics} from './optics.js';
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
function curveAt(p,keys){for(let i=1;i<keys.length;i++){if(p<=keys[i][0])return lerp(keys[i-1][1],keys[i][1],smooth((p-keys[i-1][0])/(keys[i][0]-keys[i-1][0])))}return keys.at(-1)[1]}
export async function createKinetic({section,stage,canvas,onFailure}){
 const mobile=matchMedia('(max-width:760px)').matches;
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance',failIfMajorPerformanceCaveat:false});
 const gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info'),backend=dbg?String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)):'';
 const software=/swiftshader|llvmpipe|software/i.test(backend),low=mobile||software||(navigator.hardwareConcurrency||8)<=4;
 renderer.transmissionResolutionScale=.5;
 renderer.setClearColor(0x080a0b,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
 renderer.shadowMap.enabled=!low;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 const scene=new T.Scene();scene.environment=studioEnvironment(renderer).texture;scene.environmentIntensity=1.1;
 const camera=new T.PerspectiveCamera(38,1,.1,90);
 let optics=null,opticsEligible=!low&&!!gl.getExtension('EXT_color_buffer_float'),budgeted=low,opticsAttempted=false;
 const hemi=new T.HemisphereLight(0xc8e3e3,0x111b1b,1.05);scene.add(hemi);
 const key=new T.DirectionalLight(0xfff4e5,2.6);key.position.set(-4,7,6);scene.add(key);
 if(!low){key.castShadow=true;key.shadow.mapSize.set(768,768);Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.2,far:25});key.shadow.normalBias=.025;key.shadow.bias=-.00025;key.shadow.radius=4;scene.add(new T.Mesh(new T.PlaneGeometry(24,24),new T.ShadowMaterial({color:0x000000,opacity:.22})).rotateX(-Math.PI/2));scene.children.at(-1).position.y=-4.8;scene.children.at(-1).receiveShadow=true}
 const rim=new T.DirectionalLight(0x91d8de,3.2);rim.position.set(5,4,-5);scene.add(rim);
 const fill=new T.DirectionalLight(0xe8f5f2,.88);fill.position.set(5,-1,3);scene.add(fill);
 const world=new C.World({gravity:new C.Vec3(0,0,0),allowSleep:false});world.broadphase=new C.SAPBroadphase(world);world.solver.iterations=13;
 world.defaultContactMaterial.friction=.28;world.defaultContactMaterial.restitution=.27;world.defaultContactMaterial.contactEquationStiffness=1e7;world.defaultContactMaterial.contactEquationRelaxation=4;
 const items=buildModules(scene,world,mobile,low),n=items.length;
 const anchor=new C.Body({mass:0,type:C.Body.KINEMATIC,collisionFilterGroup:0,collisionFilterMask:0});world.addBody(anchor);
 let progress=0,goal=0,visible=false,paused=false,lost=false,frame=0,last=0,time=0,accum=0,drag=null,down=null,impacts=0,collisions=0,average=16.7,quality=software?.9:low?Math.min(devicePixelRatio,1.05):Math.min(devicePixelRatio,1.25),w=0,h=0,ratio=1,clockCamera=0,interactionUntil=0;
 let aimX=0,aimY=0,cx=0,cy=0,cameraZ=14,pointerActive=false,lastMove=0,frames=0,lastStats=0,dragCount=0,repels=0;
 const mouse=new T.Vector2(),ray=new T.Raycaster(),plane=new T.Plane(),hitPos=V(),pointerGoal=V(),normal=V(),tmp=V(),nearest=V(),force=V(),q0=new T.Quaternion(),q1=new T.Quaternion(),extra=new T.Quaternion(),euler=new T.Euler(),cForce=new C.Vec3(),cTorque=new C.Vec3();
 const targets=(p,t)=>{
  const spread=curveAt(p,[[0,2.75],[.15,2.63],[.36,1.50],[.49,1.58],[.68,3.36],[.78,2.95],[.93,1.75],[1,1.72]]);
  const reform=smooth((p-.79)/.15);
  const focus=curveAt(p,[[0,.2],[.36,1],[.68,-.35],[.94,1.15],[1,1.15]]);
  for(const it of items){
   const i=it.index,angle=(i-1)*Math.PI*2/(n-1)+.43+focus*.25;
   if(i===0){it.target.set(.05+.13*Math.sin(t*.45),.06+.1*Math.cos(t*.39),.22+.3*focus)}
   else{
    const r=spread*(1+.075*Math.sin(i*4.71));it.target.set(r*Math.cos(angle),r*.88*Math.sin(angle),.70*Math.sin(i*2.4+focus)+.44*Math.cos(angle*2));
    const helix=(i-1)*2.40+.75;it.target.lerp(V(1.12*Math.cos(helix),((i-1)/(n-2)-.5)*3.55,1.19*Math.sin(helix)),reform);
    it.target.y+=.10*Math.sin(t*.65+i);it.target.x+=.09*Math.cos(t*.5+i*1.8);it.target.z+=.11*Math.sin(t*.43+i*2)
   }
   euler.set(.22*Math.sin(t*.26+i)+focus*.19,focus*.43+.16*Math.cos(t*.20+i),.24*Math.sin(t*.33+i)+focus*.30);
   extra.setFromEuler(euler);it.orientation.copy(it.rest).multiply(extra);
  }
 };
 function reset(){
  release();targets(progress,time);for(const it of items){
   it.body.position.set(...it.target.toArray());it.body.velocity.setZero();it.body.angularVelocity.setZero();it.body.quaternion.set(...it.orientation.toArray());it.body.wakeUp();
   it.group.position.copy(it.target);it.group.quaternion.copy(it.orientation)
  }
  aimX=aimY=cx=cy=0;request();
 }
 reset();
 const step=1/120;
 function physics(){
  targets(progress,time);
  if(drag?.constraint){
   const b=anchor.position,dx=pointerGoal.x-b.x,dy=pointerGoal.y-b.y,dz=pointerGoal.z-b.z;
   const f=Math.min(1,18*step);anchor.velocity.set(clamp(dx*f/step,-8,8),clamp(dy*f/step,-8,8),clamp(dz*f/step,-8,8));
  }else anchor.velocity.setZero();
  const repel=pointerActive&&!down?clamp(1-(performance.now()-lastMove)/650,0,1):0;
  for(const it of items){
   const b=it.body,m=b.mass;
   if(drag?.item!==it){
    // Critically damped position springs; the solver, not tweening, determines
    // contacts and actual motion. The springs also absorb the release inertia.
    force.set(it.target.x-b.position.x,it.target.y-b.position.y,it.target.z-b.position.z).multiplyScalar(5.0*m);
    force.x-=b.velocity.x*3.15*m;force.y-=b.velocity.y*3.15*m;force.z-=b.velocity.z*3.15*m;
    if(repel>.01){
     tmp.set(b.position.x,b.position.y,b.position.z);ray.ray.closestPointToPoint(tmp,nearest);tmp.sub(nearest);
     const d=tmp.length(),range=1.62;
     if(d<range){repels++;if(d<.05)tmp.set(Math.cos(it.index*2),Math.sin(it.index*2),.2);tmp.normalize();force.addScaledVector(tmp,16*m*repel*Math.pow(1-d/range,1.45))}
    }
    force.clampLength(0,26*m);cForce.set(force.x,force.y,force.z);b.applyForce(cForce);
    q0.set(b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w).invert();q1.copy(it.orientation).multiply(q0);
    const sign=q1.w<0?-1:1;
    cTorque.set(clamp(q1.x*sign*5.7*m-b.angularVelocity.x*2.1*m,-10,10),clamp(q1.y*sign*5.7*m-b.angularVelocity.y*2.1*m,-10,10),clamp(q1.z*sign*5.7*m-b.angularVelocity.z*2.1*m,-10,10));b.torque.vadd(cTorque,b.torque);
   }
   // Bounded velocities eliminate erratic high-speed movement after a hit.
   const av=b.angularVelocity.length();if(av>1.8)b.angularVelocity.scale(1.8/av,b.angularVelocity);
   const lv=b.velocity.length();if(lv>8)b.velocity.scale(8/lv,b.velocity);
  }
  world.step(step);
 }
 world.addEventListener('beginContact',e=>{if(e.bodyA?.mass>0&&e.bodyB?.mass>0){collisions++;section.dataset.contacts=String(collisions)}});
 function cameraView(dt){
  cx=lerp(cx,aimX,1-Math.exp(-dt*3.2));cy=lerp(cy,aimY,1-Math.exp(-dt*3.2));
  const z=curveAt(progress,[[0,14.0],[.36,12.2],[.49,12.4],[.68,14.6],[.94,11.8],[1,12.1]]);
  const fit=ratio<.72?1.12/Math.max(.42,ratio):Math.max(1,1.37/ratio);cameraZ=lerp(cameraZ,z*fit,1-Math.exp(-dt*2.8));
  const offset=ratio>1.06?-cameraZ*Math.tan(T.MathUtils.degToRad(camera.fov/2))*ratio*.20:0;
  camera.position.set(cx*.48,cy*.37+Math.sin(clockCamera*.16)*.08,cameraZ);camera.lookAt(offset,ratio>1.06?.17:.04,0);camera.updateMatrixWorld();
 }
 function resize(){
  w=stage.clientWidth;h=stage.clientHeight;if(!w||!h)return;
  ratio=w/h;camera.aspect=ratio;camera.updateProjectionMatrix();renderer.setPixelRatio(quality);renderer.setSize(w,h,false);optics?.resize(w,h,quality);request();
 }
 const ro=new ResizeObserver(resize);ro.observe(stage);resize();
 function economy(){
  if(budgeted)return;budgeted=true;section.dataset.quality='adaptive';
  if(optics){optics.dispose();optics=null}opticsEligible=false;
  // Shadow rendering and the transmission pass cost disproportionately more on
  // slower GPUs. Keep the PBR BRDF and real HDR reflections, remove extra passes.
  renderer.shadowMap.enabled=false;key.castShadow=false;
  const done=new Set();
  for(const it of items)it.group.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=false;for(const m of [].concat(o.material)){if(done.has(m))continue;done.add(m);if(m.transmission>0){m.transmission=0;m.transparent=true;m.opacity=.9}m.needsUpdate=true}});
 }
 function request(){if(!frame&&visible&&!paused&&!lost&&!document.hidden)frame=requestAnimationFrame(tick)}
 function tick(now){
  frame=0;if(!visible||paused||lost||document.hidden){last=0;return}
  if(document.documentElement.classList.contains('showing-art')){last=0;return}
  const wall=last?Math.max(.001,(now-last)/1000):.016,elapsed=Math.min(wall,.125);last=now;
  time+=elapsed;clockCamera+=elapsed;progress=lerp(progress,goal,1-Math.exp(-elapsed*4.2));if(Math.abs(progress-goal)<.001)progress=goal;
  cameraView(elapsed);if(pointerActive||down){ray.setFromCamera(mouse,camera);if(drag?.constraint&&ray.ray.intersectPlane(plane,hitPos))pointerGoal.copy(hitPos).clamp(V(-7,-5,-3.5),V(7,5,3.5))}
  accum+=elapsed;let loops=0;while(accum>=step&&loops++<15){physics();accum-=step}
  for(const it of items){it.group.position.set(it.body.position.x,it.body.position.y,it.body.position.z);it.group.quaternion.set(it.body.quaternion.x,it.body.quaternion.y,it.body.quaternion.z,it.body.quaternion.w)}
  section.style.setProperty('--ring-turn',(time*2.3+progress*80+cx*8).toFixed(2)+'deg');
  section.style.setProperty('--ring-scale',(1+.055*Math.sin(progress*Math.PI)).toFixed(3));
  if(renderer.shadowMap.enabled&&frames%3===0)renderer.shadowMap.needsUpdate=true;
  if(optics){try{optics.render(scene,cameraZ)}catch{optics.dispose();optics=null;renderer.setRenderTarget(null);renderer.render(scene,camera)}}else renderer.render(scene,camera);
  frames++;if(now-lastStats>500){section.dataset.frames=String(frames);section.dataset.repels=String(repels);section.dataset.frameMs=String(Math.round(average));lastStats=now}
  // Measure sustained frame cost, never a single slow shader compile.
  if(time>.15){
   average=lerp(average,Math.min(wall*1000,125),.08);
   if(average>37&&frames>6&&!budgeted)economy();
   if(time-interactionUntil>.55&&average>30&&quality>.72){if(optics){optics.dispose();optics=null}opticsEligible=false;quality=Math.max(.7,quality-.15);interactionUntil=time;renderer.setPixelRatio(quality);renderer.setSize(w,h,false);average=23}
   if(!opticsAttempted&&opticsEligible&&frames>75&&average<19){opticsAttempted=true;try{optics=createOptics(renderer,camera);optics.resize(w,h,quality)}catch{optics=null}}
  }
  request();
 }
 function pointer(e){const r=canvas.getBoundingClientRect();mouse.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);aimX=mouse.x;aimY=mouse.y;ray.setFromCamera(mouse,camera)}
 function pick(){const hits=ray.intersectObjects(items.map(i=>i.group),true);if(!hits.length)return null;const h=hits[0];return {item:items[h.object.userData.bodyIndex],point:h.point.clone()}}
 function press(e){
  if(paused||!visible||e.button!==0)return;pointer(e);const picked=pick();if(!picked)return;
  down={...picked,x:e.clientX,y:e.clientY,id:e.pointerId,time:performance.now()};pointerActive=false;canvas.setPointerCapture?.(e.pointerId);request();
 }
 function move(e){
  pointer(e);pointerActive=e.pointerType!=='touch';lastMove=performance.now();
  if(!down||down.id!==e.pointerId)return;
  if(!drag&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>7){
   const body=down.item.body;normal.set(0,0,0);camera.getWorldDirection(normal);plane.setFromNormalAndCoplanarPoint(normal,down.point);
   pointerGoal.copy(down.point);anchor.position.set(...down.point.toArray());anchor.velocity.setZero();
   const local=body.pointToLocalFrame(new C.Vec3(...down.point.toArray()));
   const constraint=new C.PointToPointConstraint(body,local,anchor,new C.Vec3(),185);
   world.addConstraint(constraint);drag={item:down.item,constraint};section.dataset.dragging='true';section.dataset.drags=String(++dragCount);
  }
  if(drag&&ray.ray.intersectPlane(plane,hitPos))pointerGoal.copy(hitPos);
 }
 function impulse(picked){
  const b=picked.item.body;const v=ray.ray.direction.clone().multiplyScalar(2.4*b.mass);const relative=new C.Vec3(picked.point.x-b.position.x,picked.point.y-b.position.y,picked.point.z-b.position.z);b.applyImpulse(new C.Vec3(v.x,v.y,v.z),relative);
  // Small secondary shock reaches nearby modules, then physical contacts carry it.
  for(const it of items){if(it===picked.item)continue;const a=it.body,delta=V(a.position.x-b.position.x,a.position.y-b.position.y,a.position.z-b.position.z),d=delta.length();if(d<2.4&&d>.04){delta.multiplyScalar(.65*a.mass*(1-d/2.4)/d);a.applyImpulse(new C.Vec3(...delta.toArray()))}}
  section.dataset.impacts=String(++impacts);request();
 }
 function release(e){
  if(drag){world.removeConstraint(drag.constraint);drag=null;section.dataset.dragging='false'}
  else if(e?.type==='pointerup'&&down&&down.id===e.pointerId&&performance.now()-down.time<700&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<7){pointer(e);impulse(down)}
  if(down&&canvas.hasPointerCapture?.(down.id))canvas.releasePointerCapture(down.id);down=null;anchor.velocity.setZero();request();
 }
 canvas.addEventListener('pointerdown',press);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',()=>{if(down)release()});canvas.addEventListener('pointerleave',()=>{pointerActive=false;aimX=aimY=0});
 // Space/Enter sends an impulse to the central body; R resets.
 canvas.addEventListener('keydown',e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();ray.setFromCamera(new T.Vector2(0,0),camera);const b=items[0].body;impulse({item:items[0],point:V(b.position.x,b.position.y,b.position.z)})}else if(e.key.toLowerCase()==='r'){e.preventDefault();reset()}});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;visible=false;cancelAnimationFrame(frame);release();onFailure()});
 // Respect the existing artwork modal and motion toggle.
 const viewerObserver=new MutationObserver(()=>{if(!document.documentElement.classList.contains('showing-art'))request();else release()});viewerObserver.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 section.dataset.modules=String(n);section.dataset.quality=low?'adaptive':'high';section.dataset.drags='0';section.dataset.repels='0';section.dataset.contacts='0';section.dataset.impacts='0';section.dataset.dragging='false';
 return {setProgress(p){goal=clamp(p,0,1);request()},setVisible(v){visible=v;if(!v){cancelAnimationFrame(frame);frame=0;last=0;accum=0;release();pointerActive=false}else request()},setPaused(v){paused=v;if(v){cancelAnimationFrame(frame);frame=0;last=0;release()}else request()},reset,release};
}
