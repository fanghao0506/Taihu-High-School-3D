'use strict';

// ── 看校园 ──
sceneReady.then(()=>{openCampus();document.getElementById('loading').remove()}).catch(showFailure);
function openCampus(){
// 名称、飞行时刻、观察点 X/Z/Y、距离、方位、介绍、仰角、图标修正 X/Y（示意图单位）。
const places=[
 ['东门',1.31,159.4,-19.86,8.2,16,PI/2,'从建设路飞入东门。校名逐字依照实拍取形，门岗进深和两侧间距按照片估算。',.05,24,-6],
 ['拜石广场',8.15,110.7,-26.81,3.66,12.5,PI/2,'面向水池的是校训「难学能学，难行能行」。切换自由环视，可以拉近看碑刻。',.05,45,-4],
 ['逸夫楼',8.86,75,-26.81,11,32,1.13,'红墙之间，蓝色玻璃幕墙向内折进。斜看能看清大屏支架、折角和屋顶铁塔。',.185,-23,-3],
 ['实验楼题字',14.75,73.23,23.004,14.36,11.7,PI,'飞过树梢，看实验楼北面的「好好学习，天天向上」。红字和落款沿实拍笔画建模。',.048,-2,25],
 ['碑背花池',18.62,109.94,-27.47,3.4,9.5,-1.23,'折回广场，从背面看两面题字墙。花池旁有三级踏步，与正面的校训碑共用一座石台。',.205,-13,46],
 ['两楼雨棚',20.61,106.94,-66.21,7.12,19.8,-.085,'庆同楼和勤学楼之间是低矮的钢架玻璃雨棚。上部楼体各自收边，内部是否连通尚未确认。',.31,39,-16],
 ['勤学楼',23.52,93,-73,20.8,51,.26,'迎着玻璃门头向上飞，掠过球顶，再转向楼顶花架。球顶尺寸和屋面设备按航拍估算。',.53,-29,-45],
 ['楼间通廊',33.95,4,-79,6.61,15,PI/2,'朝操场看，石板路穿过双柱，沿台阶向西下行。向东回望可以看见球顶。',.05],
 ['体育馆与荷塘',41.18,-20,-154,6,66,.69,'镜头绕过白色环形构架，掠过北塘和球台。岸线和水榭位置按实景估算。',.51],
 ['白棚长阶',58.12,-13,-9,5.5,36,-PI/2,'从操场中圈斜穿，钻入白色膜棚。两边的花台随长阶升高，镜头在楼前回转俯冲。',.048],
 ['三色线林荫道',73.35,-23.42,78,1.55,23,PI,'跟着林荫道上的三色线，从白棚一直飞到南门。树间距和树冠大小为近似值。',.073],
 ['南门',83.12,-23.57,174.5,4.84,25.71,-.082,'穿过南门后回头看，左侧的 T 柱衔接右侧的 Z 形门梁。校名按航拍取形。',.137]
];
const style=document.createElement('style');style.textContent=[
 'body{background:#0e191b;color:#eff5f0;font-family:"Microsoft YaHei UI",sans-serif;overflow-x:hidden}button,input{font:inherit;cursor:pointer}button{color:inherit;border:1px solid #3c5050;background:transparent;border-radius:6px;padding:9px 13px}button:hover{background:#29403e}button.on{background:#eac583;border-color:#eac583;color:#14201e;font-weight:600}#nav{display:block}header{display:flex;align-items:center;justify-content:space-between;padding:0 28px;border-bottom:1px solid #2a4141;height:72px}header strong{font:700 31px KaiTi,serif;letter-spacing:3px}header small{color:#b0c2bc;margin-left:14px;font-size:13px;letter-spacing:2px}header a{color:#eac583;font-size:14px;text-decoration:none}main{display:grid;grid-template-columns:minmax(0,1fr) minmax(325px,30vw);height:calc(100dvh - 72px)}section,aside{min-width:0}aside{padding:19px 24px;overflow:auto;border-left:1px solid #2a4141}#mainview{display:grid;grid-template-rows:1fr auto;min-height:0}#stage{position:relative;overflow:hidden;background:#152324;min-height:0;display:flex;align-items:center;justify-content:center}#c{margin:0;width:100%;height:100%;object-fit:contain;cursor:grab}#c:active{cursor:grabbing}#panel{padding:14px 22px 16px;display:grid;gap:12px}#bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap}#tip{font-size:13px;color:#a4bab7;margin-left:auto}#timing{display:flex;align-items:center;gap:12px;font-variant-numeric:tabular-nums;font-size:14px;color:#e5ebe4}#timing input{accent-color:#eac583;flex:1;min-width:50px}h2{font-size:17px;font-weight:550;letter-spacing:1px;margin:0 0 13px;display:flex;align-items:center;justify-content:space-between}h2 span{font-size:11px;color:#91a9a3;letter-spacing:1px}#map{width:100%;aspect-ratio:1;display:block;max-height:41vh}#map g[role=button]{cursor:pointer;outline:none}#map g[role=button]:hover circle,#map g[role=button]:focus-visible circle,#map g.active circle{fill:#eac583;stroke:#10171a}#map g.active text,#map g[role=button]:hover text,#map g[role=button]:focus-visible text{fill:#1b2927}p{line-height:1.7;margin:7px 0;color:#b3c5bf;font-size:13px}#pts{margin:15px 0;display:grid;grid-template-columns:1fr 1fr;gap:7px}#pts button{font-size:13px;text-align:left;padding:10px 6px 10px 9px}#pts b{font-variant-numeric:tabular-nums;font-size:12px;opacity:.7;margin-right:7px}#detail{min-height:98px;padding:14px 0;border-block-start:1px solid #364d49}#detail strong{color:#eac583;font-size:16px}#ground{color:#879e97;font-size:11px;display:flex;justify-content:space-between;margin-top:7px}#ground a{color:inherit}#clock{min-width:98px}#c{max-width:100%}#note{color:#879e97;font-size:12px}',
 '@media(max-width:840px){main{grid-template-columns:1fr;height:auto}header{height:59px;padding:0 14px}header strong{font-size:24px}header small{font-size:10px;letter-spacing:1px;margin-left:5px}#mainview{height:77dvh;min-height:480px}aside{padding:16px}#bar{font-size:13px}#bar button{padding:8px}#tip{display:none}#panel{padding:12px}#map{max-height:51vh}}',
 '@media(min-width:841px){#map{max-height:min(39vh,calc(100dvh - 555px));min-height:195px}#pts{margin:12px 0}#pts button{padding:8px}#detail{padding-top:10px;min-height:88px}aside{scrollbar-color:#45605d transparent;scrollbar-width:thin}}',
 '@media(max-width:380px){#bar{gap:5px}#bar button{padding:7px}header small{display:none}#pts button{font-size:12px;padding:9px 4px}#pts b{margin-right:4px}}button:focus-visible,a:focus-visible{outline:2px solid #f7d291;outline-offset:2px}#map g[role=button] text{font-family:Arial,sans-serif;font-variant-numeric:tabular-nums}'
].join('');document.head.append(style);
const $=s=>document.getElementById(s),nav=$('nav');
nav.innerHTML='<header><div><strong>太湖中学</strong><small>三维校园漫游</small></div><a href="https://github.com/fanghao0506/Taihu-High-School-3D" target="_blank" rel="noopener noreferrer">GitHub ↗</a></header><main><section id="mainview"><div id="stage"></div><div id="panel"><div id="bar"><button id="play">播放航线</button><button id="orbit" class="on">自由环视</button><button id="reset">全校鸟瞰</button><span id="tip">拖动旋转 · 滚轮缩放 · 右键平移</span></div><div id="timing"><input aria-label="飞行时间" id="seek" type="range" min="0" max="'+TL.DURATION+'" step="any" value="0"><span id="clock"></span></div></div></section><aside><h2>取景位置<span>北 ↑　东 →</span></h2><svg id="map" viewBox="22 65 894 894" xmlns="http://www.w3.org/2000/svg"></svg><div id="ground"><span>校园示意图</span><span>虚拟航线 · 约 1.37 km</span></div><div id="pts"></div><div id="detail"></div><p id="note">黄色线是模拟飞行路线。楼高和遮挡区域根据实景估算。地图显示方位，不能用于实地飞行。</p></aside></main>';
$('stage').append(cv);
$('detail').setAttribute('aria-live','polite');
function xy(x,z){let a=.09948377;return [512+(C(a)*x+S(a)*z)*1024/560,512+(-S(a)*x+C(a)*z)*1024/560]}
const map=$('map'),ns='http://www.w3.org/2000/svg';
function svg(type,props,into=map){let e=document.createElementNS(ns,type);for(let k in props)e.setAttribute(k,props[k]);into.append(e);return e}
// 用实际相机取样，包含实验楼环绕、球场近道和南门外回看。
const savedCamera=camera.clone();
// 由模型坐标绘制的平面示意图。旋转角和路线使用同一基准。
svg('rect',{x:22,y:65,width:894,height:894,rx:24,fill:'#143032'});
const plan=svg('g',{transform:'translate(512 512) rotate(-5.7) scale(1.8285714)'});
function parcel(x,z,w,d,fill,r=2,border='none'){
 return svg('rect',{x:x-w/2,y:z-d/2,width:w,height:d,rx:r,fill,stroke:border,'stroke-width':.85},plan)
}
for(let i=-225;i<=225;i+=25){
  parcel(i,0,.22,510,'#274143',0);parcel(0,i,510,.22,'#274143',0);
}
parcel(12,-3,294,374,'#254940',8,'#4d7262');
for(let [x,z,w,d] of [[178,-9,16,419],[1,193,420,12],[-23.4,25,6.52,301.69],[77,-42,154,6],[72,-25,167,10],[142,45,9,205],[-129,4,5,340],[50,9,183,6]])parcel(x,z,w,d,'#4a6461');
parcel(-73,-12.5,100,184,'#ad6951',50);
parcel(-73,-12.5,89,173,'none',45,'#e8b19b');
parcel(-73,-12.5,79,163,'#42705a',40);
parcel(-73,-12.5,65,105,'none',1,'#adcfb1');
parcel(-73,-12.5,65,.9,'#adcfb1');
svg('circle',{cx:-73,cy:-12.5,r:9,fill:'none',stroke:'#adcfb1'},plan);
for(let [x,z,w,d] of [[-64,-161,65,34],[47,-25,50,12],[74,-26,23,17],[134,-66.4,44.8,12.9],[106.94,-66.21,9.2,12.1],[93,-73,16,16],[39,-69,89,11],[56,-89,125,10],[-12,-91,16,11],[-12,-67,16,11],[113,30,88,13.6],[22,-9,10,16],[-13,-9,22,15],[157,-22,4,8]])parcel(x,z,w,d,'#937d69',1.4,'#ccb299');
for(let i=0;i<4;i++)for(let j=0;j<5;j++)parcel(3+i*42,56+j*20,37,9,'#6c7368',1);
parcel(-5,-155,39,43,'#327883',11);parcel(123,-27,44,21,'#897e6a');parcel(126,-27,21,9,'#4896a4');
for(let i=0;i<4;i++)parcel(-111+i*19,136,15,60,'#406d5e',1,'#76a898');
for(let i=0;i<22;i++)for(let s of [-1,1])svg('circle',{cx:-24+s*6,cy:14+i*7.3,r:2.3,fill:'#508863'},plan);
parcel(106.94,-66.21,9.2,12.1,'#729193',.8,'#b8c9c6');
parcel(110.5,-26.81,3.5,7.1,'#ecdfc6',.4);
parcel(-21,-9,12,22,'#d5ddcc',3);
parcel(-23.6,174.5,17.8,4,'#d6a287',.5);
svg('path',{d:'M810 183V129 M795 150L810 129L825 150',fill:'none',stroke:'#adc4c1','stroke-width':4});
svg('text',{x:810,y:117,fill:'#adc4c1','text-anchor':'middle','font-size':23}).textContent='N';

const route=Array.from({length:TL.DURATION*10+1},(_,i)=>fly(i/10).p).map(p=>xy(p.x,p.z).map(q=>q.toFixed(1)).join(',')).join(' ');
camera.copy(savedCamera);
for(let q of [['#173431',8],['#ffce7d',3.55]])svg('polyline',{points:route,stroke:q[0],'stroke-width':q[1],fill:'none','stroke-linejoin':'round'});
svg('path',{d:'M 142 873 v12 h91.43 v-12',fill:'none',stroke:'white','stroke-width':4});svg('text',{x:143,y:865,fill:'white','font-size':22,stroke:'#152c32','stroke-width':3,'paint-order':'stroke'}).textContent='50 米';
let markers=[],btns=[],mover=svg('circle',{'pointer-events':'none',r:9,stroke:'#ffffff','stroke-width':4,fill:'#e67732'});
let flying=false,tsec=0,a=-.98,b=.75,dist=400,center=V(5,0,-14),running=false,cur=-1,dirty=true,start=0;
function fmt(t){return String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t)%60).padStart(2,'0')}
function label(i){
 cur=i;let r=places[i];btns.forEach((e,j)=>{e.classList.toggle('on',j===i);markers[j].classList.toggle('active',j===i)});
 $('detail').innerHTML=r?'<strong>'+r[0]+'　取景 '+fmt(r[1])+'</strong><p>'+r[7]+'</p>':'<strong>安徽省太湖中学</strong><p>播放 94 秒航线，或选择地图编号直达地标。切换「自由环视」可拖动查看建筑细节。</p>'
}
function pause(){running=false;$('play').textContent='播放航线'}
// 抵达时刻和适合停下来观察的时刻分别标定。
const arrival=[0,6.12,8.52,11.92,17.29,19.7,21.91,30.8,38.6,56.55,70.92,78.62];
function placeAt(t){return arrival.findLastIndex(start=>start<=t)}
function scrub(t){pause();flying=true;tsec=Math.max(0,Math.min(t,TL.DURATION));dirty=true;label(placeAt(tsec))}
function orbit(i){
 pause();flying=false;let r=places[i];
 if(r){a=r[6];b=r[8];dist=r[5];center=V(r[2],r[4],r[3])}
 else{a=-1.08;b=.875;dist=413;center=V(6,2,-13)}
 label(i);dirty=true
}
places.forEach((r,i)=>{
 const [cx,cy]=xy(r[2],r[3]),x=cx+(r[9]||0),y=cy+(r[10]||0);
 if(Math.hypot(x-cx,y-cy)>23)svg('line',{x1:cx,y1:cy,x2:x,y2:y,stroke:'#ffedca','stroke-width':2.4,'pointer-events':'none'});
 const e=svg('g',{transform:'translate('+x+' '+y+')',role:'button',tabindex:'0','aria-label':r[0]});
 svg('circle',{r:25,fill:'#142b2a',stroke:'#fff1d6','stroke-width':3.6},e);
 svg('text',{x:0,y:9,'text-anchor':'middle','font-size':27,fill:'white','font-weight':600},e).textContent=i+1;
 let btn=document.createElement('button');btn.innerHTML='<b>'+String(i+1).padStart(2,'0')+'</b>'+r[0];$('pts').append(btn);markers.push(e);btns.push(btn);
 const visit=()=>{
  scrub(r[1]);
  if(matchMedia('(max-width:840px)').matches)$('mainview').scrollIntoView({block:'start',behavior:'instant'});
 };
 btn.onclick=e.onclick=visit;
 e.onkeydown=ev=>{if(ev.key==='Enter'||ev.code==='Space'){ev.preventDefault();visit()}}
});
map.append(mover);
$('seek').oninput=e=>scrub(+e.target.value);$('play').onclick=()=>{if(running){pause();return}if(tsec>TL.DURATION-.04)tsec=0;start=performance.now()-1000*tsec;running=true;flying=true;$('play').textContent='暂停飞行'};
$('reset').onclick=()=>{tsec=0;orbit(-1)};$('orbit').onclick=()=>orbit(cur);
let drag=null;cv.oncontextmenu=e=>e.preventDefault();
cv.onpointerdown=e=>{if(flying)orbit(cur);drag=[e.clientX,e.clientY,e.button];cv.setPointerCapture(e.pointerId)};
cv.onpointerup=cv.onpointercancel=()=>drag=null;
cv.onpointermove=e=>{if(!drag)return;let dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag[0]=e.clientX;drag[1]=e.clientY;
 if(drag[2]===2||e.shiftKey){let u=dist*.00123;center.x-=u*(dx*C(a)+dy*S(a));center.z+=u*(dx*S(a)-dy*C(a))}
 else{a-=dx*.0058;b=Math.min(1.558,Math.max(.047,b+dy*.0052))}dirty=true};
