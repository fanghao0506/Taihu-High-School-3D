'use strict';

// ── 光影 ──
const water=[],reflectCamera=new T.PerspectiveCamera(),matrix=new T.Matrix4();
function target(w,h,samples=0){return new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples,depthBuffer:true})}
// 实时版只在硬件支持浮点多采样时启用。离线版在快门时间内直接重绘子帧。
function liveSamples(){
 if(!live||!renderer.capabilities.isWebGL2)return 0;
 const gl=renderer.getContext();
 return [gl.RGBA16F,gl.DEPTH_COMPONENT24].every(f=>gl.getInternalformatParameter(gl.RENDERBUFFER,f,gl.SAMPLES).includes(4))?4:0
}
const canvas=renderer.domElement,frameBuffer=target(canvas.width,canvas.height,liveSamples()),rt=target(live?396:630,live?704:1120);
function lake(x,z,w,d,level=.192){
 const m=new T.ShaderMaterial({uniforms:{grain:{value:noise},lit:U,still:{value:rt.texture},mirror:{value:matrix},t:timeU,blend:{value:0}},
 vertexShader:'varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',
 fragmentShader:nCode+'varying vec3 wp;uniform sampler2D still;uniform mat4 mirror;uniform float t,blend;void main(){vec3 v=normalize(cameraPosition-wp);float f=pow(1.-abs(v.y),3.);vec4 p=mirror*vec4(wp,1.);vec2 uv=.5+.5*p.xy/max(.0001,p.w);vec2 k=wp.xz*vec2(2.6,7.8);vec2 a=.5-vec2(fb(k+t*.84),fb(k*vec2(2.,.6)-t*1.27));uv+=a*vec2(.038,.023);vec3 q=mix(vec3(.25,.34,.38),texture2D(still,clamp(uv,0.,1.)).rgb,blend);vec3 c=mix(vec3(.028,.079,.067)*(.89+.25*fb(k)),q,.31+.62*f);c+=vec3(1.,.68,.35)*3.*pow(max(.0,dot(lit,reflect(-v,normalize(vec3(a.x*.27,1.,a.y*.27))))),230.);gl_FragColor=vec4(c,1.);}'});
 let o=flat(x,level,z,w,d,null,0,-PI/2,m);o.castShadow=false;water.push(o)
}
function pools(){
 lake(126.36,-26.81,21.12,10.13,1.417);lake(2.11,-158.21,40.6,36.53);
 for(let a of [-1,1]){
  for(let j=0;j<=15;j++){
  post(2.11+20.28*a,.05,-176.32+2.41*j,1.11,.139,ivory);
  post(-18.21+2.69*j,.05,-158.21+18.21*a,1.11,.139,ivory)}
  for(let h of [.54,.98]){
  box(2.11+20.28*a,h,-158.21,.115,.135,36.54,ivory);
  box(2.11,h,-158.21+18.21*a,40.43,.135,.115,ivory)
  }
  ground(2.11+20.28*a,-158.21,1.18,37,.296,ivory);
  ground(2.11,-158.21+18.21*a,40.91,1.18,.297,ivory)
 }
}
const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
const postMat=new T.ShaderMaterial({uniforms:{src:{value:frameBuffer.texture},pixel:{value:new T.Vector2(1/canvas.width,1/canvas.height)}},depthWrite:false,depthTest:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:[
 'uniform sampler2D src;uniform vec2 pixel;varying vec2 v;',
 'vec3 sm(vec2 o){return texture2D(src,v+pixel*o).rgb;}',
 'void main(){vec3 c=sm(vec2(0.));if(any(isnan(c))||any(isinf(c))||c.r>.995&&c.b>.995&&c.g<.003){gl_FragColor=vec4(1.,0.,1.,1.);return;}',
 'vec3 bloom=vec3(0.);for(int k=0;k<12;k++){float a=float(k)*2.4;vec2 u=vec2(cos(a),sin(a));bloom+=max(sm(u*(2.+float(k)*1.42))-vec3(.57),vec3(0.));}',
 'c+=bloom*.008;c*=1.08;float l=dot(c,vec3(.21,.72,.07));c=mix(vec3(l),c,1.04);',
 'vec2 p=v-.5;c*=1.03-.36*dot(p,p);c=max(vec3(0.),c);c=vec3(.002,.006,.011)+c*(1.+.28*c)/(1.+.63*c+.33*c*c);',
 'c=pow(c,vec3(.467,.466,.47));float d=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))))-.5;',
 'gl_FragColor=vec4(c+.005*d,1.);}'
 ].join('\n')});
