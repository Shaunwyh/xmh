import * as T from './vendor/three.module.js';
const game=document.createElement('section');

const icon=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
const crown=icon('M3 6l4.5 4L12 3l4.5 7L21 6l-2 12H5zM6 21h12');
const chapters=[
 ['月光下的钥匙','过桥点亮城堡'],['王冠的秘密','找回三颗宝石'],['星星许愿瓶','拼一幅双人星图'],['城堡下午茶','给公主烤一块蛋糕'],['唤醒钟楼','跟着钟声合奏'],['城堡烟花舞会','换上舞裙点烟花']
];
const readingOrder=[3,0,1,2,4,5];
const giftIcon=icon('M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C2 9 5 1 9 4l3 5c10 0 7-8 3-5z');
const heartIcon=icon('M12 21 3 12C-3 4 7 0 12 7 17 0 27 4 21 12Z');
const badge=i=>i===3?giftIcon+'藏有礼物':i===2?heartIcon+'约会心愿':'';

const covers=chapters.map((_,i)=>'assets/night/chapter-'+(i+1)+'.webp?v=8');
const slots=document.getElementById('castle-adventure');
const chapterKey='castle-palace-stories-v2';
let chapter=3,finished=new Set();
try{
 const saved=JSON.parse(localStorage.getItem(chapterKey)||'{}');
 if(Number.isInteger(saved.last)&&chapters[saved.last])chapter=saved.last;
 if(Array.isArray(saved.done))finished=new Set(saved.done.filter(i=>Number.isInteger(i)&&chapters[i]));

}catch{}
function remember(){
 try{localStorage.setItem(chapterKey,JSON.stringify({last:chapter,done:[...finished]}))}catch{}
}
const count=i=>String(i).padStart(2,'0');
const picker=document.createElement('dialog');
picker.id='night-picker';picker.setAttribute('aria-labelledby','chapter-heading');
picker.innerHTML='<header><div><strong id="chapter-heading">挑个故事</strong><span></span></div><button type="button" aria-label="关闭故事选择">'+icon('M6 6l12 12M18 6L6 18')+'</button></header><div class="night-grid"></div>';
const grid=picker.querySelector('.night-grid');
const closePicker=picker.querySelector('header button');
document.body.append(picker);
function makePicker(){
 grid.innerHTML=readingOrder.map(i=>{const [title,desc]=chapters[i];return '<button type="button" data-chapter="'+i+'"><img alt="" src="'+covers[i]+'"><span>'+title+'</span><small>'+desc+'</small><em></em>'+(badge(i)?'<strong class="night-bonus">'+badge(i)+'</strong>':'')+'</button>'}
 ).join('')
}
function openPicker(){
 if(!grid.children.length)makePicker();
 picker.querySelector('header span').textContent='已玩完 '+finished.size+' / '+chapters.length+' 个';
 [...grid.children].forEach(el=>{const i=Number(el.dataset.chapter);
   el.setAttribute('aria-current',String(chapter===i));
   el.classList.toggle('complete',finished.has(i));
   el.querySelector('em').textContent=chapter===i?'当前':finished.has(i)?'已完成':''
 });
 picker.showModal();
 document.documentElement.classList.add('night-selecting');
 grid.children[readingOrder.indexOf(chapter)].focus({preventScroll:true});
 const el=grid.children[readingOrder.indexOf(chapter)];
 grid.scrollTop=el.offsetTop-(grid.clientHeight-el.clientHeight)/2
}
closePicker.onclick=()=>picker.close();
picker.addEventListener('close',()=>{
 document.documentElement.classList.remove('night-selecting');
 $('choose').focus({preventScroll:true})
});
picker.addEventListener('click',e=>{
 if(e.target===picker){
  const b=picker.getBoundingClientRect();
  if(e.clientY<b.top||e.clientY>b.bottom||e.clientX<b.left||e.clientX>b.right)picker.close()
 }
});


game.className='night-game';

game.innerHTML=`<div class="night-inner"><div class="night-art">
<canvas class="night-sky" aria-hidden="true"></canvas><canvas class="night-stage" tabindex="0" role="button" aria-describedby="night-task" aria-label="晚安冒险，回车或空格完成当前互动"></canvas><canvas class="night-overlay" aria-hidden="true"></canvas>
<header class="night-top"><span class="night-label">${crown}迷湖公主</span><button class="night-history" type="button" aria-controls="night-letter" aria-haspopup="dialog"><span>${heartIcon}我的心愿</span></button>
<button type="button" class="night-choose" aria-haspopup="dialog" aria-controls="night-picker"><span>${icon('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z')}换个故事${icon('M6 9l6 6 6-6')}</span></button></header>
<nav class="night-nav" aria-label="晚安故事"><button class="night-prev" aria-label="上一个故事" type="button">${icon('M15 5l-7 7 7 7')}</button><h2 class="night-title"></h2><button type="button" class="night-next" aria-label="下一个故事">${icon('M9 5l7 7-7 7')}</button></nav><div class="night-surprise"></div></div>
<footer class="night-bottom">
<div id="night-task" class="night-instruction" aria-live="polite" aria-atomic="true"><span></span><small></small></div>
<div class="night-row">
</div><div class="night-steps" role="progressbar" aria-valuemin="0"></div>
</footer></div>`;
const $=q=>game.querySelector('.night-'+q);
if(slots)slots.replaceWith(game);else document.body.append(game);
if(slots){
 const player=document.querySelector('.mini-player');
 let pending=false;
 function layout(){
  pending=false;
  const card=game;
  if(!player||!card.offsetWidth)return;
  const actions=game.parentElement.querySelector('.album-actions');
  const end=(actions||card).getBoundingClientRect().bottom;
  const {height,top}=player.getBoundingClientRect();
  const bottom=Math.min(innerHeight,window.visualViewport?.height||innerHeight);
  const clear=Math.min(top,bottom-height-12);
  player.classList.toggle('night-out-of-way',end>clear-6&&card.getBoundingClientRect().top<bottom);
 }
 function queueLayout(){if(!pending){pending=true;requestAnimationFrame(layout)}}
 const ro=new ResizeObserver(queueLayout);
 [game,game.parentElement,player].forEach(el=>{if(el)ro.observe(el)});
 window.addEventListener('resize',queueLayout);
 window.addEventListener('scroll',queueLayout,{passive:true});
 window.visualViewport?.addEventListener('resize',queueLayout);
 window.visualViewport?.addEventListener('scroll',queueLayout);
 queueLayout()
}

const palettes=[
 ['#11273a','#13273c','#213956','#42627c','#df907b','#688790','#b94842'],
 ['#322039','#33213e','#704768','#ce797e','#f9b985','#998175','#bd4d58'],
 ['#111f3b','#101736','#203170','#5467ac','#b593ce','#4d699e','#5865ae'],
 ['#402136','#3d1d35','#924a6e','#de8795','#f8c48d','#bf8468','#df5367'],
 ['#102f37','#0c2b39','#1e5063','#5a928a','#e2bb76','#6a8b77','#2e7680'],
 ['#191937','#10112b','#1d204a','#48407b','#ad6288','#463362','#6b426c']
];
const pads=['#e65b63','#e5a83e','#449e9c'];

const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b)), mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>(t=clamp(t),t*t*(3-2*t)), TAU=Math.PI*2, pi=Math.PI, {sin,cos,abs,sqrt}=Math;
let seed=6768;
const rand=(a=0,b=1)=>a+((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)*(b-a);
const sample=xs=>xs[Math.floor(rand(0,xs.length))];
const sky=$('sky'),fx=$('overlay'),canvas=$('stage'),SIZE=1000,H=1020;
function drawSky(){
 const ctx=sky.getContext('2d'),c=ctx,p=palettes[chapter];const savedSeed=seed;seed=6768;
 sky.width=1600;sky.height=1632;c.scale(1.6,1.6);
 const stops=(g,list)=>{for(let [t,col] of list)g.addColorStop(t,col);return g};
 let gradient=stops(c.createLinearGradient(0,0,0,H),[[0,p[1]],[.23,p[2]],[.43,p[3]],[.56,p[4]],[.64,p[5]],[.94,p[0]],[1,p[0]]]);
 c.fillStyle=gradient;c.fillRect(0,0,SIZE,H);
 function radial(x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
 radial(556,389,310,'#c88ba84a');radial(582,301,202,'#ffc66e45');
 for(let i=0;i<235;i++){
  let x=rand(0,1000),y=rand(0,530),r=rand(.4,2.3);
  if(x>180&&x<820&&y>99&&y<200)continue;
  c.fillStyle=sample(['#fff4d2','#b0cfe5','#e6b17f']);c.globalAlpha=rand(.24,.87);
  c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
 }
 c.globalAlpha=1;
 for(const [x,y,r] of [[32,425,62],[739,379,46],[410,470,39],[870,348,40],[100,323,36],[341,400,32],[896,482,86],[571,456,24]]){
   c.save();c.translate(x,y);c.fillStyle='#ecd9ce66';c.shadowColor='#253c5b';c.shadowBlur=14;c.shadowOffsetY=8;
   c.beginPath();c.moveTo(-2*r,0);c.arc(-1.2*r,0,.8*r,pi,TAU);c.arc(0,-.35*r,1.04*r,pi,TAU);c.arc(r,0,.58*r,pi,TAU);c.closePath();c.fill();c.restore()
 }
 for(let l=0;l<4;l++){
  let y=534+l*53;
  const path=new Path2D();path.moveTo(-50,H);
  for(let x=-40;x<1120;x+=8){
    const h=y+43*sin(x/155+l*2)+21*cos(x/72+l*9);
    path.lineTo(x,h);
    if(l>=1&&rand()<.33){
      const a=rand(12,72);
      for(let j=0;j<3;j++){const v=j*.22;path.lineTo(x+v*10,h-a*(.3+v));path.lineTo(x+6,h-a*(.6+v));path.lineTo(x+12-v*9,h-a*(.3+v))}
    }
  }
  path.lineTo(1100,H);path.closePath();
  c.shadowColor='#162a44aa';c.shadowOffsetY=-3;c.shadowBlur=19;
  c.fillStyle=stops(c.createLinearGradient(0,y-40,0,960),[[0,['#7e8398','#536f86','#31566b','#183e53'][l]],[1,'#11273a']]);c.fill(path);
 }
 c.shadowBlur=0;c.shadowOffsetY=0;c.shadowColor='transparent';
 c.fillStyle=stops(c.createLinearGradient(0,780,0,H),[[0,p[0]+'00'],[.94,p[0]]]);c.fillRect(0,780,1000,240);
 // Brass suspension wires and a cut-out crescent.
 for(const [x,y,r] of [[90,257,17],[146,192,10],[814,234,18],[938,296,14],[chapter===0?528:242,291,0]]){
   c.beginPath();c.moveTo(x,x===242?206:x<200||x>800?80:0);c.lineTo(x,y);c.lineWidth=1.3;c.strokeStyle='#ddb87572';c.stroke();
   if(!r)continue;
   c.save();c.translate(x,0);c.beginPath();for(let i=0;i<10;i++){const a=TAU*i/10,R=i%2?r*.45:r;c.lineTo(sin(a)*R,y-cos(a)*R)}c.closePath();
   c.shadowColor='#f7ba50';c.shadowBlur=16;c.fillStyle='#f1c572';c.fill();c.restore()
 }
 c.save();c.translate(chapter===0?528:244,313);c.rotate(-.46);
 c.beginPath();c.moveTo(0,-70);c.bezierCurveTo(-92,-68,-99,64,0,67);c.bezierCurveTo(49,70,68,30,68,12);c.bezierCurveTo(23,61,-54,6,0,-70);
 c.fillStyle=stops(c.createLinearGradient(0,-50,20,70),[[0,'#fff1ab'],[1,'#f2b34c']]);c.shadowBlur=33;c.shadowColor='#f9ca69a0';c.fill();c.strokeStyle='#ffe1a1';c.lineWidth=2;c.stroke();c.restore();seed=savedSeed
}
function init(){
let renderer;
try{
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
 if(gl){
  renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,powerPreference:'low-power',premultipliedAlpha:true});
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 }
}catch{}
function useStill(){
 game.classList.add('night-still');
 renderer={setSize(){},render(){},dispose(){}}
}
if(!renderer)useStill();
const scene=new T.Scene(),root=new T.Group();scene.add(root);
const W=11.98,cam=new T.OrthographicCamera(-W/2,W/2,W*.51,-W*.51,.1,70);
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const cameraHome=vec(0,2.83,0),camTarget=cameraHome.clone();
function view(){cam.position.copy(camTarget).add(vec(.52,9.6,20));cam.lookAt(camTarget);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
view();
const main=new T.DirectionalLight(0xffe1b3,2.28);main.position.set(-6,10,7);main.castShadow=true;main.shadow.mapSize.set(1024,1024);
Object.assign(main.shadow.camera,{left:-7,right:7,bottom:-6,top:7,near:1,far:36});main.shadow.normalBias=.016;main.shadow.bias=-.00035;
scene.add(main,new T.HemisphereLight('#fff3eb','#b094a7',1.58));
const rim=new T.DirectionalLight(0xb0d7ff,2.02);rim.position.set(3,7,-5);scene.add(rim);
const mats=new Map(),geos=new Map();
function paint(color){
 if(typeof color!=='string')return color;
 if(!mats.has(color))mats.set(color,color[0]==='!'?new T.MeshBasicMaterial({color:color.slice(1),side:T.DoubleSide}):new T.MeshStandardMaterial({color,roughness:.91,side:T.DoubleSide}));
 return mats.get(color)
}
function geometry(key,fn){if(!geos.has(key))geos.set(key,fn());return geos.get(key)}
function node(parent,x=0,y=0,z=0){const n=new T.Group();n.position.set(x,y,z);parent.add(n);return n}
function mesh(p,geo,m,x=0,y=0,z=0){
 const o=new T.Mesh(geo,paint(m));o.position.set(x,y,z);o.castShadow=!o.material.isMeshBasicMaterial;o.receiveShadow=true;p.add(o);return o
}
function box(p,x,y,z,w,h,d,m){const b=mesh(p,geometry('cube',()=>new T.BoxGeometry()),m,x,y,z);b.scale.set(w,h,d);return b}
function ball(p,x,y,z,a,b,c,m,steps=16){const o=mesh(p,geometry('s'+steps,()=>new T.SphereGeometry(1,steps,Math.max(7,steps*.7|0))),m,x,y,z);o.scale.set(a,b,c);return o}
function cyl(p,x,y,z,t,b,h,m,n=20){const o=mesh(p,geometry('c'+[n,t,b],()=>new T.CylinderGeometry(t,b,1,n)),m,x,y,z);o.scale.y=h;return o}
function rod(p,a,b,r,m,t=r,n=9){
 const v=vec(...b).sub(vec(...a)),o=cyl(p,...vec(...a).addScaledVector(v,.5).toArray(),t,r,v.length(),m,n);
 o.quaternion.setFromUnitVectors(vec(0,1,0),v.normalize());return o
}
function tube(p,pts,r,m,n=12){
 return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>vec(...a))),n,r,7,false),m)
}
function ring(p,x,y,z,r,s,m){return mesh(p,geometry('r'+[r,s],()=>new T.TorusGeometry(r,s,7,30)),m,x,y,z)}
function cut(p,pts,z,mat,d=.032,b=.006){
 const path=new T.Shape(pts.map(q=>new T.Vector2(...q)));
 return mesh(p,new T.ExtrudeGeometry(path,{depth:d,bevelSize:b,bevelThickness:b,bevelEnabled:b>0,bevelSegments:1}),mat,0,0,z)
}
function star(p,x,y,z,r,m,arms=5){
 const o=cut(p,Array.from({length:arms*2},(_,i)=>{const t=i*pi/arms,k=r*(i%2?.43:1);return [k*sin(t),k*cos(t)]}),0,m,.018,.003);
 o.position.set(x,y,z);return o
}
function tex(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function radial(stops){return tex(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);stops.forEach(s=>g.addColorStop(...s));c.fillStyle=g;c.fillRect(0,0,128,128)})}
const aoMap=radial([[0,'#271725cf'],[.43,'#2e152476'],[1,'#29192a00']]),lightMap=radial([[0,'#fff1aeef'],[.2,'#ffd7897b'],[.5,'#ffae483b'],[1,'#ff803300']]);
const shadeMat=new T.MeshBasicMaterial({map:aoMap,transparent:true,depthWrite:false,opacity:.85});
function shadow(p,x,y,z,w,d){
 const o=mesh(p,geometry('tile',()=>new T.PlaneGeometry()),shadeMat,x,y,z);o.scale.set(w,d,1);o.rotation.x=-pi/2;return o
}
function glow(p,x,y,z,r,k=1){
 const o=new T.Sprite(new T.SpriteMaterial({map:lightMap,depthWrite:false,transparent:true,opacity:k,blending:T.AdditiveBlending}));
 o.position.set(x,y,z);o.scale.set(r,r,1);p.add(o);return o
}
const gold='#db9b43',bright='#fbd881',cream='#ffdfad',milk='#fff2c9',dark='#332539',wine='#924046',peach='#e58870',leafCol=['#31645c','#568667','#7b9b60','#86ac81'];