cv.onwheel=e=>{e.preventDefault();if(flying)orbit(cur);dist=Math.max(1.8,Math.min(720,dist*Math.exp(e.deltaY*.001)));dirty=true};
window.addEventListener('keydown',e=>{
 if(e.code==='Space'&&(e.target===document.body||e.target===cv)){e.preventDefault();if(!e.repeat)$('play').click()}
 if(e.key==='Escape')$('reset').click()
});
new ResizeObserver(()=>{dirty=true}).observe($('stage'));
function refresh(now){
 if(running){tsec=Math.max(0,Math.min((now-start)/1000,TL.DURATION));if(tsec>=TL.DURATION)pause();let idx=placeAt(tsec);if(idx!==cur)label(idx);dirty=true}
 if(dirty){
  const bounds=$('stage').getBoundingClientRect(),aspect=flying?9/16:bounds.width/Math.max(bounds.height,1);
  let h=flying?1120:Math.max(360,Math.min(1100,Math.round(bounds.height*1.24))),w=Math.max(1,Math.round(h*aspect));
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;renderer.setSize(w,h,false);frameBuffer.setSize(w,h);cinematic.px.value.set(1/w,1/h);aoTarget.setSize(Math.max(1,w>>1),Math.max(1,h>>1))}
  camera.aspect=aspect;
  if(flying)fly(Math.min(tsec,TL.DURATION-1/TL.FPS));
  else{camera.position.set(center.x+dist*C(b)*S(a),center.y+dist*S(b),center.z+dist*C(b)*C(a));camera.up.set(0,1,0);camera.lookAt(center);camera.fov=Math.max(49,Math.min(88,50/Math.sqrt(aspect)));camera.updateProjectionMatrix()}
  scene.fog.density=flying ? .00096 : .00059;
  paint(tsec);ctx.drawImage(canvas,0,0,w,h);
  $('seek').value=tsec;$('clock').textContent=fmt(tsec)+' / '+fmt(TL.DURATION);$('orbit').classList.toggle('on',!flying);$('play').classList.toggle('on',flying);
  let p=xy(camera.position.x,camera.position.z);mover.setAttribute('cx',p[0]);mover.setAttribute('cy',p[1]);mover.style.display=flying?'':'none';dirty=false
 }
 requestAnimationFrame(refresh)
}
orbit(-1);requestAnimationFrame(refresh)
}
