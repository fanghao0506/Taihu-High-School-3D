'use strict';

// ── 树枝 ──
// 稳定的树种子，增减细枝不会改变后面任何一棵树的空间位置
function specimen(x,z,f){
 const prev=seed;seed=(Math.round(x*2029)+Math.round(z*21407)+59073)>>>0;
 f();seed=prev
}
function branchLeafMap(){
 return tex(768,768,(g)=>{
  function tip(x,y,ang,l){
   g.save();g.translate(x,y);g.rotate(ang);
   const b=R(132,250)|0;
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.54,-l*R(.35,.66),l,0);g.quadraticCurveTo(l*.51,l*R(.38,.65),0,0);
   g.fillStyle='rgb('+b+','+b+','+Math.floor(b*.88)+')';g.fill();
   g.beginPath();g.moveTo(0,0);g.lineTo(.91*l,0);g.strokeStyle='rgba(42,45,37,.53)';g.lineWidth=1.2;g.stroke();g.restore()
  }
  function twig(x,y,a,l,n){
   const u=x+C(a)*l,v=y+S(a)*l;
   g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle='#96836a';g.lineWidth=n*.78+1.1;g.stroke();
   if(n>0){
    for(let k=-1;k<=1;k++)twig(u,v,a+k*.72+R(-.29,.29),l*R(.49,.84),n-1)
   }else{
    for(let j=0;j<8;j++){
     const r=R(.05,1.27);tip(x+(u-x)*r,y+(v-y)*r,a+(j%2?1:-1)*R(.4,1.33),R(12,33))
    }
   }
  }
  for(let i=0;i<6;i++)twig(385,383,i*tau/6+R(-.34,.34),R(71,123),3)
 })
}
let bushLayer;
function shrubSpray(x,y,z,w,h,d,col){
 if(!bushLayer)return;
 specimen(x+.53*y,z,()=>{
 const n=w>2.3?21:w>.9?15:8;
 for(let j=0;j<n;j++){
  const u=tau*j*.618,b=R(-.42,1),r=Math.sqrt(1-b*b),ax=r*C(u),az=r*S(u);
  const q=quat.setFromUnitVectors(Z,V(ax,b+.38,az).normalize());
  inst(planeG,bushLayer,x+w*ax*.375,y+h*b*.444,z+d*az*.375,Math.max(.46,w*.966),Math.max(h*.99,d*.71),1,new T.Color(col).multiplyScalar(R(.94,1.61)),q,true,51)
 }
 })
}
function barkDetail(x,z,h,r,clr,pine){
 if(h<3)return;
 specimen(x,z,()=>{
  for(let j=0;j<6;j++){
   let dir=R(0,tau),b=.23*h+R(0,.27)*h;
   const a=[x,b,z],elbow=[x+C(dir)*r*.28,b+h*.104,z+S(dir)*r*.28];
   const end=[x+C(dir+.24)*r*.731,b+h*.29,z+S(dir+.24)*r*.731];
   beam(a,elbow,h*.008,clr,trunk,2);
   beam(elbow,end,h*.0059,clr,trunk,2);
   for(let i=0;i<3;i++){
    const an=dir+R(-1.44,1.44),to=[end[0]+r*.22*C(an),end[1]+h*R(.06,.152),end[2]+r*.22*S(an)];
    beam(end,to,h*.00267,clr,trunk,2)
   }
  }
  for(let j=0;j<5;j++){
   let a=j*tau/5,len=R(.021,.043)*h;
   beam([x+len*C(a),.137,z+len*S(a)],[x,.54,z],h*.008,0x928673,trunk,2)
  }
 })
}
function leafFeel(m){
 m.onBeforeCompile=function(sh,r){
  T.Material.prototype.onBeforeCompile.call(this,sh,r);
  sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
   float lift=.56+.44*abs(nu.y);
   vec3 through=diffuseColor.rgb*vec3(.29,.34,.24)*(.13+.87*occ);
   outgoingLight=outgoingLight*lift+through;
   #include <opaque_fragment>`);
 };
 m.customProgramCacheKey=()=>'leaf-detail'
}