screen.add(new T.Mesh(new T.PlaneGeometry(2,2),postMat));
const frust=new T.Frustum(),vp=new T.Matrix4(),clipWater=[new T.Plane(V(0,1,0),-.191)];
// 校内近摄保留原裁面。升空后将精度留给路面、标线和楼体的厘米级间隙。
// 自由环视可能平移到校外高楼旁，在靠近高楼时把近裁面收回。
let highBlocks;
function setClipRange(){
 const {x,y,z}=camera.position;
 let n=16*soft(42,105,y)+16*soft(105,184,y);
 if(n>0&&y<140){
  highBlocks??=blocks.filter(b=>b.top>34);
  for(const b of highBlocks){
   const clear=Math.max(Math.abs(x-b.x)-b.w*.5-2,Math.abs(z-b.z)-b.d*.5-2,y-b.top-9,0);
   n=Math.min(n,clear*.23)
  }
 }
 const near=.095+n;
 if(camera.near!==near){camera.near=near;camera.updateProjectionMatrix()}
 cinematic.clipRange.value.set(camera.near,camera.far)
}
function paint(t){
 timeU.value=t;
 setClipRange();
 camera.updateMatrixWorld(true);frust.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 let mirrorNeeded=false,level=.192;
 for(let m of water){
 let k=1-soft(52,71,camera.position.distanceTo(m.position));m.material.uniforms.blend.value=k;
 if(k>.001&&frust.intersectsObject(m)){mirrorNeeded=true;level=m.position.y}
 }
 if(mirrorNeeded){
 reflectCamera.copy(camera);clipWater[0].constant=.001-level;reflectCamera.position.y=level*2-camera.position.y;
 let dir=camera.getWorldDirection(V());dir.y*=-1;
 reflectCamera.up.set(0,1,0).applyQuaternion(camera.quaternion);reflectCamera.up.y*=-1;
 reflectCamera.lookAt(reflectCamera.position.clone().add(dir));reflectCamera.updateMatrixWorld();
 matrix.multiplyMatrices(reflectCamera.projectionMatrix,reflectCamera.matrixWorldInverse);
 for(let m of water)m.visible=false;
 renderer.clippingPlanes=clipWater;renderer.setRenderTarget(rt);renderer.render(scene,reflectCamera);
 renderer.clippingPlanes=[];for(let m of water)m.visible=true
 }
 renderer.setRenderTarget(frameBuffer);renderer.render(scene,camera);
 finishImage(t);renderer.setRenderTarget(null);renderer.render(screen,ortho);Finite.inspect(renderer,Math.round(t*60))
}


// ── 镜头 ──
frameBuffer.depthTexture=new T.DepthTexture(canvas.width,canvas.height,T.UnsignedIntType);
const aoTarget=target(Math.floor(canvas.width/2),Math.floor(canvas.height/2)),aoScene=new T.Scene();
const cinematic={gain:{value:1},
 clipRange:{value:new T.Vector2(camera.near,camera.far)},
 zbuffer:{value:frameBuffer.depthTexture},px:{value:new T.Vector2(1/canvas.width,1/canvas.height)},
 scaleF:{value:new T.Vector2(1,1)},oldView:{value:new T.Matrix4()},amount:{value:1},ao:{value:aoTarget.texture},frameTex:{value:frameBuffer.texture}
};
const planeVS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const sampleZ=[
'varying vec2 v;uniform sampler2D zbuffer;uniform vec2 px,scaleF;',
'uniform vec2 clipRange;',
'float depth(float z){return clipRange.x/((1.-z)+z*(clipRange.x/clipRange.y));}',
'float dz(vec2 uv){return depth(texture2D(zbuffer,uv).r);}',
'vec3 viewP(vec2 uv){return vec3((uv*2.-1.)*scaleF,-1.)*dz(uv);}',
'float interleave(){return fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}'
].join('\n');
const AO=new T.ShaderMaterial({uniforms:cinematic,depthWrite:false,depthTest:false,vertexShader:planeVS,
 fragmentShader:[sampleZ,
 'void main(){vec2 aligned=(floor(v/px)+.5)*px;vec3 p=viewP(aligned);float z=-p.z;if(z>520.){gl_FragColor=vec4(1.,z,0.,1.);return;}',
 'vec3 l=p-viewP(aligned-vec2(px.x,0.)),r=viewP(aligned+vec2(px.x,0.))-p,b=p-viewP(aligned-vec2(0.,px.y)),t=viewP(aligned+vec2(0.,px.y))-p;',
 'vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(t.z)?b:t)+vec3(1.e-14));float f=interleave(),a=f*6.283;float sum=0.;',
 'float rad=clamp(.31*z,.55,6.8);vec2 sc=rad/(2.*scaleF*z);',
 'for(int i=0;i<22;i++){float w=(.7+float(i)+f)/23.;a+=2.39996;vec2 uv=(floor((aligned+sc*vec2(cos(a),sin(a))*w*w)/px)+.5)*px;vec3 d=viewP(uv)-p;float g=max(dot(d,d),.000001);float dir=max(dot(d,n)*inversesqrt(g)-.064,0.);sum+=dir*(1.-smoothstep(.013,1.,g/(rad*rad)));}',
 'gl_FragColor=vec4(clamp(exp(-sum*.173),.29,1.),z,0.,1.);}'
 ].join('\n')});