// Each leaf in the book curls up from its binding. The banks follow that same profile.
const world=node(root), ground=node(world),bank=x=>.19+.13*sin(pi*Math.min(1,Math.abs(x)/5.08))-.145*Math.exp(-Math.abs(x)*4);
const course=z=>.17+.23*sin(z*1.13-1.9);
const shore=(z,side)=>course(z)+side*(1.21+.11*cos(z*1.7));
const paperInk=tex(512,512,(c,w,h)=>{
 c.fillStyle='#fff9ed';c.fillRect(0,0,w,h);
 for(let i=0;i<17000;i++){
  c.fillStyle=sample(['#926e4310','#91664114','#594b400e','#fffef075']);
  c.fillRect(rand(0,w),rand(0,h),rand(1,4),rand(1,3))
 }
});
const paper=new T.MeshStandardMaterial({map:paperInk,color:'#ffe0a6',side:T.DoubleSide});
const grassMat=new T.MeshStandardMaterial({map:paperInk,color:'#80a174',side:T.DoubleSide});
function sheet(p,fn,m,n=25,k=8){
 const g=new T.PlaneGeometry(1,1,n,k),pos=g.attributes.position;
 for(let j=0;j<=k;j++)for(let i=0;i<=n;i++)pos.setXYZ(j*(n+1)+i,...fn(i/n,j/k));
 g.computeVertexNormals();const o=mesh(p,g,m);o.castShadow=false;return o
}
box(ground,0,-.405,0,10.84,.17,6.41,'#803141');
box(ground,0,-.305,0,10.78,.065,6.36,'#d79846');
box(ground,0,-.25,0,10.73,.07,6.29,'#913d39');
cyl(ground,0,-.25,0,.285,.285,6.46,'#79354b',20).rotation.x=pi/2;
for(const s of [-1,1]){
 box(ground,2.59*s,-.105,0,5.1,.28,6.01,cream);
 for(let l=0;l<6;l++){
  let depth=3.015+.012*l;
  sheet(ground,(u,v)=>{
    let x=s*(.02+5.18*u);
    return [x,bank(x)-.046*l,depth*(s>0?2*v-1:1-2*v)]
  },l===0?paper:l%2?cream:'#cb975d',25,1);
  sheet(ground,(u,v)=>{
    let x=s*(.02+5.18*(s>0?u:1-u));
    return [x,bank(x)-.046*l-v*.059,depth+.001]
  },l%2?'#e1b677':'#fff0c8',30,1)
 }
 box(ground,5.17*s,-.02,0,.055,.39,6.05,'#ecc488');
 for(let a=0;a<8;a++)box(ground,5.206*s,-.21+.055*a,0,.01,.01,6.05,'#fff5c8');
 sheet(ground,(u,v)=>{
  const z=v*5.42-2.76,inner=shore(z,s),x=mix(s<0?-4.96:inner,s<0?inner:4.96,u);
  return [x,bank(x)+.029,z]
 },grassMat,24,45);
 for(let a=0;a<2;a++)sheet(ground,(u,v)=>{
  let z=v*5.42-2.76,x=shore(z,s)+s*(u*.058+a*.07);
  return [x,bank(x)+.041,z]
 },a?cream:'#c8cca3',1,50);
 for(let a=0;a<5;a++)sheet(ground,(u,v)=>{
   const x=mix(-4.99,4.99,u);return [x,bank(x)+.014,2.77+.01*v+a*.022]
 },a===0||a===4?gold:cream,44,1)
}
const riverMat=new T.MeshStandardMaterial({color:'#529997',roughness:.35,map:paperInk,side:T.DoubleSide});
sheet(ground,(u,v)=>{
 const z=v*5.6-2.82,x=mix(shore(z,-1),shore(z,1),u);
 return [x,Math.max(.15,bank(x))+.038,z]
},riverMat,72,36);
const ripples=node(ground);
for(let i=0;i<52;i++){
 const z=rand(-2.65,2.62),x=course(z)+rand(-1.05,.9);
 const o=ball(ripples,x,Math.max(.15,bank(x))+.061,z,rand(.035,.137),.009,rand(.01,.028),sample(['#7cbbac','#bfddc0','!#ffc881','#46868c']),8);
 o.rotation.z=Math.sign(x)*.075;
}
const tailMark=sheet(ground,(u,v)=>[.24+.25*u,.155-.62*v,2.69+1.02*v-.35*v*v],wine,2,16);
tailMark.material.side=T.DoubleSide;
function foldLeaf(p,x,y,z,r,a,m,tilt=.15){
 const g=geometry('leaf',()=>{
  const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.42,.35,.02,-.28,.74,0,0,1,.02,.28,.74,0,.42,.35,.02,0,.46,.19],3));
  b.setIndex([0,6,1,1,6,2,2,6,3,3,6,4,4,6,5,5,6,0]);const q=b.toNonIndexed();q.computeVertexNormals();return q
 });
 const o=mesh(p,g,m,x,y,z);o.scale.setScalar(r);o.rotation.set(tilt,0,a);return o
}
function bush(p,x,z,r){
 const g=node(p,x,bank(x)+.021,z);
 shadow(g,0,.008,0,2*r,1.3*r);
 for(let i=0;i<7;i++)foldLeaf(g,0,0,0,rand(.48,1.25)*r,(i-3)*.45,sample(leafCol),rand(-.3,1.2));
}
function blossom(p,x,y,z,r,m){
 const g=node(p,x,y,z);g.rotation.z=rand(0,1);g.rotation.x=-.7;
 for(let j=0;j<5;j++)ball(g,r*.65*cos(j*TAU/5),r*.65*sin(j*TAU/5),0,r*.58,r*.58,r*.29,m,7);
 ball(g,0,0,r*.17,r*.42,r*.42,r*.33,gold,8)
}
for(let s of [-1,1]){
 for(let i=0;i<18;i++){
  const x=s*rand(1.66,4.7),z=i<9?rand(-2.5,-1.7):rand(2,2.49);
  if(i<9||Math.abs(x)>3.65||i<12)bush(ground,x,z,rand(.19,.52));
  if(i>=9){
   let h=rand(.09,.24);cyl(ground,x,bank(x)+h/2,z,.012,.018,h,'#345a4a',5);
   blossom(ground,x,bank(x)+h,z,rand(.054,.096),sample([milk,'#e9845f','#f7b766','#ffe4a2']))
  }
 }
 for(let i=0;i<16;i++){
  const z=rand(-2.42,2.4),x=shore(z,s)-s*rand(.01,.18),r=rand(.035,.16);
  if(abs(z-1.15)>.57)ball(ground,x,bank(x)+.065,z,r,r*.69,r*.95,sample(['#e6cfa4','#94aba1','#967f69']),7)
 }
 for(let i=0;i<5;i++){let z=rand(-1.9,1.5);bush(ground,s*rand(4.15,4.8),z,rand(.28,.61))}
}
for(let i=0;i<9;i++){
 let x=-1.99-.69*sin(.23*i),z=-1.05+i*.427;
 ball(ground,x,bank(x)+.045,z,.38,.047,.2,sample(['#cbb892','#ebd0ab','#efdca9']),10).rotation.y=.17*cos(i)
}
function fir(x,z,s){
 const n=node(ground,x,bank(x),z);cyl(n,0,.25,0,.06,.082,.5,'#7f4e3b');
 for(let i=0;i<4;i++)cyl(n,0,.68+i*.38,0,.015,.65-.106*i,.93,sample(['#2e5b54','#34645e','#628764','#447771']),8);
 n.scale.setScalar(s)
}
for(const [x,z,s] of [[-4.68,-1.7,.68],[-4.23,-2.13,1.18],[-4.48,-.55,.55],[-.56,-2.46,.76],[.68,-2.32,.64],[1.35,-2.08,1.1],[4.39,-2,.97],[4.57,.24,.56],[3.95,1.88,.38]])fir(x,z,s);
// The palace has a real hinged gate, inset windows and a central hearth.
const palace=node(world,-2.14,.34,-1.58), gate=node(palace,-.401,0,.811);
const archGeom=(w,h)=>{
 const r=w*.5;return [[-r,0],[r,0],...Array.from({length:17},(_,i)=>[r*cos(i*pi/16),h-r+r*sin(i*pi/16)])]
};
function arch(parent,x,y,z,w,h,m){const g=node(parent,x,y,z);cut(g,archGeom(w,h),0,m,.024,.007);return g}
const windows=[],flags=[];
function windowPane(p,x,y,z,s){
 const g=node(p,x,y,z);g.scale.setScalar(s);
 arch(g,0,0,0,.405,.735,'#be7650');arch(g,0,.05,.027,.31,.618,'!#ffdc82');
 box(g,0,.32,.074,.027,.6,.024,'#af7147');box(g,0,.376,.072,.32,.035,.023,'#af7147');
 box(g,0,.02,.068,.474,.08,.107,cream);windows.push(glow(g,0,.38,.149,.89,.41));return g
}
function spire(p,x,z,y,r,h,tint){
 const n=node(p,x,0,z);cyl(n,0,y/2,0,r*.88,r,y,'#f2c99b',18);
 for(let a=0;a<3;a++)cyl(n,0,y-.24+.108*a,0,r*(.94+.065*a),r*(.911+.062*a),.116,a===1?'#cb8a64':cream,18);
 cyl(n,0,.18,0,r*1.03,r*1.13,.34,'#bf7658',18);
 for(let a=0;a<3;a++){
  const f=a/3;
  cyl(n,0,y+h*(f+.173),0,r*(.888-f*1.31),r*(1.35-f*1.27),h*.354,tint,12)
 }
 cyl(n,0,y+h*.984,0,.015,r*.098,h*.12,tint,12);
 cyl(n,0,y+.021,0,r*1.31,r*1.36,.069,gold,12);
 ball(n,0,y+h*1.046,0,.084,.084,.084,bright);
 if(r>.435){
  cyl(n,0,y+h+.29,0,.016,.02,.58,gold);
  const flag=node(n,0,y+h+.54,0);cut(flag,[[0,0],[.29,.04],[.55,-.036],[.395,-.114],[.55,-.22],[.26,-.16],[0,-.21]],0,'#d8594d',.014);flags.push(flag)
 }
 for(let j=-1;j<=1;j++){
  const o=node(n,0,y-.99,0);o.rotation.y=j*1.09;windowPane(o,0,0,r*.9,.8*r/.53);
 }
 for(let j=0;j<9;j++)box(n,sin(j*2.37)*r*.9,.3+(y-1.3)*((j*.31)%1),cos(j*2.37)*r*.9,.16,.072,.028,'#dfad87').rotation.y=j*2.37;
}
const roof='#b94842';
spire(palace,-.31,-.6,3.11,.68,1.32,roof);
spire(palace,-1.42,-.12,2.37,.47,1.03,'#ba5654');
spire(palace,1.03,-.31,2.53,.48,.99,'#356475');
box(palace,-.13,1.09,.17,1.94,2.18,.9,'#efbc8d');
for(let i=0;i<3;i++){
 box(palace,-.13,2.29+i*.21,.18,2.21-i*.38,.24,1.15-i*.198,roof);
 box(palace,-.13,2.17+i*.21,.18,2.27-i*.38,.045,1.17-i*.198,gold)
}
arch(palace,0,1.23,.647,1.09,1.26,cream);
arch(palace,0,1.27,.677,.923,1.13,'#8d573b');
const hearth=arch(palace,0,1.328,.704,.81,1.005,'!#ffcd6a');
box(palace,0,1.854,.746,.047,.92,.049,'#9b5835');
box(palace,0,1.88,.746,.78,.043,.05,'#9b5835');
const hearthLight=glow(palace,0,1.81,.86,1.7,.4);
cut(palace,[[-.64,2.12],[0,2.842],[.64,2.12]],.769,'#ffe0a6');
for(const s of [-1,1]){
 rod(palace,[s*.696,2.1,.835],[0,2.858,.835],.061,roof);
 rod(palace,[s*.704,2.083,.878],[0,2.85,.878],.023,bright);
}
ball(palace,0,2.375,.84,.162,.165,.031,'#984935');
star(palace,0,2.375,.89,.125,bright);
for(const x of [-.922,.92]){
 spire(palace,x,.5,1.63,.353,.72,'#43717a')
}
box(palace,0,.583,.622,1.44,1.18,.254,'#f6d1a2');
arch(palace,0,.024,.75,1.065,1.267,'#ac5c40');
arch(palace,0,.02,.779,.874,1.16,'!#ffdc89');
arch(gate,.396,0,0,.787,1.121,'#753c36');
for(let i=0;i<6;i++){const x=.075+i*.13;box(gate,x,.449,.04,.108,.88,.042,'#9e4d3d')}
for(let yy of [.18,.756])box(gate,.39,yy,.074,.74,.063,.034,gold);
ring(gate,.656,.525,.111,.069,.017,bright);
const doorLight=glow(palace,0,.45,.96,2,.0);
for(let x of [-.67,.67]){ball(palace,x,.87,.905,.075,.12,.078,'!#ffdb7b');glow(palace,x,.89,.96,.51,.92)}
shadow(ground,-2.13,.4,-1.22,4.7,2.72);

