'use strict';

// ── timeline ──
const TL={DURATION:97,FPS:60,HUD_ON:[4.3,92.5],TEXT:[]};if(typeof module!=='undefined')module.exports=TL;


// ── 飞行 ──
// X沿楼长方向指东，Y竖直向上，Z向南。第四项是沿线速度意图（m/s），不是计时点。
const flight=[
 [184,5.15,-20.98,6,'建设路'],[171,4.57,-23.7,5.3],[159,3.28,-30.35,6.5,'东门'],[151,2.93,-29.65,6.1],
 [144,3.09,-27.73,5.56,'拜石广场'],[138,3.61,-26.68,5.8],[129,4.88,-26.36,6.85,'池面'],[119,6.27,-26.57,7.4],
 [110,7.94,-27.8,8],[104,9.06,-33.8,9,'庆同楼'],[104.8,11.3,-42.1,10.6],[109,18.9,-53.2,11.2],
 [110,28.65,-63.26,10.52],[106.9,34.68,-74.31,9.8,'球顶'],[100.2,36.95,-85.93,9.42],[89,35.18,-89.61,9.5],
 [75,31.41,-85.8,11.12],[58,28.14,-79.6,11.4,'楼顶花架'],[51.37,26.73,-79,9.68],[41.1,21.24,-79,10.4],[28,10.73,-79,11.24],
 [18,6.23,-79,10.21],[8,5.74,-79,9.71,'教学楼连廊'],[-4.45,4.95,-79,9.48],[-19,2.48,-79,11.31,'西侧挑廊'],
 [-30,5.85,-84.1,11.72],[-33.11,11.59,-97.1,13],[-27,12.1,-117,15.1],[-23.12,11.81,-136,13.6,'体育馆'],
 [-23.63,10.41,-152,11.38,'北塘'],[-24.9,15.8,-168.32,11.89],[-36.4,22.7,-181.91,11.74],[-54.32,25.44,-179.4,12],
 [-70.5,24.15,-169.7,12.59,'体育馆屋面'],[-77.9,23.05,-153.06,13.54],[-78.1,20.61,-138.88,15.74],
 [-76.8,12,-113,19.3,'北端球台'],[-74.1,5.27,-82.5,21.76],[-71.49,3.72,-61,21.16],
 [-67.42,1.83,-23.54,22.38,'足球场'],[-68,1.55,13,22.43],[-76.7,6.92,42.31,20.7],
 [-93.44,12.71,52.71,17.26,'南弯道'],[-109.8,11.54,42.8,16.98],[-115,5.01,21.5,18.4],
 [-114.8,2.61,-17,21.59],[-114.34,1.39,-54.695,19.5,'西直道']
];
for(let k=1;k<=8;k++){const a=PI+k*PI/8;flight.push([-73.3+41.03*C(a),1.19+2.14*(.5+.5*C(2*a)),-54.695+41.03*S(a),k===4?16.4:17.64,k===4?'北弯道':''])}
flight.push([-32.15,3.71,-32,16.73],[-31.82,4.35,-11,16.4,'白棚长阶'],[-30.7,3.75,5,15.72],
 [-28.95,2.3,19.85,14.93],[-23.67,1.66,37,15.61,'林荫道'],[-23.07,1.42,64,17.03],[-23.84,2.31,90,16.66],[-23.18,1.57,119,16.9],
 [-23.37,1.76,139,16.34],[-24.13,2.14,157,15.64],[-28.22,2.75,174.5,14.96,'南门'],[-30.47,4.6,184.24,13.86],
 [-42.55,15.22,188.47,15.26],[-61.37,35.5,187,22.86,'起飞'],[-94.22,65.1,180.11,26.26],
 [-135,97.2,168,29.28],[-179,131,143,29.82,'全景'],[-218,161,105,28.44],[-246,183,66,21.44]);
