import * as T from './vendor/three.module.min.js';
// Lightweight, true depth-buffer-based defocus for capable GPUs. The depth
// discontinuity test avoids bright halos around the floating silhouettes.
export function createOptics(renderer,camera){
 const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true,samples:2});
 target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
 const uniforms={plate:{value:target.texture},depthMap:{value:target.depthTexture},resolution:{value:new T.Vector2(1,1)},nearPlane:{value:camera.near},farPlane:{value:camera.far},focus:{value:14}};
 const material=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,transparent:false,
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 vUv;
 uniform sampler2D plate,depthMap;uniform vec2 resolution;uniform float nearPlane,farPlane,focus;
 float distanceAt(vec2 p){float d=texture2D(depthMap,p).r;return nearPlane*farPlane/max(.0001,farPlane-d*(farPlane-nearPlane));}
 void main(){vec4 base=texture2D(plate,vUv);float depth=distanceAt(vUv);
 float r=clamp(abs(depth-focus)*.43,0.,1.65);
 vec4 sum=base*2.;float weight=2.;
 for(int i=0;i<6;i++){float a=float(i)*1.0472;vec2 p=vUv+vec2(cos(a),sin(a))*r/resolution;float z=distanceAt(p);float w=1.-smoothstep(.45,1.8,abs(z-depth));sum+=texture2D(plate,p)*w;weight+=w;}
 gl_FragColor=sum/weight;
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const composite=new T.Scene(),screenCamera=new T.Camera();composite.add(new T.Mesh(new T.PlaneGeometry(2,2),material));
 return {resize(width,height,dpr){target.setSize(Math.max(1,Math.round(width*dpr)),Math.max(1,Math.round(height*dpr)));uniforms.resolution.value.set(target.width,target.height)},render(scene,focusDistance){uniforms.focus.value=focusDistance;renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(composite,screenCamera)},dispose(){target.dispose();material.dispose();composite.children[0].geometry.dispose()}};
}