// A folded persimmon tree. The joint at the roots responds to swipes.
const tree=node(world,3.41,.32,-.53);
const bark='#814638',bronze='#a96143';
const branches=[
 [[0,0,0],[-.15,1,.1],.39,.28],[[-.15,1,.1],[.06,2.11,0],.28,.214],[[.06,2.11,0],[-.27,3.38,0],.22,.093],
 [[0,1.54,.05],[-.72,1.66,.37],.158,.105],[[-.72,1.66,.37],[-1.83,1.73,.45],.11,.048],
 [[-.05,1.86,.03],[.64,2.55,.18],.174,.101],[[.64,2.55,.18],[.87,3.48,.19],.114,.054],
 [[-.1,2.46,-.12],[-.91,3.08,-.24],.14,.07],[[-.91,3.08,-.24],[-1.52,3.59,-.26],.093,.04]
];
branches.forEach(([a,b,r,t],i)=>rod(tree,a,b,r,i%3?bark:bronze,t,8));
for(let i=0;i<5;i++)rod(tree,[0,.5,.03],[.64*cos(i*1.25),-.03,.62*sin(i*1.25)],.21,bark,.05);
shadow(ground,3.4,.373,-.38,2.6,1.84);
const fallColors=['#d25940','#ee8046','#b64541','#f4a64b','#f1895a','#d36740'];
for(let [x,y,z,r] of [[-1.44,3.73,-.26,.72],[-.86,4.09,.06,.83],[.04,4.24,-.24,.91],[.84,3.76,.045,.97],[1.3,3.2,.07,.66],[.45,3.14,.27,.73],[-.14,3.75,.32,.78],[-.27,4.57,.21,.54]]){
 const m=sample(fallColors);
 const g=mesh(tree,geometry('canopy',()=>new T.DodecahedronGeometry(1)),m,x,y,z);
 g.scale.set(r,r*.8,r*.72);g.rotation.z=rand(-2,2);
 for(let i=0;i<16;i++){
  const a=i*TAU/16,R=rand(.16,.93)*r;
  let o=foldLeaf(tree,x+R*sin(a),y+R*.65*cos(a),z+sqrt(r*r-R*R)*.65,rand(.29,.60),-a+rand(-.46,.46),sample(fallColors),rand(-.58,.47));
  o.scale.x*=.83
 }
}
for(let [x,y,z] of [[-1.59,1.68,.45],[-1.96,3.2,.09],[.65,2.46,.23],[-.66,3.08,-.07],[.25,1.92,0]]){
 for(let k=0;k<4;k++)foldLeaf(tree,x,y,z,rand(.23,.48),.82*k-.96,sample(fallColors),rand(-.3,.7))
}
const starTag=node(tree,.86,2.84,.51);
cyl(starTag,0,-.441,0,.008,.008,.881,bright);
star(starTag,0,-.906,.02,.171,'!#ffdd83');glow(starTag,0,-.916,.05,.69,.42);
// Concertina bridge. Equal length panels share their edge as they unfold.
const bridge=node(world,-1.39,.358,1.18),panels=[];
const N=8,bridgeLen=3.05,span=bridgeLen/N;
for(let i=0;i<N;i++){
 const g=node(bridge);
 box(g,span/2,0,0,span+.004,.042,1.02,i%2?'#d59354':'#f3c480');
 for(let s of [-1,1]){box(g,span/2,.027,.463*s,span,.038,.058,'#9f4834');box(g,span/2,.041,.408*s,span,.014,.021,bright)}
 if(i%2===0){star(g,span/2,.029,0,.1,'#b9643c',4).rotation.x=-pi/2}
 panels.push(g)
}
const tab=node(bridge);box(tab,0,0,0,.197,.071,1.086,'#ae5134');
cut(tab,[[-.03,0],[.35,0],[.5,-.147],[.35,-.31],[-.03,-.31]],.535,'#e3a33b');
star(tab,.213,-.146,.572,.086,milk,4);
const railGlow=glow(tab,.115,.08,.2,.9,.42);
function fold(v){
 const t=mix(.09,1,v);let x=0,y=0;
 for(let i=0;i<N;i++){
   const tilt=cos((i+.5)*pi/N)*.20;
   const delta=(i%2?-1:1)*Math.acos(t);
   const g=panels[i];g.position.set(x,y,0);g.rotation.z=tilt*t+delta;
   x+=span*cos(g.rotation.z);y+=span*sin(g.rotation.z);
 }
 tab.position.set(x,y,0);railGlow.visible=v<.98
}
// The princess is rigged at her waist, neck, shoulders, elbows and feet.
const girl=node(world),gown=node(girl,0,0,0),top=node(girl,0,1,0),head=node(top,0,.747,0),boots=[];
const skin='#ffcca4',hair='#613831',curl='#784032',rose='#c35059',pink='#ec8281',cheek='#ee8e79',ink='#372135';
const girlShadow=shadow(world,-3,.385,1.26,1.85,1.21);
for(const s of [-1,1]){
 const b=ball(girl,.19*s,.095,.067,.152,.106,.209,'#703642');boots.push(b)
}
function dress(p,y,low,high,h,m){
 const g=new T.CylinderGeometry(high,low,h,48,2,true);
 const ps=g.attributes.position;
 for(let i=0;i<ps.count;i++){
   const x=ps.getX(i),z=ps.getZ(i),a=Math.atan2(x,z),k=1+.051*cos(12*a);
   ps.setXYZ(i,x*k,ps.getY(i),z*k*.79)
 }
 g.computeVertexNormals();return mesh(p,g,m,0,y,0)
}
dress(gown,.589,.625,.225,.824,rose);dress(gown,.174,.643,.633,.091,milk);
dress(gown,.242,.624,.608,.043,bright);
for(let j=-3;j<=3;j++){
 const a=j*.394;
 const s=star(gown,sin(a)*.56,.377,cos(a)*.445,.058,bright,4);s.rotation.set(-.43,a,0,'YXZ')
}
cyl(top,0,.184,0,.306,.225,.49,pink);
cyl(top,0,-.015,0,.26,.268,.102,bright);
for(let s of [-1,1])ball(top,s*.129,.357,.188,.177,.063,.141,milk).rotation.z=.29*s;
ball(top,0,.305,.314,.059,.063,.043,gold);
const arms=[];
for(let s of [-1,1]){
 const shoulder=node(top,.259*s,.323,0);
 ball(shoulder,0,-.064,0,.169,.194,.168,pink);
 cyl(shoulder,0,-.196,0,.133,.091,.234,rose);
 const fore=node(shoulder,0,-.285,0);
 cyl(fore,0,-.128,0,.091,.078,.277,pink);cyl(fore,0,-.254,0,.115,.125,.088,milk);
 ball(fore,0,-.352,0,.112,.133,.106,skin);
 ball(fore,-s*.086,-.336,.022,.056,.081,.057,skin);
 arms.push({shoulder,fore,grip:node(fore,0,-.4,.04)})
}
ball(head,0,.088,-.086,.624,.679,.559,hair,28);
ball(head,0,.026,.062,.557,.545,.518,skin,32);
const eyes=[],smiles=[],locks=[];
for(let s of [-1,1]){
 const e=node(head,s*.212,.011,.542);e.rotation.y=s*.335;
 ball(e,0,0,0,.053,.075,.034,ink);ball(e,-.014,.033,.027,.016,.02,.011,'!#fffadb',9);eyes.push(e);
 const closed=tube(e,[[-.059,.009,.014],[-.032,-.013,.016],[0,-.02,.017],[.032,-.013,.016],[.059,.009,.014]],.011,ink);smiles.push(closed);
 ball(head,s*.321,-.089,.456,.102,.049,.029,cheek).rotation.y=s*.614;
 ball(head,s*.529,0,.081,.074,.099,.067,skin);
 ball(head,s*.553,-.087,.132,.032,.046,.035,bright);
 const h=node(head,s*.473,.233,-.102);
 for(let j=0;j<5;j++)ball(h,.073*sin(j*1.52)*s,-j*.212,-j*.042,.211-.012*j,.296,.221,j%2?hair:curl);
 locks.push(h)
}
tube(head,[[-.071,-.123,.558],[0,-.157,.551],[.071,-.123,.558]],.012,'#943e3c');
for(const [x,y,z,w,h,a] of [[-.205,.452,.376,.407,.212,.39],[.315,.42,.342,.293,.173,-.636],[-.496,.231,.185,.11,.256,-.12],[.491,.217,.203,.114,.264,.196]]){
 ball(head,x,y,z,w,h,.177,curl,24).rotation.z=a
}
tube(head,[[-.483,.461,.432],[-.244,.6,.532],[.043,.617,.475]],.015,'#ab6550');
const crown=node(head,.014,.652,-.012);crown.rotation.z=-.08;
cyl(crown,0,.071,0,.287,.252,.142,gold,12);
for(let j=0;j<6;j++){
 const g=node(crown);g.rotation.y=j*TAU/6;
 cut(g,[[-.154,.114],[0,.356],[.154,.114],[0,.04]],.235,bright);
 ball(g,0,.345,.249,.046,.046,.046,milk,10)
}
ring(crown,0,.035,0,.265,.031,bright).rotation.x=pi/2;
ball(crown,0,.131,.278,.066,.091,.044,'#bd3d4c');
const cat=node(world),body=node(cat),face=node(body,-.18,.856,.045),ear=[],paws=[],catEyes=[],catSmile=[];
const ginger='#ec9148',white='#ffebc9',stripe='#b6542e';
const catShadow=shadow(world,2,.369,1,1.54,.82);
ball(body,.05,.499,0,.405,.414,.308,ginger,20);
ball(body,-.093,.47,.154,.244,.285,.206,white);
for(let i=0;i<4;i++){
 const limb=node(body,(i<2?-.219:.284),.343,i%2?.168:-.163);
 ball(limb,0,-.088,0,.132,.228,.111,i<2?white:ginger);
 ball(limb,-.044,-.249,.016,.152,.10,.12,white);paws.push(limb)
}
ball(face,0,.04,0,.494,.412,.382,ginger,26);
for(let s of [-1,1]){
 const g=node(face,.302*s,.286,-.048);g.rotation.z=-.26*s;ear.push(g);
 cut(g,[[-.181,-.076],[-.025,.342],[.045,.335],[.163,-.076]],-.043,ginger,.119,.023);
 cut(g,[[-.115,.013],[.008,.26],[.112,.013]],.088,'#f8957d');
 const eye=node(face,.204*s,.062,.355);eye.rotation.y=.32*s;
 ball(eye,0,0,0,.046,.066,.031,ink);
 ball(eye,-.016,.029,.022,.015,.018,.012,'!#ffffff');catEyes.push(eye);
 let lid=tube(eye,[[-.05,-.01,.01],[0,.019,.016],[.05,-.01,.01]],.014,dark);catSmile.push(lid);
 ball(face,.087*s,-.089,.342,.159,.128,.08,white);
 ball(face,.309*s,-.051,.296,.059,.04,.015,cheek).rotation.y=s*.63;
 for(let i=0;i<2;i++)rod(face,[s*.242,-.08-i*.055,.315],[s*.556,-.025-i*.169,.347],.008,'#fff9e3',.004,5)
}
for(let j=-1;j<=1;j++){
 const o=ball(face,j*.105,.331,.228,.034,.122,.025,stripe);o.rotation.x=-.83;o.rotation.z=j*.26;
}
ball(face,0,-.049,.425,.043,.028,.021,'#873339');
cyl(body,-.129,.671,.021,.292,.276,.095,'#3d7b74');
ball(body,-.218,.585,.36,.066,.081,.068,bright);
const tail=[];
let parent=node(body,.329,.414,-.103);
for(let i=0;i<11;i++){const k=node(parent,i?.078:0,0,0);ball(k,.041,0,0,.098,.078,.084,i>8?white:i%4<2?stripe:ginger,10);tail.push(k);parent=k}
const lamp=node(world);
ring(lamp,0,.263,0,.126,.022,gold);
cyl(lamp,0,.175,0,.084,.212,.136,'#8f4834',8);
cyl(lamp,0,-.035,0,.152,.153,.316,'!#fff5bb',8);
cyl(lamp,0,-.218,0,.189,.158,.078,gold,8);
for(let i=0;i<5;i++)cyl(lamp,.155*sin(TAU*i/5),-.047,.155*cos(TAU*i/5),.012,.012,.339,gold,6);
const halo=glow(lamp,0,0,.156,1.81,.93);
const fire=new T.PointLight('#ffad37',1.95,2.78,1.63);lamp.add(fire);
const litWindow=node(palace,0,1.39,.803);
const silhouette='!#552836',kit='!#743335';
const little=node(litWindow,-.156,0,0);
ball(little,0,.365,0,.139,.141,.013,silhouette);
ball(little,.116,.334,0,.039,.027,.014,silhouette);
for(let i=0;i<4;i++)ball(little,-.096-i*.018,.337-i*.072,0,.077-i*.005,.073,.018,silhouette);
cut(little,[[-.142,.01],[-.073,.194],[-.04,.276],[.023,.262],[.086,.136],[.139,.009]],0,silhouette,.018,.002);
cut(little,[[-.082,.465],[-.103,.555],[-.031,.525],[0,.613],[.041,.525],[.102,.562],[.08,.459]],.012,silhouette,.012,.002);
tube(little,[[.025,.218,.02],[.08,.122,.02],[.18,.194,.02]],.026,silhouette);
const tiny=node(litWindow,.146,.019,0);
ball(tiny,0,.237,.013,.099,.086,.026,kit);
for(let s of [-1,1])cut(tiny,[[s*.098,.233],[s*.094,.372],[s*.017,.298]],.024,kit,.013,.001);
ball(tiny,.008,.095,.015,.087,.105,.026,kit);
tube(tiny,[[.056,.04,0],[.135,.062,0],[.163,.113,0],[.146,.174,0],[.118,.155,0]],.016,kit);

