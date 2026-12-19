'use strict';

// ── 逸夫楼 ──
// 楼端正立面。原点为水池、碑、大屏的中轴，u 是沿立面的距离，正 x 朝东门。
// 以层间白线间距 3.77m 定标。前折角和侧翼厚度仅有一张正面照约束。
function yifuHead(){
 const Z0=-26.81,H=19.74,F=76.36,red=0xbe786d,rim=0xaaa89f,deep=0x171e2d,frame=0x263141;
 const b=(x,y,u,w,h,d,c,m=wall,rot=0)=>box(x,y,Z0+u,w,h,d,c,m,rot);
 clearBox('逸夫楼折角',70.5,Z0,12.1,24.38,0,H+.3);
 b(68.6,H/2,0,7.37,H,24.34,red,brick);
 b(69.09,H-.32,0,6.51,.97,24.62,rim,weather);
 b(72.27,H*.5,0,1.16,H,20.42,0x653c3c);
 // 明确留下凹槽。最深的玻璃在 x=73.45，两片前幕墙在 x=76.36
 const recess=2.91,throat=1.10,front=2.22,end=4.86;
 function run(x1,z1,x2,z2){
   const L=Math.hypot(x2-x1,z2-z1),ang=Math.atan2(x2-x1,z2-z1);
   const line=(q,y,e,w,h,d,c,m=wall)=>b(x1+q*S(ang)+e*C(ang),y,z1+q*C(ang)-e*S(ang),d,h,w,c,m,ang);
   return [L,line]
 }
 function curtain(x1,z1,x2,z2,cols,shade=1){
  const [L,line]=run(x1,z1,x2,z2),wh=L/cols,bottom=1.51,top=18.81,hh=(top-bottom)/14;
  line(L/2,top/2,-.171,L,top,.29,deep);
  for(let j=0;j<14;j++)for(let i=0;i<cols;i++){
   const c=new T.Color([0x0c172d,0x122039,0x111e36,0x0c1c36,0x162039][(j*11+i*3+cols)%5]).multiplyScalar(shade);
   line((i+.5)*wh,bottom+(j+.5)*hh,.001,wh-.009,hh-.009,.045,c,glass);
   if((j*33+i*7+Math.floor(z1*9))%19===0){
     line((i+.5)*wh,bottom+(j+.28)*hh,.043,wh*.96,hh*.42,.056,0x2a3849,glass);
     line((i+.5)*wh,bottom+(j+.51)*hh,.083,wh,.046,.069,frame,metal)
   }
  }
  for(let i=0;i<=cols;i++)line(i*wh,top*.5,.048,.043,top,.068,frame,metal);
  for(let j=0;j<=14;j++)line(L/2,bottom+j*hh,.043,L,.035,.069,frame,metal);
  line(L/2,19.32,-.085,L,1.04,.282,0x303337);
  for(let j=0;j<6;j++)line(L/2,18.88+j*.186,.055,L+.038,.055,.172,0x8e918b,metal);
  for(let i=0;i<2;i++)line(i*L,19.33,.021,.067,1.13,.19,rim,metal)
 }
 curtain(F-recess,-throat,F-recess,throat,3,.64);
 for(let side of [-1,1]){
  curtain(side>0?F-recess:F,side>0?throat:-front,side>0?F:F-recess,side>0?front:-throat,4,.48);
  curtain(F,side>0?front:-end,F,side>0?end:-front,3);
  b(F-1.8,H*.5,side*7.66,3.58,H,5.62,red,brick);
  b(F-.13,19.29,side*7.67,.41,1.12,5.68,rim,weather);
  b(F-.06,19.87,side*7.67,.41,.076,5.71,0x696866,metal);
  b(74.37,1.18,side*7.63,4.17,2.36,5.69,0x694340,tile);
  b(74.78,9.91,side*3.52,3.06,19.78,2.45,0x2d3342);
  // 斜边窄窗、空调机和弯接冷凝水管
  const [L,line]=side===1?run(F,10.38,72.11,12.18):run(72.11,-12.18,F,-10.38);
  line(L*.5,H/2,-.43,L+.03,H,.861,red,brick);
  line(L*.5,19.29,-.14,L+.04,1.12,.43,rim,weather);
  line(L*.5,19.87,-.09,L+.09,.079,.51,0x777570,metal);
  for(let j=0;j<5;j++){
   let y=j*3.77+1.98;
   line(L*.5,y,.031,3.14,2.18,.09,0x443332);
   line(L*.5,y,.097,2.97,2.01,.065,0x1b2835,glass);
   for(let k=-2;k<=2;k++)line(L*.5+k*.746,y,.157,.049,2.1,.064,steel,metal);
   for(let v of [-1.024,.45,1.024])line(L*.5,y+v,.154,3.04,.06,.083,steel,metal);
   if(j&&j<4){
     const p=L/2-.43*side;
     line(p,y-1.49,.33,1.23,.74,.64,0xbdbbb1);
     line(p,y-1.49,.67,1.06,.53,.04,0x4b4b45,metal);
     for(let k=-4;k<=4;k++)line(p,y-1.49+k*.058,.7,1.087,.016,.032,0xcfcdbe,metal);
     line(L/2-1.79*side,y-.55,.168,.047,1.97,.045,0x4d4946);
     line(L/2-1.44*side,y-1.54,.167,.76,.046,.046,0x4d4946)
   }
   for(let k=1;k<=3;k++)b(F+.034,j*3.77+k*.92+.11,side*7.66,.035,.025,5.58,0xb5756d);
   if(j){
    b(F+.006,j*3.77+.12,side*7.67,.068,.151,5.64,0xd4c8bb);
    line(L/2,j*3.77+.12,.024,L+.03,.151,.089,0xd6c9be);
    b(68.51,j*3.77+.12,side*12.18,7.44,.15,.109,0xd8cbbb)
   }
   win(68.65,y,Z0+side*12.17,4.12,2.01,side,4,0x8a8981);
  }
 }
 // 正面照上层两处透光高窗
 const lightPane=new T.MeshBasicMaterial({color:0xfcdab0});
 for(let a of [-1,1]){
  b(F-recess+.104,15.213,.734*a,.035,.312,.591,0xe2b281,lightPane);
  for(let j of [-1,1])b(F-recess+.126,15.21,.734*a+.104*j,.024,.335,.023,frame,metal)
 }
 // 雨棚和单独装架的黑色户外显示屏
 b(75.34,4.42,0,5.42,.36,10.95,0x938e87,weather);
 b(78.042,4.23,0,.093,.16,10.77,0x55474a);
 b(77.47,7.38,0,.45,3.67,5.52,0x585855,metal);
 b(77.713,7.38,0,.08,3.55,5.43,0xbcc0bc,metal);
 b(77.764,7.492,0,.054,3.01,5.051,0x15151a,basic);
 for(let j=-2;j<=2;j++)b(77.781,5.76,j*1.02,.049,.26,.995,0x9f9f9e,metal);
 for(let k of [-2.52,-.84,.84,2.52]){
  b(77.32,5.13,k,.21,1.34,.182,0x9c9c96,metal);
  b(77.29,4.63,k,.39,.115,.39,0x737371,metal)
 }
 for(let a of [-1,1])b(75.19,2.55,4.21*a,3.44,4.95,.69,0x6d453d,tile);
 win(F-recess+.16,2.59,Z0,2.07,2.87,1,2,0x838687,true);
 for(let s of [-1,1]){
  b(F-recess+.411,2.46,.156*s,.131,.664,.027,0xa8aaa3,metal);
  b(F-recess+.47,2.463,.156*s,.042,.729,.042,0xc8cbc8,metal);
  b(F-.743,2.731,s*1.972,2.48,.081,.032,0x879999,metal)
 }
 b(F-recess+.54,.716,0,1.277,1.432,2.206,0x857b70,pave);
 for(let k=0;k<3;k++){
   let h=1.378-.137*k;
   b(F-1.61+k*.36,h*.5,0,.371,h,3.09,0xaaa49d,pave)
 }
 for(let u of [-3.77,3.77])b(77.929,4.229,u,.169,.743,.22,0x99968e,metal);
 for(let z0 of [-.893,.893])b(76.77,4.198,z0,1.23,.074,.346,0xc7c3ad,metal);
 // 钢塔从后方屋面升起，底座收分、两圈带护栏的检修平台
 const px=66.75,pz=Z0-.17,h=19.74;
 const p=(i,t)=>{let r=1.54*Math.pow(Math.max(0,1-t),1.84)+.236;return [px+C(i*tau/4+.64)*r,h+t*17.74,pz+S(i*tau/4+.64)*r]};
 clearBox('铁塔',px,pz,3.8,3.8,h,40.37);
 for(let j=0;j<21;j++)for(let k=0;k<4;k++){
  let a=p(k,j/21),b=p(k,(j+1)/21);
  beam(a,b,.042,0x42413e);beam(a,p(k+1,j/21),.022,0x4e4c46);
  for(let i of [-1,1])beam(a,p(k+i,(j+1)/21),.017,0x45433f);
 }
 for(let [yy,r] of [[30.07,.99],[36.04,.46]]){
  post(px,yy,pz,.132,r,0x454441);
  for(let i=0;i<14;i++){
   let x=px+r*C(i*tau/14),z=pz+r*S(i*tau/14);
   post(x,yy,z,1.02,.023,0x40403f);
   for(let ht of [.5,1.03])beam([x,yy+ht,z],[px+r*C((i+1)*tau/14),yy+ht,pz+r*S((i+1)*tau/14)],.019,0x4a4743)
  }
 }
 post(px,37.1,pz,3.7,.037,0x393937);
 for(let i=0;i<3;i++)b(px,38.01+i*.54,-.17,.78,.028,.67,0x545251,metal);
}