const curve=new T.CatmullRomCurve3(flight.map(a=>V(...a.slice(0,3))),false,'centripetal');
const data=[],nodes=[],span=160,N=(flight.length-1)*span;let lengthM=0,elapsed=0;
for(let i=0;i<=N;i++){
 let u=i/N,p=curve.getPoint(u),k=Math.min(flight.length-2,Math.floor(i/span)),a=flight[k],b=flight[k+1];
 let sp=mix(a[3],b[3],soft(0,1,i/span-k));
 if(i>0){let d=p.distanceTo(data[i-1].p);lengthM+=d;elapsed+=d/sp}
 const row={t:elapsed,s:lengthM,p,sp};data.push(row);if(i%span===0)nodes.push(row)
}
function oldCourse(t){
 let e=t*elapsed/85;
 if(e<0||e>elapsed){let j=e<0?0:N;let f=data[j];return f.p.clone().addScaledVector(curve.getTangent(j/N),(e-f.t)*f.sp)}
 let l=0,h=N;while(h>l+1){let m=(l+h)>>1;if(data[m].t<=e)l=m;else h=m}
 return data[l].p.clone().lerp(data[h].p,(e-data[l].t)/(data[h].t-data[l].t))
}
// 局部按秒指定速度变化，C1 Hermite 插值。衔接两端沿用相同的切矢。
function section(knots){
 const a=knots.map(([t,...xyz])=>({t,p:xyz.length?V(...xyz):oldCourse(t>70?t-12:t)}));
 a.forEach((v,i)=>{
   let u=a[Math.max(0,i-1)],w=a[Math.min(i+1,a.length-1)];
   v.d=w.p.clone().sub(u.p).multiplyScalar(1/(w.t-u.t));
   if(u===v||w===v){let s=v.t>70?v.t-12:v.t;v.d=oldCourse(s+.02).sub(oldCourse(s-.02)).multiplyScalar(25)}
 });
 return t=>{
  let i=1;while(i<a.length-1&&t>a[i].t)i++;
  let u=a[i-1],v=a[i],h=v.t-u.t,f=(t-u.t)/h;
  return u.p.clone().lerp(v.p,f*f*(3-2*f)).addScaledVector(u.d,h*f*(1-f)*(1-f)).addScaledVector(v.d,-h*f*f*(1-f))
 }
}
const dive=section([[20.37],[21.12,52,27.9,-78.92],[21.96,42.08,27.42,-78.93],
 [22.43,37.18,24.57,-79.02],[23.1,33.48,15.48,-79.27],[23.63,28.52,8.77,-79.38],
 [24.2,21.9,6.12,-79.1],[24.85,14.25,5.76,-78.87],[25.47]]);
const tour=section([[59.18],[59.95,-43.36,2.8,-78.14],[60.96,-41.7,3.31,-57.26],
 [62,-44.28,3.21,-36.8],[62.9,-43.82,2.8,-22.72],[63.69,-39.12,2.21,-14.79],
 [64.4,-31.68,2.08,-11.15],[65.31,-21.45,2.51,-10.47],[66.04,-13.84,3.11,-10.96],
 [67.03,-4.82,6.74,-11.47],[67.96,3.21,10.34,-12.54],[68.62,8.01,11.35,-12.63],
 [69.31,11.66,13.69,-10.05],[70.11,11.28,16.66,-6.08],[70.79,7.43,16.93,-4.59],
 [71.42,2.57,14.46,-4.75],[72.16,-4.68,9.74,-5.97],[73.04,-14.45,4.68,-6.69],
 [73.89,-25.07,2.69,-5.94],[74.57,-31.21,2.17,-2.1],[75.39,-33.33,2.62,6.87],
 [76.35,-31.12,2.83,17.18],[77.12,-28.13,2.48,24.62],[78.25]]);