// Keep the moving joints separate. Static paper cuts of each colour share a draw call.
function batch(p,skip=[]){
 p.updateWorldMatrix(true,true);
 const inv=p.matrixWorld.clone().invert(),byMaterial=new Map();
 function collect(o){
  if(skip.includes(o))return;
  if(o.isMesh&&!o.material.transparent){
   const m=o.material;if(!byMaterial.has(m))byMaterial.set(m,[]);
   byMaterial.get(m).push(o)
  }
  for(const child of o.children)collect(child)
 }
 collect(p);
 for(const [m,items] of byMaterial){
  if(items.length<2)continue;
  const data=[],norm=[],uv=[];
  for(const o of items){
   const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
   g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
   const a=g.attributes;
   for(const v of a.position.array)data.push(v);
   for(const v of a.normal.array)norm.push(v);
   if(m.map)for(const v of a.uv.array)uv.push(v);
   o.removeFromParent();g.dispose()
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(data,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
  if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const merged=mesh(p,g,m);merged.castShadow=items.some(o=>o.castShadow)
 }
}

const pendant=node(palace,-1.41,2.14,.43);
cyl(pendant,0,-.39,0,.01,.01,.78,gold,6);star(pendant,0,-.84,.04,.17,'!#fff19d');glow(pendant,0,-.84,.12,1.1);
pendant.visible=false;
const leafEffects=[];
for(let i=0;i<16;i++){
 const o=foldLeaf(world,0,0,0,rand(.13,.285),0,sample(fallColors));
 o.visible=false;leafEffects.push({o,x:rand(1.9,4.68),y:rand(3.65,4.44),z:rand(.06,1.72),lag:rand(.04,.83),speed:rand(1.12,2.37)})
}

batch(tree,[starTag]);batch(palace,[litWindow,gate,pendant,...flags]);batch(ground,[ripples]);batch(gown);batch(head,[...eyes,...locks,crown]);batch(crown);
batch(face,[...catEyes,...ear]);batch(lamp);batch(gate);
for(const g of [...locks,...panels])batch(g);
const ctx=fx.getContext('2d');

// Build each scene once and reuse it between rounds.
const garden=node(world),grounds=[],giftBoxes=[],wishes=[],cakes=[],bells=[],frames3D=[];
const stages=chapters.map(()=>null);
const spinRing=(p,x,y,z,r,w,m)=>{const o=ring(p,x,y,z,r,w,m);o.rotation.x=pi/2;return o};
const disc=(p,y,r,h,m)=>cyl(p,0,y,0,r,r,h,m,48);
function buildGarden(){
 const lawn=node(garden,0,0,-.26);
 const topDisk=cyl(lawn,0,.161,0,5.53,5.61,.25,'#759564',80);
 grounds.push(topDisk);
 cyl(lawn,0,-.062,0,5.62,5.47,.235,'#b87b4d',80);
 cyl(lawn,0,-.21,0,5.48,5.43,.11,'#773845',80);
 spinRing(lawn,0,.038,0,5.61,.044,bright);
 spinRing(lawn,0,.295,0,5.29,.03,'#ffdf9e');
 lawn.scale.z=.72;
 for(let i=0;i<51;i++){
  const a=(i/51)*TAU,r=rand(4.6,5.2),x=sin(a)*r,z=cos(a)*r;
  if(z<-.4||abs(x)>4.42){
   for(let j=-1;j<=1;j++)foldLeaf(lawn,x,.30,z,rand(.28,.89),j*.71,sample(leafCol));
   blossom(lawn,x,.51,z+.15,rand(.10,.19),sample([milk,pink,bright]))
  }else{
   if(i%2)star(lawn,x,.313,z,.094,cream,4).rotation.x=-pi/2;
   else ball(lawn,x,.31,z,.04,.03,.04,bright,7)
  }
 }
 for(const x of [-4.66,-3.48,-2.29,-1.34,-.45,.71,1.73,2.93,4.28]){
  const g=node(garden,x,.24,-2.41+abs(x)*.12),h=rand(1.07,2.68)*(x>0||x<-2.75?.45:.9);
  for(let j=0;j<3;j++)cyl(g,0,h*(.2+j*.26),0,.034,.71-j*.11,h*.69,sample(['#173b4c','#245254','#356b5e']),9)
 }
 batch(garden,[topDisk])
}
function ribbon(p,y,r,m){
 const knot=node(p,0,y,0);
 for(const s of [-1,1]){
  const l=ring(knot,s*.232,.117,0,.215,.058,m);
  l.scale.set(1.3,.72,1);l.rotation.z=s*.46;
  const strip=box(knot,s*.17,-.104,.048,.145,.39,.067,m);strip.rotation.z=s*.68
 }
 ball(knot,0,.06,.095,.132,.148,.113,m);knot.scale.setScalar(r);
 return knot
}
function buildGifts(p){
 for(let i=0;i<3;i++){
  const x=(i-1)*3.01,g=node(p,x,.30,i===1?2.02:1.68);
  const m=pads[i],band=[milk,'#b64553','#ffcf71'][i];
  shadow(g,0,.004,0,2.84,2.04);
  const base=node(g),lid=node(g,0,1.10,0);
  box(base,0,.46,0,1.81,.92,1.35,m);
  box(base,0,.45,0,.27,.938,1.365,band);
  box(base,0,.926,0,1.78,.025,1.33,'#843f47');
  box(lid,0,0,0,1.94,.32,1.46,m);
  box(lid,0,0,0,1.969,.08,1.467,band);
  box(lid,0,0,0,.28,.34,1.48,band);
  ribbon(lid,.224,1.23,band);
  const token=node(base,0,.52,.711);
  ball(token,0,0,0,.279,.279,.044,'#9d5a36');
  star(token,0,0,.054,.194,milk);
  for(let k=-1;k<=1;k+=2)for(let j=0;j<2;j++)star(base,k*(j?.645:.47),.3+j*.35,.692,.088,band,4);
  const flower=node(g);blossom(flower,0,.09,0,.37,milk);flower.rotation.x=.50;
  batch(base);batch(lid);
  giftBoxes.push({g,lid,flower})
 }
}
function buildJar(p){
 const glass=new T.MeshPhongMaterial({color:'#8eccec',transparent:true,opacity:.20,depthWrite:false,shininess:95});
 const bottle=node(p,0,.30,.96);
 shadow(bottle,0,.018,0,3.79,2.66);
 disc(bottle,.17,1.32,.29,'#734760');disc(bottle,.31,1.38,.10,gold);disc(bottle,.397,1.285,.11,'#426b97');
 const curve=[[.07,.45],[.85,.46],[1.08,.57],[1.19,.77],[1.19,1.92],[1.08,2.21],[.76,2.51],[.76,2.86]];
 const shell=mesh(bottle,new T.LatheGeometry(curve.map(a=>new T.Vector2(...a)),42),glass);shell.castShadow=false;
 for(const [y,r] of [[.54,1.01],[2.59,.77],[2.84,.83]])spinRing(bottle,0,y,0,r,.052,'!#b9eef2');
 for(const s of [-1,1]){
  tube(bottle,curve.slice(1).map(([r,y])=>[s*r*.99,y,r*.05]),.024,'!#c1edf3');
  tube(bottle,[[s*1.015,1.35,.63],[s*1.02,1.91,.64],[s*.938,2.16,.61],[s*.78,2.33,.56]],s===-1?.047:.024,'!#c6f4ff')
 }
 spinRing(bottle,0,2.61,0,.792,.09,'#ea8b64');bottleParts.ribbon=ribbon(node(bottle,0,2.61,.81),0,1.12,'#faad73');
 for(let i=0;i<7;i++)star(bottle,.568*sin(i*1.68),.55+.065*(i%3),.56*cos(i*1.68),.086,'!#f7d77a');
 batch(bottle,[bottleParts.ribbon]);
 for(let i=0;i<3;i++){
  const g=node(p);
  star(g,0,0,0,.395,['!#ffda66','!#ffada4','!#99f3ef'][i]);
  for(const s of [-1,1])ball(g,s*.082,.014,.037,.028,.043,.024,dark);
  glow(g,0,0,-.08,1.77,.76);wishes.push(g)
 }
}
function fruit(p,x,y,z,blue){
 const berry=node(p,x,y,z);
 const r=blue?.166:.202;
 ball(berry,0,0,0,r,r,r,blue?'#53539b':'#d12445');
 ball(berry,-.065,.085,r*.71,.038,.042,.026,'#fff1df');
 if(blue)star(berry,0,r,0,.066,'#353064').rotation.x=-pi/2;
 else{
  tube(berry,[[0,.112,0],[.006,.256,0],[.11,.35,0]],.019,'#506642');
  foldLeaf(berry,.048,.27,.03,.21,-1.05,'#649251')
 }
}
const tea={},jewels=[],keys=[],pins=[],bottleParts={};
function envelope(p){
 const card=node(p);
 box(card,0,0,0,1.64,1.04,.091,'#ffe7bc');
 cut(card,[[-.81,.52],[.81,.52],[0,-.11]],.063,'#fff5d6');
 for(const s of [-1,1])rod(card,[s*.81,-.5,.058],[0,.09,.058],.014,gold);
 ball(card,0,-.067,.144,.18,.18,.06,'#bc3548');
 star(card,0,-.051,.208,.11,bright);batch(card);return card
}
function buildKeys(p){
 for(let j=0;j<3;j++){
  const key=node(p);keys.push(key);
  rod(key,[0,0,0],[0,-.93,0],.064,bright);
  for(let k=0;k<2;k++)box(key,.113,-.69-.18*k,0,.25,.106,.13,gold);
  ring(key,0,.28,0,.365,.046,gold);
  if(!j){
   const pts=Array.from({length:13},(_,k)=>[.248*sin(.85+k*.377),.28+.248*cos(.85+k*.377)]);
   tube(key,pts,.073,'!#ffdd85')
  }else if(j===1){
   for(let i=0;i<5;i++)ball(key,.14*cos(i*1.257),.28+.14*sin(i*1.257),0,.1,.1,.063,peach);
   ball(key,0,.28,.054,.08,.08,.077,bright)
  }else star(key,0,.28,0,.28,bright);
  glow(key,0,.3,-.1,1.73,.8);batch(key);
  const pin=node(palace,[-1.01,0,1.02][j],[1.77,2.52,1.77][j],1);
  star(pin,0,0,0,.24,'!#fff3ad');glow(pin,0,0,.02,2.16,.86);pins.push(pin)
 }
}
function buildJewels(p){
 buildGifts(p);
 for(const m of ['#fe507b','#5edcee','#ffce4c']){
  const gem=node(p);
  mesh(gem,new T.OctahedronGeometry(.46),new T.MeshPhongMaterial({color:m,flatShading:true,shininess:83}));
  ring(gem,0,0,-.1,.42,.034,bright);glow(gem,0,0,-.2,2.66,.88);jewels.push(gem)
 }
}
function buildBottle(p){
 buildJar(p);
 const seal=node(p,0,3.29,.96);cyl(seal,0,0,0,.766,.65,.42,'#b97745');disc(seal,.117,.755,.072,gold);star(seal,0,.3,0,.217,bright);
 bottleParts.seal=seal;bottleParts.card=envelope(p)
}
function buildCake(p){
 p.position.set(.79,.31,1.28);
 shadow(p,0,.004,0,4.75,2.86);
 const plate=tea.plate=node(p);
 disc(plate,.11,1.07,.18,'#e7b27c');cyl(plate,0,.31,0,.241,.67,.33,cream);
 disc(plate,.55,1.98,.19,'#4b8c94');disc(plate,.663,2.01,.066,bright);disc(plate,.721,1.96,.087,'#ffecce');
 spinRing(plate,0,.781,0,1.821,.023,gold);batch(plate);
 const bowl=tea.bowl=node(p,0,.76,0);
 cyl(bowl,0,.49,0,1.39,.77,.98,'#56a89f',48);
 spinRing(bowl,0,.975,0,1.38,.072,milk);spinRing(bowl,0,.83,0,1.3,.042,bright);
 for(let j=-2;j<=2;j++){const a=j*.53;star(bowl,1.086*sin(a),.517,1.086*cos(a),.154,milk).rotation.set(-.57,a,0,'YXZ')}
 batch(bowl);
 const batter=tea.batter=node(bowl,0,1.01,0);
 disc(batter,0,1.29,.08,'#f5c780');
 for(let i=0;i<9;i++)ball(batter,.93*sin(i*.698),.044,.93*cos(i*.698),.25,.067,.14,milk);
 const whisk=tea.whisk=node(bowl,0,1.15,0);
 cyl(whisk,0,1.15,0,.115,.099,1.47,wine);ball(whisk,0,1.87,0,.115,.124,.114,bright);
 for(let i=0;i<4;i++){
  const r=ring(whisk,0,.226,0,.272,.028,bright);r.scale.y=1.65;r.rotation.y=i*pi/4
 }
 const oven=tea.oven=node(p,0,.83,-.12);
 box(oven,0,1.23,-.56,3.5,2.54,1.68,'#b64852');box(oven,0,1.02,.307,3.16,1.78,.055,cream);
 box(oven,0,1.02,.36,2.93,1.54,.044,'#612a29');box(oven,0,.45,.41,2.77,.053,.087,gold);
 for(const x of [-1.17,1.17])ball(oven,x,2.18,.45,.156,.156,.123,bright);
 box(oven,0,2.18,.49,1.452,.109,.12,bright);glow(oven,0,1,.55,3.57,.69);batch(oven);
 tea.loaf=cyl(oven,0,.52,.52,1.08,1.08,.42,'#ebad63',38);tea.loaf.scale.z=.34;
 tea.base=new T.MeshPhongMaterial({color:'#daa454'});tea.cream=new T.MeshPhongMaterial({color:'#f493a3'});
 const radius=1.56,a0=-1.11,a1=.18;
 for(let j=0;j<2;j++){
  const start=j?a0:a1,arc=j?a1-a0:TAU-(a1-a0),piece=node(p,0,.775,0),bottom=node(piece),icing=node(piece,0,1.05,0);
  function layer(g,y,r,h,m){
   mesh(g,new T.CylinderGeometry(r,r,h,Math.ceil(48*arc/TAU),1,false,start,arc),m,0,y,0);
   for(const a of [start,start+arc]){
    const face=box(g,.5*r*sin(a),y,.5*r*cos(a),.012,h,r,m);face.rotation.y=a
   }
  }
  for(let k=0;k<2;k++){
   layer(bottom,.21+.523*k,radius,.42,tea.base);layer(bottom,.47+.523*k,1.568,.108,milk)
  }
  layer(icing,.072,1.601,.176,tea.cream);
  const toppers=[node(piece,0,1.21,0),node(piece,0,1.21,0)];
  for(let k=0;k<24;k++){
   const a=k*TAU/24-pi;
   if(+(a>a0&&a<a1)!==j)continue;
   ball(icing,1.509*sin(a),.023,1.509*cos(a),.122,.134+.093*(k%3),.123,tea.cream,10);
   if(k%2===0){
    ball(icing,1.28*sin(a),.228,1.28*cos(a),.222,.18,.22,milk,10);
    for(let u=0;u<2;u++)fruit(toppers[u],1.244*sin(a),.31,1.244*cos(a),u)
   }
  }
  if(!j){
   const crownPick=node(toppers[0],.12,.17,-.386);
   for(const m of [-1,0,1])star(crownPick,.324*m,.35-.088*abs(m),0,.248,bright);
   box(crownPick,0,.09,0,.92,.14,.12,gold);
   toppers[1].add(crownPick.clone())
  }
  for(const g of [bottom,icing,...toppers])batch(g);
  cakes.push({piece,icing,toppers})
 }
 const knife=tea.knife=node(p);box(knife,0,0,0,.062,.32,1.76,milk);box(knife,0,.04,1.316,.14,.22,.91,wine);
 tea.card=envelope(p);
 const fork=tea.fork=node(p);
 box(fork,0,0,.15,.13,.052,1.54,gold);box(fork,0,0,-.56,.41,.06,.29,bright);
 for(let k=-1;k<=1;k++)box(fork,k*.176,0,-.86,.066,.048,.501,bright);
 const gift=tea.gift=node(p);
 box(gift,0,.62,0,1.63,1.24,1.35,'#bf4056');box(gift,0,1.18,0,1.762,.27,1.451,'#ec7580');
 box(gift,0,.648,0,.232,1.346,1.467,bright);box(gift,0,1.205,0,1.788,.08,1.476,bright);
 ribbon(gift,1.398,1.5,bright);glow(gift,0,1,-.6,4,.83);batch(gift)
}


function buildBells(p){
 const stand=node(p,0,.31,.56);
 for(const s of [-1,1]){
  cyl(stand,s*3.36,1.88,0,.102,.153,3.76,'#8f553c');
  cyl(stand,s*3.36,.22,0,.24,.363,.44,gold);star(stand,s*3.36,4.02,.08,.307,bright)
 }
 tube(stand,[[-3.9,3.71,0],[-2.4,3.83,0],[0,4,0],[2.4,3.83,0],[3.9,3.71,0]],.097,gold);
 for(let i=0;i<3;i++){
  const pos=(i-1)*2.15,high=i===1?3.98:3.82;
  const g=node(stand,pos,high,0);
  rod(g,[0,0,0],[0,-.8,0],.031,gold);
  ribbon(g,-.543,.85,pads[i]);ring(g,0,-.83,0,.165,.05,bright);
  const b=node(g,0,-.964,0);b.scale.setScalar(1-.105*i);
  ball(b,0,-.449,0,.632,.598,.632,pads[i]);
  cyl(b,0,-.862,0,.589,.818,.974,pads[i],36);
  for(const [y,r] of [[-1.34,.81],[-1.189,.79],[-.482,.615]])spinRing(b,0,y,0,r,.043,bright);
  cyl(b,0,-1.351,0,.721,.724,.019,'#6c3e2d');ball(b,0,-1.425,0,.217,.26,.217,gold);
  star(b,0,-.793,.736,.235,milk);
  const halo=glow(g,0,-1.51,-.425,4.4,.64);batch(g);
  bells.push({g,halo})
 }
 batch(stand,bells.map(o=>o.g))
}
function buildNight(p){
 for(let i=0;i<10;i++){
  const g=node(p);
  cyl(g,0,0,0,.152,.127,.30,'!#ffa067',8);cyl(g,0,-.162,0,.123,.123,.044,gold);
  glow(g,0,0,.03,1,.92);frames3D.push(g)
 }
}
function dressScene(){
 if(chapter&&!garden.children.length)buildGarden();
 if(!stages[chapter]){
  const group=node(world);stages[chapter]=group;
  [buildKeys,buildJewels,buildBottle,buildCake,buildBells,buildNight][chapter](group);
  if(chapter===2)group.position.x=.72;
  if(chapter===4){group.position.set(.85,.065,1.68);group.scale.setScalar(.862)}
 }
 stages.forEach((g,i)=>{if(g)g.visible=chapter===i});
 const first=chapter===0,finale=chapter===5;
 ground.visible=bridge.visible=first;garden.visible=!first;
 if(!first)grounds[0].material=paint(['','#809756','#466783','#c38671','#588b76','#3b5263'][chapter]);
 palace.position.set(first?-2.14:2.28,first?.34:.303,first?-1.58:-2.1);
 palace.scale.setScalar(first?.96:chapter===4?.92:.973);
 tree.position.set(first?3.41:-4.13,.32,first?-.53:-1.82);
 tree.scale.setScalar(first?.88:finale?.55:.592);
 tree.visible=true;
 paint(roof).color.set(palettes[chapter][6]);
 fallColors.forEach((m,i)=>paint(m).color.set(first?m:[
  [],['#b9425b','#e65b55','#d78359'],['#688bba','#7087b8','#8a7abd'],['#df6689','#f1949e','#e18578'],[],['#604778','#634485','#7f5393']
 ][chapter]?.[i%3]||m));
 const pal=palettes[chapter];game.style.setProperty('--night-deep',pal[0]);game.style.setProperty('--night-sky',pal[1]);
 drawSky()
}


const slow=matchMedia('(prefers-reduced-motion: reduce)');
let clock=0,folded=0,wave=-10,wiggle=-10,shake=-10,twinkle=-10,pulse=-10,earTwitch=-10,echo=-10;
const point=vec(),sparks=[];
let target={};
function resize(){
 const rect=canvas.getBoundingClientRect();if(!rect.width)return;
 const w=Math.min(1440,Math.round(rect.width*Math.min(2.6,Math.max(2,window.devicePixelRatio))));
 const h=Math.round(1.02*w);renderer.setSize(w,h,false);fx.width=w;fx.height=h;
 ctx.setTransform(w/1000,0,0,h/1020,0,0)
}
function project(v){const n=v.clone().project(cam);return {x:500*(1+n.x),y:510*(1-n.y)}}
const at=o=>project(o.getWorldPosition(point));
const triplets=['左边','中间','右边'],tones=['叮','咚','当'];
const shell=$('row'),navButton=$('choose');
let state,melodyContext=null;
const stories=[
 [
  ['城堡的门锁了，钥匙掉在哪儿了？','提灯去找'],
  ['小橘朝树上望了一眼。','摇一摇树'],
  ['树下闪着光，捡哪一把？','月牙|小花|星星','key'],
  ['钥匙找到了，河上却没有桥。','放下吊桥'],
  ['灯照亮了桥面。','走过小桥'],
  ['锁孔和钥匙刚好合上。','转动钥匙'],
  ['门开了，窗子还是黑的。','点亮城堡'],
  ['今晚，给哪扇窗留盏灯？','左塔|阁楼|右塔','window']
 ],
 [
  ['舞会前，王冠上的宝石不见了。','打开首饰盒'],
  ['第一颗宝石藏在哪儿？','左边|中间|右边','gifts'],
  ['找到了！把它安在王冠上。','嵌上红宝石'],
  ['第二颗落进了哪一盒？','左边|中间|右边','gifts'],
  ['这颗像一滴清亮的湖水。','嵌上海蓝宝'],
  ['盒子换了位置，最后一颗在哪？','左边|中间|右边','gifts'],
  ['还差正中间那一颗。','嵌上金钻'],
  ['三颗宝石都回来了。','戴上王冠']
 ],
 [
  ['迷湖公主捡到了一只空星瓶。','打开瓶塞'],
  ['先接一颗喜欢的星星。','金色|粉色|湖蓝','stars'],
  ['再接一颗，星星就有伴了。','','stars'],
  ['最后一颗，在向你眨眼睛。','','stars'],
  ['三颗星会拼出什么图案？','连成星座'],
  ['把这片星空装好，留给两个人。','系上丝带'],
  ['瓶底浮出了一张双人邀请函。','展开邀请函']
 ],
 [
  ['迷湖公主收到一张下午茶请柬。','拆开请柬'],
  ['今天烤什么口味的蛋糕？','香草|巧克力'],
  ['面粉和牛奶准备好啦。','搅匀面糊'],
  ['面糊变得好细腻。','送进烤箱'],
  ['蛋糕出炉，抹一层奶油。','草莓|抹茶'],
  ['再放上喜欢的水果。','樱桃|蓝莓'],
  ['茶会开始啦，先切一块。','切开蛋糕'],
  ['这一块，留给迷湖公主。','盛到小碟里'],
  ['第一口，先尝尝奶油。','尝一口'],
  ['还剩最后一口。','一口吃掉']
 ],
 [
  ['钟楼睡着了，城堡还没醒。','拉响晨钟'],
  ...[2,3,4].flatMap((n,j)=>[
   [['先听两声，再跟着敲。','左塔醒了，再多听一声。','只剩主塔，听最后一段。'][j],'听一听','listen'],
   ...Array.from({length:n},(_,k)=>['轮到你了，第 '+(k+1)+' 声敲哪只钟？','叮|咚|当','notes'])
  ]),
  ['三座塔都醒了，合奏一遍吧。','奏响晨曲']
 ],
 [
  ['今晚，迷湖公主要去露台跳舞。','打开衣橱'],
  ['挑一条舞裙。','玫瑰红|月光蓝|丁香紫','dress'],
  ['点亮通往露台的第一盏灯。','点灯'],
  ['想让灯笼飘向哪边？','向左|向右','wind'],
  ['为开场选一朵烟花。','爱心|金星|花朵','fireworks'],
  ['点一下夜空，烟花就开在那里。','左边|正中|右边','sky'],
  ['在烟花下，跳一支什么舞？','华尔兹|旋转舞','dance'],
  ['舞曲快结束了，最后一朵放哪儿？','左边|正中|右边','sky'],
  ['谢幕啦，送给她满天星光。','点燃整片夜空']
 ]
];
function mixKeys(){
 const first=Math.floor(Math.random()*3),next=(first+1+Math.floor(Math.random()*2))%3;
 return [first,next,3-first-next]
}
function switchChapter(to){
 forgetNote();clue.hidden=true;
 chapter=to;
 const order=mixKeys();
 state={score:0,won:false,last:-12,wrong:-9,hit:-1,wrongAt:-1,hint:-1,until:0,
  opened:new Set(),order,starts:[],picks:[],flares:[],start:clock,notes:[],stars:[],round:-1,
  targetKey:order[0],plan:stories[chapter]};
 navButton.setAttribute('aria-label','换个故事，当前是'+chapters[chapter][0]);
 $('surprise').innerHTML=badge(chapter);$('surprise').hidden=!badge(chapter);
 $('title').textContent=chapters[chapter][0];
 game.dataset.chapter=chapter+1;game.setAttribute('aria-label','迷湖公主，'+chapters[chapter][0]);
 game.classList.remove('won');game.style.setProperty('--cover','url("'+covers[chapter]+'")');
 const bar=$('steps');
 bar.setAttribute('aria-label','故事进度');bar.setAttribute('aria-valuemax',state.plan.length);
 bar.innerHTML='<i></i>'.repeat(state.plan.length);
 sparks.length=0;shake=wave=pulse=echo=twinkle=-15;
 folded=chapter===0?0:1;pendant.visible=false;
 dressScene();describe();remember();draw()
}
const relative=d=>switchChapter(readingOrder[(readingOrder.indexOf(chapter)+d+chapters.length)%chapters.length]);
$('prev').onclick=()=>relative(-1);
$('next').onclick=()=>relative(1);
navButton.onclick=openPicker;
grid.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 picker.close();const n=Number(b.dataset.chapter);
 if(n!==chapter)switchChapter(n)
};
function setButtons(msg,titles,score,style=''){
 const focus=shell.contains(document.activeElement),index=[...shell.children].indexOf(document.activeElement);
 $('instruction span').textContent=msg;
 const bar=$('steps');bar.setAttribute('aria-valuenow',score);
 [...bar.children].forEach((el,i)=>{el.className=i<score?'done':i===score?'current':''});
 shell.replaceChildren();shell.dataset.variant=style;
 titles.forEach((str,i)=>{
  const el=document.createElement('button');
  el.type='button';el.className='night-extra';el.textContent=str;
  if(style==='notes'&&state.hint===i)el.classList.add('cue');
  if(style==='gifts'&&state.opened.has(i)){el.classList.add('tried');el.textContent='小花';el.disabled=true}
  if(style==='stars')el.dataset.star=state.left[i];
  el.onclick=()=>playChapter(i);
  shell.append(el)
 });
 if(focus)(shell.children[Math.max(0,Math.min(index,titles.length-1))]||shell.firstChild)?.focus({preventScroll:true});
 canvas.setAttribute('aria-label',msg);
 game.dataset.step=score;game.dataset.motion='idle'
}
function finish(text){
 state.ready=false;state.won=true;finished.add(chapter);remember();clue.hidden=true;
 game.classList.add('won');echo=pulse=clock;
 setButtons(text,['再玩一次','换个故事'],state.plan.length,'finish')
}
function describe(msg){
 const s=state,n=s.score;
 clue.hidden=true;
 if(n===s.plan.length){
  if(chapter===2||chapter===3){
   s.ready=true;finished.add(chapter);remember();
   setButtons(chapter===3?'吃完啦！碟底藏着一张礼物卡。':'下次见面，一起去做什么？',
    [chapter===3?'挑一份礼物':'选个约会','换个故事'],n,'prize');return
  }
  finish(['灯亮了，欢迎回家，迷湖公主。','王冠闪闪发亮，舞会可以开始啦！','','','晨钟响起，整座城堡醒了。','晚安，迷湖公主。再点夜空试试。'][chapter]);return
 }
 let [line,options,kind='']=s.plan[n],buttons=options.split('|');
 if(kind==='stars'){
  s.left=[0,1,2].filter(k=>!s.stars.includes(k));buttons=s.left.map(k=>['金色','粉色','湖蓝'][k])
 }
 if(kind==='key')line='锁上刻着'+['月牙','小花','星星'][s.targetKey]+'，该拿哪一把？';
 if(kind==='gifts'||kind==='notes'){clue.hidden=false;clue.textContent=kind==='notes'?'再听一次':'再看线索'}
 if(kind==='gifts'&&n===5&&(slow.matches||game.classList.contains('night-still')))line='最后一颗藏在哪里？';
 if(chapter===3&&n===6)line=['樱桃','蓝莓'][s.picks[5]]+'摆好啦，下午茶开始！';
 if(chapter===3&&n===8)line='先尝一口'+['香草','巧克力'][s.picks[1]]+'蛋糕吧。';
 setButtons(msg||line,buttons,n,kind||(buttons.length===1?'catch':'choice'))
}

function chime(i){
 if(document.querySelector('audio')?.paused===false)return;
 const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
 try{
  if(!melodyContext)melodyContext=new Audio();
  const ctx=melodyContext;
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  const t=ctx.currentTime;
  for(const k of [1,2.02]){
   const o=ctx.createOscillator(),v=ctx.createGain();
   o.frequency.value=[659.25,523.25,783.99][i]*k;
   v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(k===1?.065:.012,t+.009);
   v.gain.exponentialRampToValueAtTime(.0001,t+.85/k);
   o.connect(v);v.connect(ctx.destination);o.start(t);o.stop(t+1)
  }
 }catch{}
}
// Only acknowledged deliveries get a local receipt. A guest cannot query the inbox.
const wishURL='https://castle-wish-post-xmh.shaunwyh.chatgpt.site/wish';
const historyKey='xmh-wish-receipts-v1';
const letter=document.createElement('dialog');
letter.id='night-letter';letter.setAttribute('aria-labelledby','wish-title');
letter.innerHTML='<form autocomplete="off"><header><span></span><button type="button" class="wish-close" aria-label="关闭心愿笺">'+icon('M6 6l12 12M18 6L6 18')+'</button></header>'+
 '<h3 id="wish-title"></h3><div class="wish-options"></div>'+
 '<div class="wish-write"><label for="wish-note"></label><textarea id="wish-note" maxlength="120" rows="2" autocomplete="off" spellcheck="false"></textarea><output></output></div>'+
 '<p class="wish-preview" hidden></p><section class="wish-list" hidden></section><p class="wish-privacy"></p>'+
 '<p class="wish-status" role="status"></p><div class="wish-actions"><button type="button" class="wish-back">再改一下</button><button type="submit" class="wish-confirm">看看心愿笺</button></div></form>';
document.body.append(letter);
const field=q=>letter.querySelector(q);
const note=field('textarea'),receipt=field('.wish-preview'),closeNote=field('.wish-close'),options=field('.wish-options');
const warn=field('.wish-status'),backNote=field('.wish-back'),sendNote=field('.wish-confirm'),historyList=field('.wish-list');
let reviewing=false,pending=false,draftKey='',previousDraft='',selection=-1,library=false,lastButton=null;
const wishTypes={
 3:[['面霜','我想要一罐面霜','M6 9V6h12v3M5 10h14v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM10 15h4'],
    ['精华','我想要一瓶精华','M10 7V4a2 2 0 0 1 4 0v3M9 7h6v3H9zM9 10l-2 3v7a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-7l-2-3M10 16h4'],
    ['唇膏','我想要一支润唇膏','M9 11V5l6-3v9M8 11h8v10H8zM8 14h8']],
 2:[['看海','下次见面，一起去看海','M3 13q2 2 4 0t4 0t4 0t5 0M3 18q2 2 4 0t4 0t4 0t5 0M7 10a5 5 0 0 1 10 0'],
    ['野餐','下次见面，一起去野餐','M3 10h18l-3 10H6zM7 10l4-7M17 10l-4-7M10 14v2M14 14v2'],
    ['看电影','下次见面，一起看场电影','M3 5h18v14H3zM7 5v14M17 5v14M3 10h4m10 0h4M3 14h4m10 0h4M11 10l3 2-3 2z']]
};
function records(){
 try{
  const rows=JSON.parse(localStorage.getItem(historyKey)||'[]');
  return rows.filter(r=>r&&typeof r.note==='string'&&[2,3].includes(r.story)&&Number.isFinite(r.time)&&typeof r.id==='string')
 }catch{return []}
}
function saveRecord(id,message){
 try{
  const rows=records().filter(r=>r.id!==id);
  rows.unshift({id,note:message,time:Date.now(),story:chapter});
  localStorage.setItem(historyKey,JSON.stringify(rows));
  return true
 }catch{return false}
}
function previewText(){
 const extra=note.value.trim();
 if(selection===3)return extra;
 return selection<0?'':wishTypes[chapter][selection][1]+(extra?'。'+extra:'。')
}
function letterView(next){
 reviewing=next;warn.textContent='';historyList.hidden=true;field('.wish-actions').hidden=false;
 const cake=chapter===3;
 field('header span').textContent=cake?'✦　下午茶的隐藏礼物':'✦　星空下的邀请';
 field('h3').textContent=next?'迷湖公主的心愿笺':cake?'想拆开哪份礼物？':'下次见面，一起去…';
 options.hidden=next;field('.wish-write').hidden=next||selection<0;
 field('label').textContent=selection===3?'我的心愿':cake?'喜欢的品牌或款式（选填）':'再加一句（选填）';
 note.placeholder=selection===3?'我想……':cake?'比如，清爽一点的……':'比如，想去的地方……';
 receipt.hidden=!next;receipt.textContent=next?previewText():'';
 field('.wish-privacy').textContent=next?'只寄给讲故事的我，本机也会留一份。':'';
 field('.wish-privacy').hidden=!next;
 backNote.hidden=!next;sendNote.textContent=next?'确认寄出':'看看心愿笺';
 field('output').textContent=note.value.length+' / 120';
 [...options.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(selection===i)));
 fitLetter()
}
function forgetNote(){
 draftKey=previousDraft=note.value=receipt.textContent='';selection=-1;reviewing=false
}
function fitLetter(){
 if(!letter.open)return;
 const v=window.visualViewport,hh=v?.height||innerHeight;
 letter.style.setProperty('--avail',hh+'px');
 letter.style.setProperty('--top',((v?.offsetTop||0)+hh*.5)+'px')
}
function revealLetter(){
 lastButton=document.activeElement;letter.showModal();fitLetter();
 document.documentElement.classList.add('night-selecting');
 field('form').scrollTop=0
}
function writeWish(){
 if(!state.ready||letter.open)return;
 library=false;options.replaceChildren();
 [...wishTypes[chapter],['自己写','','M4 20l4-1 12-12-3-3L5 16zM14 7l3 3']].forEach(([name,,path],i)=>{
  const el=document.createElement('button');el.type='button';
  el.innerHTML=icon(path)+name;
  el.onclick=()=>{
   if(selection!==i)note.value='';
   selection=i;letterView(false);
   if(i===3)note.focus()
  };
  options.append(el)
 });
 letterView(false);revealLetter()
}
function renderHistory(){
 const rows=records();
 field('header span').textContent='✦　迷湖公主的城堡';
 field('h3').textContent='我的心愿';
 field('.wish-privacy').hidden=false;field('.wish-privacy').textContent='这里只显示在这个浏览器里寄出的心愿。';
 warn.textContent='';historyList.hidden=false;historyList.replaceChildren();
 if(!rows.length){
  const empty=document.createElement('p');empty.textContent='第一张心愿笺，等你来寄。';historyList.append(empty)
 }
 rows.forEach(r=>{
  const card=document.createElement('article'),head=document.createElement('small'),text=document.createElement('p'),remove=document.createElement('button');
  head.textContent=new Date(r.time).toLocaleDateString('zh-CN')+' · '+chapters[r.story][0]+' · 已寄出';
  text.textContent=r.note;remove.type='button';remove.textContent='移除本机记录';
  remove.onclick=()=>{
   if(!remove.dataset.armed){remove.dataset.armed='yes';remove.textContent='确认移除本机记录';return}
   try{localStorage.setItem(historyKey,JSON.stringify(records().filter(row=>row.id!==r.id)));renderHistory()}
   catch{warn.textContent='暂时无法移除，请稍后再试。'}
  };
  card.append(head,text,remove);historyList.append(card)
 });
 for(const id of [3,2]){
  const go=document.createElement('button');go.type='button';go.className='wish-go';
  go.textContent=(id===3?'去下午茶找礼物':'去星瓶约一次见面')+'  ›';
  go.onclick=()=>{letter.close();if(chapter!==id||state.won)switchChapter(id)};
  historyList.append(go)
 }
}
$('history').onclick=()=>{
 library=true;options.hidden=receipt.hidden=field('.wish-write').hidden=field('.wish-actions').hidden=true;
 renderHistory();revealLetter()
};
window.visualViewport?.addEventListener('resize',fitLetter);
window.visualViewport?.addEventListener('scroll',fitLetter);
letter.addEventListener('cancel',e=>{if(pending)e.preventDefault()});
letter.addEventListener('close',()=>{
 document.documentElement.classList.remove('night-selecting');historyList.replaceChildren();
 if(lastButton?.isConnected&&lastButton!==document.body)lastButton.focus({preventScroll:true})
});
note.addEventListener('input',()=>{field('output').textContent=note.value.length+' / 120';warn.textContent=''});
closeNote.onclick=()=>{if(!pending)letter.close()};
backNote.onclick=()=>{if(reviewing)letterView(false)};
letter.querySelector('form').onsubmit=async event=>{
 event.preventDefault();
 if(pending||library||!state.ready)return;
 const message=previewText();
 if(selection<0){warn.textContent='先挑一个喜欢的吧。';return}
 if(!message){warn.textContent='写下你的心愿吧。';note.focus();return}
 if(!reviewing){
  note.blur();letterView(true);field('form').scrollTop=0;return
 }

 if(!['https://xmh.formihu.cn','https://shaunwyh.github.io'].includes(location.origin)){
  warn.textContent='这是离线试玩，无法投递。请在城堡原网址寄出心愿。';return
 }
 if(!draftKey||previousDraft!==message){
  draftKey=crypto.randomUUID?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('').replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/,'$1-$2-$3-$4-$5');
  previousDraft=message
 }
 pending=sendNote.disabled=backNote.disabled=closeNote.disabled=true;
 warn.textContent='';sendNote.textContent='正在寄出…';
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),14000);
 let sent=false;
 try{
  const r=await fetch(wishURL,{method:'POST',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal,redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:draftKey,confirm:true,note:message})});
  const a=await r.json();sent=r.status===201&&a.ok===true&&a.id===draftKey
 }catch{}finally{
  clearTimeout(timer);pending=sendNote.disabled=backNote.disabled=closeNote.disabled=false
 }
 if(sent){
  const stored=saveRecord(draftKey,message);letter.close();forgetNote();state.ready=false;twinkle=echo=pulse=clock;sprinkle({x:500,y:512});
  finish(stored?'寄出啦，在「我的心愿」里可以回看。':'已寄出，本机未能保存记录。')
 }else{
  warn.textContent='还没收到投递回执，心愿仍在这里。请稍后重试。';sendNote.textContent='重新投递'
 }
};


