'use strict';

// ── 非有限值检查 ──
// Shader sentinel is tested at native supersample resolution before the picture reaches Canvas 2D.
const Finite=(()=>{
  const previous=THREE.Material.prototype.onBeforeCompile;
  THREE.Material.prototype.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer);
    const source=shader.fragmentShader,marker='#include <tonemapping_fragment>';
    const invalid='(any(isnan(gl_FragColor)) || any(isinf(gl_FragColor)))';
    let body=source,check=invalid;
    if(source.includes(marker)){body=body.replace(marker,'bool listenerNonFinite = '+invalid+';\n'+marker);check='(listenerNonFinite || '+invalid+')';}
    const last=body.lastIndexOf('}');if(last<0)return;
    shader.fragmentShader=body.slice(0,last)+'\nif ('+check+') gl_FragColor=vec4(1.,0.,1.,1.);\n'+body.slice(last);
  };
  let state=null;const pending=[];
  function compile(gl,type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
  function inspect(renderer,frame){
    if(!window.auditPixels)return;
    const gl=renderer.getContext();
    if(!state){const vs=compile(gl,gl.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}');
      const fs=compile(gl,gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;uniform sampler2D src;out vec4 color;void main(){vec3 c=texelFetch(src,ivec2(gl_FragCoord.xy),0).rgb;if(c.r<.998||c.b<.998||c.g>.002)discard;color=vec4(0.);}');
      const prog=gl.createProgram();gl.attachShader(prog,vs);gl.attachShader(prog,fs);gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
      const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,gl.drawingBufferWidth,gl.drawingBufferHeight);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
      state={prog,tex,vao:gl.createVertexArray(),loc:gl.getUniformLocation(prog,'src')};
    }
    renderer.resetState();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,state.tex);
    gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
    gl.useProgram(state.prog);gl.uniform1i(state.loc,0);gl.bindVertexArray(state.vao);
    gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST);gl.colorMask(false,false,false,false);
    gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
    const q=gl.createQuery();gl.beginQuery(gl.ANY_SAMPLES_PASSED,q);gl.drawArrays(gl.TRIANGLES,0,3);gl.endQuery(gl.ANY_SAMPLES_PASSED);
    pending.push({q,frame});gl.colorMask(true,true,true,true);gl.bindVertexArray(null);renderer.resetState();gl.flush();
  }
  async function collect(renderer){
    const gl=renderer.getContext(),hits=[];const count=pending.length;
    while(pending.length){const a=pending[0];if(!gl.getQueryParameter(a.q,gl.QUERY_RESULT_AVAILABLE)){if(gl.isContextLost())throw Error('WebGL context lost');await new Promise(r=>setTimeout(r,2));continue;}
      if(gl.getQueryParameter(a.q,gl.QUERY_RESULT))hits.push(a.frame);gl.deleteQuery(a.q);pending.shift();}
    const err=gl.getError();if(err!==gl.NO_ERROR)throw Error('OpenGL '+err);return {count,hits};
  }
  return {inspect,collect};
})();