function sample(t){
 if(t>20.37&&t<25.47)return dive(t);
 if(t>59.18&&t<78.25)return tour(t);
 return oldCourse(t>=78.25?t-12:t)
}
const tp=nodes.map(q=>{let t=q.t*85/elapsed;return t<59.18?t:t<66.25?59.18+(t-59.18)*19.07/7.07:t+12});
tp[55]=62.45;tp[56]=65.32;tp[57]=68.1;tp[58]=70.3;tp[59]=74.02;tp[60]=79.53;flight[60][4]='林荫道';
flight[56][4]='白棚穿入';flight[57][4]='长阶上行';flight[58][4]='楼前转向';flight[59][4]='白棚穿出';
function path(t,scale=.196){
 const v=V();let tot=0;
 for(let i=-5;i<=5;i++){let a=Math.exp(-i*i*.15);v.addScaledVector(sample(t+i*scale*.31),a);tot+=a}
 v.multiplyScalar(1/tot);
 v.y+=.705*soft(23.98,25.96,t)*(1-soft(27.71,29.12,t));
 return v
}
function heading(t){
 const a=path(t-.39,.61),b=path(t+.96,.61);
 let dir=b.sub(a).normalize();dir.y+=.062;
 function focus(x,y,z,j,k,l,m,weight){
 let v=soft(tp[j],tp[k],t)*(1-soft(tp[l],tp[m],t))*weight;
 if(v>0)dir.lerp(V(x,y,z).sub(path(t)).normalize(),v).normalize()
 }
 dir.lerp(V(-1,.017,.037).normalize(),.78*(1-soft(1.3,3.72,t)));
 focus(110.5,3.5,-26.85,1,2,5,7,.72);
 focus(139.5,12.22,-63,6,8,9,12,.872);
 if(t>5.96&&t<13.2){
  let a=PI/180*mix(-90.3,52.1,soft(8.37,12.47,t)),b=PI/180*(5.81+1.29*soft(9.63,11.64,t)-7.7*soft(8.06,9.44,t)*(1-soft(9.52,10.96,t)));
  dir.lerp(V(S(a)*C(b),S(b),-C(a)*C(b)),soft(5.96,6.73,t)*(1-soft(12.39,13.2,t))).normalize()
 }
 focus(95,33.35,-75,10,12,14,16,.727);
 focus(-24,.89,-79,21,22,23,24,.42);
 focus(-1,1.1,-157,26,28,29,31,.538);
 dir.y-=.72*soft(31.37,34.09,t)*(1-soft(35.01,38.46,t));dir.normalize();
 focus(-79,8.1,-83,32,34,35,37,.32);
 // 在顶端向右侧倾，提前看向长阶，出拱棚时视线随弯道展开。
 const stepView=soft(61.47,63.51,t)*(1-soft(64.86,66.61,t));
 if(stepView>0)dir.lerp(V(-5.8,5.53,-9.42).sub(path(t)).normalize(),.58*stepView).normalize();
 dir.y-=.541*soft(67.96,69.23,t)*(1-soft(69.92,71.84,t));
 dir.y-=.122*soft(21.25,22.21,t)*(1-soft(22.93,23.73,t));dir.normalize();
 const start=tp.at(-10);
 if(t>start){
  let target=V(15,9,-35).sub(path(t)).normalize();
  let w=soft(start,tp.at(-4),t),angle=Math.atan2(target.x,target.z);if(angle>0)angle-=tau;
  const yaw=mix(-.159,angle,w),tilt=mix(.069,Math.asin(Math.max(-1,Math.min(1,target.y))),w)-.163*Math.sin(w*PI);
  dir.lerp(V(S(yaw)*C(tilt),S(tilt),C(yaw)*C(tilt)),soft(start,start+1.52,t)).normalize()
 }
 return dir.normalize()
}
function fly(t){
 let p=path(t),q=V(),norm=0;
 const ease=.108+.236*soft(66.9,69.34,t)*(1-soft(69.96,72.69,t))+.163*soft(31.6,33.93,t)*(1-soft(35,38.71,t));
 for(let i=-6;i<=6;i++){let w=Math.exp(-i*i*.11);q.addScaledVector(heading(t+i*ease),w);norm+=w}
 q.normalize();const a=path(t-.08,.58).sub(path(t-1.04,.58)).normalize(),b=path(t+1.14,.58).sub(path(t+.18,.58)).normalize();
 const bank=Math.tanh(a.cross(b).y*.91)*.55*(1-soft(tp.at(-7),tp.at(-4),t))+.112*S((t-21.35)*2.14)*soft(20.34,21.68,t)*(1-soft(23.39,24.83,t));
 camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(p.clone().add(q));camera.rotateZ(bank);
 camera.fov=87-26*soft(4.51,7.76,t)*(1-soft(9.17,11.58,t))+soft(2.3,8,t)*4-10*soft(tp.at(-7),TL.DURATION,t)+6*soft(21.11,22.78,t)*(1-soft(23.7,25.43,t))+4*soft(68.18,69.47,t)*(1-soft(73.58,75.54,t));camera.updateProjectionMatrix();camera.updateMatrixWorld();
 return {p,q,bank}
}
function checkPath(){
 let pts=[],probes=[],hazards=[],prev=null,full=0,speeds=[],rot=[],clear=Infinity;
 for(let f=0;f<TL.DURATION*60;f++){
  let t=f/60,{p,q,bank}=fly(t),v=prev?60*p.distanceTo(prev.p):0;
  if(prev){speeds.push(v);full+=v/60;rot.push(60*180/PI*camera.quaternion.angleTo(prev.ori))}
  prev={p,ori:camera.quaternion.clone()};
  const focus=V(159.41,7.91,-19.86).project(camera);
  if(t<=1.38)probes.push({frame:f,x:540*(1+focus.x),y:960*(1-focus.y)});
  let dmin=p.y-.24,n='地面';
  for(let h of AABBs){
   let a=Math.abs(p.x-h.x)-h.w/2,b=Math.abs(p.z-h.z)-h.d/2,c=Math.max(p.y-h.y1,h.y0-p.y);
   if(Math.max(a,b,c)>=dmin)continue;
   let d=Math.hypot(Math.max(a,0),Math.max(b,0),Math.max(c,0));
   if(d<dmin){dmin=d;n=h.name}
  }
  if(dmin<.58&&(!hazards.length||hazards.at(-1)[0]+.16<t))hazards.push([t,n,dmin,...p.toArray()]);
  clear=Math.min(clear,dmin);pts.push([f,...p.toArray(),...q.toArray(),bank,v,dmin,full].map(a=>+a.toFixed(4)))
 }
 return {pts,probes,report:{length:full,minSpeed:Math.min(...speeds),maxSpeed:Math.max(...speeds),maxTurn:Math.max(...rot),clear,hazards,sections:flight.map((r,i)=>[r[4],+tp[i].toFixed(2)]).filter(a=>a[0])}}
}