function sprinkle(p){
 if(!p)return;
 const n=slow.matches?2:8;
 for(let j=0;j<n;j++){
  const a=TAU*(j+rand(-.2,.2))/n,r=rand(57,128);
  sparks.push({x:p.x,y:p.y,dx:r*cos(a),dy:r*sin(a),start:clock,r:rand(8,17),heart:j%3===1})
 }
 if(sparks.length>64)sparks.splice(0,sparks.length-64)
}
const clue=document.createElement('button');
clue.type='button';clue.className='night-clue';clue.hidden=true;$('bottom').appendChild(clue);
clue.onclick=()=>showClue();
const kindNow=()=>state.plan[state.score]?.[2];
function showClue(){
 const s=state;
 if(s.demo||s.won||s.until||!['gifts','notes'].includes(kindNow()))return;
 clue.hidden=true;s.demo=true;s.hint=-1;s.roundStart=clock;
 if(chapter===1){
  s.round=(s.score-1)/2;
  s.opened.clear();s.wrongAt=-1;
  const shuffle=s.round===2&&!slow.matches&&!game.classList.contains('night-still');
  s.swap=shuffle?(s.order[s.round]+1+(s.order[0]%2))%3:null;
  setButtons(shuffle?'看准宝石，盒子要换位啦。':'记住宝石藏进了哪一盒。',['看好宝石'],s.score,'catch')
 }else{
  s.playIndex=-1;
  setButtons('跟着亮光，记住这段旋律。',tones,s.score,'notes');ringDemo(0)
 }
 game.dataset.motion='clue'
}
function ringDemo(k){
 const s=state;
 s.playIndex=k;
 const i=s.notes[k]??-1;
 s.hint=i;s.hit=i;s.last=clock;
 shell.querySelectorAll('.night-extra').forEach((el,j)=>el.classList.toggle('cue',i===j));
 if(i>=0){chime(i);wave=clock;sprinkle({x:540+164*(i-1),y:560})}
}
function tickClue(){
 const s=state,elapsed=clock-s.roundStart;
 if(chapter===4){
  const k=Math.floor(elapsed/.71);
  if(k<s.notes.length&&s.playIndex!==k)ringDemo(k);
  if(k<s.notes.length)return;
  s.hint=-1;s.hit=-1
 }else if(elapsed<(s.swap==null?1.52:2.58))return;
 s.demo=false;describe()
}
function playChapter(i,point){
 const s=state,n=s.score,kind=kindNow(),len=shell.children.length;
 if(letter.open||picker.open)return;
 if(s.until||s.demo){if(point)sprinkle(point);return}
 if(s.won){
  if(point&&chapter===5){launch(s.picks[4],clamp(point.x,145,855),clamp(point.y,310,581),0);return}
  if(i===1)openPicker();else switchChapter(chapter);
  return
 }
 if(s.ready){if(i===1)openPicker();else writeWish();return}
 if(i==null){
  const x=point?.x??500;
  i=clamp(Math.floor(x*len/1000),0,len-1);
  if(kind==='notes')i=clamp(1+Math.round((x-568)/155),0,2);
  if(kind==='stars'&&point){
   const ds=s.left.map(j=>{const pos=at(wishes[j]);return Math.hypot(pos.x-x,pos.y-point.y)});
   i=ds.indexOf(Math.min(...ds))
  }
 }
 const picked=point||{x:len===3?[244,500,756][i]:505,y:602};
 sprinkle(picked);wave=wiggle=earTwitch=clock;
 if(kind==='gifts'||kind==='notes'||kind==='key'){
  const correct=kind==='notes'?s.notes[s.beat]:kind==='key'?s.targetKey:s.order[s.round];
  if(kind==='notes')chime(i);
  if(i!==correct){
   s.wrong=clock;s.wrongAt=i;
   if(kind==='gifts'){
    s.opened.add(i);describe(s.opened.size>1?'只剩一个盒子啦！':correct<i?'左边有道亮光。':'右边有道亮光。')
   }else if(kind==='notes'){s.hint=correct;describe('这一下是「'+tones[correct]+'」，再试试。')}
   else describe('对一对锁上的'+['月牙','小花','星星'][correct]+'图案。');
   return
  }
  if(kind==='notes')s.beat++;
 }
 if(kind==='stars'){i=s.left[i];s.stars.push(i)}
 if(kind==='listen'){
  s.round++;s.beat=0;s.notes=mixKeys().slice(0,2+s.round);
  if(s.round===2)s.notes.push(s.notes[0])
 }
 if(chapter===0&&n===1)shake=clock;
 if(chapter===4&&n===0)chime(1);
 if(chapter===5){
  if(kind==='sky')launch(s.picks[4],point?clamp(point.x,152,848):[230,500,770][i],point?clamp(point.y,319,544):[435,346,446][i],0);
  if(n===8){launch(1,222,400,0);launch(0,728,378,.35);launch(2,490,446,.77);launch(s.picks[4],315,346,1.25)}
 }
 s.last=clock;s.hit=i;s.hint=-1;s.starts.push(clock);s.picks.push(i);s.score++;
 if(chapter===3&&n>=8)echo=clock+.45;
 if(chapter===4&&s.score===s.plan.length){s.encore=[1,0,2,0,1,2];s.finalBeat=-1}
 const delays=[[.2,.64,.46,.73,1.16,.68,.48,.56],[.25,.77,.45,.77,.45,.77,.45,1.03],[.28,.56,.56,.56,.78,.42,.58],[.45,.27,.86,1.32,.43,.46,.72,.8,1,1.28],[],[.24,.4,.45,.52,.26,.53,1.24,.54,1.7]];
 const delay=chapter===4?(s.encore?2.41:kind==='listen'?.15:.17):delays[chapter][n];
 s.until=clock+delay;
 clue.hidden=true;game.dataset.motion='reward';
 if(kind==='gifts')$('instruction span').textContent='找到了！';
 if(chapter===3&&n===3)$('instruction span').textContent='叮！蛋糕慢慢鼓了起来。';
 if(s.encore)$('instruction span').textContent='听，整座城堡都在唱歌。';
}
function update(dt){
 const s=state;
 if(s.demo){tickClue();return}
 if(!s.until)return;
 if(s.encore){
  const k=Math.floor((clock-s.starts[s.starts.length-1])/.39);
  if(k<s.encore.length&&k!==s.finalBeat){s.finalBeat=k;s.hint=s.hit=s.encore[k];s.last=clock;chime(s.hit)}
 }
 if(clock<s.until)return;
 s.until=0;
 if(s.encore)s.hint=-1;
 if(kindNow()==='gifts'||kindNow()==='notes'&&s.beat===0)showClue();else describe()
}
canvas.addEventListener('click',e=>{
 const r=canvas.getBoundingClientRect();
 playChapter(null,e.detail?{x:(e.clientX-r.left)*1000/r.width,y:(e.clientY-r.top)*1020/r.height}:null)
});
canvas.addEventListener('keydown',e=>{
 if(['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();if(!e.repeat)playChapter(0)}
});

function serveTea(t,sec,elapsed){
 const s=state,n=s.score,a=t-s.last,c=tea;
 const mixBatter=n===3?smooth(a/.85):0,serve=elapsed(7,.8),bite=elapsed(8,.95),last=elapsed(9,.92);
 c.card.visible=n<2||n>=10;
 c.card.position.set(n>=10?.37:1.63,n>=10?1.83+elapsed(9,1.2)*.38:1.32+.074*sin(sec*2),n>=10?.96:1.54);
 c.card.rotation.set(-.36,-.26,n>=10?-.205:.14);
 c.card.scale.setScalar(n>=10?1.22*smooth((a-.64)/.52):.87*(1-elapsed(0,.43)));
 c.gift.visible=n>=10;c.gift.position.set(-.37,.79,0);c.gift.scale.setScalar(smooth((a-.61)/.52));
 c.gift.rotation.y=.24*sin(sec*1.8);
 c.bowl.visible=n>0&&n<4;c.bowl.scale.setScalar(elapsed(0,.44));
 c.whisk.position.x=.58+.47*sin(mixBatter*5*pi);c.whisk.position.z=.52*cos(mixBatter*5*pi);
 c.whisk.rotation.z=-.412+.129*sin(5*pi*mixBatter);c.batter.rotation.y=TAU*mixBatter;
 c.batter.children[0].material=paint(s.picks[1]?'#864434':'#f5c780');
 c.oven.visible=n===4&&a<1.16;c.oven.scale.setScalar(1-smooth((a-.97)/.19));
 c.loaf.scale.y=.12+.784*elapsed(3,.97);c.loaf.position.y=.48+c.loaf.scale.y*.5;
 c.base.color.set(s.picks[1]?'#834434':'#e0a057');c.cream.color.set(s.picks[4]?'#94bf72':'#f47993');
 const cut=elapsed(6,.68),eat=sin(pi*bite)+sin(pi*last);
 c.knife.visible=n===7&&a<.74;c.knife.position.set(-.74+.87*cut,2.78-1.16*sin(pi*cut),.73);
 c.knife.rotation.y=mix(-1.11,.18,cut);c.knife.rotation.x=-.23;
 c.plate.scale.set(1-.24*serve,1,1-.24*serve);
 cakes.forEach(({piece,icing,toppers},j)=>{
  piece.visible=(n===0||n>=4&&t-s.starts[3]>=1.03)&&(j?last<.87:serve<1);
  icing.visible=n===0||n>=5;icing.scale.y=n===0?1:elapsed(4,.37);
  toppers.forEach((g,i)=>{
   g.visible=i===(s.picks[5]??0)&&(n===0||n>=6);
   g.position.y=1.21+(n?1-elapsed(5,.44):0)*1.13
  });
  const scale=n<4?1:clamp((t-s.starts[3]-1.03)/.275);
  if(!j){
   piece.position.set(.97*serve,.775,-.55*serve);piece.scale.setScalar(scale*(1-serve));return
  }
  const u=clamp((bite-.48)*2.6),v=clamp((last-.47)*2.7);
  piece.scale.setScalar(scale*(1+.14*serve-.41*u)*(1-v));
  piece.position.set(-.54*cut-.34*serve+.31*u-2.59*eat,.775+.49*sin(pi*serve)+1.32*eat,.831*cut-1.32*serve+.32*eat);
  piece.rotation.y=serve*1.51;piece.rotation.x=-eat*.22
 });
 c.fork.visible=n>=8&&n<=10&&last<.94;
 c.fork.rotation.set(-.247-eat*.38,1.25,-.045);c.fork.position.set(.13-2.48*eat,.91+1.36*eat,.28);
 if(eat>.19){
  top.rotation.x=.166*eat;
  head.rotation.y=.255*eat;head.rotation.x=.157*eat;
  arms[1].shoulder.rotation.z=1.195+eat*.52;
  if(eat>.8)eyes.forEach((e,i)=>e.children.forEach(m=>m.visible=m===smiles[i]))
 }
}
function moveGems(t,sec,elapsed){
 const s=state,n=s.score,a=t-(s.roundStart??t);
 const r=Math.max(0,s.round),which=s.order[r],shown=s.demo&&a<1.27;
 const shift=s.demo&&s.swap!=null?1-smooth((a-1.39)/1.05):0;
 const open=n===r*2+2;
 for(const [i,{g,lid,flower}] of giftBoxes.entries()){
  const d=!shift?0:i===which?s.swap-i:i===s.swap?which-i:0,loc=i+d*shift;
  g.position.set((loc-1)*3.01,.30,2.33-.27*abs(loc-1)+(i===which?.68:-.68)*sin(pi*shift));
  const yes=which===i&&(shown||open),wrong=s.opened.has(i);
  lid.rotation.x=yes?-.91:wrong?-.45:0;lid.position.y=yes?1.52:1.1;lid.position.z=yes?-.52:0;
  flower.visible=wrong;flower.position.y=1.54;flower.rotation.z=.25*sin(sec*2)
 }
 const wearing=elapsed(7,.87);
 crown.position.y=.652+.67*(1-wearing);crown.scale.setScalar(1.53-.53*wearing);
 for(const [j,gem] of jewels.entries()){
  const travel=elapsed(j*2+2,.64),socket=crown.localToWorld(vec([-.19,.19,0][j],j===2?.276:.148,.298)),g=giftBoxes[s.order[j]].g;
  gem.visible=travel>0||j===r&&(shown||open);
  const lift=shown?1-smooth((a-.87)/.41):1;
  gem.position.set(g.position.x,1.36+1.14*lift+.132*sin(sec*3),g.position.z);
  gem.position.lerp(socket,travel);gem.position.y+=.921*sin(pi*travel);
  gem.scale.setScalar(1-travel*.813);gem.rotation.y=sec*1.337
 }
}
function playPose(t,sec){
 const s=state,n=s.score,a=t-s.last;
 const elapsed=(index,period)=>s.starts[index]==null?0:smooth((t-s.starts[index])/period);
 const beat=sin(pi*clamp(a/.58)),ease=slow.matches?0:1;
 const opening=chapter===0,show=chapter===5,hide=chapter===1,ringing=chapter===4;
 const walk=opening?elapsed(4,1.16):0,spin=show?elapsed(6,1.22):hide?elapsed(7,1.01):0;
 const stride=sin(walk*10*pi),jump=.135*beat*ease;
 const x=opening?mix(2.58,-2.05,walk):hide?-1.62:ringing?-3.14:show?-1.46+spin*1.1:-2.37;
 const z=opening?1.19:hide?-.96:show?1.57:1.03;
 const y=opening?.377+.159*sin(pi*walk):.309;
 const size=opening?1.246:hide?1.28:show?1.625:ringing?1.28:1.53;
 girl.position.set(x,y+jump+abs(stride)*.108,z);girl.scale.setScalar(size);
 girl.rotation.y=(opening?-.33-.88*sin(pi*walk):hide?.047:show?.16:.31)+spin*TAU*(show&&s.picks[6]===1?2:1)*ease;
 girlShadow.position.set(x,y,z);girlShadow.scale.set(1.85*size,1.21*size,1);
 const dance=sin(pi*spin)*ease;
 gown.scale.x=gown.scale.z=1+.32*dance;gown.rotation.y=.07*sin(sec*1.9);
 top.rotation.z+=.15*dance*sin(spin*TAU)-.043*beat;head.rotation.x=-.116+.114*beat;
 head.rotation.y=opening?-.096:.047+.087*sin(sec*1.01);
 paint(rose).color.set(show?[rose,'#418fc0','#9863ba'][s.picks[1]??0]:rose);
 paint(pink).color.set(show?[pink,'#80bfe1','#c18add'][s.picks[1]??0]:pink);
 for(let i=0;i<2;i++){
  boots[i].position.z=.084+(i?1:-1)*.139*stride;
  arms[i].shoulder.rotation.z+=(i?1:-1)*dance*.89
 }
 cat.visible=catShadow.visible=opening&&n<5;
 cat.position.set(4.11,.367+.153*beat,1.72);cat.scale.setScalar(.8);cat.rotation.y=-.74;face.rotation.x=-.22;
 catShadow.position.set(4.11,.393,1.72);catShadow.scale.set(1.32,.82,1);
 lamp.visible=opening&&n>=1&&n<=6;
 lamp.position.set(x+.792,1.23+.071*sin(sec*3),z+.534);lamp.scale.setScalar(1.23);
 if(opening){
  fold(elapsed(3,.74));gate.rotation.y=-1.78*elapsed(5,.65);doorLight.material.opacity=.897*elapsed(5,.65);
  keys.forEach((g,j)=>{
   const pick=elapsed(2,.43),chosen=s.picks[2]===j,turn=elapsed(5,.65);
   g.visible=n>=2&&n<=6&&(!pick||chosen||pick<1);
   g.position.set(mix([-.93,.33,1.61][j],x-.82,pick),mix(2.91+.142*sin(sec*2+j),2.01,pick)+.72*(1-elapsed(1,.57)),1.87);
   g.rotation.z=-.146+turn*TAU+(s.wrongAt===j?.29*sin((t-s.wrong)*26)*clamp(1-(t-s.wrong)/.58):0);
   g.scale.setScalar(1.17*(chosen?1-turn:1-pick))
  });
  if(n>=7)windows.forEach(w=>w.material.opacity=1)
 }
 pins.forEach((p,k)=>p.visible=opening&&n===8&&s.picks[7]===k);
 crown.position.y=.652;crown.scale.setScalar(1);
 if(hide)moveGems(t,sec,elapsed);
 if(chapter===2){
  const {seal,card,ribbon}=bottleParts,cap=1-elapsed(0,.32)+elapsed(5,.42);
  seal.position.y=3.29+1.43*(1-cap);seal.scale.setScalar(cap);ribbon.visible=n>=6;
  card.visible=n===7;card.position.set(.02,2.94+elapsed(6,.59),1.64);card.rotation.set(-.36,.12,.12);
  card.scale.setScalar(elapsed(6,.59));
  wishes.forEach((g,i)=>{
   const index=s.stars.indexOf(i),u=index>=0?elapsed(index+1,.57):0;
   g.position.set(mix([-1.65,.75,3.58][i]+.194*sin(sec+i),[.29,1.13,.74][i],u),mix([4.35,4.61,3.15][i]+.177*sin(sec*1.45+i),[1.54,1.54,2.28][i],u)+.57*sin(pi*u),1.06);
   g.rotation.z=.194*sin(sec*2+i)+u*TAU;g.scale.setScalar(1.27+.102*cos(sec*3+i)-.28*u)
  })
 }
 if(chapter===3)serveTea(t,sec,elapsed);
 if(ringing){
  bells.forEach(({g,halo},i)=>{
   const cue=i===s.hint,age=i===s.hit?a:i===s.wrongAt?t-s.wrong:10;
   g.rotation.z=.31*sin(12*age)*Math.exp(-2.9*age)+(cue?.063:.013)*sin(sec*3);
   halo.material.opacity=s.won?.78:cue?.91:.08
  });
  windows.forEach((w,j)=>w.material.opacity=n>=[4,8,13][j%3]?.98:.09);doorLight.material.opacity=s.won?.95:.05
 }
 if(show)frames3D.forEach((g,j)=>{
  const u=(sec*.11+j*.19)%1;
  g.visible=n===0||n>=3;
  g.position.set(-4.6+(j*3.03)%9.32+.35*sin(j+sec)+(s.picks[3]?1:-1)*elapsed(3,.65)*u,1.13+u*(n===3?1.55:4),-1.3);
  g.scale.setScalar((1.12+.16*sin(sec+j))*sin(pi*u))
 })
}


function launch(shape,x,y,lag){
 const parts=[],col=[['#ff8689','#ffd6b1'],['#ffc259','#fff5ac'],['#80e8ea','#fff1be']][shape];
 for(let i=0;i<92;i++){
  const a=i*TAU/92;
  let dx=0,dy=0;
  if(shape===0){dx=8.2*16*sin(a)**3;dy=-8.2*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))}
  else if(shape===1){
   const h=10*i/92,k=Math.floor(h),u=h-k;
   const vx=(j,f)=>f(j*pi/5)*(j%2?.49:1)*142;
   dx=mix(vx(k,sin),vx(k+1,sin),u);dy=-mix(vx(k,cos),vx(k+1,cos),u)
  }else{
   const r=94+37*cos(6*a);dx=r*sin(a);dy=r*cos(a)
  }
  parts.push({dx,dy,c:col[i%2],r:rand(3.4,6.4)})
 }
 state.flares.push({x,y,parts,start:clock+lag});
 if(state.flares.length>9)state.flares.shift()
}
function celebration(c,t){
 const s=state,age=t-s.last;
 if(chapter===1&&s.demo&&game.classList.contains('night-still')){
  const k=s.order[s.round];c.save();c.fillStyle='#ffe492';sparkle(c,500+251*(k-1),575,57);c.restore()
 }
 if(chapter===2&&s.score>=5){
  const pos=wishes.map(at);
  c.save();c.beginPath();c.strokeStyle='#fff9b8';c.lineWidth=4;c.shadowColor='#ffbd54';c.shadowBlur=16;
  pos.forEach(({x,y})=>c.lineTo(x,y));c.closePath();c.stroke();c.restore()
 }
 if(chapter===4){
  const a=s.hint;
  for(let j=0;j<3;j++){
   const p=at(bells[j].g);
   if(a===j){
    c.save();c.fillStyle='#fff0a7';c.shadowColor='#ffbe58';c.shadowBlur=14;
    sparkle(c,p.x,p.y-51+10*sin(t*4),29);c.restore()
   }
   if(j===s.hit&&age<1||s.won){
    c.save();c.fillStyle=['#ff9187','#ffe285','#93f2c3'][j];c.font='64px Georgia';
    c.fillText('♪',p.x+48,p.y+19-58*(s.won?.5+.5*sin(2*t+j):age));c.restore()
   }
  }
 }
 if(s.ready||s.won&&chapter!==5){
  c.save();c.fillStyle='#ffe594';c.shadowBlur=6;c.shadowColor='#ffc764';
  for(let j=0;j<20;j++){
   const a=TAU*j/20+t*.32,r=145+26*sin(j*1.78+t*2);
   sparkle(c,566+sin(a)*r,569+cos(a)*r,8+6*sin(t*4+j))
  }
  c.restore()
 }
 if(chapter!==5)return;
 s.flares=s.flares.filter(f=>t-f.start<2.27);
 for(const f of s.flares){
  const a=t-f.start;if(a<0)continue;
  c.save();
  if(a<.38){
   const u=a/.38;
   for(let j=0;j<10;j++){
    c.fillStyle='#ffde90';c.globalAlpha=1-j*.1;
    sparkle(c,mix(490,f.x,u),mix(728,f.y,u)+j*5,12-j)
   }
  }else{
   const u=clamp((a-.38)/1.89),r=(1-(1-u)**6);
   c.globalAlpha=1-smooth((u-.48)/.52);
   for(const part of f.parts){
    c.fillStyle=part.c;
    const x=f.x+part.dx*r,y=f.y+part.dy*r+75*u*u;
    c.beginPath();c.arc(x,y,part.r,0,TAU);c.fill();
    if(part.r>5.5)sparkle(c,x,y,11)
   }
  }
  c.restore()
 }
}