// ── 楼群 ──
const ivory=0xf4ebd8,stoneWhite=0xf0ede6,ochre=0xac574b,trim=0xf1d9ba,steel=0x9ca5a7,black=0x292b32,alum=0xd5d8d0;
const windows=[0x1d333f,0x1e394a,0x343936,0x292f37,0x172f3b,0x445059,0x35454c];
function win(x,y,z,w,h,s=1,parts=2,style=alum,ax=false,transom=true){
 function put(dx,dy,dz,W,H,D,col,m=wall){if(ax)box(x+dz*s,y+dy,z+dx,D,H,W,col,m);else box(x+dx,y+dy,z+dz*s,W,H,D,col,m)}
 const c=pick(windows),h2=h*.5,w2=w*.5;
 const seed0=Math.abs(S(x*83.71+y*35.42+z*7.721)*10129.37)%1;
 const air=(w>1.25&&h>1.61&&w<7&&h<2.6);
 const edge=air?.233:.131,metallic=new T.Color(style).multiplyScalar(.88);
 // 洞口的过梁、侧壁和滴水线。玻璃靠里，窗扇和纱窗在不同平面。
 put(0,0,.017,w+.058,h+.06,.042,0x171c1f,basic);
 for(const side of [-1,1]){
  put(side*(w2+.039),0,edge*.49,.084,h+.168,edge,side===1?0x998986:0xa29689,plaster);
  put(side*(w2-.022),0,.094,.047,h,.085,metallic,metal);
  put(0,side*(h2-.023),.095,w,.048,.078,style,metal);
 }
 put(0,h2+.046,edge*.53,w+.167,.105,edge,0x96867c,plaster);
 put(0,-h2-.063,edge*.73,w+.216,.107,edge*1.55,style,weather);
 put(0,-h2-.127,edge*1.34,w+.154,.024,.037,0x685e54,metal);
 let low=transom?h*.25:h2,step=w/parts;
 const first=1+Math.floor(seed0*(parts-1));
 for(let i=0;i<parts;i++){
  let xx=(i+.5)*step-w2;
  let isOpen=air&&seed0<.26&&i===first;
  const fold=air&&seed0>.75&&i===parts-1;
  const tint=new T.Color(c).multiplyScalar(.78+.56*(.5+.5*S(i*19.84+x*3.67+y)));
  if(air&&seed0>.88&&i===0){
   put(xx,0,.055,step-.022,h-.066,.027,0x958e7b,basic);
   for(let n=0;n<7;n++)put(xx+(n-3)*step*.125,0,.078,.036,h-.07,.03,0x766c58,basic)
  }else if(isOpen){
   if(transom)put(xx,(low+h2)*.5,.056,step-.036,h2-low-.051,.032,tint,glass);
   put(xx-.272*step,(low-h2)*.5,.1,.45*step,h2+low-.04,.045,tint,glass);
   put(xx-.043*step,(low-h2)*.5,.139,.049,h2+low-.04,.065,style,metal)
  }else{
   put(xx,0,i%2?.058:.071,step-.019,h-.066,.027,tint,glass);
   if(fold){
    put(xx,(low-h2)*.5,.108,step-.087,h2+low-.071,.025,0x393c3b,basic);
    put(xx,low-.046,.127,step,.033,.028,steel,metal)
   }
  }
  if(i>0){
   put(xx-step/2,0,.115,.049,h,.074,style,metal);
   put(xx-step/2+.037,0,.097,.013,h,.038,0x3b4242,metal);
   if(air&&i%2===1)put(xx-step/2,-h*.154,.164,.028,.157,.034,0x414447,metal)
  }
 }
 if(transom){put(0,low,.122,w,.057,.076,style,metal);put(0,low+.039,.118,w,.019,.038,0x5c5e5d,metal)}
}
function ledge(x,z,w,d,y,c=ivory){box(x,y,z,w+.68,.24,d+.68,c);box(x,y-.176,z,w+.29,.14,d+.3,0x786c63)}
function roof(x,z,w,d,y,c=trim,h=.82){
 ground(x,z,w,d,y+.041,0x8f8a80,pave);
 for(const a of [-1,1]){
  box(x,y+h/2,z+a*(d/2-.11),w,h,.22,c);
  box(x+a*(w/2-.12),y+h/2,z,.24,h,d-.44,c);
  box(x,y+h,z+a*(d/2-.11),w+.1,.085,.32,0x7b776d,weather);
  box(x+a*(w/2-.12),y+h,z,.32,.085,d-.46,0x777474);
 }
}
function AC(x,y,z,a=1){
 const p=x-.116;
 box(x,y,z,1.017,.685,.428,0xdeddd3,metal);
 box(x+.368,y,z+a*.225,.227,.616,.033,0xbfbfb8);
 box(x+.389,y+.148,z+a*.248,.139,.046,.026,0x356174);
 for(let k of [-1,1]){
  box(x+k*.387,y-.385,z,.045,.069,.566,0x757673,metal);
  box(x+k*.387,y-.52,z-a*.21,.055,.352,.054,0x757371,metal)
 }
 inst(poleG,basic,p,y,z+a*.222,.584,.036,.584,0x353b3a,[PI/2,0,0],false,55);
 inst(poleG,metal,p,y,z+a*.249,.135,.033,.135,0x898881,[PI/2,0,0],false,55);
 for(let j=-6;j<=6;j++){
  const l=Math.sqrt(.0841-j*j*.00174)*2;
  box(p,y+j*.0417,z+a*.275,l,.014,.014,0xa9ada8,metal,0,false)
 }
}
function steps(x,z,w,n,dy=.153,s=1){for(let j=0;j<n;j++)box(x,.065+(n-j)*dy/2,z+s*(.18+.36*j),w,(n-j)*dy,.39,0xb4ac9f,tile)}
function core(name,x,z,w,d,h,col,mat=wall){
 box(x,h/2,z,w,h,d,col,mat);clearBox(name,x,z,w,d,0,h+.75);
 box(x,.42,z,w+.21,.84,d+.22,0x776861,tile);
 shade(x,z,w*1.53,d*2.05);shade(x,z,w*1.25,d*1.84)
}
function panelWindows(x,z,w,d,n,h=3.8,s=1){
 for(let j=0;j<n;j++)for(let a of [-1,1])for(let r of [-1,1])
 win(x+a*w/2,j*h+2.03,z+r*d*.273,1.45,1.67,a,2,0xbfb4a5,true)
}
// 实景参照，南立面的竖向分格、白腰线和双缝高塔
function qingtong(){
 const x=123.5,z=-69,w=51,d=13.4,H=22.8,f=z+d/2;
 core('庆同楼',x,z,w,d,H,0xbb7467);roof(x,z,w,d,H,ivory,.68);ledge(x,z,w+1.3,d+.95,H);
 for(let j=0;j<6;j++){
  for(let i=0;i<9;i++){
   const xx=100.55+i*3.49,h=2.17+j*3.8;
   win(xx,h,f,2.36,j===5?2.18:1.87,1,2,0xeee1cf);
   if(j<5){
    for(let k of [-1,1]){
     box(xx,h+1.451*k,f+.161,3.488,.901,.344,0xb77166,brick);
     box(xx+1.346*k,h,f+.152,.306,2.044,.323,0xb77266,brick)
    }
   }
   if(j===5)box(xx-1.54,20.93,f+.34,.57,3.36,.73,0xc58775);
   win(xx,h,z-d/2,2.32,1.88,-1,2,trim);
  }
  if(j>3)win(141.6,2.17+j*3.8,f,10,2,1,6,trim,false,false);
  if(j<4)for(let k=0;k<4;k++)win(135+k*3.4,2.17+j*3.8,z-d/2,2,1.75,-1,2);
 }
 for(let i=0;i<9;i++){
  let xx=100.55+i*3.49;
  // 实景参照，白竖梃对正窗心，凸出砖面 94 mm，避开窗间柱。
  box(xx,9.542,f+.349,.162,17.85,.156,0xe9deca,plaster);
  box(xx-1.63,10.1,f+.246,.55,17.87,.52,0xaa665b);
 }
 box(123.5,18.98,f+.395,51.5,1.13,.97,ivory);
 box(123.5,18.32,f+.27,51.5,.135,.61,0x995748);
 for(let i=0;i<3;i++)box(99.55+i*.65,21,f+.61,.35,4.44,.4,0x974a46);
 const a=133.7;
 box(a,13.14,f+.81,6.1,26.33,2.2,0xb06659);
 box(a,24.64,z+2.9,5.6,5.2,7,0xbb7063);
 box(a,13.71,f+2.38,4.6,27.43,.7,0x336074,glass);
 for(let i=-1;i<=1;i++)box(a+i*1.72,13.6,f+2.43,i===0?.39:1.42,i===0?28.6:27.22,1,0xc08377);
 for(let j=1;j<9;j++)box(a,j*3,f+2.76,2.7,.096,.1,0x665049);
 box(141.95,9.14,f+.23,9.55,11.75,.61,0x965347);
 for(let j=0;j<7;j++)box(141.95,4.01+j*1.74,f+.65,9.23,.064,.096,0xa9a49e);box(141.95,9.16,f+.56,9.2,11.49,.1,0x143345,glass);
 for(let i of [-3.45,-2.4,2.4,3.45])box(141.95+i,9.14,f+.68,.43,11.65,.66,0xc78777);
 box(141.95,3.07,f+1,5.36,6.15,2.62,0x723d39,tile);
 win(141.95,2.6,f+2.31,3.58,3.61,1,4,0x45332e);
 steps(141.95,f+2.32,5.25,5);
 sign('庆同楼',147.68,12.9,f+.1,1.57,5.97,'#fddb82',0,true);
 panelWindows(x,z,w,d,6);
 for(let r=-1;r<=1;r++)box(110+r*5,23.34,-69,3,.62,1.58,0xaaa698)
}
function south(){
 const x=113,z=30,w=88,d=13.6,H=22.8;
 core('南楼',x,z,w,d,H,0xab6053);roof(x,z,w,d,H);ledge(x,z,w,d,H);
 for(let a of [-1,1]){
  const f=z+a*d/2;box(x,H-3.7,f+a*.15,w+.5,1.08,.85,ivory);
  for(let i=0;i<22;i++){const xx=x+(i-10.5)*3.92;
   for(let j=0;j<6;j++)win(xx,2.05+j*3.8,f,2.43,1.93,a,2,0xe6d7c8,false,false);
   box(xx-1.87,11.13,f+a*.236,.33,22,.52,0xc88677);
   if(a<0)box(xx,9.55,f-.196,.14,18.4,.189,ivory);
  }
 }
 for(const a of [-1,1]){
 const k=x+a*(w/2-7.3);box(k,12.53,z-6,4.84,25.1,5,ochre);
 for(let u of [-1,1])box(k+u*.52,12.3,z-8.52,.75,24.6,.12,0x163948,glass);
 box(k,12.95,z-8.77,.32,26,.69,0xb96152)
 }
 panelWindows(x,z,w,d,6);
 sign('好好学习',68.94,13.35,28.9,1.75,8.6,'#66251c',-PI/2,true);sign('天天向上',68.94,13.35,31.2,1.75,8.6,'#66251c',-PI/2,true);
}
function radio(){
 const X=47.6,Z=-24.8,h=19.3;
 core('逸夫楼西翼',X,Z,50,12,h,0xa7594e,brick);roof(X,Z,50,12,h,ivory);ledge(X,Z,50,12,h,ivory);
 for(let a of [-1,1]){
 for(let j=0;j<5;j++)box(46,j*3.76+.97,Z+a*6.15,47,.215,.43,ivory);
 for(let r=0;r<6;r++){
 const k=27.5+r*7.45,front=Z+a*6.94;
 box(k,h*.5,Z+a*5.9,5,h,2.08,0xb96e62,brick);
 for(let s of [-1,1]){
  box(k+s*3.02,h*.5,Z+a*6.18,2.22,h,.61,0x975249,brick,s*a*.506);
 }
 box(k,h-.5,front,5.3,1.04,.26,ivory);
 for(let j=0;j<5;j++){
  win(k,j*3.76+2.22,front,3.92,2.12,a,4,0x997f6e);
  box(k,j*3.76+.94,front+.07*a,5.36,.18,.29,stoneWhite);AC(k+2.48,j*3.76+1.16,front+.29*a,a)
 }
 }}
 yifuHead();
}
function dome(){
 const x=95,z=-75,R=6.68,cy=33.45;
 clearBox('球顶',x,z,14,14,22,40.2);
 for(let j=0;j<2;j++){
  post(x,22.68+j*3.68,z,3.69,5.7,0xc6bbb1);
  post(x,22.7+j*3.68,z,.38,6.17,0x7c7772);
  for(let i=0;i<36;i++){
   let a=i*tau/36;
   box(x+S(a)*5.77,24.83+j*3.68,z+C(a)*5.77,.87,1.65,.17,pick(windows),glass,a);
   if(i%3===0)box(x+S(a)*6.02,24.7+j*3.68,z+C(a)*6.02,.3,3.55,.28,ivory,wall,a)
  }
 }
 post(x,29.92,z,.48,6.12,0x898580);
 const g=new T.IcosahedronGeometry(1,5),p=g.attributes.position,A=[],B=[];
 const v=i=>V().fromBufferAttribute(p,i).applyAxisAngle(Z,.55357);
 const pt=(v,r=R)=>v.clone().multiplyScalar(r).add(V(x,cy,z)).toArray();
 for(let i=0;i<p.count;i+=3){
  let corners=[v(i),v(i+1),v(i+2)],o=corners[0].clone().add(corners[1]).add(corners[2]).normalize();
  if(o.y<-.57)continue;
  let peak=pt(o,R+.115);
  for(let j=0;j<3;j++){
   let a=pt(corners[j]),b=pt(corners[(j+1)%3]);
   face(A,B,a,b,peak,pick([0xd8d7d1,0xb4c0c4,0xabb9ba,0xd1d3cc]));
   beam(a,peak,.017,0x6f7172);if(a[0]>b[0]||a[0]===b[0]&&a[1]>b[1])beam(a,b,.032,0x494a48)
  }
 }
 tri(A,B,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:12,specular:0x555650}));post(x,40,z,1.22,.027,steel)
}
function academic(x,z,w,d,n){
 let h=n*3.77;
 core('红砖教学楼',x,z,w,d,h,0xa55646,brick);roof(x,z,w,d,h,0xdccdbc);ledge(x,z,w,d,h);
 for(let a of [-1,1]){
 let zz=z+a*d/2;
 if(z===-69&&a===-1){for(let k=0;k<n*Math.round(w/7.75);k++)rnd();continue}
 for(let j=0;j<n;j++){
 const y=j*3.77,ct=Math.round(w/7.75);
 for(let i=0;i<ct;i++){
  let xx=x+w*((i+.5)/ct-.5);
  win(xx,y+2.07,zz,w/ct-1.16,1.98,a,5,0xe4e1d8);
  if(a<0&&j%2===0)AC(xx+.84,y+.65,zz-.34,-1)
 }
 if(z===-89&&a===1)continue;
 box(x,y+.2,zz+a*1.19,w+.2,.29,2.63,stoneWhite);
 if(j>0){box(x,y+.74,zz+a*2.29,w,.78,.25,0xdcdbd2);
 box(x,y+1.225,zz+a*2.3,w,.11,.28,0x767677,metal)}
 }
 if(z===-89&&a===1)continue;
 for(let i=0;i<=Math.round(w/7.75);i++)box(x+(i/Math.round(w/7.75)-.5)*(w-.5),h/2,zz+a*2.29,.44,h,.52,i%4===0?0xb5755e:0xf6e9d6);
 box(x,h-.46,zz+a*1.35,w+1,1.14,3.27,ivory)
 }
 panelWindows(x,z,w,d,n,3.77);
 for(let i=0;i<=Math.round(w/4);i++){
 let k=x+(i/Math.round(w/4)-.5)*(w-.46);
 box(k,h+2.65,z,.37,.5,d+6.51,0xb0a598,weather);
 for(let s of [-1,1])box(k,h+1.38,z+s*(d/2+2.28),.37,2.63,.49,0xc2bbaf,weather)
 }
 for(let a of [-1,1])box(x,h+2.64,z+a*(d/2+2.87),w+.5,.58,.41,0xbbafa4,weather)
}
function teaching(){
 academic(39,-69,89,11,6);academic(56,-89,125,10,6);
 const oldLeaf=bushLayer;bushLayer=passageLeaves();passage();
 // 西侧楼群。两翼分离，水平天窗、挑廊与门洞独立建模。
 const z0=-79;
 for(let a of [-1,1]){
  const z=z0+a*11.86;
  core('操场侧楼翼',-12.18,z,16.62,10.78,24.92,0xad5d50,brick);
  roof(-12.18,z,16.62,10.78,25.13,ivory);
  box(-12.18,23.88,z,16.87,4.03,10.96,0xe7d4b8);
  for(let j=0;j<6;j++){
   box(-12.18,j*3.76+.19,z,16.93,.21,10.97,ivory);
   box(-20.6,j*3.76+1.89,z-a*4.29,.16,3.32,1.45,0xc79774);
   win(-20.69,j*3.76+1.89,z-a*4.29,.87,1.52,-1,2,ivory,true);
   for(let k=0;k<3;k++)win(-17.7+k*5.58,j*3.76+2.08,z+a*5.4,3.4,1.83,a,3,trim);
   box(-11.8,j*3.76+.19,z-a*5.55,14.17,.3,.8,ivory);
   win(-11.54,j*3.76+2.08,z-a*5.44,6.36,1.94,-a,5,alum);
  }
  win(-20.56,23.89,z-a*4.29,.9,2.45,-1,2,ivory,true);
  win(-20.58,1.55,z,5.3,2.64,-1,5,steel,true);
  box(-21.13,3.24,z,1.91,.46,5.8,0x803526)
 }
 box(-18.74,17.86,z0,3.64,3.55,13.12,ivory);clearBox('西楼过街连廊',-18.74,z0,3.64,13.12,16.05,19.7);
 win(-20.56,17.38,z0,12.05,1.57,-1,9,alum,true,false);
 for(let k=0;k<12;k++){
  const x=-21.2+k*1.58;
  for(let a of [-1,1]){
   box(x,27.73,z0+a*10.64,.28,.42,13.93,0xaa937e,weather);
   if(k%3===0)box(x,26.8,z0+a*7.12,.32,2.06,.38,ivory);
  }
 }
 // 俯看为圆形的天窗穿过屋顶横梁
 for(let j=-5;j<=5;j++){
  let z=z0+j*1.3,hole=Math.sqrt(Math.max(0,13.67-j*j*1.69));
  for(let a of [-1,1])box(-12+a*(4.76+hole*.5),27.72,z,9.52-hole,.32,.24,0xa08976)
 }
 for(let k of [-1,1])box(-12,27.82,z0+17.62*k,19.8,.47,.48,ivory);
 for(let x of [-21.54,-2.46])box(x,27.82,z0,.47,.48,35.64,ivory);
 scenePut(new T.TorusGeometry(3.69,.21,8,64),new T.MeshLambertMaterial({color:0x766259}),-12,27.7,z0).rotation.x=PI/2;
 clearBox('通廊天窗',-12,z0,19.5,35.6,27.45,28.11);
 westStairs();bushLayer=oldLeaf;
 core('球顶基座',92,-73,16,16,22.83,0xae594d,brick);
 for(let j=0;j<6;j++){
 win(91,2.12+j*3.77,-65,8.9,2,1,6);
 box(91.8,j*3.77+.39,-64.88,16.4,.43,.4,ivory)
 }
 box(92,21,-65,16.5,3.48,.63,ivory);
 for(let i of [-1,1]){box(92+i*7.88,23.2,-73,.41,.38,19,ivory);box(92,23.2,-73+i*9.4,16,.38,.44,ivory)}
 dome()
}
function gym(){
 const x=-64,z=-161,w=65,d=34,H=18.8;
 core('体育馆',x,z,w,d,H,0xc28773,tile);roof(x,z,w,d,H,ivory,.44);
 box(-92.5,9.65,-143.53,8,19.33,1.21,ivory);
 for(let j=0;j<6;j++)for(let k=0;k<3;k++)box(-95+k*2,4.42+j*1.96,-142.89,.83,1.21,.16,0x2d3539,glass);
 for(let i=0;i<6;i++){
 let xx=-84.21+i*9.1;
 for(let j=0;j<3;j++)win(xx,7.1+j*4.7,-144,7.36,2.26,1,5,0x6d594e,false,false);
 if(i===0||i===2||i===5){win(xx,2.46,-144,5.63,3.44,1,5,steel);steps(xx,-143.78,6.33,5)}
 }
 box(-48,10.21,-143.4,6.9,20.47,2.38,ivory);box(-48,10,-142.06,2.17,19,.39,0x21323d,glass);
 box(-48,18.52,-141.72,5.55,5.3,1.13,0xcd8e76);
 box(-48,18.44,-141.04,1.16,1.16,.28,ivory,wall,[0,0,.785]);
 box(-74.9,2.94,-143.81,14,5.15,.43,0xaf6c57,tile);
 inst(poleG,wall,-74.9,3.12,-143.41,3.38,.36,3.38,0xf3dfaf,[PI/2,0,0]);
 for(let a of [-1,1])for(let j=0;j<3;j++)for(let k=0;k<3;k++)win(x+a*32.5,7.1+j*4.7,z+(k-1)*10,8,2.12,a,5,0x616463,true,false);
 box(-62,18.99,-155.4,50,.35,21.2,0x718795,metal);
 for(let i=0;i<20;i++)box(-87+i*2.64,19.72,-155.4,.4,1.45,22,0xb6bfc0,metal);
 for(let i=0;i<4;i++){
  box(-25.05,19.58,-144+i*-7.16,13.9,.65,.51,ivory);
  if(i===0||i===3)box(-19.57,9.77,-144+i*-7.16,.78,19.62,1.2,ivory)
 }
 box(-19.56,19.62,-154.6,.54,.73,22.15,ivory);
 for(let j=0;j<3;j++)box(-25-j*2.17,19.62,-154.6,.25,.6,21.2,ivory);
 for(let x0 of [-76,-43])box(x0,20.4,-171,8,3,5,0xbdb8af);
 post(-58,19,-172,2.93,1.9,steel);post(-53,19,-172,2.93,1.9,steel)
}
function buildings(){qingtong();south();radio();teaching();gym()}


