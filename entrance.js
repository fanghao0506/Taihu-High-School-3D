'use strict';

// ── 拜石 ──
// 坐标：正面朝 +X，由东向西看时，画面向右对应 -Z。
function brushShapes(geometry,scaleX,scaleY){
 const shapes=[],rings=geometry.curves;
 function inside([x,y],p){
  let hit=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
   const a=p[i],b=p[j];
   if((a[1]>y)!=(b[1]>y)&&x<a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))hit=!hit
  }
  return hit
 }
 let objects=[];
 for(let i=0;i<rings.length;i++){
  const ring=rings[i],points=ring.map(([x,y])=>new T.Vector2(x*scaleX,y*scaleY));
  let parent=-1;for(let j=i-1;j>=0;j--)if(inside(ring[0],rings[j])){parent=j;break}
  if(parent>=0&&objects[parent]){
   objects[parent].holes.push(new T.Path(points));objects.push(null)
  }else{
   let shape=new T.Shape(points);objects.push(shape);shapes.push(shape)
  }
 }
 return shapes
}
function brush(geo,v,mat,sx,sy,depth=0,rot=PI/2){
 let shapes=brushShapes(geo,sx,sy);
 let g=depth?new T.ExtrudeGeometry(shapes,{depth,steps:1,bevelEnabled:true,bevelSegments:2,bevelThickness:.0036,bevelSize:.0028}):new T.ShapeGeometry(shapes);
 const o=scenePut(g,mat,...v,!!depth);o.rotation.y=rot;return o
}
function schoolLettering(){
 const metalFace=new T.MeshPhongMaterial({color:0xffd47e,emissive:0x926836,specular:0xffebaf,shininess:22});
 const metalEdge=new T.MeshPhongMaterial({color:0xa56731,emissive:0x29190a,specular:0xffdd87,shininess:34});
 const dark=new T.MeshBasicMaterial({color:0x321919,transparent:true,opacity:.57,depthWrite:false});
 const ys=[11.554,10.406,9.312,8.202,7.126,6.025,4.865];
 for(let i=0;i<7;i++){
  const geo=inscriptions.gate[i],sx=.01657*(1-i*.0118),sy=.01537*(1-i*.024),z=-19.86+[0,-.012,.061,-.02,.003,-.023,.017][i];
  // 后缘接红石，留顶面、侧边及极窄倒角
  let o=brush(geo,[159.364,ys[i],z],metalFace,sx,sy,.061);
  let edge=new T.BufferGeometry();edge.setAttribute('position',o.geometry.attributes.position);edge.setAttribute('normal',o.geometry.attributes.normal);
  let full=o.geometry,faceIdx=[],edgeIdx=[];
  for(const group of full.groups){
   const dest=group.materialIndex?edgeIdx:faceIdx;
   for(let k=0;k<group.count;k++)dest.push(group.start+k)
  }
  full.clearGroups();full.setIndex(faceIdx);edge.setIndex(edgeIdx);
  scenePut(edge,metalEdge,...o.position.toArray()).rotation.y=PI/2;
  brush(geo,[159.372,ys[i]-.035,z+.018],dark,sx*1.031,sy*1.025)
 }
}
function polishedStone(){
 let m=new T.MeshPhongMaterial({shininess:15,specular:0x41403d});
 m.customProgramCacheKey=()=>'stone-veins';
 m.onBeforeCompile=function(sh,r){
  T.Material.prototype.onBeforeCompile.call(this,sh,r);
  sh.uniforms.deposits={value:scanTex.render};sh.uniforms.grain={value:noise};sh.uniforms.lit=U;
  sh.vertexShader='varying vec3 rockPt;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nrockPt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader='varying vec3 rockPt;uniform sampler2D deposits;\n'+nCode+'\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 faceST=vec2(rockPt.z-.4*rockPt.x,rockPt.y+.6*rockPt.x);
   float stoneVar=texture2D(deposits,faceST*.51).g-.536;
   float s=fb(faceST*2.7);
   float seam=1.-smoothstep(.003,.026+fwidth(s),abs(s+.043*stoneVar-.52));
   float gran=ns(faceST*187.);
   float dirt=1.-smoothstep(1.32,2.26,rockPt.y+.34*s);
   diffuseColor.rgb*=mix(1.,1.36,smoothstep(.33,.66,diffuseColor.g))*clamp(.98+.36*stoneVar+.106*(gran-.5)+.18*(s-.48)-.087*seam-dirt*.156,.52,1.27);
  `)
 };return m
}
function stela(x,z){
 // 以正面参考图上的格缝做标尺，真实厚度由斜视航拍估算
 const stone=polishedStone(),g=1.32,scale=.0125,Z=p=>z-(p-404)*scale,H=p=>g+(436-p)*scale;
 const front=x+.205,darkX=x+1.044;
 function panel(a,b,c,d,F,depth,col,mat=stone,gap=0){
  box(F-depth*.5,(H(c)+H(d))*.5,(Z(a)+Z(b))*.5,depth,(d-c)*scale-gap,(b-a)*scale-gap,col,mat)
 }
 function grid(a,b,c,d,m,n,F,colors){
  const w=(b-a)/m,h=(d-c)/n;
  for(let j=0;j<n;j++)for(let i=0;i<m;i++){
   const k=Math.abs((Math.floor(S((i+4)*14.64+(j+12)*7.38)*9221)))%colors.length;
   panel(a+i*w,a+(i+1)*w,c+j*h,c+(j+1)*h,F+.0009*C(i+23*j),.086,colors[k],stone,.0054)
  }
 }
 const whites=[0xe6e1d8,0xe5e0db,0xddd9d3,0xdad8d4,0xe0dfd9,0xe9e4df];
 // 右下留空，悬伸的短墙和金色牌匾由独立圆柱支承
 panel(219,666,116,378,front-.035,.491,0xabaca4);
 panel(665,763,116,246,front-.035,.491,0xacaba7);
 grid(219,667,116,377,14,8,front,whites);
 grid(667,763,116,246.5,3,4,front,whites);
 panel(219,766,377,438,front+.69,1.368,0xa99c8d);
 grid(219,766,394,436,13,1,front+.725,[0x9d8980,0xb69783,0xa99385,0xb0a093]);
 for(let i=0;i<15;i++){
  box(front+.041,H(377)-.042,Z(219+(i+.5)*547/15),1.377,.09,547/15*scale-.008,0xc2b5a3,stone)
 }
 // 左侧 10 列 × 5 层青黑石面
 panel(51,394,223,437,darkX-.04,.545,0x161a1b);
 grid(51,394,223,436,10,5,darkX,[0x3f4c4e,0x475254,0x344348,0x38454b,0x434e4f,0x344143,0x495357]);
 const lineColor='#c8c4af',poem=['拜石贊','不可奪石之堅','天能補海能填','不可侮石之怪','叱能起射無礙','其精神其意態','儼若思觀自在','友乎師石可拜'];
 for(let j=0;j<poem.length;j++){
  let s=poem[j];for(let k=0;k<s.length/3;k++)sign(s.slice(3*k,3*k+3),darkX+.009,H(k?347:290),Z(331-22.89*j),.172,.562,lineColor,PI/2,true,'KaiTi',500)
 }
 sign('趙樸初',darkX+.011,H(309),Z(107),.136,.484,lineColor,PI/2,true,'KaiTi',500);
 // 花岗石圆柱在前，略高于白墙
 const buff=new T.MeshPhongMaterial({color:0xbaa18a,specular:0x31291e,shininess:9});
 buff.customProgramCacheKey=()=>'granite';
 buff.onBeforeCompile=function(sh,r){
  T.Material.prototype.onBeforeCompile.call(this,sh,r);sh.uniforms.grain={value:noise};sh.uniforms.lit=U;
  sh.vertexShader='varying vec2 polar;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n polar=uv;');
  sh.fragmentShader=nCode+'varying vec2 polar;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n vec2 coords=polar*vec2(178.,510.);diffuseColor.rgb*=.55+.69*ns(coords)+.21*fb(coords*.244);')
 };
 for(let [height,start] of [[2.211,g],[2.895,g+2.222]]){
  scenePut(new T.CylinderGeometry(.281,.281,height,72),buff,x+1.39,start+height*.5,Z(650))
 }
 scenePut(new T.CylinderGeometry(.277,.277,.014,72),new T.MeshLambertMaterial({color:0x66564d}),x+1.39,g+2.216,Z(650));
 scenePut(new T.CylinderGeometry(.288,.32,.067,72),buff,x+1.39,g+.033,Z(650));
 // 黄铜铭牌和低处的说明小牌
 const bronze=new T.MeshPhongMaterial({specular:0xffdf8d,shininess:34,emissive:0x473006});
 function plaque(a,b,c,d,F,main){
  panel(a,b,c,d,F,.087,0x775433,metal);
  panel(a+.74,b-.74,c+.85,d-.85,F+.013,.024,0xf5c764,bronze);
  panel(a+3,b-3,c+3,d-3,F+.023,.016,0xb67a28,bronze);
  panel(a+4,b-4,c+4,d-4,F+.03,.012,0xf5c44e,bronze);
  for(let x1 of [a+2,b-2])for(let y of [c+2,d-2])ell(F+.027,H(y),Z(x1),.011,.019,.019,0x82603d,metal);
  let mid=(a+b)/2;
  if(main){
   for(let j=0;j<2;j++)sign(j?'難行能行':'難學能學',F+.037,H(265+j*17),Z(mid),.918,.227,'#ac3321',PI/2,false,'KaiTi');
   sign('趙樸初',F+.038,H(301),Z(mid+12),.306,.104,'#72421c',PI/2,false,'KaiTi')
  }else{
   sign('拜石贊',F+.039,H(360),Z(mid),.287,.084,'#9a351d',PI/2,false,'KaiTi');
   for(let i=0;i<6;i++)panel(a+6,b-6-(i%3),365+i*5,366+i*5,F+.037,.008,0xc57736,bronze)
  }
 }
 for(let q of [686,747])panel(q,q+2,245,254,front-.032,.048,0x7e6855,metal);
 plaque(674,759,249,317,front+.037,true);plaque(55,91,352,405,darkX+.05,false);
 // 使用校训笔形分为三列，右到左 3 + 3 + 2，公开版以文字署名，不包含印章轮廓
 const cinnabar=new T.MeshPhongMaterial({color:0x9a332a,specular:0x39231e,shininess:8});
 const shadow=new T.MeshLambertMaterial({color:0x672821});
 function ink(glyph,u,v,k){
  const ref=inscriptions.motto[glyph];
  brush(ref,[front+.006,H(v)-.003,Z(u)+.002],shadow,k,k);
  brush(ref,[front+.008,H(v),Z(u)],cinnabar,k,k)
 }
 for(const [idx,u,v,size] of [[0,562,196,.00451],[1,562,229,.00499],[2,562,261,.00512],[3,530,197,.0045],[4,530,229,.00496],[5,530,261,.00518],[6,498,196,.00531],[7,498,230,.00477]])ink(idx,u,v,size);
 sign('趙樸初',front+.012,H(226),Z(447),.138,.576,'#81332a',PI/2,true,'KaiTi',500);
 // 背向教学区一侧的书写原稿没有近照，不虚构另一组题字
 clearBox('白石碑',x,z-1.08,.81,6.96,1.32,H(116));clearBox('青黑石碑',x+.76,Z(222),.59,4.3,g,H(223));
 clearBox('拜石圆柱',x+1.39,Z(650),.58,.58,g,g+5.117);
 shade(x+1.35,Z(650),1.29,1.24,1.339);shade(x+.65,Z(222),1.99,5.3,1.338)
}


// ── 东门 ──
function doorway(){
 let cherry=0x80413b;
 for(let j=0;j<3;j++){
 const x=157.74-.18*j,z=-19.86-j*2.54,h=13.2-j*1.61;
 box(x,h/2,z,3.24,h,2.19,cherry,tile);box(x-.19,(h-1.74)/2,z-1.21,3.16,h-1.74,.49,0x2b3941,glass);
 for(let k=0;k<10-j;k++)box(x+1.626,.41+1.23*k,z,.018,.026,2.19,0x512b25);
 box(x,h,z,3.26,.04,2.21,0xbb7f6a);
 }
 clearBox('东门红石墙',157.51,-22.45,3.94,7.42,0,13.25);
 schoolLettering();
 for(let i=0;i<3;i++)ground(160.64,-22.17,3.5-.45*i,7.45-.49*i,.21+i*.149,0x98918a,tile);
 box(160.64,.91,-22.56,2.68,1.14,3.74,0x555654,tile);
 box(160.64,2.08,-22.56,2.62,1.56,3.61,0x263441,glass);
 box(160.64,3.19,-22.56,3.06,.79,3.98,0x5d5652,tile);
 for(let a of [-1,1]){
 for(let q=-1;q<=1;q++)box(160.64+a*1.32,2.12,-22.56+q*1.79,.089,1.54,.089,ivory);
 box(160.64,2.1,-22.56+a*1.82,.08,1.55,.09,ivory)
 }
 for(let y of [1.43,2.57,2.77])box(160.64,y,-22.56,2.71,.082,3.76,ivory);
 for(let x0 of [159.8,161.87]){box(x0,3.69,-22.08,.28,.25,.32,0x191e24);box(x0,3.84,-22.04,.48,.23,.27,0x41454a)}
 for(let z0 of [-23.68,-22.56,-21.47])box(161.97,2.09,z0,.083,1.28,.064,ivory);
 for(let k=0;k<4;k++)box(161.993,.76+k*.163,-22.56,.046,.024,3.66,0x43413d);
 box(162.209,3.23,-21.24,.11,.61,1.05,0x136fc1);
 sign('628',162.285,3.24,-21.24,.924,.531,'#ffffff',PI/2,false,'Bahnschrift');
 box(159.41,3.04,-19.87,.118,.641,1.34,0x075ca2);sign('太湖中学',159.491,3.03,-19.87,1.18,.318,'#e3effb',PI/2,false,'Microsoft YaHei');
 for(let z0 of [-19.88,-22.33]){
 
 ground(162.91,z0,2.06,2.61,.51,0x8f7d67,tile)
 }
 box(159.51,2.11,-24.94,.136,3.61,.68,0xc39a6d,tile);
 sign('安徽省太湖中学教育集团',159.61,2.14,-24.94,.39,3.01,'#4c281b',PI/2,true);
 for(let j=0;j<3;j++){
 box(156.46,.67,-26.56-j*.79,1.21,1.29,.24,0x717b7a,metal);
 box(157.07,.98,-26.56-j*.79,.07,.173,.19,0x75caaa)
 }
 clearBox('人行通道',156.44,-27.39,1.44,1.99,0,1.34);
 for(let i=0;i<13;i++){
 let z=-43.03+.414*i;
 for(let a of [-1,1]){
 post(157.66+a*.242,.07,z,1.89,.042,alum);
 beam([157.66+a*.242,.27,z-.414],[157.66+a*.242,1.51,z+.414],.025,alum);
 beam([157.66+a*.242,.27,z+.414],[157.66+a*.242,1.51,z-.414],.025,alum);
 ell(157.66+a*.242,1.98,z,.139,.2,.14,0xe8bd6f,metal)
 }
 box(157.66,.18,z,.67,.19,.24,black);box(157.66,1.64,z,.58,.077,.16,alum)
 }
 box(157.66,.97,-37.6,.92,1.95,.52,0x787a74,metal);box(157.66,1.44,-37.32,.74,.69,.082,black);clearBox('伸缩门',157.66,-40.37,1,6.6,0,2.16);
 for(let k=0;k<3;k++){
  let z=-44-k*2.21;
  box(157.63,1.36,z,.91,2.92,.62,0x37363b,wall,[.4,0,0]);box(157.63,1.36,z-1.13,.91,2.92,.62,0x37363b,wall,[-.4,0,0]);
 }
 ground(159,-30.79,16.31,20.17,.078,0xc5b099,pave);
 for(let j=0;j<27;j++)box(163.5,.136,-36.79+j*.46,.31,.122,.45,j%2?0xe8bc48:0x302e2b);
 for(let j=0;j<19;j++)for(let a of [-1,1])ground(167.7+j*1.19,-30.15+a*7.47,.57,4.72,.064,0xf1eee6);
 for(let x of [168.73,190.21,161.97,153.89])for(let j=0;j<3;j++)ground(x,-45-j*4.19,.18,2.43,.057,ivory);
 yellowGrid(178.6,-30.31,22.91,10.23,.074);
 yellowGrid(162.2,-30.31,7.55,9.26,.105);
 for(let j=-27;j<29;j++){
 let z=j*5.85;if(z<-48||z>-19){
 box(158.1,1.18,z,.56,2.36,.65,0xba8051,tile);
 box(158.1,2.4,z,.74,.2,.82,ivory);
 box(158.1,.4,z+2.93,.4,.83,5.7,0xc5a881);
 for(let i=0;i<16;i++)post(158.11,.76,z+.25+i*.35,1.39,.023,steel);
 for(let y of [1,2.01])box(158.1,y,z+2.93,.073,.063,5.82,steel,metal)
 }}
 for(let z of [-66,-4,63,141]){
 post(166.31,.03,z,9.67,.11,steel);
 beam([166.31,9.65,z],[169.76,12,z],.092,steel);box(169.96,12,z,1.33,.19,.37,ivory)
 }
}

function monument(){
 const x=110.51,z=-26.81;
 ground(122.15,z,44.8,24.2,1.32,0xccc3b4,pave);
 for(let a of [-1,1])box(122.15,.68,z+a*11.91,44.9,1.31,.45,0xa49a85,tile);
 for(let a of [-1,1])for(let j=0;j<8;j++){
  let h=1.32-j*.153;
  box(122.15+a*(22.59+.4*j),h*.5,z,.42,h,24.21,0xaca493,pave)
 }
 for(let x0 of [101.18,141.62])ground(x0,z,.185,24.13,1.334,0x998e80);
 for(let a of [-1,1]){
  ground(122.1,z+a*10.72,44.1,.23,1.334,0x948876);
  for(let k=0;k<12;k++)ground(102.8+k*3.61,z+a*11.45,.56,.69,1.335,0x877564)
 }
 stela(x,z)
}
// 驻车的车壳沿车长取截面，每段按门槛、翼子板、腰线和弧形车顶分开收口。
const coupe=(()=>{
 const paint=new T.MeshPhongMaterial({shininess:52,specular:0x999998}),tyre=new T.CylinderGeometry(.339,.339,.226,28),rim=new T.CylinderGeometry(.212,.212,.236,22);
 const meshes={};
 function loft(name,rows,glassPart=false){
   let geo=new T.BufferGeometry(),p=[],index=[];
   const n=10;
   for(let i=0;i<rows.length;i++){
    let [x,y,b,w,l]=rows[i];
    for(let [z,f] of [[0,0],[-.84,.01],[-.963,.12],[-1,.59],[-.948,.94],[-.74,1],[0,1.03],[.74,1],[.948,.94],[1,.59],[.963,.12],[.84,.01]]){
     p.push(x,b+(y-b)*f,w*(z<0?-1:1)*Math.abs(z)*(1-l*f))
    }
    if(i)for(let j=0;j<12;j++){
     const a=(i-1)*12+j,c=(i-1)*12+(j+1)%12;
     index.push(a,c,a+12,c,c+12,a+12)
    }
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(index);geo.computeVertexNormals();meshes[name]=geo
 }
 loft('body',[[-2.31,.664,.578,.51,.01],[-2.27,.856,.409,.782,.04],[-2.05,.965,.313,.887,.026],[-1.6,1.02,.286,.91,.012],[-1.2,1.046,.272,.896,.036],[.13,.976,.267,.906,.031],[1.27,.921,.284,.906,.034],[1.78,.882,.304,.885,.045],[2.14,.748,.369,.831,.083],[2.296,.598,.432,.677,.12],[2.314,.552,.483,.376,.11]]);
 loft('cabin',[[-1.828,1.034,.95,.817,.11],[-1.25,1.368,.951,.83,.13],[-.944,1.486,.925,.837,.144],[-.55,1.53,.924,.846,.158],[.264,1.515,.912,.846,.148],[.438,1.47,.917,.831,.123],[1.33,.959,.891,.836,.059]]);
 loft('top',[[-1.259,1.387,1.317,.681,0],[-.967,1.514,1.412,.711,.026],[-.636,1.566,1.495,.72,.043],[.088,1.552,1.47,.72,.028],[.413,1.512,1.457,.713,.017],[.56,1.439,1.401,.682,.02]]);
 return {paint,tyre,rim,...meshes}
})();
function vehicle(x,z,col,angle=0,elev=0){
 const p=(u,h,v)=>[x+u*C(angle)+v*S(angle),h+elev,z-u*S(angle)+v*C(angle)];
 const f=(u,h,v,w,l,d,c,m=metal,r=0)=>inst(cubeG,m,...p(u,h,v),w,l,d,c,[0,angle,r,'YXZ'],true,63);
 const tint=new T.Color(col).multiplyScalar(.78);
 for(let [g,m,c] of [[coupe.body,coupe.paint,col],[coupe.cabin,glass,0x131e29],[coupe.top,coupe.paint,col]]){
  inst(g,m,x,elev,z,1,1,1,c,angle,true,63)
 }
 f(0,.315,0,3.88,.183,1.724,0x161919);
 for(let a of [-1,1]){
  beam(p(.422,1.47,a*.688),p(1.32,.928,a*.808),.048,col);
  beam(p(-1.69,1.033,a*.788),p(-.897,1.476,a*.707),.089,tint);
  beam(p(-.24,1.52,a*.722),p(-.294,.986,a*.824),.05,0x202325);
  f(-.146,1.012,.826*a,2.76,.032,.054,0xbabdc1,metal,-.039);
  f(-.086,.412,.891*a,2.08,.079,.048,tint);
  f(-2.24,.811,a*.548,.1,.127,.495,0x982219);
  f(-2.202,.85,a*.52,.121,.032,.39,0xef4c31);
  f(2.143,.728,a*.554,.106,.118,.4,0xbdc5c0);
  f(2.081,.773,a*.677,.21,.042,.18,0xdce6e7);
  f(.911,1.051,a*.859,.122,.04,.23,black);
  ell(...p(.871,1.097,a*.948),.239,.15,.178,tint,metal);
  for(let u of [-.946,.018])f(u,.888,.881*a,.187,.029,.034,0xb0b3b5);
  for(let q of [-1,1]){
   let u=1.437*q,v=.838*a,cy=.398;
   for(let [g,c,m] of [[coupe.tyre,0x141518,basic],[coupe.rim,0x55595b,metal]]){
    inst(g,m,...p(u,cy,v),1,1,1,c,[PI/2,angle,0,'YXZ'],true,64)
   }
   for(let k=0;k<5;k++)f(u,cy,.963*a,.389,.033,.019,0xb8babb,metal,k*PI*.2);
   inst(poleG,metal,...p(u,cy,.969*a),.097,.02,.097,0x8c8c89,[PI/2,angle,0,'YXZ'],false,65)
  }
 }
 f(2.274,.575,0,.072,.195,.871,0x222325);
 f(2.319,.556,0,.027,.123,.409,0x255194);
 f(-2.302,.643,0,.027,.134,.446,0x214e92);
 for(let i=0;i<4;i++)f(2.299,.501+i*.037,0,.031,.011,.839,0x696b6b);
 shade(x,z,angle?3.38:6.66,angle?6.66:3.38,.103+elev);shade(x,z,angle?2.67:6.16,angle?6.16:2.67,.102+elev)
}
function lamp(x,z,h=7.21,field=false){
 const c=field?ivory:0x36403e;
 post(x,0,z,.73,.182,c);post(x,.44,z,h-.42,.072,c);box(x,h,z,2.5,.11,.15,c);
 for(let a of [-1,1]){
 box(x+a*.72,h+.107,z,1.04,.135,.37,ivory,metal,[0,0,.18*a]);
 if(field)for(let i=0;i<2;i++)box(x+a*(.31+i*.65),h+.53,z,.52,.57,.25,ivory,metal,[-.26,0,0]);
 }
 clearBox('灯杆',x,z,.26,.26,0,h);clearBox('灯头',x,z,2.73,.6,h-.12,h+.91)
}
function board(x,z){
 const h0=1.085;
 for(let a of [-1,1])post(x,.13+h0,z+a*3,2.98,.115,0x274644);
 box(x,1.83+h0,z,.2,1.96,6.5,0x265557);
 box(x,3+h0,z,1.35,.18,6.94,0x284c49,metal);box(x,2.76+h0,z,.25,.55,6.59,0x275e60);
 sign('安徽省太湖中学　宣传栏',x+.145,2.67+h0,z,4.32,.42,'#fff4ca',PI/2,false,'Microsoft YaHei');
 for(let j=0;j<6;j++){
  let zz=z-2.55+j*1.02;
  box(x+.124,1.72+h0,zz,.059,1.48,.97,pick([0xf2e7c7,0xebebea,0xb8dcdf]));
  box(x+.167,2.27+h0,zz,.042,.21,.83,j%2?0x894034:0x2f5570);
  for(let k=0;k<7;k++)box(x+.177,2+h0-k*.13,zz,.025,.034,.75,0x8a8380)
 }
}
function plaza(){
 ground(0,-2,2000,2000,-.18,0x908979,road);
 ground(15,-1,295,368,0,0x777571,road);
 ground(65,-25,166,94,.03,0x494b49,road);
 ground(179,-18,31,502,.02,0x505355,road);
 for(let i=-22;i<22;i++)for(let a of [-1,1])ground(179+a*5,i*11,.124,6,.052,ivory);
 ground(105,-22,82,24,.068,0xb29e92,pave);ground(90,-36,20,43,.063,0xb4a496,pave);
 ground(152,-40,11,38,.046,0x474441,road);ground(40,-45,203,8.5,.036,0x484747,road);
 for(let i=0;i<10;i++)ground(150,-55.6+i*5,.14,2.7,.071,ivory);
 for(let k of [-1,1]){
 box(126.36,.84,-26.81+5.18*k,21.81,1.62,.47,0xb5aa8f,tile);
 box(126.36+10.69*k,.84,-26.81,.47,1.62,9.91,0xb5aa8f,tile);
 ground(126.36,-26.81+5.18*k,21.81,.52,1.69,0xd7cab6,tile);
 ground(126.36+10.69*k,-26.81,.52,9.91,1.69,0xd7cab6,tile)
 }
 clearBox('拜石广场台阶',122.15,-26.81,50.9,24.21,0,1.32);clearBox('池壁',126.36,-26.81,21.92,10.86,1.32,1.69)
 for(let i=0;i<11;i++)ground(61-i*7.26,-43,4.12,.136,.071,ivory);
 for(let j=0;j<11;j++){
 let z=-54+j*3.04+(j>=5?32:0);ground(155,z,5.17,.091,.08,ivory);
 if(j%3!==1)vehicle(154.8,z+1.53,pick([0xe1e4e0,0xf2f3ed,0x415257,0xb8bab6,0x213343]))
 }
 for(let i=0;i<13;i++){
 let x=81+i*3.1;ground(x,-57,.081,5.33,.084,ivory);
 if(i%3!==0)vehicle(x+1.56,-57,pick([0xe7e5de,0xf2f3ed,0x364449,0x456a77]),PI/2)
 }
 doorway();monument();for(let [x,z] of [[115,-39.9],[112,-11.35],[143,-12],[128,-48],[58,-40],[25,-39],[-5,-38]])lamp(x,z);
 board(79.4,-38);board(79.4,-13.2)
}


// ── 入口近景 ──
function entranceClose(){
 // 东门挡车石、花坛、两轮车按近照位置建模
 for(let s of [-1,1])for(let j=0;j<7;j++){
  const x=165.71,z=-30.59+s*(5.26+j*.94);
  post(x,.026,z,.136,.245,0x918779,weather);
  post(x,.141,z,.104,.166,0x99958d,tile);
  inst(ballG,tile,x,.452,z,.613,.614,.613,0xa9a296,0,true,58);
  shade(x,z,1.04,1.03,s===1&&j<6?.084:.044)
 }
 box(162.95,.286,-20.86,2.37,.598,5.32,0x94837b,tile);
 for(let k=-5;k<=5;k++)box(164.144,.32,-20.86+.463*k,.027,.544,.016,0x6d625c);
 for(let i=0;i<13;i++)shrubSpray(163.61,.833,-18.49-i*.388,1.24,.681,1.01,0x492d33);
 const scooter=(x,z,c,theta,mini=false)=>{
  const m=mini?.795:1;
  const pt=(u,y,v)=>[x+m*(u*C(theta)+v*S(theta)),.08+y*m,z+m*(-u*S(theta)+v*C(theta))];
  const f=(u,y,v,w,h,d,color,mat=metal,roll=0)=>box(...pt(u,y,v),w*m,h*m,d*m,color,mat,[0,theta,roll,'YXZ']);
  const axle=(u,y,v,r,l,color)=>inst(poleG,metal,...pt(u,y,v),r*m,l*m,r*m,color,[PI/2,theta,0,'YXZ'],true,53);
  const tube=(a,b,r,col=0x202124)=>beam(pt(...a),pt(...b),r*m,col);
  const oval=(u,y,v,w,h,d,color)=>inst(ballG,metal,...pt(u,y,v),w*m,h*m,d*m,color,theta,true,57);
  for(let a of [-1,1]){
   const u=.591*a;
   axle(u,.223,0,.449,.125,0x1a1a1b);
   axle(u,.223,0,.293,.143,0x888776);
   axle(u,.223,0,.16,.171,0x2c2c28);
   for(let s of [-1,1])tube([u,.221,.095*s],[a>0?.46:-.213,.58,.103*s],.018,steel);
   tube([.43,1.079,.199*a],[.457,1.291,.293*a],.012);
   oval(.467,1.31,.311*a,.064,.113,.147,0xaeb4b0);
  }
  tube([.573,.239,0],[.394,1.118,0],.057);
  tube([.42,1.09,-.324],[.42,1.09,.324],.036,0x29272a);
  tube([-.31,.47,0],[-.32,.79,0],.045,0x212224);
  f(-.02,.241,0,.928,.083,.394,0x323032);
  f(-.28,.337,0,.369,.161,.331,c);
  if(!mini){
   oval(.496,.722,0,.29,.711,.546,c);
   oval(.493,1.024,0,.217,.209,.422,c);
   oval(.592,1.023,0,.065,.16,.231,0xddd8c7);
   oval(-.423,.593,0,.873,.332,.476,c);
   oval(-.628,.531,0,.552,.287,.376,c);
   f(-.84,.625,0,.048,.124,.264,0xab2528);
   f(-.847,.468,0,.036,.123,.215,0x3b745d);
   oval(.634,.451,0,.398,.104,.181,c)
  } else {
   f(-.232,.52,0,.402,.425,.286,c);
   tube([.377,.286,0],[.474,1.022,0],.043,c);
   f(.632,.827,0,.259,.224,.35,0x282927);
   for(let k=0;k<5;k++)f(.632,.74+k*.047,0,.279,.013,.37,0x828279)
  }
  oval(-.36,.777,0,mini?.41:.839,.156,.426,0x212123);
  tube([-.114,.252,-.143],[-.251,.017,-.305],.018);
  shade(x,z,1.95,1.03,.095)
 };
 scooter(164.72,-22.64,0xa58cac,2.85);
 scooter(164.94,-19.63,0x7e9e45,1.271,true);
 for(let i=0;i<3;i++){
  let z=-26.56-.79*i;
  const led= i===2?0xe52e26:0x35eb7b;
  box(157.107,.815,z,.026,.733,.196,0x16252a,metal);
  box(157.143,1.271,z,.041,.042,.194,led,metal);
  inst(poleG,new T.MeshBasicMaterial({color:led}),157.139,.931,z,.119,.041,.119,0xffffff,[0,0,1.571],false,56)
 }
 for(let i=0;i<3;i++){
  const x=157.74-.18*i,z=-19.86-i*2.54,h=13.2-i*1.61;
  for(let k=0;k<2;k++)box(x+1.643,h*.5,z-.366+k*.735,.016,h-.01,.014,0x5f3c3b);
  for(let j=0;j<10-i;j++)box(x,.42+j*1.226,z+1.109,3.25,.021,.018,0x533636)
 }
 for(let j=0;j<4;j++){
  const x=166.31+j*.414;
  const dl=z=>[x,15.83+j*.47-.00267*(z+66.)*(-4.-z),z];
  for(let i=0;i<22;i++)beam(dl(-66+i*62/22),dl(-66+(i+1)*62/22),.013,0x42433e)
 }
 for(let z of [-66,-4]){
  post(166.57,.07,z,17.41,.103,0x8f8b83,weather);
  box(166.78,15.61,z,3.41,.117,.13,steel,metal);
  box(166.78,17.06,z,3.41,.117,.13,steel,metal)
 }
}


// ── 实景补建 ──
function yellowGrid(x,z,w,d,y){
 const map=tex(1024,512,(g,W,H)=>{
 g.strokeStyle='#ecc144';g.lineWidth=10;g.strokeRect(6,6,W-12,H-12);
 g.lineWidth=5;
 for(let k=-10;k<12;k++)for(let a of [-1,1]){g.beginPath();g.moveTo(k*124,0);g.lineTo(k*124+H*a,H);g.stroke()}
 });
 flat(x,y,z,w,d,map,0,-PI/2,new T.MeshLambertMaterial({map,alphaTest:.45,side:T.DoubleSide}))
}
function actualGate(){
 for(let z0 of [-19.88,-22.33])gardenTree(162.98,z0,2.56,1.18);
 for(let a of [-1,1])for(let k=0;k<3;k++)box(93.15+a*6.65,21.03+.47*k,-63.02,4.56,.11,.33,0xddd9cd);
 for(let j=0;j<12;j++)box(93.15,8.11+j*.892,-63.73,8.49,.056,.098,0x2c383e);
 for(let j=0;j<7;j++)box(89.24+j*1.31,13.09,-63.726,.05,9.98,.081,0x2c383e);
 for(let r of [-1,1]){
  box(94.16+r*8.41,26.92,-74.49,2.7,.48,18.86,0xb1afa5);
  box(94.16+r*8.41,24.78,-68.23,.44,4.43,.42,ivory)
 }
 box(94.16,26.97,-65.02,19.51,.51,.44,0xd0cebf);
 for(let j=0;j<12;j++)box(85.77+j*1.53,26.99,-67.41,.22,.31,4.65,0xb3b0a5);
 
 // 操场侧旗杆的位置由白棚后长阶的中间平台确定。
 
 
 box(157.03,1.41,-42.04,3.51,2.84,10.74,0x6e3a30,tile);
 box(157.03,2.92,-42.04,3.92,.24,11.33,0x393637);
 for(let i=0;i<6;i++){
  let z=-37.97-i*1.71;
  box(158.8,1.73,z,.08,1.56,1.62,0x394c53,glass);post(157.3,3,z,2.22,.027,alum);
  let A=[],B=[];
  function nl(k,j){return [157.31+k*1.26,5.19-j*.78-.145*k+.046*S(8*k+2.34*i+j),z+.24*S(5*k+i+j*.3)*k]}
  for(let k=0;k<10;k++){
  let r=k*.1;
  face(A,B,nl(r,0),nl(r+.1,0),nl(r,1),0xe22f24);face(A,B,nl(r+.1,0),nl(r+.1,1),nl(r,1),0xce2a21)
  }tri(A,B)
 }
 for(let j=0;j<14;j++){
 let x=158,z=-37.01+j*.21;
 for(let a of [-1,1]){
  post(x+.27*a,.05,z,1.68,.029,steel);beam([x+.27*a,.17,z-.24],[x+.27*a,1.48,z+.24],.025,alum);
  beam([x+.27*a,.17,z+.24],[x+.27*a,1.48,z-.24],.025,alum)
 }
 }
 box(158,.93,-33.91,.74,1.84,.48,0xa8a6a1,metal);
 for(let a of [-1,1]){
 let z=-26.81+a*18.39;
 ground(132,z,24.9,11.13,.1,0x789344,grass);
 for(let i=0;i<15;i++){
 let x=120+i*1.64;
 const p=z+2.47*S(i*.29);
 for(let k=0;k<3;k++)inst(newShrub,grass,x,.66,p+k*.76,2.42,1.37,1.94,k===2?0x89a04c:0x713a36,.012,true,44)
 }
 for(let i of [0,1,2]){
 gardenTree(134.68-12*i,z+a*2.42,a<0?(i===2?5.31:7.68):12.36,a<0?2.87:3.82);
 }
 hedgeCycle(a);
 }
 function hedgeCycle(a){
 let z=-26.81+15.9*a;
 for(let i=0;i<18;i++){
 let u=i*1.23;
 ground(145.68,z+(u-8.2)*a,2.79,.074,.111,0xe9e6de);
 if(i<3||i>11)continue;
 let z0=z+(u-7.61)*a;
 for(let v of [-.51,.51]){
 inst(poleG,metal,145.68+v,.359,z0,.55,.099,.55,0x202327,[PI/2,0,0]);
 }
 box(145.64,.722,z0,1.25,.31,.41,pick([0x92abb3,0x425a67,0x802d28]));
 box(145.59,.96,z0,.77,.19,.37,0x29292c);
 post(146.28,.67,z0,.56,.036,black);
 box(146.28,1.26,z0,.117,.073,.66,black)
 }
 }
 // 拜石广场西侧台阶及担架式灯杆
 for(let i=0;i<7;i++)box(96.41-i*.35,(.18+.137*i)*.5,-26.81,.36,.18+.137*i,30.4,0x9b9b95,pave);
 box(84.61,.56,-26.81,19.31,1.011,34.32,0x98938e,weather);
 ground(84.61,-26.81,19.32,34.33,1.085,0x827f7c,road);
 for(let i=0;i<8;i++)ground(90.2,-38.37+i*3.28,4.74,.121,1.124,ivory);
 for(let a of [-1,1])for(let j=0;j<9;j++){
 let z=-26.8+a*(14.73+S(j*.58)*2.67);
 gardenTree(102+j*4.7,z,1.63,1.24)
 }
}
function actualFront(){
 // 勤学楼在球顶正下方
 box(93.15,9.94,-64.44,8.48,18.97,1.13,0x102333,glass);
 for(let j=0;j<5;j++)for(let k=0;k<5;k++){
  box(89.71+1.72*k,2.15+j*3.83,-63.83,1.656,3.77,.15,pick([0x17222e,0x0d2231,0x182e46]),glass)
 }
 for(let a of [-1,1]){
  let x=93.15+a*6.64;
  box(x,10.08,-64.2,4.95,20.18,1.92,0xae5542,brick);
  for(let j=0;j<5;j++){
   win(x,2.11+3.77*j,-63.24,j===0||j===4?2.39:1.52,1.82,1,2,ivory);
   box(x,j*3.77+.18,-63.16,4.96,.14,.22,ivory)
  }
  box(93.15+6.76*a,21.48,-64.12,4.64,3.16,2.11,ivory)
 }
 sign('勤学楼',93.25,14.03,-63.68,2.01,6.11,'#fcd484',0,true);
 box(93.15,4.43,-62.51,9.28,.42,3.06,0xe9e6df);
 for(let k=0;k<6;k++)box(89.53+k*1.45,4.73,-62.62,.114,.37,2.89,steel);
 win(93.15,2.41,-63.62,5.81,3.41,1,6,alum);
 for(let j=0;j<10;j++)for(let k=0;k<5;k++)AC(10+j*7.82,k*3.77+3.27,-60.69,1);
 // 实验楼与庆同楼相对
 let x=144;
 box(x,11.41,22.55,18.23,22.77,2.16,0xb16153);
 box(x,9.46,21.39,9.91,11.7,.26,0x25516b,glass);
 for(let i=-3;i<=3;i++)box(x+i*1.56,9.57,21.16,.142,11.9,.33,ivory);
 for(let i=0;i<5;i++)box(x,5+i*2.12,21.16,10,.138,.33,ivory);
 box(x,3.16,20.21,6.78,6.41,2.77,0x7f413a,tile);win(x,2.38,18.83,4.61,3.97,-1,4,0x46291e);
 sign('实验楼',151.27,12.3,21.39,1.72,6.16,'#ffdc84',PI,true)
}


// ── 南门 ──
function southApproach(){
 for(let i=0;i<35;i++)for(let k of [0,1]){
 let x=-4-i*.327,y=k?(x> -9?3.65+(x+3.47)*.344:1.84):4.19;
 plantCluster(x,y,k?-82.39:-75.02,.56,.32,pick([0x73303c,0x552631,0x473331,0x374531]),7)
 }
 // 门外道路和近邻只细化一镜内掠过的立面
 ground(-12,191.12,395,16.31,.016,0x515352,road);
 for(let z of [184.11,191.12,198.69]){
  for(let j=0;j<29;j++)ground(j*9-141,z,5.4,.163,.064,z===191.12?0xceab55:0xddd6bc)
 }
 for(let j=0;j<11;j++)ground(-26.23,184.1+j*1.42,5.44,.61,.093,0xd1cbbd);
 for(let j=0;j<2;j++){
  let a=j*2-1;
  for(let k=0;k<19;k++){
   let x=-28.22+a*(10.07+k*5.8);
   box(x,.49,174.31,.65,.94,.51,0xc89b77);
   box(x+a*2.91,.34,174.31,5.77,.69,.38,0x9c8f81);
   box(x,1.26,174.31,.47,2.33,.41,0xc49b7d);
   for(let p=0;p<12;p++)box(x+a*(p+.5)*.48,1.49,174.31,.054,1.56,.054,0x484a46);
   for(let y of [1.94,2.19])box(x+a*2.91,y,174.31,5.73,.064,.075,0x444e48);
   if(k%2===0&&k<14)gardenTree(x,170.7,R(6.34,10.64),R(2.84,4.06))
  }
 }
 for(let q of [-3.44,3.44]){
  post(-28.2+q,0,174.62,1.46,.121,0x455e63);
  box(-28.2+q,1.15,174.59,.41,.48,.34,0x30413e)
 }
 for(let j=0;j<6;j++)vehicle(-47-10.1*j,181.2,pick([0xe0e2de,0xd2c6ae,0x474f52,0x434345,0x272c38]));
 for(let x=-115;x<55;x+=22){
  for(let q=0;q<4;q++){
    let xx=x-7.93+q*5.33;
    win(xx,1.73,201.48,4.75,3.09,-1,5,steel);
    box(xx,3.49,200.99,5.2,.71,1.14,pick([0x924429,0x155657,0x89382b,0x8d6657]));
    box(xx,3.12,200.34,5.19,.07,1.44,0x93523b,wall,[-.185,0,0]);
    for(let i=0;i<2;i++){
     win(xx,5.01+i*3.2,201.43,3.38,1.6,-1,3,alum);
     box(xx,4.14+i*3.22,201,5.22,.22,1.32,0xc8bcb1);AC(xx-2.07,4.86+i*3.2,201.07,-1)
    }
  }
  gardenTree(x,199.85,R(6,8.4),2.55)
 }
 for(let x of [-93,-56,-14,23]){
  post(x,.1,182.75,9.4,.114,alum);
  beam([x,8.4,182.75],[x,9.52,185.47],.072,alum);box(x,9.49,185.48,.51,.143,1.64,ivory)
 }
 for(let a of [-1,1])ground(-28.1+a*13.7,167,14.32,14.6,.149,0x889341,grass);
 for(let k=0;k<345;k++){
 let z=R(34,152),x=-23.42+R(-3.11,3.11);
 inst(planeG,basic,x,.153,z,R(.016,.052),R(.044,.088),1,pick([0xbaa151,0x95813b,0x78612d]),[-1.57,0,R(0,6)],false,43)
 }
}