function pose(t){
 const sec=slow.matches?0:t,nod=sin(sec*1.82),sway=sin((t-shake)*12)*Math.pow(clamp(1-(t-shake)/1.52),2);
 const swing=sin(10*(t-wave))*clamp(1-(t-wave)/1.45);
 top.position.y=1+.016*nod;top.rotation.z=.017*nod;top.rotation.x=0;
 head.rotation.z=-.077+.033*nod;
 const blink=(sec%3.34)<.132&&sec>0;
 for(let i=0;i<2;i++){
  const sign=i?1:-1,arm=arms[i];
  eyes[i].children.forEach(m=>m.visible=(m===smiles[i])===blink);
  locks[i].rotation.z=sign*.09+.045*nod;
  arm.shoulder.rotation.set(-.18,0,sign*(i?.85+.12*nod:.245+.075*nod+.94*abs(swing)));
  arm.fore.rotation.set(-.17,0,sign*(i?.51:.08+abs(swing)));
  ear[i].rotation.z=(i?-.29:.29)+.142*sin(t*20)*clamp(1-(t-earTwitch)*2);
  catEyes[i].children.forEach(m=>m.visible=(m===catSmile[i])===blink)
 }
 face.rotation.z=-.091+.049*sin(sec*2.03);
 for(let i=0;i<tail.length;i++)tail[i].rotation.z=(i===0?1.14:i<5?.17:-.24)+.092*sin(sec*2.32-i*.37);
 lamp.rotation.z=.112*sin(2.2*sec);fire.intensity=1.42+.24*sin(sec*6.9);halo.material.opacity=.88+.06*sin(sec*6);

 tree.rotation.z=-.079*sway+.008*sin(sec*1.63);
 starTag.rotation.z=.21*sway+.06*nod;
 for(let j=0;j<leafEffects.length;j++){
   const {o,x,y,z,lag,speed}=leafEffects[j];
   const u=clamp((t-shake-lag)/speed);
   o.visible=u>0&&t-shake<7;
   if(o.visible){
     const px=x-.21*u+.39*sin(j+u*7),py=bank(px)+.135;
     o.position.set(px,mix(y,py,u*u),z);o.rotation.set(u*5+1.1,pi*u*1.3,u*TAU+j);o.scale.setScalar(.202*(1-smooth((t-shake-5)/2)))
   }
 }

 ripples.position.z=.053*sin(sec*1.6);
 flags.forEach((f,i)=>f.rotation.y=.29*sin(sec*2+i));
 windows.forEach((w,i)=>w.material.opacity=.43+.118*sin(sec*2.42+i)+.53*clamp(1-(t-pulse)/1.81));
 gate.rotation.y=0;doorLight.material.opacity=.35*clamp(1-(t-pulse));
 hearthLight.material.opacity=.41+.052*sin(sec*3);litWindow.visible=false;
 pendant.rotation.z=.089*sin(sec*2);
 lamp.visible=true;
 playPose(t,sec);
 scene.updateMatrixWorld(true);
 target={cat:at(face),girl:at(head)};

}
const specks=Array.from({length:48},()=>[rand(58,942),rand(207,844),rand(.73,2.4),rand(0,6.2)]);
function sparkle(c,x,y,r){
 c.beginPath();
 for(let j=0;j<8;j++){const a=j*pi/4,R=j%2?r*.28:r;c.lineTo(x+sin(a)*R*.78,y+cos(a)*R)}
 c.closePath();c.fill()
}
function sheen(t){
 const c=ctx,Q=slow.matches?1:t;
 c.clearRect(0,0,SIZE,H);c.save();
 c.fillStyle='#ffe394';c.shadowColor='#ffcf52';c.shadowBlur=9;
 for(const [x,y,r,a] of specks){
  const k=(1+sin(a+Q*.97+x*.036))*.5;
  c.globalAlpha=k*.85;
  if(y<452&&r>1.5)sparkle(c,x,y,r*(2+k*2.3));
  else {c.beginPath();c.arc(x+13*cos(Q*.45+a),y+14*sin(Q*.54+a),r*k+.55,0,TAU);c.fill()}
 }
 const flight=clamp((t-twinkle)/1.45);
 if(flight<1){
  const x=850-flight*590,y=196+flight*221;
  for(let i=0;i<21;i++){c.globalAlpha=(1-i/21)*sin(pi*flight);sparkle(c,x+6*i,y-2*i,i?3:15)}
 }

 if(t-echo>=0&&t-echo<1.75){
  for(let j=0;j<3;j++){
   const f=clamp((t-echo-j*.16)/1.3);c.save();c.globalAlpha=sin(f*pi);c.translate(target.girl.x+46+j*29+7*sin(f*8),target.girl.y-36-110*f);
   c.scale(.7+.38*f,.7+.38*f);c.fillStyle='#ffac92';c.shadowColor='#d74d4a';c.beginPath();
   c.moveTo(0,12);c.bezierCurveTo(-30,-5,-9,-20,0,-8);c.bezierCurveTo(11,-20,29,-4,0,12);c.fill();c.restore()
  }
 }

 c.restore();
 for(let i=sparks.length-1;i>=0;i--){
  const p=sparks[i],u=clamp((t-p.start)/.83);
  if(u>=1){sparks.splice(i,1);continue}
  const v=(1-(1-u)**3)*(slow.matches?.27:1);
  c.save();c.translate(p.x+p.dx*v,p.y+p.dy*v*.6-100*u);c.globalAlpha=1-smooth((u-.34)/.66);
  c.shadowColor='#c94236';c.shadowBlur=5;
  if(p.heart){
    c.fillStyle='#ffac9f';c.scale(p.r/13,p.r/13);
    c.beginPath();c.moveTo(0,13);c.bezierCurveTo(-33,-8,-9,-20,0,-8);c.bezierCurveTo(9,-20,33,-8,0,13);c.fill()
  }else{c.fillStyle='#fff0a8';sparkle(c,0,0,p.r)}
  c.restore()
 }
 celebration(c,t);
}
let seen=true,prev=0,frame=0,stopped=false;
function draw(){
 pose(clock);renderer.render(scene,cam);sheen(clock)
}
function loop(now){
 if(stopped)return;
 frame=requestAnimationFrame(loop);
 if(!seen||document.hidden||game.hidden||document.querySelector('dialog[open]')){prev=now;return}
 const dt=Math.min((now-prev)*.001,.09);
 if(dt<(state.until||sparks.length?1/62:1/33))return;
 clock+=dt;prev=now;update(dt);draw()
}
function sleep(){cancelAnimationFrame(frame);stopped=true}
const sizing=new ResizeObserver(()=>{resize();if(seen&&!game.hidden)draw()});sizing.observe(canvas);
const visibility=new IntersectionObserver(([e])=>{seen=e.isIntersecting});visibility.observe(game);
window.addEventListener('pagehide',e=>{if(e.persisted)return;sleep();visibility.disconnect();sizing.disconnect();renderer.dispose();
 scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}})
});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();useStill()});
resize();switchChapter(chapter);frame=requestAnimationFrame(loop);
}
init();