aoScene.add(new T.Mesh(new T.PlaneGeometry(2,2),AO));
{
 postMat.uniforms=cinematic;
 postMat.fragmentShader=[sampleZ,
 'uniform mat4 oldView;uniform sampler2D ao,frameTex;uniform float amount,gain;',
 'vec3 S(vec2 u){return texture2D(frameTex,u).rgb;}',
 'void main(){vec3 c=S(v);float z=texture2D(zbuffer,v).r;float Z=depth(z);float d=interleave();',
 'if(any(isnan(c))||any(isinf(c))||c.r>.995&&c.b>.995&&c.g<.003){gl_FragColor=vec4(1.,0.,1.,1.);return;}',
 'vec4 q=oldView*vec4(2.*v-1.,2.*z-1.,1.);vec2 vel=(v-(.5+.5*q.xy/max(.0001,q.w)))*amount*.36;vel*=min(1.,.012/(length(vel)+1.e-7));',
 'if(length(vel/px)>1.){float wsum=1.;for(int k=0;k<8;k++){float w=(float(k)+.5)/8.-.5;vec2 u=v+w*vel;float kk=1.-.85*smoothstep(.12,.63,abs(dz(u)-Z)/Z);c+=S(u)*kk;wsum+=kk;}c/=wsum;}',
 'float ss=0.,ww=.00001;if(Z<520.){for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 t=texture2D(ao,v+px*vec2(float(x),float(y))*2.33).rg;float w=1./(1.+abs(t.g-Z)/(.015+Z*.012));ss+=t.r*w;ww+=w;} c*=mix(.174+.826*ss/ww,1.,smoothstep(150.,520.,Z));}',
 'vec3 glow=vec3(0.);for(int k=0;k<9;k++){float a=float(k)*2.4;vec2 u=vec2(cos(a),sin(a));glow+=max(S(v+px*u*(2.+float(k)*2.87))-.62,vec3(0.));}',
 'c+=glow*.005;c=max(c*gain,vec3(0.));float l=dot(c,vec3(.21,.72,.07));c=mix(vec3(l),c,.89);',
 'vec2 p=v-.5;c*=1.12-.49*dot(p,p);c=max(vec3(.0),c);',
 'c=clamp((c*(2.31*c+.29))/(c*(2.23*c+1.085)+.24),0.,1.);',
 'c=pow(c,vec3(.498,.494,.484));c=mix(vec3(.013,.016,.024),vec3(1.,.997,.99),c);',
 'gl_FragColor=vec4(c+.008*(d-.5),1.);}'
 ].join('\n')
}
function finishImage(t){
 {
 cinematic.gain.value=1+1.94*(1-soft(4.1,12.,Math.abs(camera.position.z+79)))*(1-soft(23,45,Math.abs(camera.position.x-6)))*(1-soft(10,22,camera.position.y));
 let k=Math.tan(camera.fov*PI/360);cinematic.scaleF.value.set(k*camera.aspect,k);
 let prev=cinematic.oldView.value;
 if(live||!window.shutter){prev.identity();cinematic.amount.value=0}
 else {
  const inv=vp.clone().invert();
  fly(t-1/60);prev.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(inv);
  fly(t);cinematic.amount.value=1
 }
 renderer.setRenderTarget(aoTarget);renderer.render(aoScene,ortho)
 }
}


// ── scene ──
const cv=document.getElementById('c'),ctx=cv.getContext('2d',{alpha:false}),SCREENS=[{range:[0,TL.DURATION],fade:[0,0]}];
let GL_LOST=false;
canvas.addEventListener('webglcontextlost',()=>GL_LOST=true);
const sceneReady=window.sceneReady=(async()=>{
 await Promise.all([document.fonts.ready,loadScans()]);
 landscape();town();plaza();buildings();athletics();pools();gardens();life();streets();actualGate();actualFront();courtDetails();lotus();southApproach();construction();entranceClose();flush();
 scene.updateMatrixWorld(true);bakeSkylight();captureViews();return true
})();
