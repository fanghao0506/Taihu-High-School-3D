'use strict';

// ── 运动场 ──
function athletics(){
 const ox=-73.3,oz=-12.5;
 const surface=tex(4096,8192,(g,w,h)=>{
  g.translate(w/2,h/2);g.scale(w/100,h/200);g.lineWidth=.071;
  const arc=(x,y,r,a=0,b=tau)=>{g.beginPath();g.arc(x,y,r,a,b);g.stroke()};
  const line=(x,y,x1,y1)=>{g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.stroke()};
  const oval=r=>{g.beginPath();g.arc(0,-42.195,r,PI,tau);g.arc(0,42.195,r,0,PI);g.closePath()};
  g.fillStyle='#818255';g.fillRect(-50,-100,100,200);
  oval(47.55);g.fillStyle='#ae402d';g.fill();
  g.strokeStyle='#ffe1bb';
  for(let i=0;i<=8;i++){
   let r=36.5+i*1.22;oval(r);g.stroke();
   if(i<8){line(r,-39.7,r+1.22,-39.7);line(r,40,r+1.22,40);
   g.save();g.translate(r+.61,-38.65);g.rotate(PI);g.font='bold 1.26px Arial';g.textAlign='center';g.fillStyle='#fff2dc';g.fillText(String(i+1),0,.32);g.restore();
   for(let z0 of [-24,-12,0,12,24])line(r,z0,r+.29,z0);
   let a=i*.166;line(r*C(a),42.195+r*S(a),(r+1.22)*C(a),42.195+(r+1.22)*S(a))
   }
  }
  for(let a of [-1,1]){
   g.fillStyle='#819057';g.beginPath();g.moveTo(-16.3,a*61.59);g.lineTo(16.3,a*61.59);g.lineTo(7.22,a*73.74);g.lineTo(-10.1,a*69.81);g.fill();
  }
  for(let i=0;i<20;i++){
   g.fillStyle=i%2?'#455f39':'#72824a';g.fillRect(-35,-55.5+i*5.55,70,5.56);
  }
  g.lineWidth=.128;g.strokeStyle='#fff7e3';g.strokeRect(-33.5,-52.5,67,105);arc(0,0,9.15);arc(0,0,.17);line(-33.5,0,33.5,0);
  for(let a of [-1,1]){
   g.strokeRect(-20.16,52.5*a,40.32,-16.5*a);g.strokeRect(-9.16,52.5*a,18.32,-5.5*a);arc(0,41.5*a,.146);
   let phi=a<0?0:PI;arc(0,41.5*a,9.15,phi+.646,phi+PI-.646);
  }
  g.fillStyle='rgba(82,39,12,.068)';
  for(let i=0;i<22000;i++)g.fillRect(R(-50,50),R(-99,99),R(.016,.115),R(.018,.128))
 });
 const mat=stone('grass',{map:surface});flat(ox,.061,oz,100,200,surface,0,-PI/2,mat);
 for(let a of [-1,1]){
 const z=oz+a*52.5;
 for(let b of [-1,1]){
  post(ox+3.66*b,.061,z,2.47,.061,ivory);
  beam([ox+3.66*b,2.5,z],[ox+3.66*b,.09,z+a*1.93],.038,ivory)
 }
 beam([ox-3.69,2.49,z],[ox+3.69,2.49,z],.063,ivory);beam([ox-3.69,.12,z+a*1.93],[ox+3.69,.12,z+a*1.93],.038,ivory);
 const mesh=tex(1024,512,(g,w,h)=>{g.strokeStyle='rgba(245,245,220,.8)';g.lineWidth=1.28;g.beginPath();for(let k=0;k<=48;k++){g.moveTo(k*w/48,0);g.lineTo(k*w/48,h);if(k%2===0){g.moveTo(0,h*k/48);g.lineTo(w,h*k/48)}}g.stroke()});
 flat(ox,1.29,z+a*.953,7.33,3.09,mesh,0,-a*.675);clearBox('球门',ox,z+a*.96,7.51,2,0,2.55)
 }
 for(let x of [-121.69,-24.6])for(let z of [-54,-31,17,42])lamp(x===-24.6&&z===17?-25.93:z>0?-27.37:x,z,11.4,true);
 canopy();courts();
 ground(-125.38,-11,1.44,211,.11,0x8a7266);
 box(-125.54,1.58,-11,.32,3.09,183,ivory);
 for(let i=0;i<10;i++){
  box(-125.34,.46,-93.2+18.1*i,.18,.76,17.91,0x83b4ad);
  if(i%2===1)sign(['','团结　拼搏','','超越自我','','强健体魄','','健康成长','','追逐梦想'][i],-125.33,1.82,-93.2+i*18.1,7.31,1.23,'#9e3325',PI/2,false,'Microsoft YaHei')
 }
}
let clippedLeaves;
function passageLeaves(){
 if(clippedLeaves)return clippedLeaves;
 const z=-9;
 // 圆剪灌木单独使用短叶贴片。早于 gardens() 生成，用局部种子隔离绿化分布。
 const leaves=new T.MeshLambertMaterial({side:T.DoubleSide,alphaTest:.32});
 specimen(-14.26,z,()=>{
  leaves.map=tex(384,384,g=>{
   for(let j=0;j<450;j++){
    const a=R(0,tau),r=167*Math.sqrt(rnd()),br=R(119,254);
    g.beginPath();
    g.ellipse(192+C(a)*r,192+S(a)*r,R(11,23),R(4,9),a+R(-1.07,1.07),0,tau);
    g.fillStyle='rgb('+Math.floor(br*.89)+','+Math.floor(br)+','+Math.floor(br*.76)+')';g.fill();
   }
  })
 });
 leafFeel(leaves);
 return clippedLeaves=leaves
}
function canopy(){
 // 从西向东看，先是白棚下的低平台，再由两跑通宽石梯升至楼前。
 // 正面图按两侧 10 组花台和中间旗杆定比例。踏步数、墙后厚度及高程为估算。
 const z=-9,apron=.614,stair=-14.96,run=.32,rise=.155,gap=1.56;
 const leaves=passageLeaves();
 const start=k=>stair+k*run+(k>=25?gap:0);
 const level=k=>apron+k*rise,top=level(50),end=start(50),depth=17.55-end;
 const beige=0xd0c7b7,pipe=0xf3f1e9;
 const block=(x0,x1,bot,y0,zc,width,c,m=wall)=>box((x0+x1)*.5,(bot+y0)*.5,zc,x1-x0,y0-bot,width,c,m);
 // 跑道边缘外三道浅踏步，台口和排水沟
 for(let i=0;i<3;i++){
  const a=-25.69+.35*i,h=.252+i*.181;
  block(a,a+.35,.041,h,z,22.03,0xb4ac9e,pave);
  block(a-.011,a+.061,h-.053,h+.002,z,22.06,0xc7beb1,weather)
 }
 block(-24.64,stair,0,apron,z,22.04,beige,pave);
 for(let a of [-1,1]){
  const edge=z+10.69*a;
  block(-24.53,stair,.59,.628,edge,.144,0x685e55,metal);
  for(let i=0;i<80;i++)box(-24.43+.119*i,.633,edge,.028,.014,.145,0x948877,metal)
 }
 // 水磨石踏步从台口直达上方平台，不设看台座椅。
 for(let k=0;k<50;k++){
  const x=start(k),y=level(k+1),len=run+(k===24?gap:0);
  block(x,x+len,.021,y-.046,z,13.38,k%3===1?0x9a9389:0x9e968a,pave);
  block(x-.021,x+len-.001,y-.047,y,z,13.42,k%4===1?0xb4ada0:0xbab3a4,weather);
  for(let a of [-1,1]){
   const joint=z+a*2.399;
   box(x+len*.5-.012,y+.0025,joint,len+.015,.006,.019,0x76695b);
   box(x-.002,y-rise*.5,joint,.012,rise-.047,.019,0x62574b)
  }
 }
 block(end,17.57,.02,top,z,16.97,0xb4aa96,pave);
 for(let k=0;k<50;k++)clearBox('踏步',.5*(start(k)+start(k+1)),z,start(k+1)-start(k),13.42,0,level(k+1));
 clearBox('长阶上平台',.5*(end+17.55),z,depth,16.97,0,top);
 // 旗杆只落在两跑之间的平台上。
 const pole=stair+25*run+gap*.5;
 for(const [r,h] of [[.28,.078],[.176,.18],[.117,.27]])post(pole,level(25),z,h,r,steel);
 beam([pole,level(25)+.25,z],[pole,17.8,z],.073,0xd8d7cf,metal,2);
 ell(pole,17.8,z,.142,.148,.142,0xd5c9ad,metal);
 for(const side of [-1,1]){
  const p=z+side*7.56;
  // 砖包花台与其蓝灰色腰线。两跑在旗杆处均有一级平台。
  for(let i=0;i<10;i++){
   const x0=start(i*5),x1=start((i+1)*5),y=level((i+1)*5)+.45;
   block(x0,x1,.051,y,p,1.766,0xe6e0d5,cladding);
   block(x0-.009,x1-.016,y-.314,y-.193,p,1.799,0x56687b,cladding);
   block(x0-.036,x1-.038,y-.057,y+.044,p,1.854,0xf1ece2,weather);
   const xc=x0+.82;
   block(xc-.71,xc+.71,y+.029,y+.062,p,1.46,0x514736,grass);
   // 圆剪绿篱由暗色内冠和细小的叶丛构成
   const c=[0x375230,0x354e2d,0x415836,0x3c5329][(i+(side>0?2:0))%4];
   ell(xc,y+.052,p,1.46,1.45,1.46,new T.Color(c).multiplyScalar(.61),grass);
   specimen(xc,p,()=>{
    for(let j=0;j<77;j++){
     const t=(j+.5)/77,r=Math.sqrt(1-t*t),a=2.39996*j+i+R(-.084,.084),u=C(a)*r,v=S(a)*r;
     const f=new T.Color(c).multiplyScalar(R(1.22,2.42)*(1+.25*t)),l=R(.356,.534);
     const q=quat.setFromUnitVectors(Z,V(u+R(-.24,.24),t+.15,v+R(-.24,.24)).normalize());
     const radius=R(.754,.82);
     inst(planeG,leaves,xc+radius*u,y+.094+radius*t,p+radius*v,l,l,1,f,q,true,51)
    }
   })
  }
  // 上平台通道边缘的压顶和矮护栏
  const zz=z+side*8.24;
  block(end+.08,17.49,top,top+.267,zz,.431,0xd9d0c3,cladding);
  for(let i=0;i<11;i++)post(end+.23+i*1.437,top+.26,zz,.886,.039,steel);
  for(let dy of [.52,.79,1.12])beam([end+.14,top+dy,zz],[17.43,top+dy,zz],.033,alum)
 }
 // 上端红砖楼西面，退入门厅和挑出的楼面。其背面遮挡处只做体量。
 specimen(17.55,z,()=>{
  const X=17.55;
  block(X,27.54,0,18.61,z,16.85,0xb85f4c,brick);
  clearBox('长阶尽头红楼',22.54,z,10.02,16.89,0,19.77);
  for(let j=0;j<3;j++){
   let h=top+1.61+3.42*j;
   for(let a of [-1,1]){
    let z1=z+a*5.94;
    block(X-.68,X+.04,h-1.61,h+1.73,z1,4.924,0xb76a54,brick);
    win(X-.68,h+.04,z1,2.25,1.88,-1,3,ivory,true);
    block(X-1.59,X-.55,h-1.49,h-1.31,z1,3.32,0xe5dbcb);
    block(X-.71,X-.5,h+1.52,h+1.637,z1,4.96,0xd6c9b5,cladding)
   }
   block(X-2.44,X+.04,h+1.49,h+1.777,z,7.31,0xe8e0d7,cladding);
   win(X-.01,h-.11,z,5.91,j?2.16:2.93,-1,6,alum,true);
   // 雨檐下的铝合金门扇、压边、灯具与挑廊栏杆
   const eave=h+1.49;
   box(X-2.413,eave+.026,z,.113,.069,7.325,0xbebdb4,metal);
   box(X-2.411,eave-.012,z,.055,.031,7.309,0x55504b,metal);
   for(let k of [-1,0,1]){
    box(X-1.42,eave-.036,z+2.24*k,.43,.083,1.074,0x746e62,metal);
    box(X-1.42,eave-.09,z+2.24*k,.367,.038,.976,0xe7dfcc,plaster)
   }
   for(let a of [-1,1]){
    if(j===0){
     box(X-.222,top+1.42,z+1.02*a,.085,2.79,.121,0xb0b4b1,metal);
     box(X-.206,top+.057,z+.45*a,.094,.116,1.009,0x736f66,metal);
     beam([X-.307,top+.81,z+.143*a],[X-.307,top+1.51,z+.143*a],.019,alum);
     for(let dy of [.91,1.41])box(X-.24,top+dy,z+.143*a,.163,.037,.041,alum,metal);
     box(X-2.15,top+.304,z+3.37*a,.508,.609,.495,0xa49e94,weather);
     box(X-2.13,top+.304,z+1.46*a,.379,.609,.398,0xa49e94,weather)
    }else{
     for(let k=0;k<8;k++)post(X-2.27,h-.43,z+a*(k+.5)*.423,.325,.017,steel);
     box(X-2.27,h-.111,z+a*1.617,.061,.056,3.264,0xc1b9aa,metal)
    }
    post(X-.715,h-1.62,z+7.69*a,3.416,.063,0xb4afa5,plaster);
    for(let y of [h-1.14,h+.96])post(X-.715,y,z+7.69*a,.084,.073,0x6a655f,metal)
   }
   for(let r of [-1,1]){
    box(X-2.15,h,z+3.37*r,.44,3.276,.45,ivory,cladding);
    box(X-2.13,h,z+1.46*r,.319,3.276,.34,0xe8e5d8,cladding)
   }
   if(j>0){
    box(X-2.21,h-1.03,z,.22,1.05,6.77,0xb56d57,brick);
    box(X-2.225,h-.48,z,.35,.115,6.82,0xddd8cc,weather)
   }
  }
  roof(X+4.995,z,9.99,16.85,18.61,0xd3cabc,.79);
  block(X+1,X+6.37,18.58,20.48,z,4.56,0x9e5646,brick);
  block(X-.51,X+6.54,20.41,20.65,z,4.85,0xbcb0a4,weather);
  for(let a of [-1,1]){
   box(X-.25,19.62,z+a*1.994,.29,1.78,.29,ivory,cladding);
   for(let j=0;j<3;j++)for(let i=0;i<2;i++)win(20.11+i*4.72,top+1.6+3.41*j,z+a*8.425,2.65,1.79,a,3,alum)
  }
 });
 // 同一张张拉膜，边索按航拍中的内收轮廓，前后弓在正视时保留高差。
 const pos=[],index=[],cols=72,rows=40;
 function roofPoint(u,v,lower=0){
  const cross=S(PI*u),length=S(PI*v),arc=Math.pow(Math.max(0,cross),.782);
  const half=11.32-.64*v-2.68*length;
  const px=-24.98+9.9*v+(.99*v-.81)*arc;
  const py=3.24+6.72*arc+length*(5.84-5.03*arc)-.15*v;
  return [px,py-lower,z+half*C(PI*u)]
 }
 for(let i=0;i<=rows;i++){
  for(let j=0;j<=cols;j++){
   pos.push(...roofPoint(j/cols,i/rows));
   const a=i*(cols+1)+j,b=a+cols+1;
   if(i<rows&&j<cols)index.push(a,a+1,b,a+1,b+1,b)
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(index);geo.computeVertexNormals();
 scenePut(geo,new T.MeshPhongMaterial({color:0xfaf9f2,specular:0x515862,emissive:0x49433c,shininess:17,side:T.DoubleSide}));
 // 内侧弦杆、展开的扇形支座、三角形钢腹杆和薄膜下的拉线
 for(const edge of [0,1]){
  const footX=edge?-15.08:-24.98;
  for(const a of [-1,1]){
   const zz=z+a*(11.32-.64*edge);
   block(footX-.39,footX+.39,.008,.734,zz,.833,0x928f88,weather);
   block(footX-.29,footX+.29,.73,.808,zz,.63,0xbdb9ac,metal);
   post(footX,.795,zz,2.466,.115,pipe);
   for(const [u,v] of [[.115,0],[.043,.125],[0,.184]]){
    const p=roofPoint(a===1?u:1-u,edge?1-v:v,.087);
    beam([footX,1.003,zz],p,.074,pipe)
   }
   for(const y of [.89,2.94,3.21])post(footX,y,zz,.065,.159,0xdddcd6);
   for(const x1 of [-.208,.208])for(const z1 of [-.203,.203])post(footX+x1,.802,zz+z1,.056,.033,0x77796f)
  }
  for(let j=0;j<cols;j++){
   const u=j/cols,q=(j+1)/cols;
   beam(roofPoint(u,edge,.04),roofPoint(q,edge,.04),.081,pipe);
   beam(roofPoint(u,edge,.262),roofPoint(q,edge,.262),.044,0xdddcd6);
   if(j%2===0)beam(roofPoint(u,edge,.058),roofPoint((j+2)/cols,edge,.257),.025,pipe)
  }
  for(let i=0;i<rows;i++){
   const v=i/rows,q=(i+1)/rows;
   beam(roofPoint(edge,v,.049),roofPoint(edge,q,.049),.068,pipe);
   beam(roofPoint(edge,v,.258),roofPoint(edge,q,.258),.034,pipe);
   beam(roofPoint(edge,v,i%2?.256:.05),roofPoint(edge,q,i%2?.05:.256),.024,pipe)
  }
 }
 for(let j=6;j<cols;j+=6){
  for(let i=0;i<rows;i++)beam(roofPoint(j/cols,i/rows,.099),roofPoint(j/cols,(i+1)/rows,.099),.024,0xccc8bd)
 }
 for(const v of [.25,.5,.75])for(let i=0;i<cols;i++)beam(roofPoint(i/cols,v,.055),roofPoint((i+1)/cols,v,.055),.027,pipe);
 // 按拱曲面分区检查，中央可通行。另用近距离复核检查全部三角面。
 for(let i=0;i<rows;i+=4)for(let j=0;j<cols;j+=2){
  const p=[0,4].flatMap(l=>[0,2].map(k=>roofPoint((j+k)/cols,(i+l)/rows,.23)));
  const ranges=[0,1,2].map(n=>[Math.min(...p.map(v=>v[n])),Math.max(...p.map(v=>v[n]))]);
  const [[x0,x1],[a,b],[c,d]]=ranges;
  clearBox('膜棚顶面',(x0+x1)/2,(c+d)/2,x1-x0+.22,d-c+.22,a,b+.43);
 }
 for(let a of [-1,1])clearBox('拱架支脚',-20.12,z+a*10.86,11.1,2.26,0,5.83);
 clearBox('长阶旗杆',pole,z,.19,.19,level(25),17.95);
}
function courts(){
 const north=tex(2048,1024,(g,w,h)=>{
 g.scale(w/95,h/27.6);g.fillStyle='#ad4939';g.fillRect(0,0,95,27.6);g.lineWidth=.078;g.strokeStyle='#fff7dc';
 for(let i=0;i<7;i++)for(let j=0;j<2;j++){let x=i*13.32+1,y=j*13.65+1.1;g.fillStyle='#54715a';g.fillRect(x,y,12.27,11.44);g.strokeRect(x,y,12.27,11.44)}
 });
 flat(-73,.098,-116.7,95,27.6,north,0,-PI/2,stone('road',{map:north}));
 for(let i=0;i<7;i++)for(let j=0;j<2;j++){
 let x=-113.42+i*13.32,z=-123.65+13.65*j;
 if(i>3){for(let s of [-1,1])post(x+5*s,.15,z,1.62,.045,ivory);box(x,1.37,z,10,.51,.039,0x394041);box(x,1.67,z,10,.051,.05,ivory);continue}
 box(x,.88,z,2.74,.1,1.525,0x205880);box(x,1.006,z,.04,.163,1.75,ivory);box(x,.941,z,2.74,.02,.022,ivory);
 for(let a of [-1,1])for(let b of [-1,1])beam([x+.95*a,.107,z+b*.59],[x-.13*a,.81,z+b*.59],.045,0x245a81)
 }
 for(let x of [-111.38,-92.82,-74.16,-55.4,-36.49])for(let z of [101.8,136]){
 const t=tex(480,800,(g,w,h)=>{
 g.scale(w/18,h/33);g.fillStyle='#aa4837';g.fillRect(0,0,18,33);g.fillStyle='#497969';g.fillRect(1.5,2.5,15,28);
 g.lineWidth=.085;g.strokeStyle='#fff6d6';g.strokeRect(1.5,2.5,15,28);
 for(let j=0;j<2;j++){g.fillStyle='#ae4c35';g.fillRect(6.55,j?24.7:2.5,4.9,5.8);g.strokeRect(6.55,j?24.7:2.5,4.9,5.8);g.beginPath();g.arc(9,j?29:4,6.74,0,PI*2);g.stroke()}
 g.beginPath();g.arc(9,16.5,1.8,0,tau);g.stroke();g.fillStyle='#fff6d6';g.fillRect(1.48,16.44,15,.12)
 });
 flat(x,.095,z,18,33,t,0,-PI/2,stone('road',{map:t}));
 for(let a of [-1,1]){
 post(x,.1,z+a*15,2.71,.133,0x186775);
 beam([x,2.68,z+a*15],[x,3.58,z+a*12.8],.095,0x196477);box(x,3.55,z+a*12.8,1.83,1.14,.123,ivory);
 scenePut(new T.TorusGeometry(.235,.023,6,24),new T.MeshLambertMaterial({color:0xd64a24}),x,3.09,z+a*12.51).rotation.x=PI/2
 }}
}


// ── 近景 ──
function life(){
 // 朝操场的廊桥及教室窗面移至楼间石道。保留旧的抽样顺序，避免改变其余楼的窗扇状态。
 for(let i=0;i<132;i++)rnd();
 for(let a of [-1,1])box(-20.92,3.88,-79+a*11.22,1.81,.86,6.41,0x752722);
 // 逸夫楼广场
 for(let i=0;i<7;i++)ground(77.37+i*.37,-24.8,.388,8.25,.124+(7-i)*.12,0xb2aa9c,pave);
 for(let j=0;j<8;j++)ground(124,-33.74-j*.66,33,.105,.078,0xafa086);
 for(let x of [107,119,131,143]){
  post(x,.12,-33.69,.76,.101,0x413834);post(x,.76,-33.69,.049,.105,ivory)
 }
 for(let z of [-27.91,-21.12,-10.56]){
  ground(99.6,z,20.6,.265,.097,0x947968,pave)
 }
 // 低矮灯座、挡车石、巷道、进门地面与车流
 for(let z of [-28.32,-26.69,-25.11,-34.91,-36.53]){
  post(156.13,.06,z,.56,.105,0x858581);post(156.13,.51,z,.058,.109,0xd5b57b);
 }
 for(let j=0;j<5;j++){
 let z=-42.1-2.37*j;
 post(155.21,0,z,5.46,.052,steel);box(155.26,4.78,z+.644,.045,1.03,1.27,pick([0xdc4033,0xffb23a,0x54849e]),basic)
 }
 for(let i=0;i<3;i++)vehicle(-28,-139+i*3.24,pick([0xf1f0ee,0xaeb2a3,0x405965,0x6e725e]));
 ground(-25.5,-155,11.27,57,.038,0x555654,road);
 for(let i=0;i<6;i++)ground(-22.67,-142-i*6,.15,3.4,.083,0xe2dcc2);
 for(let i=0;i<4;i++)ground(-29.28,-140.62+i*3.24,4.76,.11,.087,ivory);
 for(let i=0;i<11;i++)ground(-27.16,-136-2.96*i,1.8,.265,.074,0x938576);
 for(let j=0;j<10;j++){
  box(-31.25,8.71,-176.1+j*3.39,.42,17.45,.35,0xdbc797)
 }
 // 管线格栅、屋顶散热器
 for(let [x,y,z] of [[-75,20.4,-171],[-42,20.4,-171],[113,23.84,-70],[141,23.61,-72],[77,23.77,32],[39,20.33,-20]]){
  for(let i=0;i<4;i++){
   let a=x-2.13+i*1.49;
   box(a,y,z,1.34,1.34,1.38,steel);box(a,y+.68,z,.93,.06,1.21,0x4c4a46);
   for(let s=0;s<8;s++)box(a,y+.73,z+.145*s-.52,1.13,.063,.043,0xaaaba3);
   AC(a,y,z-.82,-1)
  }
  for(let h of [.23,.52])beam([x-3.9,y+h,z+1.11],[x+3.9,y+h,z+1.11],.059,0x916545)
 }
 for(let k=0;k<3;k++)beam([-89,19.37,-168.5-k*.31],[-32,19.37,-168.5-k*.31],.089,steel);
 for(let i=0;i<29;i++)box(-64,19.19,-165.21+.71*i,50,.054,.093,0x9aabb1,metal);
 for(let i=0;i<20;i++){
  box(-87+2.64*i,20.43,-155.4,.44,.08,22,0xc5cfd3,metal);
  clearBox('体育馆屋面横梁',-87+2.64*i,-155.4,.44,22,18.96,20.47)
 }
}
