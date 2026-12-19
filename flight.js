'use strict';

// ── timeline ──
const TL={DURATION:94,FPS:60,HUD_ON:[4.3,89.5],TEXT:[]};if(typeof module!=='undefined')module.exports=TL;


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
function section(knots,ref=oldCourse){
 const a=knots.map(([t,...xyz])=>({t,p:xyz.length?V(...xyz):ref(t)}));
 a.forEach((v,i)=>{
   let u=a[Math.max(0,i-1)],w=a[Math.min(i+1,a.length-1)];
   v.d=w.p.clone().sub(u.p).multiplyScalar(1/(w.t-u.t));
   if(u===v||w===v){let s=v.t;v.d=ref(s+.02).sub(ref(s-.02)).multiplyScalar(25)}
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
// 北侧球台下压过球门，从中圈转入白棚。保留白棚与长阶的穿越速度。
const shortcut=section([[42.45],[43.31,-75.21,5.91,-86.33],
 [44.16,-73.54,3.89,-65.01],[44.95,-72.95,2.26,-45.98],[45.72,-71.69,1.58,-27.84],
 [46.31,-68.09,1.41,-16.89],[46.92,-60.49,1.7,-11.22],[47.73,-50.62,1.95,-9.72],
 [48.55,-41.45,2.02,-10.11],[49.4,-31.68,2.08,-11.15],[50.31,-21.45,2.51,-10.47],
 [51.04,-13.84,3.11,-10.96],[52.03,-4.82,6.74,-11.47],[52.96,3.21,10.34,-12.54],
 [53.62,8.01,11.35,-12.63],[54.31,11.66,13.69,-10.05],[55.11,11.28,16.66,-6.08],
 [55.79,7.43,16.93,-4.59],[56.42,2.57,14.46,-4.75],[57.16,-4.68,9.74,-5.97],
 [58.04,-14.45,4.68,-6.69],[58.89,-25.07,2.69,-5.94],[59.57,-31.21,2.17,-2.1],
 [60.39,-33.33,2.62,6.87],[61.35,-31.12,2.83,17.18],[62.12,-28.13,2.48,24.62],[63.25]],
 t=>oldCourse(t<60?t:t+3));
// 从校内穿门，再向街道上空拉升、转头看门外的 TZ 正面。
const gateRun=section([[67.4],[68.66,-23.41,1.96,141.56],[69.84,-24.22,2.55,157.89],
 [70.72,-24.5,2.77,168.27],[71.25,-24.61,2.82,174.5],[71.94,-24.91,3.53,182.15],
 [72.74,-25.45,5.74,190.08],[73.51,-26.51,7.74,195.15],[74.1,-28.14,9.14,197.14],
 [74.69,-31.6,11.52,197.35],[75.34,-40.26,18.04,194.45],[75.89,-51.64,27.39,189.87],[76.6]],
 t=>oldCourse(t<70?t+3:t));
function sample(t){
 if(t>20.37&&t<25.47)return dive(t);
 if(t>42.45&&t<63.25)return shortcut(t);
 if(t>=63.25&&t<=67.4)return oldCourse(t+3);
 if(t>67.4&&t<76.6)return gateRun(t);
 return oldCourse(t)
}
const tp=nodes.map(q=>q.t*85/elapsed);
const oldLabels=[...flight.slice(0,37).map((a,i)=>[a[4],+tp[i].toFixed(2)]).filter(a=>a[0]),
 ['中圈斜穿',46.45],['白棚穿入',49.98],['长阶上行',52.03],['楼前转向',55.12],['白棚穿出',58.83],
 ['林荫道',64.53],['南门',71.25],['TZ 正面',74.08],['起飞',76.3],['全景',81.31]];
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
 const stepView=soft(46.17,48.05,t)*(1-soft(49.86,51.61,t));
 if(stepView>0)dir.lerp(V(-5.8,5.53,-9.42).sub(path(t)).normalize(),.46*stepView).normalize();
 dir.y-=.541*soft(52.96,54.23,t)*(1-soft(54.92,56.84,t));
 dir.y-=.122*soft(21.25,22.21,t)*(1-soft(22.93,23.73,t));dir.normalize();
 if(t>68.8){
  const p=path(t),gate=V(-23.67,4.47,174.5).sub(p).normalize(),all=V(15,9,-35).sub(p).normalize();
  const u=sat((t-71.33)/2.71),r=.24;
  const turn=(u<r?u*u/(2*r):u>1-r?1-r-(1-u)*(1-u)/(2*r):u-r/2)/(1-r);
  const sight=v=>{const a=Math.atan2(v.x,v.z);return a>0?a-tau:a};
  const wide=soft(74.38,79.56,t);
  const yaw=mix(-.022,mix(mix(-PI,sight(gate),soft(72.0,73.2,t)),sight(all),wide),turn);
  const tilt=mix(.074,mix(Math.asin(Math.max(-1,Math.min(1,gate.y))),Math.asin(Math.max(-1,Math.min(1,all.y))),wide),soft(71.84,74.1,t))-.122*Math.sin(turn*PI);
  dir.lerp(V(S(yaw)*C(tilt),S(tilt),C(yaw)*C(tilt)),soft(68.8,70.85,t)).normalize()
 }
 return dir.normalize()
}
function flyBase(t){
 let p=path(t),q=V(),norm=0;
 const ease=.108+.236*soft(51.9,54.34,t)*(1-soft(54.96,57.69,t))+.163*soft(31.6,33.93,t)*(1-soft(35,38.71,t));
 for(let i=-6;i<=6;i++){let w=Math.exp(-i*i*.11);q.addScaledVector(heading(t+i*ease),w);norm+=w}
 q.normalize();const a=path(t-.08,.58).sub(path(t-1.04,.58)).normalize(),b=path(t+1.14,.58).sub(path(t+.18,.58)).normalize();
 const bank=Math.tanh(a.cross(b).y*.91)*.55*(1-soft(70.45,72.52,t))+.112*S((t-21.35)*2.14)*soft(20.34,21.68,t)*(1-soft(23.39,24.83,t));
 camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(p.clone().add(q));camera.rotateZ(bank);
 camera.fov=87-26*soft(4.51,7.76,t)*(1-soft(9.17,11.58,t))+soft(2.3,8,t)*4-10*soft(tp.at(-7),85,t)+6*soft(21.11,22.78,t)*(1-soft(23.7,25.43,t))+4*soft(53.18,54.47,t)*(1-soft(58.58,60.54,t))-7.6*soft(72.68,74.04,t)*(1-soft(74.8,77.92,t));camera.updateProjectionMatrix();camera.updateMatrixWorld();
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
 return {pts,probes,report:{length:full,minSpeed:Math.min(...speeds),maxSpeed:Math.max(...speeds),maxTurn:Math.max(...rot),clear,hazards,sections:routeLabels}}
}


// TH-07. The loop starts and ends with the position and tangent from the previous course.
// The original timing is left intact on either side of the detour.
const southLoop=section([
 [8.86],[9.72,118.37,6.47,-26.19],[10.5,110.73,8.61,-24.76],
 [11.28,102.23,11.77,-20.29],[12.06,94.18,16.48,-12.59],[12.84,87.03,17.93,-3.08],
 [13.53,81.09,16.57,4.91],[14.19,76.37,15.19,9.48],[14.91,72,14.59,10.89],
 [15.57,68.11,15.42,9.61],[16.26,65.82,18.47,4.57],[16.95,69.17,21.46,-2.75],
 [17.68,77.51,21.67,-9.11],[18.44,87.25,19.35,-15.76],
 [19.26,97.92,15.4,-22.19],[19.92,103.01,12.09,-28.8],[20.58,104.27,10.78,-35.17],
 [21.17,104.11,11.23,-39.89],[21.85]
 ],s=>oldCourse(s<16?s:s-9));
function labPoint(t){
 const p=V();let w=0;
 for(let i=-5;i<=5;i++){const k=Math.exp(-i*i*.18),at=t+i*.062;p.addScaledVector(at<8.86?oldCourse(at):at>21.85?oldCourse(at-9):southLoop(at),k);w+=k}
 return p.multiplyScalar(1/w)
}
// Unwrapped yaw keeps the camera gliding through south and across the plaza.
const arcView=section([
 [7.33,-89.73,5.7,-2.3],[8.27,-89.8,4.81,-1.54],[9.05,-93.4,2.38,2.8],
 [10.04,-108.3,2.35,9.8],[11.16,-129.72,2.22,12.4],[12.05,-146.8,-1.95,8],
 [13.10,-153.15,-5.64,3.1],[14,-163.8,-1.65,.47],[14.85,-184.18,-1.35,-1.21],
 [15.63,-201.35,-4.34,-3.84],[16.27,-216.84,-10.62,-10.31],
 [17.11,-259.8,-21.48,-13.5],[18.16,-294.07,-30.68,-5.8],
 [18.86,-302.83,-34.38,-3.85],[19.62,-333.96,-14.45,-6.22],
 [20.27,-350.3,-.92,-5.3],[20.91,-343.48,6.15,-2.4],[21.54,-332.71,11.72,1.94],[22.44,-348,33.6,5]
 ],()=>V(-90,5,0));
function fly(t){
 if(t<7.35||t>=22.39)return flyBase(t>15?t-9:t);
 const old=flyBase(t<15?t:t-9),p=labPoint(t),q=V();
 const fov=camera.fov,weight=soft(7.35,8.42,t)*(1-soft(21.08,22.39,t));
 let roll=0,all=0;
 for(let i=-6;i<=6;i++){
  const s=t+i*.108,w=Math.exp(-i*i*.11),v=arcView(Math.max(7.33,Math.min(s,22.44)));
  const yaw=v.x*PI/180,tilt=v.y*PI/180,d=V(S(yaw)*C(tilt),S(tilt),-C(yaw)*C(tilt));
  const follow=soft(11.89,13.51,s)*(1-soft(15.68,16.63,s));
  if(follow>0)d.lerp(V(73.26,14.35,22.9).sub(labPoint(s)).normalize(),follow*.96).normalize();
  q.addScaledVector(d,w);roll+=w*v.z;all+=w
 }
 const bank=mix(old.bank,roll*PI/(all*180),weight);
 if(t<=9.38||t>=21.43)p.lerp(old.p,1-soft(8.39,8.99,t)*(1-soft(21.64,22.24,t)));
 q.normalize().lerp(old.q,1-weight).normalize();
 const field=65+18*soft(9.08,11.66,t)-26.7*soft(11.83,14.36,t)+32.1*soft(15.25,17.38,t)-26.8*soft(17.18,18.54,t)+29.4*soft(18.82,20.62,t);
 camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(p.clone().add(q));camera.rotateZ(bank);
 camera.fov=mix(fov,field,weight);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 return {p,q,bank}
}

const routeLabels=oldLabels.map(([a,b])=>[a,b<10?b:+(b+9).toFixed(2)]);routeLabels.splice(4,0,['实验楼题字',14.7],['碑背回望',18.7]);
