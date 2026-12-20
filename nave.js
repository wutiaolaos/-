// Project the architectural plate onto a curved shell and a flat reflective floor.
// All distances below are measured in units of the projection plane height.
function makeSpace(canvas, invalidate){
 let gl;try{gl=canvas.getContext('webgl',{alpha:false,antialias:true,powerPreference:'low-power'})}catch{}
 const fallback=(travel,x,y)=>{
   canvas.style.cssText='background:url(images/nave.webp) center/cover;transform:scale('+ (1.12+.28*travel) +') translate('+(-x*4)+'%,'+(-y*4)+'%)'
 }
 if(!gl)return fallback
 let ready=false
 const program=gl.createProgram()
 const shader=(type,src)=>{
  const s=gl.createShader(type)
  gl.shaderSource(s,src);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec3 position;
 attribute vec2 uv;
 uniform vec4 camera;
 varying vec2 st;
 varying float z;
 void main(){
  st=uv;
  vec3 p=position-camera.xyz;
  z=p.z;
  float yaw=camera.x*.074;
  float pitch=camera.y*.088;
  p.xz=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*p.xz;
  p.yz=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch))*p.yz;
  gl_Position=vec4(p.x*camera.w,-p.y*2.-p.z*.255,p.z*.998-.035,p.z);
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision mediump float;
 varying vec2 st;
 varying float z;
 uniform sampler2D plate;
 uniform float light;
 void main(){
  vec3 rgb=texture2D(plate,st).rgb;
  float haze=smoothstep(4.,18.,z);
  rgb=mix(rgb*vec3(.73,.91,.93),vec3(.12,.22,.24),.4*haze);
  rgb+=light*vec3(.012,.065,.069)*pow(max(0.,1.-abs(st.y-.65)*5.),2.);
  gl_FragColor=vec4(rgb,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return fallback
 gl.useProgram(program)
 const vertices=[],ix=[],cols=180,rows=112
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const u=i/cols,v=j/rows,dx=(u-.5)*1.777,dy=v-.627
  const a=Math.atan2(dy,dx)
  const rib=1+.065*Math.sin(3*a+.25)+.055*Math.cos(5*a)
  const sideDepth=rib/Math.hypot(dx,dy*1.43,.044)
  const depth=Math.min(sideDepth,dy>0?.155/dy:25)
  vertices.push(dx*depth,dy*depth,depth,u,v)
  const k=j*(cols+1)+i
  if(i<cols&&j<rows)ix.push(k,k+1,k+cols+1,k+1,k+cols+2,k+cols+1)
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW)
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW)
 for(const [name,n,offset] of [['position',3,0],['uv',2,12]]){
  const loc=gl.getAttribLocation(program,name)
  gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,20,offset)
 }
 const cam=gl.getUniformLocation(program,'camera'),light=gl.getUniformLocation(program,'light')
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex)
 const image=new Image()
 image.onload=()=>{
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image)
  for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.enable(gl.DEPTH_TEST)
  ready=true;canvas.style.visibility='visible';invalidate()
 }
 canvas.style.visibility='hidden';image.src='images/nave.webp'
 canvas.addEventListener('webglcontextlost',()=>{ready=false;canvas.style.visibility='hidden'})
 return function render(travel,x,y,w,h){
  if(!ready)return
  const scale=Math.min(1.7,devicePixelRatio,2200/w,1850/h)
  const W=Math.round(w*scale),H=Math.round(h*scale)
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;gl.viewport(0,0,W,H)}
  gl.clearColor(.027,.031,.035,1)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform4f(cam,x*.144,y*.038,.135+travel*.96,2/Math.min(1.87,Math.max(.79,w/h)))
  gl.uniform1f(light,Math.sin(travel*Math.PI)*.75)
  gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0)
 }
}