// ── 楼间石道 ──
// 面向操场和球顶的方向相反。东西两端的楼梯不在同一侧。
// 通道向西为 -X，左侧教室外窗，右侧开廊。
function passage(){
 const z=-79,floor=4.115,span=3.77,left=-75.96,right=-82.07;
 const white=0xe1ddd1,red=0x9d5140;
 const saved=seed;
 // 南翼取消外挑走道，石材窗过梁、白铝窗框和红砖窗下墙相互错层
 for(let j=0;j<6;j++){
  const h=.345+j*span;
  box(38.99,h+1.675,left+.8,89.06,3.78,1.57,red,brick);
  for(let i=0;i<12;i++){
   let x=-1.7+7.403*i;
   for(let d of [-1,1]){
    let u=x+d*1.76;
    win(u,h+1.974,left,3.187,1.972,-1,4,0xdedfd9);
    box(u,h+.896,left-.147,3.55,.118,.31,0xbeb1a1,cladding);
    box(u,h+3.034,left-.155,3.56,.155,.329,0x824034,brick);
    for(let a of [-1,1])box(u+a*1.692,h+1.996,left-.122,.18,2.175,.312,0xb0614e,brick);
   }
   box(x-3.7,h+1.704,left-.13,.416,3.789,.413,0xa45643,brick);
   box(x,h-.03,left-.166,7.44,1.751,.338,(j+i)%3===0?0x9d4e39:0xa3503e,brick)
  }
  for(let dh of [.41,.51])box(39,h+dh,left-.343,88.7,.043,.054,0xdecfbd,cladding);
  // 北翼临空外廊上下两道红砖护栏，柱子留浅色面砖
  box(56,h-.111,-82.995,125,.238,2.196,0xb3aa98,cladding);
  if(j<5){
   box(56,h+.425,right,125,.874,.264,0x9f5340,brick);
   box(56,h+.902,right,125,.083,.318,0xc5b9a6,cladding);
   box(56,h+3.503,right,125,.43,.234,0x984d3f,brick);
   for(let r=0;r<2;r++)box(56,h+3.423+r*.12,right+.12,125,.043,.046,0xe6e0d2);
   for(let i=0;i<=16;i++)box(-6.25+7.774*i,h+1.59,right-.12,.478,3.677,.456,0xd8cdbb,cladding)
  }
 }
 box(39,22.228,left+.05,89.91,1.15,1.19,0xede5d8,plaster);
 box(56,22.211,right-.49,126,1.16,1.76,0xe8ded2,plaster);
 // 院中双柱。近端仅一根联系梁，向上是两道实体过廊
 for(const [x,base] of [[5,floor],[68,floor+2.625]]){
  const b=base+3.56,top=base+12.22;
  for(let u of [x-1.86,x+1.86]){
   for(let a of [-1,1]){
    let v=z+1.987*a;
    box(u,(top+base)*.5,v,.451,top-base,.414,0xdcd6c8,cladding);
    box(u,base+.184,v,.483,.373,.452,0x736d62,weather);
    box(u,base+.418,v,.472,.103,.441,0x938679,plaster)
   }
   box(u,b,z,.397,.327,6.34,0xd8d1c5,cladding);
   clearBox('双柱联系梁',u,z,.41,6.27,b-.164,b+.164)
  }
  for(let level of [2,3]){
   let h=base+level*span;
   box(x,h-.129,z,4.3,.263,6.78,0xcfc4b0,plaster);
   for(let a of [-1,1]){
    box(x+2.062*a,h+.299,z,.326,1.271,6.619,0xdcd6c7,cladding);
    box(x+2.072*a,h+.96,z,.348,.088,6.68,0x8b8175,weather)
   }
   for(let a of [-1,1])box(x+a*.995,h-.295,z,.22,.218,6.29,0xc4b9a6,plaster);
   clearBox('上层联廊',x,z,4.56,6.68,h-.405,h+1.02)
  }
 }
 // 平直铺装穿堂，使用窄缝和石材差色
 const w=.867;
 box(27.34,floor/2-.043,z,61.38,floor-.095,8.98,0x6e6963,pave);
 for(let j=0;j<8;j++)for(let i=0;i<62;i++){
   const s=61.366/62;
   ground(-3.345+(i+.5)*s,z+(j-3.5)*w,s-.006,w-.006,floor,pick([0xaca69e,0xb4aca1,0xb7aea4,0xb3a999,0xa29d94]),pave)
 }
 clearBox('连续石板路',27.34,z,61.38,7.04,0,floor);
 for(let a of [-1,1]){
  for(let i=0;i<34;i++){
   const x=10.88+1.384*i,v=z+2.41*a;
   box(x,4.196,v,1.379,.197,.948,0x4c4932,grass);
   box(x,4.24,v-.491*a,1.377,.29,.174,0x96856f,weather);
   box(x,4.402,v-.491*a,1.38,.066,.2,0xc5bca7,weather);
   if(i%5===0)continue;
   const sy=R(.584,1.137);
   const hue=pick([0x476227,0x395f2b,0x603738,0x445b32]);
   ell(x,floor+.16+sy*.398,v,.83,.77*sy,.69,new T.Color(hue).multiplyScalar(.38),grass);
   for(let k of [-1,0,1])inst(newShrub,grass,x+k*.313,floor+.173+sy*R(.36,.65),v+R(-.094,.094),.775,sy*.81,.843,hue,R(-.3,.3),true)
  }
  for(let x of [12.64,31.42,45.24]) {
   let v=z+a*(a===1?2.567:2.811);
   post(x,floor,v,18.12,.061,0xbbb2a0,plaster);
   for(let k=1;k<10;k++)post(x,floor+1.79*k,v,.054,.084,0x837e71)
  }
 }
 // 上行阶梯在东端，朝球顶上行，中间的平台随照片估算
 let u=58.021,h=floor;
 for(let j=0;j<25;j++){
   let w0=j===12?1.95:.384;
   if(j!==12)h+=span/24;
   box(u+w0*.5,h*.5,z,w0+.0005,h,4.49,0xa39a8b,pave);
   for(let a of [-1,1])box(u+w0*.5,h*.5+.103,z+a*2.69,w0-.004,h+.187,.923,0x726c56,weather);
   u+=w0
 }
 ground((u+84)*.5,z,84-u,6.33,h,0x9e9687,pave);
 seed=saved
}


