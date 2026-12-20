// NOEMA | A single closed, fluted silver surface. The same mesh and lighting
// appear in the atrium and in the magnified "Digital Void" study.
;(()=>{
const pi=Math.PI,cos=Math.cos,sin=Math.sin
const unit=v=>{const m=Math.hypot(...v);return v.map(x=>x/m)}
const sub=(a,b)=>a.map((x,j)=>x-b[j])
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
function axis(t,kind){
 if(kind)return [(1.45+.55*cos(4*t))*cos(2*t),2.1*sin(2*t)+.32*cos(5*t),.95*sin(3*t)]
 const r=2.03+.86*cos(3*t)
 return [r*cos(2*t),r*sin(2*t),1.1*sin(3*t)]
}
function xyz(t,u,kind){
 const p=axis(t,kind),a=unit(sub(axis(t+.001,kind),axis(t-.001,kind)))
 const b=unit(cross(a,[0,0,1])),c=cross(a,b)
 const size=(kind?.69:1)*(.746+.132*sin(3*t+.5))*(1+(kind?.20:.105)*cos(3*u+4*t)+(kind?.075:.033)*sin(5*u-3*t))
 return p.map((x,i)=>(x+size*(b[i]*cos(u)+c[i]*sin(u)))/3.78)
}
function mesh(kind){
const m=kind?176:240,n=kind?48:56,vertices=[],indices=[]
for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
 const t=i*2*pi/m,u=j*2*pi/n,p=xyz(t,u,kind)
 const normal=unit(cross(sub(xyz(t,u+.0001,kind),xyz(t,u-.0001,kind)),sub(xyz(t+.0001,u,kind),xyz(t-.0001,u,kind))))
 vertices.push(...p,...normal,t,u)
 if(i<m&&j<n){const k=i*(n+1)+j;indices.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}
}
return {vertices,indices}
}
let original,other
const vs=`
attribute vec3 pos,normal;
attribute vec2 curve;
uniform vec3 angles;
uniform float zoom,clock,dissolve,particles,pulse;
varying float seed;
varying vec3 N,P;
varying vec2 uv;
mat2 rotate(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 orient(vec3 v){
 v.xy=rotate(angles.x)*v.xy;v.yz=rotate(angles.y)*v.yz;v.xy=rotate(angles.z)*v.xy;
 return v;
}
void main(){
 seed=fract(sin(dot(curve,vec2(77.31,99.17)))*43758.5453);
 vec3 q=pos+normal*(pulse*.022*sin(curve.x*8.+curve.y*5.+clock*.8));
 if(particles>.5){float spread=dissolve*dissolve; q+=normalize(pos+vec3(.001))*spread*(.15+.65*seed);q+=vec3(sin(seed*91.+clock*.32),cos(seed*61.+clock*.22),sin(seed*42.))*spread*.22;}
 P=orient(q);N=orient(normal);uv=curve;
 gl_PointSize=1.0+2.0*seed;
 gl_Position=vec4(P.xy*zoom,-P.z*.6,1.-P.z*.12);
}`
const fs=`
precision highp float;
varying vec3 N,P;
varying vec2 uv;
uniform float detail,lightShift,finish,dissolve,particles,pulse,clock;
varying float seed;
float lamp(float x,float a,float b){return exp(-abs(x-a)*b);}
void main(){
 vec3 v=normalize(vec3(-.14*P.xy,1.));
 vec3 n=normalize(N); if(dot(n,v)<0.) n=-n;
 vec3 r=reflect(-v,n);
 float rim=pow(max(0.,1.-dot(n,v)),3.);
 float x=r.y+.23*r.x+.2*sin(4.*r.z+.5*r.x)+.075*cos(5.*r.x-1.6*r.z);
 float y=r.x-.44*r.z+.12*cos(4.7*r.y);
 x+=lightShift*.35; y+=lightShift*.18;
 float silver=.046+.064*(r.y+1.)+.105*pow(.5+.5*cos(x*8.),3.);
 silver+=.87*smoothstep(.13,.49,x)*(1.-smoothstep(.49,.54,x))+.63*lamp(x,.58,44.);
 silver+=.49*lamp(x,-.67,6.)+.44*lamp(x,-.73,42.)+.24*lamp(x,-.80,74.);
 silver+=.96*lamp(y,-.60,10.)+.35*lamp(y,-.48,48.)+.38*lamp(y,.84,6.);
 silver*=.24+.76*smoothstep(-.95,-.20,P.z+.08);
 silver+=.27*rim+.29*lamp(x,.98,5.);
 float line=.5+.5*sin(uv.y*125.+uv.x*45.+sin(uv.x*3.)*5.);
 float etch=.5+.5*sin(uv.y*29.+uv.x*11.);
 vec3 light=mix(vec3(.65,.78,.95),vec3(1.0,.993,.97),min(1.,silver));
 vec3 col=silver*light*(1.-detail*.36*line)+vec3(.04,.063,.09)*detail*etch;
 col=mix(col,col*vec3(.76,.97,1.0),clamp(pulse*.4,0.,1.));
 if(finish>.5&&finish<1.5)col=pow(max(col,vec3(0.)),vec3(2.0))*vec3(.32,.45,.49)+rim*.12;
 if(finish>1.5)col=mix(vec3(.25,.32,.34),vec3(.93,.94,.88),clamp(silver,0.,1.));
 float mask=.5+.5*sin(uv.x*17.+uv.y*12.+sin(uv.x*24.-uv.y*7.)*2.9);
 if(particles>.5){if(seed>dissolve||length(gl_PointCoord-.5)>.5)discard; gl_FragColor=vec4(mix(vec3(.22,.61,.64),vec3(.85,.96,.96),seed),.65);}
 else{if(dissolve>.001&&mask<dissolve)discard;gl_FragColor=vec4(col,1.);}
}`
function renderer(el,kind=false){
 const canvas=el.querySelector('canvas')
 let gl
 try{gl=canvas.getContext('webgl',{antialias:true,alpha:true,preserveDrawingBuffer:false,failIfMajorPerformanceCaveat:true})}catch{}
 if(!gl)return null
 const {vertices,indices}=kind?(other||(other=mesh(true))):(original||(original=mesh(false)))
 const program=gl.createProgram()
 for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  const shader=gl.createShader(type)
  gl.shaderSource(shader,type===gl.FRAGMENT_SHADER&&!gl.getShaderPrecisionFormat(type,gl.HIGH_FLOAT).precision?src.replace("highp","mediump"):src);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))return null
  gl.attachShader(program,shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW)
 for(const [name,size,off] of [['pos',3,0],['normal',3,12],['curve',2,24]]){
  const id=gl.getAttribLocation(program,name)
  gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,size,gl.FLOAT,false,32,off)
 }
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
 const angle=gl.getUniformLocation(program,'angles'),zoom=gl.getUniformLocation(program,'zoom')
 gl.uniform1f(gl.getUniformLocation(program,'detail'),el.id==='mirror'?1:kind?.46:.02)
 const uniforms={};for(const n of ['clock','lightShift','finish','dissolve','particles','pulse'])uniforms[n]=gl.getUniformLocation(program,n)
 let size=0
 function fit(){size=Math.min(el.id==='mirror'?1440:1040,Math.round(el.clientWidth*Math.min(1.8,devicePixelRatio)))}
 fit()
 window.addEventListener('resize',fit)
 canvas.addEventListener('webglcontextlost',()=>el.classList.remove('lit'))
 return (a,b,c,s,o={})=>{
  if(!size||gl.isContextLost())return
  if(canvas.width!==size){canvas.width=canvas.height=size;gl.viewport(0,0,size,size)}
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform3f(angle,a,b,c);gl.uniform1f(zoom,s)
  for(const n of Object.keys(uniforms))gl.uniform1f(uniforms[n],n==='particles'?0:o[n]||0)
  gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
  if(o.dissolve>.01){gl.uniform1f(uniforms.particles,1);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.POINTS,0,vertices.length/8);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST)}
  el.classList.add('lit')
 }
}
const cast=$('#cast'),mirror=$('#mirror'),voidStage=$('#void'),freeze=$('#freeze')
const dissolveButton=$('#dissolve');let dispersed=false,dissolve=0
const still=()=>reduced.matches||document.documentElement.classList.contains('motion-off')
let front,deep,visible=false,frozen=false,clock=0,raf=0,prev=0,px=0,py=0,mx=0,my=0
window.matter={createModel:el=>renderer(el,true),hero(t,x,y,p){
 if(front===undefined)front=renderer(cast)
 front?.(.36+t*.109+x*.13,.39+.25*sin(t*.31)+y*.32+p,.11+t*.035+p*1.8,1.005,{clock:t,lightShift:.12*sin(t*.19),pulse:.25})
}}
function labels(){
 freeze.textContent=t(frozen?['继续旋转','Resume rotation']:['暂停旋转','Pause rotation'])
 freeze.setAttribute('aria-pressed',String(frozen))
 freeze.hidden=still()||deep===null
 if(dissolveButton){dissolveButton.hidden=deep===null;dissolveButton.textContent=t(dispersed?['重组雕塑','Reform sculpture']:['解构雕塑','Disperse sculpture']);dissolveButton.setAttribute('aria-pressed',String(dispersed))}
}
function frame(now){
 raf=0
 if(!visible||document.hidden||info.open||viewer.open){prev=0;return}
 if(deep===undefined){deep=renderer(mirror);labels()}
 const animated=!frozen&&!still()
 if(animated){
  clock+=prev?Math.min(.06,(now-prev)*.001):0
  px+=(mx-px)*.076;py+=(my-py)*.076
 }
 prev=now
 const b=voidStage.getBoundingClientRect()
 const u=still()?.42:Math.max(0,Math.min(1,-b.top/(b.height-innerHeight||1)))
 mirror.style.setProperty('--push',u)
 const target=dispersed?1:still()?0:.63*Math.pow(Math.sin(u*Math.PI),7);dissolve+=(target-dissolve)*(still()?1:.085);
 deep?.(.46+clock*.087+u*.79+px,.54+py+.18*sin(clock*.27),-.41+u*.46,1,{clock,lightShift:.3*sin(clock*.25),pulse:.85,dissolve: dissolveButton?dissolve:0})
 if(deep&&(animated||Math.abs(target-dissolve)>.002))wake()
}
function wake(){if(!raf)raf=requestAnimationFrame(frame)}
if(dissolveButton)dissolveButton.onclick=()=>{dispersed=!dispersed;labels();wake()}
freeze.onclick=()=>{frozen=!frozen;labels();wake()}
voidStage.addEventListener('pointermove',e=>{mx=(e.clientX/innerWidth-.5)*.6;my=(e.clientY/innerHeight-.5)*.55},{passive:true})
if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()},{rootMargin:'100px'}).observe(voidStage)
else {visible=true;wake()}
for(const event of ['scroll','resize'])window.addEventListener(event,()=>{if(visible)wake()},{passive:true})
for(const event of ['motionchange','localechange'])window.addEventListener(event,()=>{labels();wake()})
document.addEventListener('visibilitychange',wake)
for(const d of [viewer,info])d.addEventListener('close',wake)
labels()
})()