// ── 空间 ──
const T=THREE,PI=Math.PI,tau=2*PI,C=Math.cos,S=Math.sin,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), Y=V(0,1,0),Z=V(0,0,1);
const live=true, ss=1;
const sat=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t,soft=(a,b,v)=>{let x=sat((v-a)/(b-a));return x*x*(3-2*x)};
let seed=3161995;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const R=(a,b)=>mix(a,b,rnd()),pick=a=>a[Math.floor(rnd()*a.length)];
const scene=new T.Scene(),camera=new T.PerspectiveCamera(88,9/16,.095,4200);
const renderer=new T.WebGLRenderer({alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
const W={renderer},dim=live?720:1080;
renderer.setSize(Math.round(dim*ss),Math.round(dim*ss*16/9),false);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
const sunDir=V(-.91,.55,.43).normalize(),sun=new T.DirectionalLight(0xfff1df,3.48);
sun.position.copy(sunDir).multiplyScalar(380);sun.position.y+=8;sun.castShadow=true;
sun.shadow.mapSize.setScalar(live?4096:8192);
Object.assign(sun.shadow.camera,{left:-235,right:235,top:183,bottom:-183,near:30,far:800});
sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.000085;sun.shadow.normalBias=.051;
scene.add(sun,sun.target,new T.HemisphereLight(0xddeaff,0xdac1ad,1.58));
scene.fog=new T.FogExp2(0xc7cdd6,.00096);
const timeU={value:0},U={value:sunDir};
const scenePut=(geo,mat,x=0,y=0,z=0,sh=true)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=sh;m.receiveShadow=true;scene.add(m);return m};
function tex(w,h,draw,rep=false,raw=false){
 const c=document.createElement('canvas');c.__worldTexture=true;c.width=w;c.height=h;
 draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;
 if(!raw)t.colorSpace=T.SRGBColorSpace;t.anisotropy=raw?1:8;return t
}
const noise=tex(512,512,(g,w,h)=>{
 const d=g.createImageData(w,h);for(let i=0;i<w*h;i++){d.data[i*4]=rnd()*255;d.data[i*4+1]=rnd()*255;d.data[i*4+2]=rnd()*255;d.data[i*4+3]=255}g.putImageData(d,0,0)
},true,true);
const nCode='uniform sampler2D grain;uniform vec3 lit;float ns(vec2 a){return texture2D(grain,(a+.5)/512.).r;}float fb(vec2 p){return ns(p)*.54+ns(p*2.1)*.26+ns(p*4.3)*.13+ns(p*9.)*.07;}';
function stone(type='wall',params={}){
 const m=new T.MeshLambertMaterial(params);
 const effects={
 weather:'vec2 st=uvM*vec2(8.,1.7);float w0=fb(st)+.18*ns(st*vec2(2.,.27));diffuseColor.rgb*=(.67+.42*fb(uvM*4.)+.23*(ns(uvM*39.)-.5))*(1.-.41*smoothstep(.5,.85,w0));',
 wall:'diffuseColor.rgb*=.99+(ns(uvM*19.)-.5)*.066+(fb(uvM*.43)-.5)*.14;',
 paving:'vec2 st=uvM/vec2(.71,.5);vec2 k=abs(fract(st)-.5);vec2 joint=1.-smoothstep(vec2(.483),vec2(.507),k);float jm=mix(1.,.64+.36*joint.x*joint.y,1.-smoothstep(.045,.52,fwidth(st).x+fwidth(st).y));diffuseColor.rgb*=jm*(.95+.084*ns(floor(st))+(ns(uvM*39.)-.5)*.167+(fb(uvM*.32)-.5)*.25);',
 tile:'vec2 st=uvM/vec2(.76,.52);vec2 g=abs(fract(st)-.5);float seam=1.-.31*smoothstep(.484,.502,max(g.x,g.y))*(1.-smoothstep(.055,.32,fwidth(st).x+fwidth(st).y)); diffuseColor.rgb*=seam*(.99+.06*(ns(floor(st))-.5)+.22*(ns(uvM*42.)-.5)+.20*(fb(uvM*2.)-.5));',
 brick:'vec2 st=uvM/vec2(.228,.077);st.x+=mod(floor(st.y),2.)*.5;vec2 g=abs(fract(st)-.5);float mortar=smoothstep(.445,.49,max(g.x,g.y))*(1.-smoothstep(.085,.6,fwidth(uvM.y)*10.));diffuseColor.rgb*=(.94+.11*ns(floor(st))+.145*(fb(uvM*.48)-.5));diffuseColor.rgb*=1.-.24*mortar;',
 road:'diffuseColor.rgb*=.96+.32*(ns(uvM*64.)-.5)+.26*(fb(uvM*.45)-.5)+.14*ns(uvM*3.);',
 grass:'diffuseColor.rgb*=.71+.45*fb(uvM*.42)+.26*(ns(uvM*21.)-.5)+.12*ns(uvM*3.5);',
 glass:'',
 };
 m.customProgramCacheKey=()=>type;
 m.onBeforeCompile=function(sh,r){T.Material.prototype.onBeforeCompile.call(this,sh,r);
 sh.uniforms.grain={value:noise};sh.uniforms.lit=U;
 sh.vertexShader='varying vec3 pW;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 wp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp=instanceMatrix*wp;\n#endif\npW=(modelMatrix*wp).xyz;');
 sh.fragmentShader='varying vec3 pW;\n'+nCode+'\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec3 n=normalize(cross(dFdx(pW),dFdy(pW))+vec3(1.e-12));vec2 uvM=abs(n.y)>.55?pW.xz:vec2(abs(n.x)>.63?pW.z:pW.x,pW.y);'+(effects[type]||''));finishSurface(sh,type)};
 return m
}
const weather=stone("weather"),wall=stone(),glass=stone('glass'),brick=stone('brick'),pave=stone('paving'),tile=stone('tile'),road=stone('road'),grass=stone('grass'),metal=new T.MeshPhongMaterial({shininess:42,specular:0x535553}),basic=new T.MeshLambertMaterial(),distant=new T.MeshLambertMaterial();
const cubeG=new T.BoxGeometry(),poleG=new T.CylinderGeometry(.5,.5,1,10),twigG=new T.CylinderGeometry(.28,.55,1,6),ballG=new T.SphereGeometry(.5,12,8),planeG=new T.PlaneGeometry();
const batches=new Map(),transform=new T.Object3D(),quat=new T.Quaternion(),dcol=new T.Color(),AABBs=[];
function inst(geo,mat,x,y,z,w,h,d,color,rotation=0,cast=true,cell=0){
 if(geo===newShrub&&bushLayer){shrubSpray(x,y,z,w,h,d,color);return}
 const key=geo.id+'_'+mat.id+'_'+Number(cast)+'_'+(cell?Math.floor(x/cell)+','+Math.floor(z/cell):0);
 let a=batches.get(key);if(!a){a={geo,mat,cast,v:[],c:[]};batches.set(key,a)}
 transform.position.set(x,y,z);transform.scale.set(w,h,d);
 if(typeof rotation==='number')transform.rotation.set(0,rotation,0);else if(rotation.isQuaternion)transform.quaternion.copy(rotation);else transform.rotation.set(...rotation);
 transform.updateMatrix();a.v.push(...transform.matrix.elements);dcol.set(color);a.c.push(dcol.r,dcol.g,dcol.b)
}
function flush(){
 for(let {geo,mat,v,c,cast} of batches.values()){
  let m=new T.InstancedMesh(geo,mat,c.length/3);m.instanceMatrix.array.set(v);m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(c),3);m.castShadow=cast;m.receiveShadow=mat!==distant;m.computeBoundingSphere();scene.add(m)
 }
 batches.clear()
}
function box(x,y,z,w,h,d,col,m=wall,rot=0,cast=true){inst(cubeG,m,x,y,z,w,h,d,col,rot,cast,m===distant?200:60)}
function beam(a,b,r,col,m=metal,s=1){const A=V(...a),B=V(...b),mid=A.clone().lerp(B,.5),l=A.distanceTo(B);inst(s===1?poleG:twigG,m,mid.x,mid.y,mid.z,r*2,l,r*2,col,quat.setFromUnitVectors(Y,B.sub(A).normalize()),true,62)}
function post(x,y,z,h,r,col,m=metal){inst(poleG,m,x,y+h/2,z,2*r,h,2*r,col,0,true,64)}
function ell(x,y,z,w,h,d,col,m=wall){inst(ballG,m,x,y,z,w,h,d,col,0,true,60)}
function clearBox(name,x,z,w,d,y0,y1){AABBs.push({name,x,z,w,d,y0,y1})}
function ground(x,z,w,d,y,col,m=wall,rot=0){box(x,y-.048,z,w,.096,d,col,m,rot,false)}
function flat(x,y,z,w,h,texture,ry=0,rx=0,mat=null){
 const m=scenePut(planeG,mat||new T.MeshLambertMaterial({map:texture,transparent:true,depthWrite:false,side:T.DoubleSide}),x,y,z,false);
 m.rotation.set(rx,ry,0,'YXZ');m.scale.set(w,h,1);return m
}
function sign(str,x,y,z,w,h,color,yaw=0,vert=false,style='KaiTi',bold=700){
 const len=Array.from(str).length,t=tex(vert?200:len*192,vert?len*192:200,(g,W,H)=>{
 g.textAlign='center';g.textBaseline='middle';g.font=bold+' 165px '+style+',SimSun,serif';
 for(let i=0;i<len;i++){let xx=vert?100:96+i*192,yy=vert?99+i*192:103;
 g.shadowColor='#120600';g.shadowOffsetY=5;g.shadowBlur=5;g.fillStyle=color;g.fillText(str[i],xx,yy);g.shadowBlur=g.shadowOffsetY=0;g.fillText(str[i],xx,yy-2)}
 });
 return flat(x,y,z,w,h,t,yaw,0,new T.MeshPhongMaterial({map:t,transparent:true,specular:0x424038,shininess:12,emissiveMap:t,emissive:0x777777}))
}
const shadeTex=tex(128,128,(g,w,h)=>{let a=g.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'rgba(35,20,10,.72)');a.addColorStop(.52,'rgba(32,23,15,.39)');a.addColorStop(1,'rgba(30,12,8,0)');g.fillStyle=a;g.fillRect(0,0,w,h)});
const shadeM=new T.MeshBasicMaterial({map:shadeTex,transparent:true,depthWrite:false,opacity:.78,polygonOffset:true,polygonOffsetFactor:-1});
function shade(x,z,w,d,y=.094){inst(planeG,shadeM,x,y,z,w,d,1,0xffffff,[-PI/2,0,0],false)}
function tri(positions,colors,mat){let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();return scenePut(geo,mat||new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))}
function face(pos,cs,a,b,c,col){pos.push(...a,...b,...c);dcol.set(col);for(let k=0;k<3;k++)cs.push(dcol.r,dcol.g,dcol.b)}