// ── 远山 ──
// 离校园最远的一圈山脊使用封闭方位和连续的地形法线
function foothills(){
 const ringN=1784,lines=35;
 for(let k=0;k<3;k++){
  const pts=[],cs=[],inds=[];
  const R=1190+k*672;
  const fract=x=>x-Math.floor(x);
  const hsh=(x,y)=>fract(S(x*23.143+y*85.695)*15739.43);
  function n(x,y){
   const i=Math.floor(x),j=Math.floor(y);
   let u=soft(0,1,fract(x)),v=soft(0,1,fract(y));
   return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)
  }
  const color=new T.Color([0x54675e,0x657889,0x77818a][k]);
  for(let j=0;j<lines;j++)for(let i=0;i<ringN;i++){
   const s=i*tau/ringN,t=j/(lines-1),r=R*(.657+.435*t+.031*C(s*8.+k)+.021*S(s*9.3+k)*S(t*PI));
   const x=C(s)*r,z=S(s)*r,sz=1./(1+k*.5);
   let variation=0;
   for(let h=0;h<6;h++){
    const f=.00332*2**h*sz;
    variation+=(n(x*f,z*f)-.5)*.077*.54**h
   }
   const ridge=.065+.051*Math.max(0,-S(s))+.018*k+.027*C(s*3+k*.8)+.013*S(8*s+2*k);
   const silhouette=Math.sin(t*PI)**.79,alt=R*((ridge+variation)*silhouette+.018*t)-50*(1-silhouette);
   pts.push(x,alt,z);
   let albedo=color.clone().multiplyScalar(.73+.36*n(x*.034,z*.034)+.29*n(x*.006,z*.006));
   cs.push(albedo.r,albedo.g,albedo.b);
   if(j>0){let a=i+(j-1)*ringN,b=(i+1)%ringN+(j-1)*ringN;inds.push(a,b,b+ringN,a,b+ringN,a+ringN)}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('color',new T.Float32BufferAttribute(cs,3));geo.setIndex(inds);geo.computeVertexNormals();
  const m=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms:{grain:{value:noise},lit:U,k:{value:k}},vertexShader:`
   varying vec3 wpos,slope,base;
   void main(){wpos=position;slope=normal;base=color;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
   fragmentShader:nCode+`
   varying vec3 wpos,slope,base;uniform float k;
   void main(){
    vec3 nn=normalize(slope+vec3(.000001));vec2 st=vec2(wpos.x+wpos.z*.61,wpos.y+wpos.z*.31);
    float haze=clamp(.38+k*.171-.134*min(1.,wpos.y/166.)+.22*(1.-smoothstep(0.,112.,wpos.y))+.055*(fb(st*.055)-.5),.2,.965);
    float light=.78+.44*dot(nn,lit)+.36*fb(st*.37);
    vec3 hm=vec3(.52,.604,.689)+vec3(.39,.305,.202)*pow(max(dot(normalize(wpos-cameraPosition),lit),0.),3.);
    vec3 hills=mix(base*light,hm,haze*haze);
    gl_FragColor=vec4(hills,1.);
   }`});
  scenePut(geo,m,0,0,0,false)
 }
}
function roofline(){
 let cols=[0x838783,0xbbaba1,0x696f76,0x9d9289];
 for(let {x,z,w,d,top:h} of blocks){
  if(h>32||Math.abs(x)>290||Math.abs(z)>315)continue;
  specimen(x-2,z-1,()=>{
   let c=pick(cols);
   if(rnd()<.71){
    let size=R(.93,1.68),p=x+w*R(-.22,.27);
    let base=R(2.04,2.56);
    box(p,h+base,z,size,.32,d*.39,0x969995,weather,0,false);
    post(p,h+base,z,size*1.24,.381*size,0x949593,metal);
    post(p,h+base+size*1.18,z,.067,.388*size,0x747876,metal);
    for(let a of [-1,1])post(p,h+base+size*(a>0?.84:.19),z,.057,.41*size,0x777673,metal)
   }
   if(rnd()<.47){
    let p=x-w*.35,z1=z+.26*d,tip=h+R(3.12,5.54);
    post(p,h+.13,z1,tip-h,.046,c);
    for(let i=0;i<4;i++)box(p,tip-.47+i*.203,z1,1.07,.032,.041,0xd3cbbe,metal,.15*i,false)
   }
   for(let j=0;j<2;j++){
    let p=x+R(-.33,.38)*w,z1=z+.02*d;
    box(p,h+1.15,z1,1.42,2.68,1.11,c,weather,0,false);
    box(p,h+2.51,z1,1.58,.15,1.21,0x746e68,weather,0,false)
   }
   for(let k of [-1,1]){
    box(x+w*.29*k,h+1.12,z+d*.29,w*.16,1.89,.142,colFrom(c),weather,0,false)
   }
  })
 }
 function colFrom(c){return new T.Color(c).multiplyScalar(.78)}
}


// ── 山城 ──
function landscape(){
 let sky=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{lit:U,grain:{value:noise},daylight:photoSphere,west:{value:skyU}},
 vertexShader:'varying vec3 dir;void main(){dir=position;vec4 pos=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);gl_Position=pos.xyww;}',
 fragmentShader:nCode+`uniform sampler2D daylight;uniform float west;varying vec3 dir;
 void main(){
  vec3 v=normalize(dir);
  float h=clamp(v.y,0.,1.);
  float az=atan(v.z,-v.x)-.441;
  vec2 uv=vec2(west-az/6.283185,.5-asin(clamp(h,0.,1.))/3.14159);
  vec3 raw=textureLod(daylight,uv,.05).rgb;
  vec3 col=raw*vec3(.695,.712,.774);
  vec3 horizon=vec3(.79,.814,.853)+vec3(.41,.27,.15)*pow(max(dot(v,lit),0.),5.);
  col=mix(horizon,col,smoothstep(-.008,.112,h));
  col+=vec3(1.,.77,.51)*(.24*pow(max(dot(v,lit),0.),12.));
  gl_FragColor=vec4(col,1.);
 }`});
 const domeMesh=scenePut(new T.SphereGeometry(3100,42,24),sky,0,0,0,false);domeMesh.frustumCulled=false;domeMesh.renderOrder=-5;

 // 原来为远山生成的随机数跳过，保留整座学校布景的确定性
 for(let i=0;i<54120;i++)rnd();
 foothills();
}
const district=(()=>{
 let m=new T.MeshLambertMaterial();m.customProgramCacheKey=()=>'town';
 m.onBeforeCompile=function(sh,r){
 T.Material.prototype.onBeforeCompile.call(this,sh,r);
 sh.uniforms.grain={value:noise};
 // 同一片外墙的格局只在顶点定一次，避免面坐标落在整数边界的逐像素漂移。
 sh.vertexShader='flat out float facadeKey;varying vec3 pt;varying vec3 sf;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\npt=(instanceMatrix*vec4(position,1.)).xyz;sf=normal;facadeKey=floor((abs(normal.x)>.5?pt.x:pt.z)*.5+.0005);');
 sh.fragmentShader='flat in float facadeKey;varying vec3 pt;varying vec3 sf;uniform sampler2D patina;\n'+nCode+'\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 st=abs(sf.y)<.5?vec2(pt.x+pt.z,pt.y):pt.xz;
 float wear=texture2D(patina,st*vec2(.073,.051)).g;
 diffuseColor.rgb*=.58+.74*wear;
 if(abs(sf.y)<.5){
  float side=facadeKey;
  float variant=textureLod(grain,(vec2(side,86.)+.5)/512.,0.).r;
  vec2 u=vec2(st.x/(2.84+.7*variant),st.y/3.22);
  vec2 v=fract(u)-.5, a=abs(v);
  float seed=textureLod(grain,(floor(u)+side+.5)/512.,0.).r,f=clamp(fwidth(u.x)+fwidth(u.y),.003,.24);
  float width=mix(.205,.349,smoothstep(.25,.55,variant)),high=.27;
  float edge=max(a.x-width,a.y-high);
  float inFrame=1.-smoothstep(-f,f,edge-.028);
  float mask=1.-smoothstep(-f,f,edge);
  float inner=smoothstep(-.4*f,.68*f,min(min(a.x-.009,abs(v.y-.117)-.009),-edge));
  vec3 room=mix(vec3(.022,.035,.043),vec3(.134,.163,.176),seed*seed);
  room*=1.-.52*smoothstep(.093,high,v.y);
  float curtain=step(.86,textureLod(grain,(floor(u)+.62)/512.,0.).r)*smoothstep(-f,.055+f,v.x+.013);
  room=mix(room,vec3(.22,.208,.179),curtain*.79);
  float strip=smoothstep(.41,.46,a.y);
  float drip=fb(st*vec2(3.8,.31));
  diffuseColor.rgb*=.74+.31*smoothstep(-1.,16.,pt.y)+.17*(drip-.5);
  diffuseColor.rgb*=1.-.31*step(v.y,0.)*smoothstep(.44,.479,a.y);
  diffuseColor.rgb+=vec3(.041)*strip;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25+.14*variant),inFrame);
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.41,.394,.372),room,inner),mask);
  diffuseColor.rgb+=vec3(.125)*step(v.y,0.)*(1.-smoothstep(.008,.023+f,abs(a.y-high-.047)))*(1.-step(width+.056,a.x));
 }`);
 sh.uniforms.patina={value:scanTex.render};
 };return m
})();
const blocks=[];
function town(){
 const creams=[0xcbbcad,0xdcd5c6,0xd9d4c2,0xd6cfb8,0xb8afa1,0xdcdbd3,0x9faea8,0xbb967d,0xc0beb1,0xc9a986];
 function home(x,z,w,d,h,roof=1,col=pick(creams)){
 blocks.push({x,z,w,d,top:h});
 box(x,h/2-.21,z,w,h+.42,d,col,district,0,Math.abs(x)<220&&Math.abs(z)<210);
 box(x,h+.14,z,w+.71,.32,d+.78,pick([0xa98f75,0x7c7a75,0x7a736b,0x83453c,0x526771,0x7c4541]),distant,0,false);
 if(roof)box(x+.19*w,h+1.54,z,.28*w,2.68,.38*d,col,distant,0,false)
 }
 for(let i=-21;i<=21;i++)for(let j=-16;j<=16;j++){
 let x=i*25+R(-1,1),z=j*32+R(-3,3);
 if(x>-194&&x<225&&z>-224&&z<219)continue;
 if(Math.abs(i)%6===0||Math.abs(j)%5===0||rnd()<.075)continue;
 let h=Math.round(R(2.1,6.6))*3.22;
 home(x,z,R(15,24),R(10,23),h,rnd()<.71)
 }
 for(let x=-115;x<112;x+=22){home(x,-199,21,14,3.19*Math.round(R(3,6)));home(x,209,20,15,3.19*Math.round(R(3,6)))}
 for(let z=-177;z<176;z+=15.65){
 home(-139,z,15,14,3.22*Math.round(R(2,5)));
 home(-178,z,15,14,3.22*Math.round(R(3,6)));
 home(205,z,16,14.96,3.22*Math.round(R(2,5)));
 box(196.9,3.49,z,.59,.94,13.31,pick([0x96392b,0x465143,0x974129,0x1b6064]),distant);
 if(z>-82&&z<65)for(let i=0;i<4;i++)win(-131.5,2.23+3.16*i,z,5.72,1.64,1,3,steel,true);
 }
 for(let i=0;i<4;i++)for(let j=0;j<5;j++)home(3+i*42.15,56+j*20.2,38.3,9.3,12.77+3.22*(i%2),false);
 for(let j=0;j<3;j++)for(let i=0;i<3;i++)home(45+i*45,-118-j*21,41,10,13.21+3.31*(i%2));
 for(let j=0;j<5;j++)for(let i=0;i<6;i++){
 let a=j*tau/5,r=R(510,611),x=r*C(a)-i*32*S(a),z=r*S(a)+i*32*C(a);
 home(x,z,26,22,20*3.21,true,0xbdae9e)
 }
 for(let [x,z,w,h] of [[-114,294,39,82],[47,350,32,68],[85,349,32,67],[170,-342,33,62],[324,-137,28,69],[350,231,33,68],[-76,-411,33,64]]){
 home(x,z,w,22,h,true,0xb4aca4);for(let k of [-1,0,1])box(x+k*w*.36,h*.51,z,w*.15,h*1.017,23,0x747a77,district);
 for(let k of [-1,1])box(x+k*w*.265,h+3,z,w*.08,6,7,steel,distant);
 box(x,h+6,z,w*.64,.75,6,steel,distant)
 }
 // 东北侧和北塘对岸
 for(let k=0;k<5;k++)home(11+k*26,-183,24,9,18.9,1,0xe6dcc5);
 home(-9,-111,25,9.86,17.81,1,0xe1d8c0);
 home(17,20,27,9,14.6,false,0xb38063);
}
let gardenTree,plantCluster;function gardens(){
 const leafTex=branchLeafMap(),leaves=new T.MeshLambertMaterial({map:leafTex,side:T.DoubleSide,alphaTest:.207});leafFeel(leaves);bushLayer=leaves;
 const trees=[0x76834a,0x576d3b,0x829049,0x49633a,0x829549,0x657b48,0x4a633e,0x526b3d];
 const treeGeo=new T.IcosahedronGeometry(.5,1);
 function canopy(x,y,z,r,h,clr,count){
 for(let j=0;j<count;j++){
 let b=R(-1,1),u=R(0,tau),rho=Math.sqrt(1-b*b)*R(.39,.95),a=C(u)*rho,c=S(u)*rho;
 let col=new T.Color(clr).multiplyScalar(R(1.36,2.18)*(.96+b*.35-a*.12+c*.083));
 let q=quat.setFromUnitVectors(Z,V(a+R(-.31,.31),b+R(-.3,.3),c+R(-.33,.33)).normalize());
 inst(planeG,leaves,x+a*r,y+b*.76*h,z+c*r,r*R(1.08,1.99),h*R(1.07,1.93),1,col,q,true,52)
 }}
 function tree(x,z,h=R(8,14),r=h*.398,pine=false){
 let y=h*.654,clr=pick(trees),u=h*.41,tone=pick([0x58493b,0x614c37,0x817260,0x554235]);
 inst(twigG,trunk,x,u*.75,z,h*.04,u*1.5,h*.038,tone,0,true,56);post(x,.13,z,h*.102,h*.018,0xd1cbb4,plaster);barkDetail(x,z,h,r,tone,pine);
 clearBox('树干',x,z,h*.045,h*.045,0,u*1.41);clearBox('树冠',x,z,r*2.32,r*2.32,y-h*.361,h*1.06);
 if(!pine)for(let i=0;i<6;i++){
 let a=i*1.047+R(-.23,.23),b=x+C(a)*r*.51,c=z+S(a)*r*.51,v=y+R(-.19,.13)*h;
 beam([x,u*R(.44,.99),z],[b,v,c],h*.009,tone,trunk,2);
 for(let j=0;j<2;j++)beam([mix(x,b,.7),mix(u,v,.7),mix(z,c,.7)],[b+R(-.28,.28)*r,v+R(.2,.45)*r,c+R(-.25,.25)*r],h*.0046,tone,trunk,2)
 }
 if(pine)for(let j=0;j<3;j++)canopy(x,.25*h+j*h*.239,z,r*(1-j*.31),h*.225,0x45652e,33);
 else {
  canopy(x,y,z,r,h*.338,clr,65);
  specimen(x-2,z,()=>{
   if(h>4){
    for(let i=0;i<8;i++){
     let a=i*2.4,t=R(.29,.85),b=R(-.52,.76);
     canopy(x+r*t*C(a),y+h*.234*b,z+r*t*S(a),r*R(.28,.54),h*R(.104,.188),clr,11)
    }
   }else canopy(x,y,z,r*.73,h*.335,clr,31)
  })
 }
 shade(x,z,r*3.27,r*3.27,.127);shade(x,z,h*.27,h*.27,.138)
 }
 gardenTree=tree;plantCluster=canopy;
 function hedge(x,z,w,d,c=0x6c7b35){
 ground(x,z,w+.55,d+.55,.19,0xb9aa93);ground(x,z,w+.29,d+.29,.23,0x6d7d36,grass);
 for(let k=0;k<w*d*1.26;k++){
 let u=x+R(-.49,.49)*w,v=z+R(-.49,.49)*d,h=R(.52,1);
 shrubSpray(u,h*.58,v,1.02,h,1.08,new T.Color(c).multiplyScalar(R(.57,1.16)));rnd();
 inst(planeG,leaves,u,h,v,1.58,.96,1,c,[R(-1.55,-.64),R(-3,3),0],true,42)
 }}
 for(let x of [12,35,55,70]){hedge(x,-51,11,2.35);tree(x,-51,10.2)}
 for(let x of [88,96,104,112,120,128,136]){
 tree(x,-46.7,R(5.95,9.2),1.8,true);tree(x,-4.7,R(9.41,14));
 }
 for(let x of [80,108,127]){hedge(x,-38.1,10,2.35,0x647132);hedge(x,-6.41,13,2.28,0x74452e)}
 hedge(162,-16.11,3.5,4.5,0x624729);tree(161.5,-14.4,8.78,2.09);
 for(let z of [-78,-60,-48,1.8,13,39,52,69,82,96,113,127,151])tree(164.69,z,9.61,3.74);
 for(let z=-57;z<62;z+=8.33){
 for(let x of [-12,-4,6,15]){
 if(z<-41||z>-13&&z<3||x>12&&z>12)continue;
 tree(x+R(-1,1),Math.abs(z+9)<11?-23.6:z,R(11.5,17.8))
 }}
 for(let x of [29,43,57,69,84,99,119,128,140])tree(x,8.86,R(9,15)*(x===69?.56:x===84?.83:1));
 for(let k=0;k<23;k++)tree(R(2,15),R(-142,-113),R(8,14));
 for(let k=0;k<9;k++){if(k!==8)tree(-119.3+k*11.1,162);tree(-120.7+k*10,-137,8.1)}
 for(let k=0;k<6;k++)tree(-9.5+k*27,152);
 for(let k=0;k<5;k++)tree(17+k*28,47,8.47);
 for(let j=0;j<19;j++)tree(1.9+R(-3,3),59+j*4.25,8.16,3);
 for(let j=0;j<1050;j++){
 let x=R(-435,435),z=R(-420,420);if(Math.abs(x)<258&&Math.abs(z)<249)continue;
 const c=pick(trees);specimen(x,z,()=>{for(let i=0;i<3;i++)inst(treeGeo,distant,x+R(-2.7,2.7),R(3.56,6.79),z+R(-2.6,2.6),R(6.6,9.6),R(8.4,12.13),R(5.91,9.38),new T.Color(c).multiplyScalar(R(.63,1.013)),rnd()*2,false,168)})
 }
}