// ── 西楼出口 ──
// 直接对照西侧实景。由楼内向操场看时，左侧在本地 +Z，右侧在 -Z。
function westStairs(){
 const z=-79;
 // 从上方院落向西，一段下行阶梯、平台、再往跑道下行
 for(let j=0;j<14;j++){
  let h=4.115-(j+1)*.155,x=-3.54-j*.39;
  box(x,h*.5,z,.39,h,9.17,0xb6afa4,pave);
  box(x-.192,h-.026,z,.033,.04,9.15,0x938475);
  clearBox('下行台阶',x,z,.39,9.17,0,h);
 }
 box(-13.7525,.935,z,9.895,1.87,11.65,0x958d7c);
 ground(-13.7525,z,9.895,11.65,1.945,0xb2b0ac,pave);
 for(let j=0;j<12;j++){
  let h=1.945-(j+1)*.143,x=-18.89-j*.38;
  box(x,h*.5,z,.38,h,10.59,0xb4ac9e,pave);
  box(x-.192,h-.027,z,.026,.036,10.56,0x837565);
  clearBox('操场入口下行',x,z,.38,10.59,0,h)
 }
 clearBox('西楼低台',-13.7525,z,9.895,10.5,0,1.945);
 // 南面的红砖教室、窗台和深紫叶地被
 const s=-74.08,n=-83.93;
 box(-10.25,8.43,s+.91,13.91,16.86,1.82,0x9c5240,brick);
 for(let j=0;j<4;j++){
  let y=5.31+j*3.66;
  win(-5.61,y,s,3.15,1.88,-1,4,0xede6d7);
  win(-9.43,y,s,1.62,1.88,-1,2,0xebebe2);
  win(-12.25,y,s,1.55,1.88,-1,2,0xebebe2);
  win(-15.21,y,s,1.68,1.88,-1,2,0xe8e6e2);
  for(let dy of [.12,.25])box(-10.25,y+dy+1.51,s-.078,13.91,.058,.19,ivory);
 }
 for(let x of [-3.58,-7.57,-16.51])box(x,8.55,s-.11,.38,16.99,.29,0xab624d,brick);
 box(-9.69,2.965,-75.04,12.69,3.19,1.38,0x746454,brick);
 box(-9.69,4.575,-75.04,12.75,.115,1.57,ivory);
 for(let i=0;i<12;i++)box(-15.82+i*1.1,3.115,-75.78,.098,2.77,.09,0x988777);
 for(let j=0;j<6;j++)box(-9.69,2.215+j*.39,-75.78,12.74,.054,.08,0x9c8d7d);
 for(let i=0;i<55;i++){
  for(let k of [0,1]){
   let x=-3.97-i*.207,c=k?-82.39:-75;
   inst(newShrub,grass,x,k?(x> -9?4.315+(x+3.47)*.344:2.415):4.715,c+R(-.32,.32),R(.42,.68),R(.24,.46),R(.63,.86),pick([0x502f30,0x613b3c,0x493339,0x382d31]),.054,true);
  }
 }
 for(let j=0;j<4;j++){
  let y=5.31+j*3.66;
  for(let s1 of [-1,1])box(-10.25,y+s1*1.388,s-.143,13.91,.776,.297,0x975246,brick);
  for(let [xx,ww] of [[-3.672,.545],[-7.934,1.146],[-10.855,1.024],[-13.724,1.169],[-16.65,.84]]){
   box(xx,y,s-.145,ww,2.091,.299,0xa25442,brick)
  }
 }
 for(let x of [-15.96,-16.28]){
  post(x,1.33,s-.352,15.51,.081,0xbebcb4,plaster);
  for(let j=0;j<9;j++)post(x,j*1.66+1.66,s-.352,.061,.098,0x80766b)
 }
 for(let x of [-16.5,-12.6,-8.7]){
  box(x,2.765,n+.93,.18,1.51,1.95,0xc3bDB1);
  for(let k=0;k<3;k++)box(x+.396,2.03+k*.137,n+1.7-k*.366,.994,.153,.388,0xaaa299,pave)
 }
 // 背阴面入口、浅色瓷砖、小楼梯
 box(-10.17,6.6,n-1.08,14.2,2.68,2.16,0xd7cec0,cladding);
 box(-10.17,12.31,n-1.09,14.2,8.76,2.17,0x995040,brick);
 for(let x of [-3.47,-7.35,-10.35,-13.61,-16.79]){
  box(x,3.21,n-.27,.52,5.14,1.46,0xd8cfc0,cladding);
  box(x,1.65,n+.47,.56,.84,.126,0xb2a694)
 }
 for(let x of [-5.5,-8.9,-12.11,-15.31]){
  box(x,3.18,n-1.151,3.48,4.12,.58,0x413f3d);
  win(x,3.38,n-.84,2.14,2.85,1,3,0x70685b);
  win(x,9.77,n,2.16,1.81,1,2,0x907562)
 }
 box(-13.83,6.27,n+1,5.28,.4,2.68,0xc5b8aa,tile);
 box(-13.49,5.82,n+.49,4.65,.47,.88,0xc0b4a2);
 for(let i=0;i<14;i++){
  let h=4.095-(i+1)*.155;
  box(-3.55-i*.39,h*.5,n+1.52,.399,h+.359,.98,0x89765f);
  if(i%4===0)post(-3.55-i*.39,h,n+1.95,.98,.037,steel)
 }
 for(let dy of [.39,.69,.99])beam([-3.48,3.955+dy,n+1.95],[-8.66,1.925+dy,n+1.95],.03,alum);
 for(let a of [-1,1])clearBox('连廊花池',-10,z+3.75*a,13.6,1.5,0,5.3);
 for(let i=0;i<2;i++){
  let x=-15+i*2;
  box(x,3.95,s-.28,.075,.11,1.34,steel);
  box(x,3.91,s-.77,.29,.11,.42,ivory)
 }
}


