import * as T from './vendor/three.module.min.js';
import * as C from './vendor/cannon-es.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);
const curve=(points,closed=false)=>new T.CatmullRomCurve3(points.map(p=>V(...p)),closed,'centripetal',.5);
const TAU=2*Math.PI;
// A swept, watertight annulus. Both the inner and outer walls are meshed,
// with rounded annular lips: the opening is real geometry, not a painted hole.
function hollow(path,radius,segments=58,radials=32){
 const frames=path.computeFrenetFrames(segments,false),rings=[];
 const rho=t=>radius*(.93+.12*Math.sin(Math.PI*t)+.055*Math.sin(t*TAU));
 const entry=(t,fac,shift=0)=>{
  const i=Math.round(t*segments);rings.push({p:path.getPointAt(t).addScaledVector(frames.tangents[i],shift),n:frames.normals[i],b:frames.binormals[i],r:rho(t)*fac});
 };
 for(let i=0;i<=segments;i++)entry(i/segments,1);
 // Rounded mouth before returning along the inner wall.
 for(let j=1;j<=8;j++){const a=Math.PI*j/8;entry(1,.79+.21*Math.cos(a),rho(1)*.21*Math.sin(a))}
 for(let i=segments-1;i>=0;i--)entry(i/segments,.58);
 for(let j=1;j<=8;j++){const a=Math.PI*j/8;entry(0,.79-.21*Math.cos(a),-rho(0)*.21*Math.sin(a))}
 const p=[],uv=[],ix=[],stride=radials+1;
 rings.forEach((r,i)=>{for(let j=0;j<=radials;j++){const a=TAU*j/radials;const q=r.p.clone().addScaledVector(r.n,r.r*Math.cos(a)).addScaledVector(r.b,r.r*Math.sin(a));p.push(q.x,q.y,q.z);uv.push(j/radials,i/(rings.length-1))}});
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<radials;j++){const a=i*stride+j,b=a+1;ix.push(a,b,a+stride,b,b+stride,a+stride)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);const block=6*radials;g.addGroup(0,(segments+8)*block,0);g.addGroup((segments+8)*block,segments*block,1);g.addGroup((segments*2+8)*block,8*block,0);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
// Uneven organic cross-section forms a twisted, sculpted loop.
function loopRadius(t,r,i){return r*(.86+.18*Math.cos(TAU*t*2+i)+.10*Math.sin(TAU*t*3+i))}
function organicLoop(path,r,segments,radials,index){
 const f=path.computeFrenetFrames(segments,true),p=[],n=[],uv=[],ix=[],stride=radials+1;
 for(let i=0;i<=segments;i++){
  const t=i/segments,center=path.getPointAt(t),rr=loopRadius(t,r,index),twist=.65*Math.sin(t*TAU+index);
  for(let j=0;j<=radials;j++){
   const a=j*TAU/radials,sc=1+.032*Math.sin(a*6+t*TAU*3),u=Math.cos(a)*rr*1.17*sc,v=Math.sin(a)*rr*.86*sc;
   const x=u*Math.cos(twist)-v*Math.sin(twist),y=u*Math.sin(twist)+v*Math.cos(twist);
   const point=center.clone().addScaledVector(f.normals[i],x).addScaledVector(f.binormals[i],y);
   p.push(point.x,point.y,point.z);uv.push(j/radials,t);
  }
 }
 for(let i=0;i<segments;i++)for(let j=0;j<radials;j++){const a=i*stride+j,b=a+1;ix.push(a,b,a+stride,b,b+stride,a+stride)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 const norm=g.getAttribute('normal'),a=V(0,0,0),b=V(0,0,0);
 const merge=(i,j)=>{a.fromBufferAttribute(norm,i);b.fromBufferAttribute(norm,j);a.add(b).normalize();norm.setXYZ(i,a.x,a.y,a.z);norm.setXYZ(j,a.x,a.y,a.z)};
 for(let i=0;i<=segments;i++)merge(i*stride,i*stride+radials);for(let j=0;j<=radials;j++)merge(j,segments*stride+j);
 g.computeBoundingSphere();return g;
}
const recipes=[
 // Central threaded oculus, then six/seven differently shaped modules.
 {material:'chrome',r:.27,closed:true,points:[[-.73,.07,-.20],[-.40,.74,.04],[.30,.72,.33],[.83,.17,.22],[.51,-.62,-.14],[-.21,-.73,-.29]]},
 {material:'ceramic',r:.32,points:[[-.68,.74,.25],[-.87,.30,-.07],[-.73,-.37,-.22],[-.05,-.71,-.04],[.59,-.35,.18],[.73,.31,.39]]},
 {material:'titanium',r:.25,closed:true,points:[[-.83,.13,.1],[-.53,.66,.27],[.02,.43,.45],[.72,.62,-.08],[.79,-.06,-.32],[.17,-.70,-.11],[-.43,-.57,.15]]},
 {material:'obsidian',r:.27,branches:[[[-.02,0,0],[-.42,.40,.10],[-.70,.74,.05]],[[.02,0,0],[.48,.18,.09],[.79,.29,.30]],[[0,0,0],[.13,-.46,-.18],[.03,-.82,-.32]]]},
 {material:'teal',r:.28,closed:true,points:[[-.71,.03,0],[-.38,.56,.13],[.31,.62,-.03],[.73,.02,-.14],[.30,-.56,.01],[-.35,-.57,.14]]},
 {material:'ceramic',r:.33,points:[[-.61,.79,-.24],[-.19,.51,.01],[.18,.22,.35],[.21,-.21,.39],[-.17,-.42,.13],[-.39,-.76,-.24]]},
 {material:'titanium',r:.28,points:[[-.82,-.20,.12],[-.56,.4,.12],[.04,.65,-.08],[.63,.25,-.30],[.81,-.47,-.06]]},
 {material:'obsidian',r:.26,closed:true,points:[[-.67,.03,-.21],[-.22,.64,-.12],[.52,.54,.14],[.67,-.14,.19],[.08,-.70,.05],[-.52,-.47,-.17]]}
];
function materials(cheap){return {
 titanium:new T.MeshPhysicalMaterial({color:0xc8d1d0,metalness:1,roughness:.23,clearcoat:.32,clearcoatRoughness:.21,anisotropy:.32,envMapIntensity:1.22}),
 chrome:new T.MeshPhysicalMaterial({color:0x9aaeb1,metalness:1,roughness:.13,clearcoat:.4,clearcoatRoughness:.12,envMapIntensity:1.24}),
 obsidian:new T.MeshPhysicalMaterial({color:0x454d50,metalness:1,roughness:.19,clearcoat:.55,clearcoatRoughness:.12,envMapIntensity:1.5}),
 ceramic:new T.MeshPhysicalMaterial({color:0xc5cec7,metalness:.02,roughness:.43,clearcoat:.18,clearcoatRoughness:.27,envMapIntensity:.84}),
 teal:new T.MeshPhysicalMaterial({color:0x245b5d,metalness:.12,roughness:.24,transmission:cheap?0:.40,transparent:cheap,opacity:cheap?.91:1,thickness:.54,ior:1.46,attenuationColor:new T.Color(0x1d7773),attenuationDistance:.8,clearcoat:.35,envMapIntensity:1.05}),
 inner:new T.MeshStandardMaterial({color:0x4c5455,metalness:.52,roughness:.52,envMapIntensity:.65}),
 edge:new T.MeshPhysicalMaterial({color:0x849999,metalness:.98,roughness:.26,envMapIntensity:1.3})
}}
export function buildModules(scene,world,mobile,low){
 const mats=materials(low),bandGeo=new T.TorusGeometry(1,.061,10,36),jointGeo=new T.SphereGeometry(1,32,20),items=[];
 const n=mobile?6:recipes.length;
 for(let i=0;i<n;i++){
  const recipe=recipes[i],group=new T.Group(),r=recipe.r,body=new C.Body({mass:recipe.material==='ceramic'?1.6:2.2,linearDamping:.24,angularDamping:.52,allowSleep:false});
  const paths=(recipe.branches||[recipe.points]).map(points=>curve(points,!!recipe.closed));
  const bandTransforms=[];
  for(const path of paths){
   const closed=!!recipe.closed,mesh=new T.Mesh(closed?organicLoop(path,r,low?48:80,low?24:40,i):hollow(path,r,low?38:64,low?24:36),closed?mats[recipe.material]:[mats[recipe.material],mats.inner]);
   mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
   // A compound of overlapping spheres follows the actual curved centreline.
   // No filled convex hull across the opening of a torus.
   const count=Math.ceil(path.getLength()/(r*.90))+1;
   for(let j=0;j<(closed?count-1:count);j++){
    const t=j/(count-1),p=path.getPointAt(t),rr=closed?loopRadius(t,r,i)*1.17:r*(.93+.12*Math.sin(Math.PI*t)+.055*Math.sin(t*TAU));
    body.addShape(new C.Sphere(rr*1.025),new C.Vec3(p.x,p.y,p.z));
   }
   if(!closed){
    for(const at of [0,1]){
     const p=path.getPointAt(at),q=new T.Quaternion().setFromUnitVectors(V(0,0,1),path.getTangentAt(at).normalize());
     // Two smooth brushed seams just behind each mouth, instanced per module.
     for(const distance of [.065,.145]){
      const pos=p.clone().addScaledVector(path.getTangentAt(at),at===0?distance:-distance);
      bandTransforms.push(new T.Matrix4().compose(pos,q,V(r*.95,r*.95,r*.68)));
     }
    }
   }
  }
  if(recipe.branches){const joint=new T.Mesh(jointGeo,mats.obsidian);joint.scale.setScalar(.36);joint.castShadow=joint.receiveShadow=true;group.add(joint);body.addShape(new C.Sphere(.36))}
  if(bandTransforms.length){const bands=new T.InstancedMesh(bandGeo,mats.edge,bandTransforms.length);bandTransforms.forEach((m,j)=>bands.setMatrixAt(j,m));bands.castShadow=bands.receiveShadow=true;group.add(bands)}
  group.name=['Oculus','Porcelain ligament','Tri-axial ring','Articulation','Vitreous collar','Ceramic vertebra','Titanium elbow','Obsidian loop'][i];
  group.userData.bodyIndex=i;group.traverse(o=>o.userData.bodyIndex=i);
  scene.add(group);world.addBody(body);items.push({group,body,index:i,recipe,rest:new T.Quaternion().setFromEuler(new T.Euler(.45*Math.sin(i*2.32),.96*Math.cos(i*1.81),i*.71)),target:new T.Vector3(),orientation:new T.Quaternion()});
 }
 return items;
}

// Generated floating-point equirectangular studio environment. Softbox luminance
// goes well above 1, so the PMREM contains genuine HDR specular energy.
export function studioEnvironment(renderer){
 const w=512,h=256,data=new Float32Array(w*h*4);
 const boxes=[
  {dir:V(-.65,.65,.65).normalize(),x:5.2,y:22,power:6.8,c:[1,.97,.92]},
  {dir:V(.80,.35,-.40).normalize(),x:19,y:3.3,power:5.5,c:[.60,.90,1]},
  {dir:V(.10,.97,-.40).normalize(),x:6,y:13,power:4.3,c:[.88,.97,1]},
  {dir:V(-.27,-.25,.94).normalize(),x:28,y:4.4,power:1.9,c:[.80,.92,.93]}
 ];
 boxes.forEach(b=>{b.right=V(0,1,0).cross(b.dir).normalize();b.up=b.dir.clone().cross(b.right)});
 const d=V(0,0,0);
 for(let iy=0;iy<h;iy++){
  const theta=Math.PI*(iy+.5)/h,sy=Math.cos(theta),st=Math.sin(theta);
  for(let ix=0;ix<w;ix++){
   const phi=TAU*(ix+.5)/w;d.set(st*Math.cos(phi),sy,st*Math.sin(phi));
   const amb=.045+.09*Math.max(0,sy),col=[amb*.69,amb*.89,amb*.94];
   for(const b of boxes){if(d.dot(b.dir)<=0)continue;const x=d.dot(b.right),y=d.dot(b.up),power=b.power*Math.exp(-Math.pow(x*x*b.x+y*y*b.y,2.4));for(let k=0;k<3;k++)col[k]+=b.c[k]*power}
   const o=(iy*w+ix)*4;data[o]=col[0];data[o+1]=col[1];data[o+2]=col[2];data[o+3]=1;
  }
 }
 const texture=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType);texture.mapping=T.EquirectangularReflectionMapping;texture.colorSpace=T.LinearSRGBColorSpace;texture.needsUpdate=true;
 const generator=new T.PMREMGenerator(renderer);generator.compileEquirectangularShader();const map=generator.fromEquirectangular(texture);texture.dispose();generator.dispose();return map;
}