// ── 街巷 ──
function streets(){
 // 同一场景下的街区以楼群和檐口尺度为主
 const roofColor=[0x6a5952,0x535758,0xa54e3c,0x546265,0x984831];
 for(let h of blocks){
 let {x,z,w,d,top:y}=h;
 let near=(Math.abs(x)<158&&Math.abs(z)<211),pig=pick(roofColor);
 if(y<27){
  if(rnd()<.63){
   let ang=.235;
   for(let a of [-1,1])box(x,y+.97+d*.056,z+a*d*.249,w+.96,.216,d*.536,pig,near?roofTile:distant,[a*ang,0,0],near);
   box(x,y+.99+d*.115,z,w+1,.18,.45,pig,distant,0,false);
  }else{
   box(x-w*.23,y+1.61,z,.19*w,2.56,d*.68,0xaa9b87,distant,0,false);
   for(let a of [-1,1])box(x,y+.421,z+a*d*.5,w+.6,.65,.19,0xb9ad98,distant,0,false);
  }
 }
 if(!near)continue;
 for(let a of [-1,1]){
  for(let k=1;k<y/3.22;k++){
   let y0=k*3.22-.36;
   box(x,y0,z+a*d*.504,w+.33,.132,.48,0xded4c7,wall,0,false);
   box(x+a*w*.5,y0,z,.41,.132,d+.45,0xc3bfb9,wall,0,false);
   for(let j=0;j<3;j++){
    let u=x+w*(j-1)*.294,z1=z+a*(d*.5+.56);
    if(j!==1){
    box(u,y0,z1,w*.221,.153,1.15,0xc6c2b4);
    box(u,y0+.45,z1+.47*a,w*.215,.67,.14,0x666764);
    box(u,y0+.88,z1+.46*a,w*.22,.122,.26,0xeeeae1);
    }else box(u+1,y0+.52,z1-.3*a,1.02,.71,.47,0xdddad1)
   }
  }
  for(let v of [-1,1])box(x+.46*v*w,y*.5,z+.5*d*a,.142,y,.21,0xa39b87,wall,0,false)
 }
 if(x<-125||z<-175){
  const s=x<-125?1:-1;
  for(let j=0;j<3;j++){
   let z0=z+(j-1)*3.19;
   for(let i=0;i<Math.round(y/3.2);i++){
    let u=x+s*(w/2+.36);
    box(u,2.83+i*3.22,z0,.71,.123,2.9,0xb1a18c);
    if(j===0)box(u,1.36+i*3.22,z0,.76,.81,1.21,0xdcd8c6);
   }
  }
  box(x+.35*w,y+1.55,z,1.44,2.74,1.61,0x9aafa7)
 }
 }
 for(let a of [-1,1])ground(-72.86+a*50.5,-2,1.01,219,.087,0xb5a89a,pave);
 for(let x of [-17.5,26,70,111,154]){
  ground(x,94.2,3.2,98,.075,0x9a9885,pave);
  for(let k=0;k<13;k++){
   let z=47+7.9*k;
   ground(x-.6,z,1.07,1.04,.2,0xb3a48a,grass);
   gardenTree(x-.6,z,R(6.1,9.2),R(2.8,3.54));
  }
 }
 for(let x of [-128.63,5.6,42,72,109,151.82])for(let z of [65,84,105,126]){
  vehicle(x,z,pick([0xb4b1a2,0x3a5567,0xd8d7c7,0x6b726d]),0)
 }
 for(let a of [-1,1])for(let j=0;j<53;j++){
 let z=-138+j*5.21,x=162.5+4*a;
 if(z>-50&&z<-16)continue;
 inst(newShrub,grass,x,1.37,z,3.35,2.84,5.79,0x536126,.016,true,51)
 }
 // 细部植被和道路
 for(let z of [-176.7,-169.21,-161.23,-154,-146.34,-138.74]){
  post(24.31,.1,z,6.26,.184,0x684b33,wall);
  for(let i=0;i<12;i++)inst(newShrub,grass,24.3+R(-3,3),R(4.83,8.32),z+R(-2.5,2.5),3.31,3.67,4.19,pick([0x596b3b,0x627334,0x426128]),rnd(),true,60)
 }
 for(let k=0;k<18;k++){
  const x=12.5-k*2.04;
  inst(newShrub,grass,x,.766,-179.01,2.45,1.37,1.84,0x566c2a,rnd(),true)
 }
 for(let i=0;i<10;i++){gardenTree(24+i*12.5,15.96,R(12.1,15.3)*(i===4?.49:i===3?.71:1),R(4,5.24)*(i===4?.59:1));gardenTree(-8.4+i*8,-32.6,R(9.5,14.2),R(2.86,4.58))}
 for(let [x,z,w,d] of [[131,-38.66,25,8.8],[106,-37.5,7,9],[101,6,41,21],[-9,-8.5,29,41],[42,-54.6,63,8],[123,-1.4,30,11]])ground(x,z,w,d,.051,0x647233,grass);
 for(let j=0;j<461;j++){
  let x=R(76,154),z=R(-38,-4);
  if(x>115&&x<142&&z>-28&&z<-15)continue;
  inst(planeG,basic,x,.103,z,R(.041,.135),R(.085,.168),1,pick([0x897234,0xb38a3f,0x88682d]),[-1.57,0,rnd()*6],false,55)
 }
 for(let x of [64,112,138])for(let z of [-10,-39]){
 for(let j=-1;j<=1;j++)box(x,.54,z+j*.196,2.65,.131,.17,0x724632);
 for(let a of [-1,1])box(x+a*.95,.26,z,.21,.51,.64,0x32332d)
 }
 for(let a of [-1,1]){
 for(let j=0;j<8;j++){
 let x=-110+j*11.86;
 post(x,.1,a>0?84.2:157,3.22,.048,0x416450);
 if(j<7)for(let h of [.272,3.14])box(x+5.93,h,a>0?84.2:157,11.86,.076,.074,0x47654a)
 }
 }
}
const newShrub=new T.IcosahedronGeometry(.5,1);