// ── 建筑细节 ──
function neighborhood(){
 for(const {x,z,w,d,top:y} of blocks){
  if(y>36||x>226||x< -189||z>214||z< -211)continue;
  const floors=Math.round(y/3.22);
  specimen(x,z,()=>{
   let col=pick([0xb7b3ac,0xd0c7bb,0xc2b8b0,0xa7afac]);
   // 巷口滴水檐、雨落管和屋面设备
   for(let a of [-1,1]){
    box(x+w*.5*a,y-.084,z,.56,.24,d+.33,col,weather,0,false);
    const p=x+.455*w*a;
    post(p,.002,z+d/2+.168,y,.063,0x968980,metal);
    post(p,.002,z-d/2-.173,y,.062,0xb7b1aa,metal)
   }
   if(x<-124||z>198||z<=-172||x>200){
    for(let j=0;j<floors;j++){
     const yy=j*3.22+1.71;
     const a=x<-124?1:-1,side=x+a*(w/2+.077);
     for(let b of [-1,1]){
      let zz=z+b*d*.319;
      if((j+b)%2===0){
       box(side+.314*a,yy-.566,zz,.69,.56,1.02,0xb0aba2);
       box(side+.673*a,yy-.566,zz,.039,.413,.873,0x514f4d)
      }
      box(side+.07*a,yy+1.013,zz,.64,.127,2.53,col);
      box(side+.043*a,yy+1.014,z+b*d*.149,.53,.112,d*.27,col)
     }
     if(z>198&&j>=3){
       let zz=z-d/2;
       for(let k=0;k<4;k++){
        let p=x+(k-1.5)*5.34;
        win(p,yy,zz,3.36,1.79,-1,4,0x9e9e99);
        box(p,yy-.91,zz-.37,3.65,.135,1.05,col);
        box(p,yy-.35,zz-.795,3.47,.056,.076,steel,metal);
        for(let u=-3;u<=3;u++)box(p+u*.512,yy-.65,zz-.79,.051,.626,.051,0x797878,metal)
       }
     }
    }
    if(rnd()>.2){
     const h=y+2.66,p=x-.221*w;
     for(let i of [-1,1])post(p+.48*i,y,z,h-y,.046,steel);
     inst(poleG,metal,p,h,z,.957,1.71,.957,0xd2d0c8,[0,0,PI/2],true,86);
     for(let k of [-1,1])inst(poleG,metal,p+.727*k,h,z,.986,.068,.986,0x596b73,[0,0,PI/2],true,74);
     box(p,h-.77,z+1.11,1.77,.13,1.95,0x394c54,glass,[.68,0,0]);
     for(let m=0;m<14;m++)beam([p-.78+.119*m,h-.064,z+.34],[p-.78+.119*m,h-1.31,z+1.911],.042,0x526370)
    }
   }
  });
 }
 // 南门对面的店面和路缘排水
 for(let k=0;k<32;k++){
  let x=-122.94+k*5.45;
  const p=200.06;
  for(let q of [-1,1])box(x+2.45*q,1.49,p+.63,.131,2.88,.19,0xaaa295,metal);
  for(let j=0;j<3;j++)box(x,.108+j*.054,p+.5+j*.26,4.87,.195,.261,0x968a7a,pave);
  if(k%5===0)for(let s=0;s<19;s++)box(x,2.72-s*.115,p+.647,4.84,.108,.049,0x99968a,metal);
  if(k%4===1)vehicle(x,199.13,0x828891,.03)
 }
 for(let a of [-1,1]){
  for(let j=0;j<34;j++)box(-118+j*5.5,.106,191.12+8.13*a,5.438,.166,.195,0x99968d,weather);
  if(a>0)for(let k=0;k<7;k++){
   let x=-114+k*18.2;
   for(let s=0;s<8;s++)box(x+s*.089,.067,198.826,.061,.043,.3,0x343635,metal)
  }
 }
 // 主广场两边停车及入口立柱
 for(let a of [-1,1]){
  for(let i=0;i<3;i++){
   let z=-26.81+a*(8.08+i*2.92);
   if(i===0||i===1&&a<0)vehicle(83.47,z,[0x636669,0xe5e2d9,0x9fa3a2][i],a===1?PI:0,i===2?0:1.026);
  }
 }
}
function construction(){
 neighborhood();roofline();
 // 体育馆北墙检修走道、通风百叶和落水
 for(let x=-93;x<-33;x+=9.2){
  post(x,0,-178.29,18.76,.083,0xd9cfc3);
  for(let i=0;i<10;i++)post(x,.735+i*1.81,-178.29,.096,.104,0x938f85,metal);
  for(let j=0;j<3;j++)win(x+3.94,6.42+j*4.73,-178.02,5.11,1.93,-1,5,0x827371);
 }
 for(let i=0;i<6;i++){
  let z=-175.69+5.78*i;
  win(-31.39,16.07,z,4.78,1.69,1,4,0xe7e1ce,true)
 }
 // 女儿墙的收水坡、溢水口、沿墙管卡及花架落脚
 for(let [x,z,w,d,h] of [[39,-69,89,11,22.62],[56,-89,125,10,22.62],[113,30,88,13.6,22.8],[123.5,-69,51,13.4,22.8]]){
  for(let a of [-1,1]){
   for(let k=.5;k<w/4;k++){
    const cx=x-w/2+k*4;
    box(cx,h+.086,z+a*(d/2-.467),3.96,.161,.576,0x857e73,weather);
    box(cx,h+.055,z,.063,.071,d-.96,0x564f48,metal);
    if(k%5===.5){
     let zz=z+a*(d/2-.538);
     box(cx,h+.173,zz,.418,.031,.534,0x463e39,metal);
     for(let t=-2;t<=2;t++)box(cx+t*.069,h+.2,zz,.034,.034,.518,0x97847d,metal)
    }
    if(x===39||x===56){
     box(cx,h+.21,z+a*(d/2+2.28),.72,.57,.88,0xaaa093,weather);
     box(cx,h+2.953,z+a*(d/2+2.11),.451,.121,1.68,0x9e958a,weather)
    }
   }
   box(x,h+.249,z+a*(d/2-1.164),w-.58,.115,.108,0x727779,metal);
   for(let i=0;i<2;i++)beam([x-w*.43,h+.34,z+a*(d/2-1.17+i*.159)],[x+w*.43,h+.34,z+a*(d/2-1.17+i*.159)],.036,0x93918d)
  }
 }
 for(let j=0;j<2;j++){
  let y=22.69+j*3.68;
  for(let i=0;i<36;i++){
   let a=i*tau/36;
   box(95+5.881*S(a),y+2.17,-75+5.881*C(a),1.012,.072,.046,steel,metal,a);
   box(95+5.884*S(a+.087),y+2.05,-75+5.884*C(a+.087),.061,1.927,.086,ivory,metal,a+.087);
   if(i%3===1)box(95+5.89*S(a),y+.795,-75+5.89*C(a),1.75,.283,.309,0x8d8683,weather,a)
  }
 }
 for(let i=0;i<42;i++){
  let a=i*tau/42;
  post(95+6.12*S(a),29.99,-75+6.12*C(a),1.119,.026,0x949597);
  for(let dy of [.54,1.12])beam([95+6.12*S(a),29.99+dy,-75+6.12*C(a)],[95+6.12*S(a+tau/42),29.99+dy,-75+6.12*C(a+tau/42)],.023,steel)
 }
 // 为几何球的每一拼角加装扣节点
 const g=new T.IcosahedronGeometry(1,5),P=g.attributes.position,seen=new Set();
 for(let i=0;i<P.count;i++){
  let p=V().fromBufferAttribute(P,i).applyAxisAngle(Z,.55357);
  let key=p.toArray().map(q=>q.toFixed(3)).join(',');
  if(p.y<-.56||seen.has(key))continue;seen.add(key);
  p.multiplyScalar(6.702);
  ell(95+p.x,33.45+p.y,-75+p.z,.132,.131,.133,0x858985,metal)
 }
 for(let j=0;j<7;j++){
  let y=j*3.8+.49;
  for(let a of [-1,1])box(133.7+a*1.72,y,-59.359,1.428,.031,.043,0x965847);
  for(let i=0;i<3;i++)box(99.5+i*10.5,.294+j*3.8,-62.061,.146,.124,.147,0x93978e,metal)
 }
 for(let k of [99.07,120.03,130.95]){
  post(k,.18,-61.704,18.51,.054,0xb6aba0,wall);
  for(let i=0;i<=10;i++)post(k,.66+i*1.76,-61.704,.076,.066,0x8a7970,metal)
 }
 for(let z of [-59.75,-36.67,6.32,35.57]){
  for(let k=0;k<7;k++){
    beam([148.33,.109,z+.28+k*.069],[148.82,.109,z+.28+k*.069],.024,0x454140)
  }
 }
}