// ── 日光 ──
// 统一给离线漫游及视频使用。同一份线性 RGBE 全景，也用来定太阳的角度。
const scans={
 render:'grey_plaster_03', brick:'rectangular_facade_tiles',road:'asphalt_02', paving:'concrete_floor_worn_02',tile:'concrete_wall_004',grass:'grass_ground',trunk:'japanese_camphor_bark',roof:'grey_roof_tiles',ceramic:'long_white_tiles'
};
const scanTex={},skySource='kloofendal_38d_partly_cloudy_puresky_2k.hdr',photoSphere={value:null};
const sourceURL=key=>window.embeddedMaps[key];
function loadDaylight(buffer){
 const data=new Uint8Array(buffer);let at=0,head='';
 while(at<8192){let char=String.fromCharCode(data[at++]);head+=char;if(char==='\n'&&head.includes('-Y '))break}
 const found=head.match(/-Y (\d+) \+X (\d+)/),w=+found[2],h=+found[1],out=new Uint16Array(4*w*h),row=new Uint8Array(4*w);
 const half=T.DataUtils.toHalfFloat;
 let mx=0,u=0,v=0;
 for(let y=0;y<h;y++){
   if(data[at]!==2||data[at+1]!==2)throw Error('HDR scanline');at+=4;
   for(let k=0;k<4;k++)for(let x=0;x<w;){
     let n=data[at++];if(!n||n>128+w)throw Error('RLE');
     if(n>128){n-=128;row.fill(data[at++],k*w+x,k*w+x+n)}
     else {row.set(data.subarray(at,at+n),k*w+x);at+=n}
     x+=n;
   }
   for(let x=0;x<w;x++){
     const i=(y*w+x)*4,m=2**(row[x+w*3]-136);
     const e=row[x+w]*m;if(e>mx){mx=e;u=(x+.5)/w;v=(y+.5)/h}
     for(let k=0;k<3;k++)out[i+k]=half(Math.min(128,row[x+w*k]*m));
     out[i+3]=half(1)
   }
 }
 const t=new T.DataTexture(out,w,h,T.RGBAFormat,T.HalfFloatType);
 t.wrapS=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
 photoSphere.value=t;
 const h0=PI*(.5-v),az=.441;
 sunDir.set(-C(az)*C(h0),S(h0),S(az)*C(h0));sun.position.copy(sunDir).multiplyScalar(394);
 return u
}
let skyU=.47;
async function loadScans(){
 const tl=new T.TextureLoader();
 await Promise.all([fetch(sourceURL(skySource)).then(r=>r.arrayBuffer()).then(buf=>skyU=loadDaylight(buf)),...Object.entries(scans).map(async ([id,name])=>{
  let t=await tl.loadAsync(sourceURL(name+'_diff_1k.jpg'));t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=6;scanTex[id]=t
 })]);
}
// 方向矩的体积光照。静态场景在飞行前采样天空半球，用一个打包的 3D 网格存储入射量和平均方向。
const skyGrid={value:null},gridBase=V(-168,-1,-216),gridExt=V(384,45,432);
const csize=live?320:640,zsize=live?360:720,levels=live?36:72,nCols=live?6:9,nRows=levels/nCols;
const visCode=`
uniform sampler2D skyGrid;
varying vec3 probePt;
const vec2 atlas=vec2(${nCols}.0,${nRows}.0);
vec4 gather(vec2 p,float sl){
 vec2 cell=vec2(mod(sl,atlas.x),floor(sl/atlas.x));
 return texture2D(skyGrid,(cell+clamp(p,vec2(.003),vec2(.997)))/atlas);
}
float openSky(vec3 wp,vec3 N){
 vec3 g=(wp+N*vec3(${live?"0.91":"0.51"})+vec3(168.,1.,216.))/vec3(384.,45.,432.);
 float h=clamp(g.y*${levels}.0-.5,0.,${levels-1}.0);
 float k=floor(h);
 vec4 coeff=mix(gather(g.xz,k),gather(g.xz,min(${levels-1}.0,k+1.)),h-k);
 float weight=coeff.w+.95*dot(N,coeff.xyz-vec3(0.,coeff.w*.5,0.));
 vec3 conf=smoothstep(vec3(0.),vec3(.022,.04,.022),min(g,1.-g));
 float bound=conf.x*conf.z*(1.-smoothstep(.9,1.,g.y));
 return mix(.94,clamp(weight,0.,1.),bound);
}
`;
function useDaylight(){
 const done=new Set();
 for(const mesh of scene.children){
  const m=mesh.material;
  if(!m||done.has(m)||!(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial))continue;
  done.add(m);
  const old=m.onBeforeCompile,baseKey=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>baseKey+'-sky-2';
  m.onBeforeCompile=function(sh,r){
   old.call(this,sh,r);sh.uniforms.skyGrid=skyGrid;
   sh.vertexShader='varying vec3 probePt;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 unitProbe=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nunitProbe=instanceMatrix*unitProbe;\n#endif\nprobePt=(modelMatrix*unitProbe).xyz;');
   sh.fragmentShader=visCode+sh.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   vec3 nu=inverseTransformDirection(normal,viewMatrix);
   float occ=openSky(probePt,nu);
   reflectedLight.indirectDiffuse*=vec3(.144,.125,.121)+vec3(.86,.875,.90)*pow(max(occ,0.),1.17);
   reflectedLight.directDiffuse*=mix(.74,1.,smoothstep(.02,.54,occ));`);
  };
 }
}
function bakeSkylight(){
 const span=live?1056:1728,capture=new T.WebGLRenderTarget(span,span,{depthBuffer:true});
 capture.depthTexture=new T.DepthTexture(span,span,T.UnsignedIntType);
 const volume=new T.WebGLRenderTarget(csize*nCols,zsize*nRows,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 const eye=new T.OrthographicCamera(-300,300,300,-300,5,710),at=V(24,8,0);
 const dirs=live?24:64;
 const vals={sunward:{value:V()},projection:{value:new T.Matrix4()},zTex:{value:capture.depthTexture}};
 const sum=new T.ShaderMaterial({uniforms:vals,depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,vertexShader:planeVS,fragmentShader:`
 varying vec2 v;uniform vec3 sunward;uniform sampler2D zTex;uniform mat4 projection;
 void main(){
  vec2 l=v*vec2(${nCols}.0,${nRows}.0),cell=floor(l);
  vec2 xz=fract(l)*vec2(384.,432.)-vec2(168.,216.);
  float y=(cell.y*${nCols}.+cell.x+.5)*45./${levels}.0-1.;
  vec3 q=(projection*vec4(xz.x,y,xz.y,1.)).xyz*.5+.5;
  float depth=texture2D(zTex,q.xy).r;
  float value=smoothstep(-.045,.061,(depth-q.z)*705.+.101);
  gl_FragColor=vec4(sunward,1.)*(value/${dirs}.);
 }`});
 const depthM=new T.MeshDepthMaterial({side:T.DoubleSide,colorWrite:false}),leafDepth=new T.MeshDepthMaterial({side:T.DoubleSide,colorWrite:false,alphaTest:.54});
 const vis=[];
 for(const m of scene.children){
  if(!m.material)continue;
  vis.push([m,m.material,m.visible]);
  if(!m.castShadow||m.material.transparent||m.material===distant)m.visible=false;
  else if(m.material.alphaTest>.01&&m.material.map){leafDepth.map=m.material.map;m.material=leafDepth}
  else m.material=depthM;
 }
 const quadScene=new T.Scene();quadScene.add(new T.Mesh(new T.PlaneGeometry(2,2),sum));
 renderer.shadowMap.needsUpdate=false;renderer.shadowMap.enabled=false;
 renderer.setClearColor(0,0);renderer.setRenderTarget(volume);renderer.clear();renderer.autoClear=false;
 for(let i=0;i<dirs;i++){
  const d=vals.sunward.value,b=(i+.5)/dirs,r=Math.sqrt(1-b*b),a=i*2.39996323;
  d.set(r*S(a),b,r*C(a));eye.position.copy(at).addScaledVector(d,357);eye.lookAt(at);eye.updateMatrixWorld(true);
  vals.projection.value.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
  renderer.setRenderTarget(capture);renderer.clear();renderer.render(scene,eye);
  renderer.setRenderTarget(volume);renderer.render(quadScene,ortho);
 }
 renderer.autoClear=true;renderer.setRenderTarget(null);renderer.shadowMap.enabled=true;renderer.shadowMap.needsUpdate=true;
 for(const [m,mat,on] of vis){m.material=mat;m.visible=on}
 capture.dispose();depthM.dispose();leafDepth.dispose();sum.dispose();
 skyGrid.value=volume.texture;useDaylight()
}


// ── 光材 ──
const probeMaps=[{value:null},{value:null},{value:null},{value:null}];
function captureViews(){
 const targets=[];
 for(const [x,y,z] of [[115,9,-25],[-9.9,5,-79],[-71,8,-41],[-21,8,166]]){
  const rt=new T.WebGLCubeRenderTarget(live?256:512,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const capture=new T.CubeCamera(.25,3900,rt);
  capture.position.set(x,y,z);capture.update(renderer,scene);targets.push(rt)
 }
 targets.forEach((r,i)=>probeMaps[i].value=r.texture)
}
const trunk=stone('trunk'),cladding=stone('ceramic'),roofTile=stone('roof'),plaster=stone('render');
const materialParams={
  wall:['render',4.7,.548,1.08],render:['render',2.81,.545,1.6],weather:['paving',2.23,.428,1.51],
  paving:['paving',3.4,.428,1.41],tile:['tile',3.23,.45,1.92],
  brick:['brick',3.19,.332,2.28],road:['road',13.8,.35,1.09],grass:['grass',3.57,.38,1.6],
  trunk:['trunk',1.44,.526,1.88],roof:['roof',4.72,.355,1.52],ceramic:['ceramic',2.62,.777,1.92]
};
function finishSurface(sh,type){
 if(type==='glass'){
  for(let i=0;i<4;i++)sh.uniforms['view'+i]=probeMaps[i];
  sh.fragmentShader=`uniform samplerCube view0,view1,view2,view3;
  vec3 slab(vec3 p,vec3 rd,vec3 org,vec3 halfDim) {
    vec3 origin=clamp((p-org),-halfDim+.1,halfDim-.1);
    vec3 ray=rd+vec3(.000002);
    vec3 d=(mix(-halfDim,halfDim,step(vec3(0.),ray))-origin)/(sign(ray)*max(abs(ray),vec3(.00003))+vec3(1.e-8));
    return mix(rd,normalize(origin+min(d.x,min(d.y,d.z))*ray+vec3(1.e-6)),.68);
  }
  `+sh.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 viewRay=normalize(pW-cameraPosition);
   vec3 G=inverseTransformDirection(normal,viewMatrix);
   vec2 pane=floor(uvM*vec2(.97,.78));
   vec3 refl=reflect(viewRay,G);
   refl.y+=.009*(ns(pane)-.5)+.003*(fb(uvM*2.7)-.5);
   float graz=pow(clamp(1.-abs(dot(viewRay,G)),0.,1.),4.);
   float rough=1.08+.61*ns(pane*.017)+.26*ns(pane);
   vec3 skyImage;
   if(pW.z< -67.&&pW.z> -97.&&pW.x<43.&&pW.x> -19.)skyImage=textureCubeLodEXT(view1,slab(pW,refl,vec3(-9.9,5.,-79.),vec3(17.,17.,5.2)),rough).rgb;
   else if(pW.z>49.)skyImage=textureCubeLodEXT(view3,refl,rough).rgb;
   else if(pW.x<30.)skyImage=textureCubeLodEXT(view2,refl,rough).rgb;
   else skyImage=textureCubeLodEXT(view0,slab(pW,refl,vec3(115.,9.,-25.),vec3(42.,29.,39.)),rough).rgb;
   float smoky=1.-smoothstep(.016,.087,diffuseColor.g);
   vec3 interior=diffuseColor.rgb*vec3(.265,.285,.34)*(.65+.51*ns(pane));
   float venetian=step(.86,ns(pane*.71));
   interior+=vec3(.024,.023,.018)*venetian*(.47+.21*sin(uvM.y*66.));
   vec3 tint=mix(vec3(.86,.968,1.),vec3(.612,.773,.975),smoky);
   float grime=mix(.8,1.,fb(uvM*vec2(6.,.96)));
   outgoingLight=interior+min(skyImage,vec3(5.))*tint*(.143+.43*graz-.053*smoky)*grime*(.19+.81*occ)+.21*outgoingLight;
   outgoingLight+=vec3(1.,.878,.65)*pow(max(dot(refl,lit),0.),940.)*.96*occ;
   #include <opaque_fragment>`);
  return
 }
 const a=materialParams[type];if(!a)return;
 sh.uniforms.filmSurf={value:scanTex[a[0]]};sh.uniforms.fine={value:scanTex.render};
 const [id,size,mean,amp]=a;
 const coords=type==='brick'||type==='ceramic'?'uvM.yx*vec2(.85,.64)':type==='trunk'?'vec2(pW.x+pW.z,pW.y*.77)':type==='roof'?'pW.xz':'uvM';
 sh.fragmentShader='uniform sampler2D filmSurf,fine;\n'+sh.fragmentShader.replace('#include <alphatest_fragment>',`
   vec2 surfUV=(${coords})/${size};
   vec3 sampleM=texture2D(filmSurf,surfUV).rgb;
   float pLum=dot(sampleM,vec3(.23,.69,.08));
   float dirt=texture2D(fine,uvM*.061).g-.53;
   float stain=texture2D(fine,uvM*vec2(.23,.053)+vec2(.093,.26)*floor(uvM.y/18.)).g-.53;
   diffuseColor.rgb*=clamp(1.+(pLum-${mean})*${amp}+.62*dirt+.34*stain,.22,1.61);
   diffuseColor.rgb*=vec3(1.)+vec3(.23,.12,.14)*(sampleM-pLum);
   if(abs(n.y)<.3)diffuseColor.rgb*=.72+.28*smoothstep(-.028,.78+dirt,pW.y);
   #include <alphatest_fragment>`);
}