// ── 荷塘 ──
function courtDetails(){
 // 通过近侧的桥廊下方，沿操场一端的石阶出楼
 for(let i=0;i<3;i++){
 let h=5.53+i*3.68;
 box(-17.79,h,-79,3.56,.81,13.15,0xbabbb2,weather);
 clearBox('架空廊道',-17.79,-79,3.56,13.15,h-.405,h+1.54);
 for(let a of [-1,1]){
  let x=-17.79+1.66*a;
  for(let k=0;k<6;k++){
   box(x,h+.96,-84.81+k*2.29,.24,1.21,.21,0xc3b8a6,tile);
   if(k<5)for(let r=1;r<=9;r++)box(x,h+.94,-84.81+k*2.29+r*.229,.036,.95,.036,0x626057,metal);
  }
  for(let h0 of [.57,1.44])box(x,h+h0,-79,.081,.073,12.84,0x6e6458)
 }
 for(let k=0;k<6;k++)box(-19.34+k*.612,h-.411,-79,.026,.051,12.97,0x585454);
 for(let k=0;k<16;k++)box(-17.79,h-.416,-84.87+k*.78,3.51,.043,.031,0x6f604a)
 }
 for(let q=0;q<2;q++){
  let x=q?-17.77:4.69;
  for(let z of [-84.74,-73.26])box(x,9.98,z,.46,20.07,.45,0xf1e5d4)
 }
 // 由楼间向西，梯道前的花池和栏杆
 for(let a of [-1,1]){
  gardenTree(-20.01,-79+5.8*a,5.4,1.22);
  for(let i=0;i<28;i++)rnd(); // 绿化随院中石板路移至楼间石道
 }
 for(let k=0;k<10;k++){
  let x=-19+k*1.58;box(x,27.59,-79-11,.33,.35,13.17,ivory);
  box(x,27.59,-79+11,.33,.35,13.17,ivory)
 }
 for(let i=0;i<10;i++){
 let x=-23.62-i*.27;ground(x,-79,.28,7.85,.112,0xb49273,pave)
 }
 // 体育馆上方天窗为圆环，临水侧为连续玻璃面
 scenePut(new T.TorusGeometry(4.28,.174,10,66),new T.MeshLambertMaterial({color:0xe0ded1}),-24.74,20.21,-155.24).rotation.x=PI*.5;
 box(-31.27,9.41,-155.13,.51,17.21,17.51,0x24485a,glass);
 for(let i=0;i<13;i++)box(-30.92,9.48,-163.61+i*1.417,.134,17.39,.11,steel);
 for(let i=0;i<9;i++)box(-30.98,1.57+i*2,-155.14,.18,.093,17.55,alum);
 box(-30.72,4.17,-155.14,1.88,.59,17.6,ivory);box(-30.72,1.22,-155.14,1.84,2.44,17.51,0x66645a);
 for(let k=0;k<5;k++)box(-29.73+k*.34,.064+(5-k)*.135,-155.14,.35,.27*(5-k),16.97,0x958674)
}
function lotus(){
 const lime=new T.CircleGeometry(1,15,.15,tau-.24);
 for(let i=0;i<930;i++){
 let x=R(-17.55,21.93),z=R(-175.54,-140.54),q=rnd();
 if(S(.63*x)+C(.37*z)+q*.6<.45&&z<-148)continue;
 let r=R(.24,.68);
 inst(lime,basic,x,.21+q*.11,z,r,r*.87,1,pick([0x54783a,0x638b38,0x879a43,0x809647,0x516c3b]),[-1.51+R(-.08,.08),0,6*q],false);
 if(q>.946){
 for(let j=0;j<6;j++)ell(x+.087*C(j*1.05),.46,z+.087*S(j*1.05),.162,.18,.17,0xe99b9a)
 }
 }
 // 临水白廊、木格与灰瓦
 const x=13.54,z=-148.4;
 for(let i=0;i<4;i++){
  let bx=x-i*5.32;
  ground(bx,z,5.44,5,.69,0xd0c7af,pave);
  box(bx,4.33,z,5.39,.31,5.78,ivory);
  for(let s of [-1,1]){
   for(let a of [-1,1])box(bx+a*2.57,2.32,z+2.1*s,.26,4.12,.26,ivory);
   box(bx,4.83,z+s*1.51,5.49,.17,3.24,0x693a2c,wall,[s*.31,0,0]);
   for(let k=0;k<7;k++){
    box(bx-2.41+k*.78,3.85,z+2.08*s,.052,.52,.051,0x453526);
    box(bx-2.36+k*.78,3.63,z+2.08*s,.44,.048,.038,0x3b3729)
   }
   box(bx,3.91,z+2.08*s,5.24,.058,.057,black);
   box(bx,1.17,z+2.05*s,4.41,.18,.54,0xd2cfc4)
  }
  clearBox('水榭',bx,z,5.49,6.2,0,5.37)
 }
 for(let i=0;i<5;i++)box(15.71+i*1.51,.4,z,1.51,.6,5.23,0xcdc4a9,pave);
 // 蓝、黄、红标线跨过白棚下方，整条路只有一个面，避免各段之间的端缝。
 tzGate();
 const zNorth=-125.82,zSouth=175.87;
 ground(-23.4,(zNorth+zSouth)*.5,6.52,zSouth-zNorth,.14,0x525151,road);
 for(let k=0;k<3;k++)ground(-23.6+k*.201,(zNorth+zSouth)*.5,.166,zSouth-zNorth,.149,[0xc24a35,0xe4b348,0x35819b][k],road);
 for(let side of [-1,1]){
  const x=-23.4+side*3.42;
  for(let [a,b] of [[-125.79,-20.56],[2.55,153.94]]){
   ground(x,(a+b)*.5,.29,b-a,.153,0xbab6a0,pave)
  }
  for(let z of [-98,-91.3,-69.7,-64.6,-58.1,-49,-41.7,-35.5,-25.75,8.6,23.3,31.4]){
   if(side<0&&z>20)continue; // 从跑道转入林荫道的开口
   specimen(x,z,()=>{
    gardenTree(x,z,R(7.9,10.55),R(1.48,1.83));
    post(x,.154,z,1.39,.167,0xdddcd1);ground(x,z,.92,1.21,.189,0x6d675e,grass)
   })
  }
 }
 ground(-25.49,162.97,12.34,26.52,.131,0x55514d,road);
 for(let j=0;j<2;j++)for(let i=0;i<17;i++){
  let a=j*2-1,x=-23.41+a*3.46,z=39.1+6.83*i;
  let radius=j===0?1.78:1.97,h=R(8.85,11.75);
  gardenTree(x,z,h,radius);
  post(x,.144,z,1.44,.185,0xe2ddd1);
  ground(x,z,1.31,1.42,.17,0x85857b,pave);
  ground(x,z,1.02,1.14,.19,0x3e3a2b,grass);
  for(let k=-2;k<=2;k++)ground(x+k*.173,z,.058,1.16,.21,0x717465);
  if(i%5===2&&j===1){
   post(x+.2,.01,z+2.2,7.1,.078,alum);
   box(x+.14,7.23,z+2.2,1.06,.085,.63,0x374f60,metal,[0,0,.33]);
   box(x-.33,6.81,z+2.2,1.15,.168,.27,ivory)
  }
 }
 ground(-24.71,179.97,21.04,7.16,.106,0x655953,pave);
 yellowGrid(-24.01,180.02,9.71,6.95,.137)
}
