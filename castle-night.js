import * as T from './vendor/three.module.js';
const game=document.createElement('section');

const icon=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
const crown=icon('M3 6l4.5 4L12 3l4.5 7L21 6l-2 12H5zM6 21h12');
const chapters=[
 ['城堡下午茶','亲手烤一块夹心蛋糕'],['城堡圣诞夜','把小松果变成圣诞树'],['跨年零点钟','敲响新年的第一声钟']
];
const readingOrder=[0,1,2];
const receiptIds=['tea','christmas','midnight'];
const giftIcon=icon('M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C2 9 5 1 9 4l3 5c10 0 7-8 3-5z');
const heartIcon=icon('M12 21 3 12C-3 4 7 0 12 7 17 0 27 4 21 12Z');
const badge=()=>giftIcon+'藏有礼物';
const covers=chapters.map((_,i)=>'assets/night/chapter-'+(i+1)+'.webp?v=9');
const slots=document.getElementById('castle-adventure');
const chapterKey='castle-palace-stories-v3';
let chapter=0,finished=new Set();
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
<canvas class="night-sky" aria-hidden="true"></canvas><canvas class="night-stage" tabindex="0" role="button" aria-describedby="night-task" aria-label="城堡故事，回车或空格完成当前互动"></canvas><canvas class="night-overlay" aria-hidden="true"></canvas>
<header class="night-top"><span class="night-label">${crown}迷湖公主</span><button class="night-history" type="button" aria-controls="night-letter" aria-haspopup="dialog"><span>${heartIcon}我的心愿</span></button>
<button type="button" class="night-choose" aria-haspopup="dialog" aria-controls="night-picker"><span>${icon('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z')}换个故事${icon('M6 9l6 6 6-6')}</span></button></header>
<nav class="night-nav" aria-label="城堡故事"><button class="night-prev" aria-label="上一个故事" type="button">${icon('M15 5l-7 7 7 7')}</button><h2 class="night-title"></h2><button type="button" class="night-next" aria-label="下一个故事">${icon('M9 5l7 7-7 7')}</button></nav><div class="night-surprise"></div></div>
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
 ['#402136','#3d1d35','#924a6e','#de8795','#f8c48d','#bf8468','#df5367'],
 ['#0c3038','#0a2637','#15505b','#5d99a5','#ffc9a5','#759fa8','#c33f4f'],
 ['#191937','#10112b','#1d204a','#48407b','#ad6288','#463362','#6b426c']
];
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
 for(const [x,y,r] of [[90,257,17],[146,192,10],[814,234,18],[938,296,14],[242,291,0]]){
   c.beginPath();c.moveTo(x,x===242?206:x<200||x>800?80:0);c.lineTo(x,y);c.lineWidth=1.3;c.strokeStyle='#ddb87572';c.stroke();
   if(!r)continue;
   c.save();c.translate(x,0);c.beginPath();for(let i=0;i<10;i++){const a=TAU*i/10,R=i%2?r*.45:r;c.lineTo(sin(a)*R,y-cos(a)*R)}c.closePath();
   c.shadowColor='#f7ba50';c.shadowBlur=16;c.fillStyle='#f1c572';c.fill();c.restore()
 }
 c.save();c.translate(244,313);c.rotate(-.46);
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
const garden=node(world),grounds=[],cakes=[];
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
const tea={};
function envelope(p){
 const card=node(p);
 box(card,0,0,0,1.64,1.04,.091,'#ffe7bc');
 cut(card,[[-.81,.52],[.81,.52],[0,-.11]],.063,'#fff5d6');
 for(const s of [-1,1])rod(card,[s*.81,-.5,.058],[0,.09,.058],.014,gold);
 ball(card,0,-.067,.144,.18,.18,.06,'#bc3548');
 star(card,0,-.051,.208,.11,bright);batch(card);return card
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
 tea.filling=new T.MeshPhongMaterial({color:"#f38b79"});tea.base=new T.MeshPhongMaterial({color:'#daa454'});tea.cream=new T.MeshPhongMaterial({color:'#f493a3'});
 const radius=1.56,a0=-1.11,a1=.18;
 for(let j=0;j<2;j++){
  const start=j?a0:a1,arc=j?a1-a0:TAU-(a1-a0),piece=node(p,0,.775,0),bottom=node(piece),upper=node(piece),jam=node(piece,0,.421,0),icing=node(piece,0,1.05,0);
  function layer(g,y,r,h,m){
   mesh(g,new T.CylinderGeometry(r,r,h,Math.ceil(48*arc/TAU),1,false,start,arc),m,0,y,0);
   for(const a of [start,start+arc]){
    const face=box(g,.5*r*sin(a),y,.5*r*cos(a),.012,h,r,m);face.rotation.y=a
   }
  }
  for(let k=0;k<2;k++){
   layer(k?upper:bottom,.21+.523*k,radius,.42,tea.base);layer(k?upper:jam,k?.993:.052,1.574,.108,k?milk:tea.filling)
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
  for(const g of [bottom,upper,jam,icing,...toppers])batch(g);
  cakes.push({piece,upper,jam,icing,toppers})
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


const pine={},midnight={};
function holidayParcel(p,x,z,color){
 const parcel=node(p,x,.31,z);
 shadow(parcel,0,.012,0,2.5,1.97);
 box(parcel,0,.546,0,1.55,1.06,1.23,color);box(parcel,0,1.02,0,1.67,.26,1.34,color);
 box(parcel,0,.58,0,.19,1.16,1.36,bright);box(parcel,0,1,0,1.687,.08,1.381,bright);
 ribbon(parcel,1.251,1.36,bright);
 for(const j of [-1,1])star(parcel,.422*j,.54,.642,.145,milk,4);
 glow(parcel,0,1,-.42,3.7,.84);batch(parcel);return parcel
}
function decorateCake(p){
 const holder=tea.holder=node(p,0,2.03,.171);
 const stem=node(holder);
 cyl(stem,0,.267,0,.077,.077,.56,'#db6374');
 for(let i=0;i<4;i++)spinRing(stem,0,i*.139+.041,0,.076,.016,milk);
 tea.shapes=[node(stem),node(stem),node(stem)];
 star(tea.shapes[0],0,.762,0,.334,bright);
 const crescent=Array.from({length:16},(_,j)=>[.264*sin(.72+j*.304),.765+.264*cos(.72+j*.304),0]);
 tube(tea.shapes[1],crescent,.092,'#ffcc5f',24);
 cut(tea.shapes[2],Array.from({length:36},(_,i)=>{
  const a=i*TAU/36;return [.019*16*sin(a)**3,.788+.019*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))]
 }),0,'#e14a65',.092,.013);
 const fire=tea.flame=node(holder,0,1.229,.02);
 ball(fire,0,0,0,.099,.205,.09,'!#ffbd44');ball(fire,0,-.047,.051,.066,.111,.05,'!#fff5ac');
 glow(fire,0,0,.1,1.98,.96)
}
function buildChristmas(p){
 const trunk=pine.trunk=node(p,.57,.302,.96);
 shadow(trunk,0,.014,0,4.33,3.32);
 cyl(trunk,0,.451,0,.28,.33,.91,'#8b5438');
 const strings=pine.strings=node(trunk),baubles=pine.baubles=node(trunk),garland=pine.garland=node(trunk);
 const candy=pine.candy=node(trunk);
 pine.sash=new T.MeshStandardMaterial({color:'#e8af54'});
 pine.bulb=new T.MeshStandardMaterial({color:'#ba3445',roughness:.275,metalness:.11});
 pine.lamps=[];
 for(let j=0;j<4;j++){
  const r=1.69-j*.281,y=1.56+j*.816;
  cyl(trunk,0,y,0,.089,r,1.855,['#124644','#126054','#21715b','#358264'][j],24);
  for(let k=0;k<12;k++){
   const a=k*TAU/12+.23*j;
   const b=ball(trunk,.867*r*sin(a),y-.79,.867*r*cos(a),r*.226,.134,r*.173,'#d7eeee',10);b.rotation.y=a
  }
  const sweep=[];
  for(let k=0;k<=40;k++){
   const a=k*TAU/40,h=-.55+.106*sin(3*a+.84*j),rad=r*(.5-h/1.855)+.12;
   sweep.push([rad*sin(a),y+h,rad*cos(a)])
  }
  tube(strings,sweep,.058,pine.sash,52);
  for(let k=0;k<10;k++){
   const [x,yy,z]=sweep[k*4];
   if(k%2===0){
    const m=new T.MeshBasicMaterial({color:'#ffc86b'});
    const lamp=ball(garland,x,yy,z,.102,.103,.101,m,9);
    const halo=glow(garland,x,yy,z+.08,.954,.74);
    pine.lamps.push({lamp,halo})
   }else{
    cyl(baubles,x*1.068,yy-.096,z*1.068,.031,.034,.236,gold,8);
    ball(baubles,x*1.121,yy-.219,z*1.121,.167,.174,.167,pine.bulb);
    ball(baubles,x*1.121-.042,yy-.145,z*1.121+.116,.036,.046,.036,milk,8)
   }
  }
  if(j<3){
   const s=j%2===0?-1:1,g=node(candy,s*r*.69,y-.66,r*.75);g.rotation.z=-s*.415;
   tube(g,[[0,0,0],[0,.337,0],[.057,.479,0],[.18,.466,0],[.21,.322,0]],.057,milk);
   for(let r=0;r<3;r++)cyl(g,0,.051+r*.117,0,.061,.061,.053,'#e3404a',9)
  }
 }
 const treeStar=pine.star=node(trunk,0,5.021,0);
 star(treeStar,0,0,0,.538,'!#ffd36a');star(treeStar,0,0,.034,.313,'!#fff7b3');glow(treeStar,0,0,.08,2.43,.84);
 batch(trunk,[strings,baubles,garland,candy,treeStar]);batch(strings);batch(baubles);batch(candy);
 pine.snow=node(p,2.14,.33,2.07);
 for(let i=0;i<7;i++)ball(pine.snow,sin(i*4)*.74,.194,.32*cos(i*4),.531,.26+.159*cos(i),.464,'#e2eeee',10);
 pine.cone=node(p,.57,.53,1.08);
 for(let i=0;i<14;i++)ball(pine.cone,.215*sin(2.4*i),i*.051,.206*cos(2.4*i),.188,.24,.183,i%2?bronze:bark,9);
 pine.gift=holidayParcel(p,2.23,2.02,'#ba334b')
}
function buildClock(p){
 const tower=midnight.tower=node(p,1.01,.31,1.565);tower.rotation.x=-.248;
 shadow(tower,0,.019,0,3.941,2.87);
 for(let j=0;j<3;j++){
  const r=1.45-j*.15;cyl(tower,0,.141+.206*j,0,r,r,.225,j===1?gold:'#2e496d',32)
 }
 const dial=node(tower,0,2.02,0);
 const color='#274269';
 for(const [r,z,tint] of [[1.645,-.29,color],[1.585,-.1,gold],[1.488,.041,'#253958'],[1.299,.082,'#fff0bd']]){
  const d=cyl(dial,0,0,z,r,r,.181,tint,64);d.rotation.x=pi/2
 }
 ring(dial,0,0,.171,1.34,.051,bright);ring(dial,0,0,.184,1.042,.016,gold);
 for(let i=0;i<60;i++){
  const a=i*TAU/60;
  const mark=box(dial,1.154*sin(a),1.154*cos(a),.186,i%5?.021:.056,i%5?.075:.184,.032,i%5?gold:color);
  mark.rotation.z=-a;
  if(!(i%5))star(dial,1.438*sin(a),1.438*cos(a),.14,.074,'!#ffee99',4)
 }
 for(let j=0;j<3;j++)star(dial,(j-1)*.262,-.532+.068*abs(j-1),.211,j===1?.179:.091,gold);
 const hour=midnight.hour=node(dial,0,0,.23),second=midnight.second=node(dial,0,0,.31);
 box(hour,0,.363,0,.126,.746,.067,color);
 cut(second,[[0,1.136],[.081,.856],[.037,-.25],[-.037,-.25],[-.081,.856]],0,'#b54158');
 ball(dial,0,0,.385,.148,.148,.071,gold);
 const finial=node(tower,0,3.647,0);ribbon(finial,0,1.552,'#be3954');
 star(finial,0,.417,.06,.252,bright);
 batch(tower,[hour,second]);midnight.lanterns=[];
 for(let i=0;i<13;i++){
  const g=node(p);midnight.lanterns.push(g);
  cyl(g,0,0,0,.145,.122,.337,'!#ff9a58',8);cyl(g,0,-.161,0,.129,.126,.051,gold);
  glow(g,0,0,.05,1.1,.9)
 }
 midnight.gift=holidayParcel(p,.84,1.43,'#9756a6')
}
function dressScene(){
 cam.zoom=1;camTarget.copy(cameraHome);view();
 if(!garden.children.length)buildGarden();
 if(!stages[chapter]){
  const group=node(world);stages[chapter]=group;
  [p=>{buildCake(p);decorateCake(p)},buildChristmas,buildClock][chapter](group)
 }
 stages.forEach((g,i)=>{if(g)g.visible=chapter===i});
 ground.visible=bridge.visible=lamp.visible=cat.visible=catShadow.visible=false;
 garden.visible=true;grounds[0].material=paint(['#c38671','#a0bfc1','#354766'][chapter]);
 palace.position.set(chapter===1?2.91:2.35,.303,-2.12);palace.scale.setScalar(chapter===1?.916:.974);
 tree.position.set(-4.13,.32,-1.82);tree.scale.setScalar(.591);
 paint(roof).color.set(palettes[chapter][6]);
 fallColors.forEach((m,i)=>paint(m).color.set([['#df6689','#f1949e','#e18578'],['#87b6c9','#dae9eb','#92c8cd'],['#775496','#634485','#976895']][chapter][i%3]));
 game.style.setProperty('--night-deep',palettes[chapter][0]);game.style.setProperty('--night-sky',palettes[chapter][1]);drawSky()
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
const shell=$('row'),navButton=$('choose');
let state,melodyContext=null;
// The progress bar counts actions. The gift is unlocked by the ending, never by a timer alone.
const stories=[
 [
  ['迷湖公主收到一张下午茶请柬。','拆开请柬',.45],
  ['想烤什么味道的蛋糕？','香草|巧克力',.27],
  ['面粉和牛奶准备好啦。','搅匀面糊',.86],
  ['面糊变得好细腻。','送进烤箱',1.32],
  ['蛋糕出炉！在中间藏一层果酱。','蜜桃|蓝莓|草莓',.72],
  ['转一圈，抹上绵绵的奶油。','草莓|抹茶|原味',.56],
  ['想在奶油上放什么？','樱桃|蓝莓',.46],
  ['选一支小蜡烛，点亮它。','星星|月牙|爱心',.68],
  ['深吸一口气，准备好了吗？','呼，吹灭蜡烛',.85],
  ['下午茶开始啦！','切开蛋糕',.72],
  ['这一块，留给迷湖公主。','盛到小碟里',.8],
  ['第一口，先尝尝奶油。','尝一口',1],
  ['盘子底下好像有东西……','吃掉最后一口',1.32]
 ],
 [
  ['平安夜，圣诞树藏着一个秘密。','摇响雪铃',.43],
  ['咦，变成松果了！捧点雪试试。','捧一捧雪',.83],
  ['长成小树啦，系一圈丝带。','莓果红|香槟金|冰湖蓝',.57],
  ['树枝上挂哪一种彩球？','珍珠白|苹果红|薄荷绿',.59],
  ['再挂几根拐杖糖。','挂上糖果',.58],
  ['迷湖公主想给小树点灯。','暖黄灯|彩色灯',.71],
  ['树顶还空着，摘颗星星吧。','把星星挂上去',.91],
  ['听，雪地里有沙沙声。','拨开树下的雪',1.12]
 ],
 [
  ['跨年舞会开始了，钟楼却停了。','转动发条',.63],
  ['指针动了，换上今晚的舞裙吧。','玫瑰红|月光蓝|丁香紫',.51,'dress'],
  ['风从露台吹来，放飞一盏灯。','向左飘|向右飘',.62],
  ['选一朵零点绽放的烟花。','爱心|金星|花朵',.42],
  ['最后一支舞，怎么跳？','华尔兹|旋转舞',1.27],
  ['还有三秒，敲响第一声。','三 · 轻敲钟面',.62],
  ['两秒，窗子一盏盏亮了。','二 · 再敲一下',.61],
  ['一！把指针送到十二点。','敲响零点钟',1.02],
  ['新年快乐！点一点夜空。','左边|正中|右边',1.82,'sky']
 ]
];
function switchChapter(to){
 forgetNote();chapter=to;
 state={score:0,won:false,last:-12,until:0,starts:[],picks:[],flares:[],start:clock,plan:stories[chapter]};
 navButton.setAttribute('aria-label','换个故事，当前是'+chapters[chapter][0]);
 $('surprise').innerHTML=badge();
 $('title').textContent=chapters[chapter][0];
 game.dataset.chapter=chapter+1;game.setAttribute('aria-label','迷湖公主，'+chapters[chapter][0]);
 game.classList.remove('won');game.style.setProperty('--cover','url("'+covers[chapter]+'")');
 const bar=$('steps');
 bar.setAttribute('aria-label','故事进度');bar.setAttribute('aria-valuemax',state.plan.length);
 bar.innerHTML='<i></i>'.repeat(state.plan.length);
 sparks.length=0;shake=wave=pulse=echo=twinkle=-15;
 dressScene();describe();remember();draw()
}
const relative=d=>switchChapter((chapter+d+chapters.length)%chapters.length);
$('prev').onclick=()=>relative(-1);
$('next').onclick=()=>relative(1);
navButton.onclick=openPicker;
grid.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 picker.close();const n=Number(b.dataset.chapter);
 if(n!==chapter)switchChapter(n)
};
function setButtons(msg,titles,style=''){
 const focus=shell.contains(document.activeElement),index=[...shell.children].indexOf(document.activeElement);
 $('instruction span').textContent=msg;
 const score=state.score,bar=$('steps');bar.setAttribute('aria-valuenow',score);
 [...bar.children].forEach((el,i)=>{el.className=i<score?'done':i===score?'current':''});
 shell.replaceChildren();shell.dataset.variant=style;
 titles.forEach((str,i)=>{
  const el=document.createElement('button');
  el.type='button';el.className='night-extra';el.textContent=str;
  el.onclick=()=>playChapter(i);shell.append(el)
 });
 if(focus)(shell.children[Math.max(0,Math.min(index,titles.length-1))]||shell.firstChild)?.focus({preventScroll:true});
 canvas.setAttribute('aria-label',msg);game.dataset.step=score;game.dataset.motion='idle'
}
function finish(text){
 state.ready=false;state.won=true;game.classList.add('won');echo=pulse=clock;
 setButtons(text,['再玩一次','换个故事'],'finish')
}
function describe(){
 const s=state,n=s.score;
 if(n===s.plan.length){
  s.ready=true;finished.add(chapter);remember();
  setButtons(['吃完啦！碟底藏着一张礼物卡。','圣诞快乐！树下有份礼物。','元旦快乐！烟花变成了新年礼物。'][chapter],['拆开礼物','换个故事'],'prize');
  return
 }
 let [line,options,,kind]=s.plan[n];
 if(!chapter&&n===9)line=['樱桃','蓝莓'][s.picks[6]]+'蛋糕做好了，开茶会啦！';
 if(!chapter&&n===11)line='尝尝里面的'+['蜜桃','蓝莓','草莓'][s.picks[4]]+'夹心吧。';
 setButtons(line,options.split('|'),kind||(options.includes('|')?'choice':'catch'))
}
function playChapter(i,point){
 const s=state,n=s.score;
 if(letter.open||picker.open)return;
 if(s.until){if(point)sprinkle(point);return}
 if(s.ready||s.won){
  if(point&&chapter===2){launch(s.picks[3],clamp(point.x,148,852),clamp(point.y,308,564),0);return}
  if(i===1)openPicker();else if(s.ready)writeWish();else switchChapter(chapter);
  return
 }
 const len=shell.children.length;
 if(i==null)i=clamp(Math.floor((point?.x??500)*len/1000),0,len-1);
 sprinkle(point||{x:len===3?[270,500,730][i]:532,y:582});
 wave=clock;s.last=clock;s.starts.push(clock);s.picks.push(i);s.score++;
 if(chapter===0){
  if(n===3)$('instruction span').textContent='蛋糕慢慢鼓了起来。';
  if(n===8)twinkle=clock;
  if(n>=11)echo=clock+.45
 }else if(chapter===1){
  if([0,5,6,7].includes(n))chime(n===5?1:n===6?2:0);
  if(n===6)twinkle=pulse=clock
 }else{
  if(n===0)chime(1);
  if(n>=5&&n<=7){chime([1,0,2][n-5]);pulse=clock}
  if(n===7){launch(1,505,378,.45);twinkle=clock}
  if(n===8){
   launch(s.picks[3],point?clamp(point.x,160,840):[234,500,762][i],point?clamp(point.y,315,530):391,0);
   launch(1,231,430,.31);launch(0,758,363,.56);launch(s.picks[3],491,387,1.02)
  }
 }
 s.until=clock+s.plan[n][2];game.dataset.motion='reward'
}
function update(){
 if(state.until&&clock>=state.until){state.until=0;describe()}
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
// Each design hints at the surprise. The visible postcard is also the entire message sent.
const cards=[
 ['睡前十分钟','卸下王冠，给脸颊一个晚安。','喜欢怎样的晚安？',['水润一点','轻盈一点','柔软一点'],'#343361','#9c80b9',
  '<path fill="#ffe2a0" d="M95 11a25 25 0 1 0 19 35 23 23 0 0 1-19-35Z"/><path fill="#d8b1dc" d="M-4 84v-9q4-20 27-12 10-31 34-14 24-4 29 23 19-9 29 0 7-31 29-18 11-30 37-6v39Z"/><path fill="#f8dfeb" d="M0 86v-9q31-4 36-12 15-9 27 10 15-11 35 3 21-2 24-9 23-12 32 4 8-17 28-14v27Z"/>'],
 ['花园来信','一阵风吹来，裙摆上沾了一点香。','想留住哪一缕？',['白花','柑橘','茶香','雪松'],'#8d415a','#fad1a7',
  '<path fill="#577e69" d="M-2 85Q29 30 66 72 110 46 145 66 169 43 182 55V86Z"/>'+
  [18,44,88,127,156].map((x,i)=>'<g transform="translate('+x+' '+[54,36,53,31,57][i]+') rotate('+(i*11-19)+')"><path d="M0 0v51" stroke="#325949" stroke-width="2"/><path fill="#86a477" d="M0 32Q-19 32-19 15Q-3 18 0 32M0 24Q17 23 16 9Q3 12 0 24"/>'+Array.from({length:6},(_,j)=>'<ellipse cy="-9" rx="7" ry="11" transform="rotate('+j*60+')" fill="'+(i%2?'#ffdfca':'#f6797d')+'"/>').join('')+'<circle r="5.6" fill="#f2ba4e"/></g>').join('')],
 ['耳边的初雪','轻轻一转头，耳边的星星也跟着晃。','想戴上哪一种光？',['珍珠白','月光银','淡金色'],'#2a416b','#88adce',
  [55,122].map((x,i)=>'<g transform="translate('+x+' '+(i?12:0)+')"><path d="M0 -15V30" stroke="#ffd38e" stroke-width="1.4"/><path d="M0 13L5 27 19 32 5 37 0 51 -5 37 -19 32 -5 27Z" fill="#ffdc8c"/><circle cy="32" r="5" fill="#fff9dc"/><circle cy="56" r="4" fill="#fff6d2"/></g>').join('')+
  '<path fill="#f7f4ff" d="M0 62Q66 85 96 74T180 65V88H0Z"/>'],
 ['冬日拥抱','城堡外起风了，替我把你裹暖一点。','拥抱是什么颜色？',['奶白','驼色','酒红','炭灰'],'#235156','#7fa99e',
  '<path fill="#e2f3e8" d="M0 67q27-8 68-6t113-14v38H0Z"/>'+[14,41,134,162].map((x,i)=>'<path transform="translate('+x+' '+(i%2?13:0)+')" fill="#1b514e" d="M0 9L-12 29H-7L-18 46H-10L-20 64H20L10 46H18L7 29H12Z"/>').join('')+
  '<g fill="#fff9e4"><circle cx="91" cy="60" r="22"/><circle cx="91" cy="30" r="16"/></g><circle cx="85" cy="28" r="1.8" fill="#25223b"/><circle cx="97" cy="28" r="1.8" fill="#25223b"/><path fill="#e77843" d="M91 32h12l-12 4Z"/><path stroke="#c7444c" d="M76 41q14 7 30 0m-5 1q0 22 24 20" fill="none" stroke-width="8"/>'],
 ['沿途的笑声','把风和笑声都录下来，以后还能重播。','最想留下哪一幕？',['山间骑行','海边踏浪','日常小事'],'#286686','#ffc98f',
  '<circle cx="119" cy="36" r="19" fill="#ffde88"/><path fill="#577b87" d="m0 56 44-32 35 30 17-14 36 19 34-33 19 15v47H0Z"/><path fill="#d9e9e1" d="m23 39 21-15 21 18-21-9-9 6Z"/><path fill="#175e65" d="M0 40q52 43 180 14v34H0Z"/><path fill="#ffdc93" d="M96 59Q50 69 87 75L100 86H64q-35-17 32-27"/><path d="M17 30V14h17M146 14h17v16M17 56v15h17m112 0h17V56" fill="none" stroke="#fff3d4" stroke-width="2.4"/>'],
 ['小小主场','把 23 号的高光时刻，放在书桌上。','最喜欢哪一幕？',['战斧劈扣','招牌撒粉','捧起奖杯'],'#412b65','#945880',
  '<path fill="#f8bd51" stroke="#ffdf99" stroke-width="2" d="M54 24l19-11q16 17 31 0l20 11-11 17-6-4v38H71V37l-6 4Z"/><text x="89" y="56" fill="#573674" font-size="28" font-weight="900" text-anchor="middle" font-family="Georgia,serif">23</text><g stroke="#6b4039" stroke-width="1.6"><circle cx="124" cy="60" r="16" fill="#dc733e"/><path d="M108 60h32M124 44v32m-10-28q15 11 0 24m20-24q-15 11 0 24" fill="none"/></g>'],
 ['晴天兜风','阳光太晃眼，给眼睛留一小片阴凉。','透过什么形状看风景？',['圆圆的','方方的','猫眼形'],'#e67358','#ffdd9c',
  '<circle cx="87" cy="50" r="32" fill="#ffeaad"/><path fill="#397688" d="M0 55h180v35H0Z"/><path stroke="#ffe28d" stroke-width="2.6" d="M60 58h55m-45 6h32m-39 7h45M76 79h20"/><g fill="#253f52"><path d="M0 84V45l61 39zm180 0V51l-45 33Z"/><path d="M25 76Q33 44 40 34Q17 40 11 49Q15 31 36 30Q20 23 10 27Q23 14 42 27Q47 8 68 14Q57 15 51 27Q69 23 77 40Q57 31 50 34Q58 44 53 57Q51 46 44 38Q36 52 34 76Z"/></g>'],
 ['自己写一张','还有什么想藏进这张心愿笺？','',[],'#793e4a','#e3a27d',
  '<g transform="rotate(-8 90 44)"><rect x="53" y="19" width="74" height="48" rx="4" fill="#ffedce"/><path d="m53 66 37-28 37 28" fill="#f3c89e"/><path d="M53 20l37 29 37-29" fill="#fff9df" stroke="#dba975"/><circle cx="90" cy="47" r="9" fill="#bf4d53"/><path d="M90 53q-13-10 0-9 13-1 0 9" fill="#ffe6a7"/></g>']
];
const assortments=[[0,1,6,7],[2,3,0,7],[4,5,6,7]];
function postcard(id,large=false){
 const [title,,,,from,to,shape]=cards[id],ref='castle-card-'+id+(large?'-big':'');
 const lights=Array.from({length:18},(_,j)=>{
  const x=(17+j*57)%173+3,y=(11+j*j*9)%57+4;
  return j%4?'<circle cx="'+x+'" cy="'+y+'" r=".95"/>':'<path transform="translate('+x+' '+y+')" d="M0-4 1-1 4 0 1 1 0 4-1 1-4 0-1-1Z"/>'
 }).join('');
 return '<svg aria-hidden="true" viewBox="0 0 180 84" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="'+ref+'" x2="0%" y2="100%"><stop stop-color="'+from+'"/><stop offset="1" stop-color="'+to+'"/></linearGradient></defs><rect width="180" height="84" fill="url(#'+ref+')"/><g fill="#ffe7b0">'+lights+'</g>'+shape+'</svg>'
}


function records(){
 try{
  const rows=JSON.parse(localStorage.getItem(historyKey)||'[]');
  return rows.filter(r=>r&&typeof r.note==='string'&&(receiptIds.includes(r.story)||[2,3].includes(r.story))&&Number.isFinite(r.time)&&typeof r.id==='string')
 }catch{return []}
}
function saveRecord(id,message){
 try{
  const rows=records().filter(r=>r.id!==id);
  rows.unshift({id,note:message,time:Date.now(),story:receiptIds[chapter]});
  localStorage.setItem(historyKey,JSON.stringify(rows));
  return true
 }catch{return false}
}
const panel=document.createElement('section');panel.className='wish-detail';options.after(panel);
const art=document.createElement('div');art.className='wish-scene';panel.append(art);
const prompts=document.createElement('div');prompts.className='wish-prompts';panel.append(prompts);
let preference='',manuscripts={};
function previewText(){
 const extra=note.value.trim();
 if(selection===7)return extra;
 if(selection<0)return '';
 return '「'+chapters[chapter][0]+'」\n'+cards[selection][0]+(preference?' · '+preference:'')+(extra?'\n'+extra:'')
}
function present(view){
 reviewing=view==='review';warn.textContent='';
 const history=view==='history',pick=view==='pick',edit=view==='edit',custom=selection===7;
 field('header span').textContent='✦　'+(history?'迷湖公主的城堡':chapters[chapter][0]);
 field('h3').textContent=history?'我的心愿':pick?'挑一张喜欢的小画':reviewing?'迷湖公主的心愿笺':cards[selection][0];
 historyList.hidden=!history;options.hidden=!pick;
 panel.hidden=history||pick;prompts.hidden=!edit||custom;
 receipt.hidden=!reviewing;receipt.textContent=reviewing?previewText():'';
 field('.wish-write').hidden=!edit;
 field('label').textContent=custom?'写下心愿':'再添一句（选填）';
 note.placeholder=custom?'我想……':'还想悄悄说点什么？';
 field('.wish-privacy').textContent=history?'这里只显示在这个浏览器里寄出的心愿。':'只寄给讲故事的我，本机也会留一份。';
 field('.wish-privacy').hidden=!history&&!reviewing;
 field('.wish-actions').hidden=history||pick;
 backNote.textContent=reviewing?'再改一下':'换一张';
 sendNote.textContent=reviewing?'确认寄出':'看看心愿笺';
 field('output').textContent=note.value.length+' / 120';
 if(!panel.hidden){
  const card=cards[selection];
  art.innerHTML=postcard(selection,true);
  prompts.replaceChildren();
  if(edit&&!custom){
   const line=document.createElement('p');line.textContent=card[1];prompts.append(line);
   const prompt=document.createElement('strong');prompt.textContent=card[2];prompts.append(prompt);
   const choices=document.createElement('div');choices.className='wish-swatches';
   card[3].forEach(str=>{
    const btn=document.createElement('button');btn.type='button';btn.textContent=str;
    btn.setAttribute('aria-pressed',String(preference===str));
    btn.onclick=()=>{
     preference=preference===str?'':str;
     [...choices.children].forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===preference)))
    };
    choices.append(btn)
   });
   prompts.append(choices)
  }
 }
 fitLetter();field('form').scrollTop=0
}
function forgetNote(){
 draftKey=previousDraft=note.value=receipt.textContent=preference='';selection=-1;reviewing=false;manuscripts={}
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
 for(const id of assortments[chapter]){
  const el=document.createElement('button');el.type='button';
  el.innerHTML=postcard(id)+'<span>'+cards[id][0]+'</span>';
  el.onclick=()=>{
   selection=id;preference=manuscripts[id]?.preference||'';note.value=manuscripts[id]?.text||'';
   present('edit');
   if(id===7)note.focus()
  };
  options.append(el)
 }
 present(selection<0?'pick':'edit');revealLetter()
}
backNote.onclick=()=>{
 if(pending)return;
 if(reviewing){present('edit');return}
 manuscripts[selection]={preference,text:note.value};selection=-1;preference=note.value='';present('pick')
};


function renderHistory(){
 const rows=records();
 present('history');historyList.replaceChildren();
 if(!rows.length){
  const empty=document.createElement('p');empty.textContent='第一张心愿笺，等你来寄。';historyList.append(empty)
 }
 rows.forEach(r=>{
  const card=document.createElement('article'),head=document.createElement('small'),text=document.createElement('p'),remove=document.createElement('button');
  head.textContent=new Date(r.time).toLocaleDateString('zh-CN')+' · '+(r.story===3?'城堡下午茶':r.story===2?'往日心愿':chapters[receiptIds.indexOf(r.story)][0])+' · 已寄出';
  text.textContent=r.note;remove.type='button';remove.textContent='移除本机记录';
  remove.onclick=()=>{
   if(!remove.dataset.armed){remove.dataset.armed='yes';remove.textContent='确认移除本机记录';return}
   try{localStorage.setItem(historyKey,JSON.stringify(records().filter(row=>row.id!==r.id)));renderHistory()}
   catch{warn.textContent='暂时无法移除，请稍后再试。'}
  };
  card.append(head,text,remove);historyList.append(card)
 });
 const go=document.createElement('button');go.type='button';go.className='wish-go';
 go.textContent='去挑个故事  ›';go.onclick=()=>{letter.addEventListener('close',openPicker,{once:true});letter.close()};
 historyList.append(go)
}
$('history').onclick=()=>{library=true;renderHistory();revealLetter()};

window.visualViewport?.addEventListener('resize',fitLetter);
window.visualViewport?.addEventListener('scroll',fitLetter);
letter.addEventListener('cancel',e=>{if(pending)e.preventDefault()});
letter.addEventListener('close',()=>{
 document.documentElement.classList.remove('night-selecting');historyList.replaceChildren();
 if(lastButton?.isConnected&&lastButton!==document.body)lastButton.focus({preventScroll:true})
});
note.addEventListener('input',()=>{field('output').textContent=note.value.length+' / 120';warn.textContent=''});
closeNote.onclick=()=>{if(!pending)letter.close()};

letter.querySelector('form').onsubmit=async event=>{
 event.preventDefault();
 if(pending||library||!state.ready)return;
 const message=previewText();
 if(selection<0){warn.textContent='先挑一个喜欢的吧。';return}
 if(!message){warn.textContent='写下你的心愿吧。';note.focus();return}
 if(!reviewing){
  note.blur();present('review');field('form').scrollTop=0;return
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

canvas.addEventListener('click',e=>{
 const r=canvas.getBoundingClientRect();
 playChapter(null,e.detail?{x:(e.clientX-r.left)*1000/r.width,y:(e.clientY-r.top)*1020/r.height}:null)
});
canvas.addEventListener('keydown',e=>{
 if(['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();if(!e.repeat)playChapter(0)}
});

function serveTea(t,sec,elapsed){
 const s=state,n=s.score,a=t-s.last,c=tea;
 const mixBatter=n===3?smooth(a/.85):0,serve=elapsed(10,.8),bite=elapsed(11,.95),last=elapsed(12,.92);
 c.card.visible=n<2||n>=13;
 c.card.position.set(n>=13?.37:1.63,n>=13?1.83+elapsed(12,1.2)*.38:1.32+.074*sin(sec*2),n>=13?.96:1.54);
 c.card.rotation.set(-.36,-.26,n>=13?-.205:.14);
 c.card.scale.setScalar(n>=13?1.22*smooth((a-.64)/.52):.87*(1-elapsed(0,.43)));
 c.gift.visible=n>=13;c.gift.position.set(-.37,.79,0);c.gift.scale.setScalar(smooth((a-.61)/.52));
 c.gift.rotation.y=.24*sin(sec*1.8);
 c.bowl.visible=n>0&&n<4;c.bowl.scale.setScalar(elapsed(0,.44));
 c.whisk.position.x=.58+.47*sin(mixBatter*5*pi);c.whisk.position.z=.52*cos(mixBatter*5*pi);
 c.whisk.rotation.z=-.412+.129*sin(5*pi*mixBatter);c.batter.rotation.y=TAU*mixBatter;
 c.batter.children[0].material=paint(s.picks[1]?'#864434':'#f5c780');
 c.oven.visible=n===4&&a<1.16;c.oven.scale.setScalar(1-smooth((a-.97)/.19));
 c.loaf.scale.y=.12+.784*elapsed(3,.97);c.loaf.position.y=.48+c.loaf.scale.y*.5;
 c.base.color.set(s.picks[1]?'#834434':'#e0a057');c.cream.color.set(['#f47993','#94bf72','#fff1cf'][s.picks[5]??0]);
 c.filling.color.set(['#f4a04b','#825ab1','#e13e59'][s.picks[4]??2]);
 const candle=elapsed(7,.58),puff=elapsed(8,.81);
 c.shapes.forEach((shape,i)=>shape.visible=i===(s.picks[7]??0));
 c.holder.visible=n>=8&&puff<1;
 c.holder.scale.setScalar(candle*(1-smooth((puff-.55)/.45)));
 c.flame.scale.setScalar((1+.083*sin(sec*9))*(1-smooth(puff*2)));c.flame.rotation.z=-.086*sin(sec*6)-puff*1.26;
 c.holder.rotation.z=.23*(1-candle);
 if(puff>0&&puff<1){top.rotation.x=.24*sin(pi*puff);head.rotation.y=.38;head.rotation.x=.072}
 const zoom=slow.matches?0:(elapsed(4,.75)-elapsed(10,.79))*.077;
 cam.zoom=1+zoom;camTarget.copy(cameraHome);camTarget.y-=zoom*3.4;view()
 const cut=elapsed(9,.68),eat=sin(pi*bite)+sin(pi*last);
 c.knife.visible=n===10&&a<.74;c.knife.position.set(-.74+.87*cut,2.78-1.16*sin(pi*cut),.73);
 c.knife.rotation.y=mix(-1.11,.18,cut);c.knife.rotation.x=-.23;
 c.plate.scale.set(1-.24*serve,1,1-.24*serve);
 cakes.forEach(({piece,upper,jam,icing,toppers},j)=>{
  piece.visible=(n===0||n>=4&&t-s.starts[3]>=1.03)&&(j?last<.87:serve<1);
  icing.visible=n===0||n>=6;icing.scale.y=n===0?1:elapsed(5,.48);
  toppers.forEach((g,i)=>{
   g.visible=i===(s.picks[6]??0)&&(n===0||n>=7);
   g.position.y=1.21+(n?1-elapsed(6,.44):0)*1.13
  });
  const scale=n<4?1:clamp((t-s.starts[3]-1.03)/.275);
  const fill=n===0?1:elapsed(4,.68),spread=smooth(fill*1.55);
  upper.position.y=.74*sin(pi*fill)-.097*(1-spread);
  jam.visible=fill>0;jam.scale.set(spread,1+.417*sin(pi*fill),spread);
  icing.rotation.y=n===6?.256*sin(pi*elapsed(5,.53)):0;
  if(!j){
   piece.position.set(.97*serve,.775,-.55*serve);piece.scale.setScalar(scale*(1-serve));return
  }
  const u=clamp((bite-.48)*2.6),v=clamp((last-.47)*2.7);
  piece.scale.setScalar(scale*(1+.14*serve-.41*u)*(1-v));
  piece.position.set(-.54*cut-.34*serve+.31*u-2.59*eat,.775+.49*sin(pi*serve)+1.32*eat,.831*cut-1.32*serve+.32*eat);
  piece.rotation.y=serve*1.51;piece.rotation.x=-eat*.22
 });
 c.fork.visible=n>=11&&n<=13&&last<.94;
 c.fork.rotation.set(-.247-eat*.38,1.25,-.045);c.fork.position.set(.13-2.48*eat,.91+1.36*eat,.28);
 if(eat>.19){
  top.rotation.x=.166*eat;
  head.rotation.y=.255*eat;head.rotation.x=.157*eat;
  arms[1].shoulder.rotation.z=1.195+eat*.52;
  if(eat>.8)eyes.forEach((e,i)=>e.children.forEach(m=>m.visible=m===smiles[i]))
 }
}
function playPose(t,sec){
 const s=state,n=s.score,a=t-s.last;
 const elapsed=(index,period)=>s.starts[index]==null?0:smooth((t-s.starts[index])/period);
 const beat=sin(pi*clamp(a/.58)),ease=slow.matches?0:1;
 const spin=chapter===2?elapsed(4,1.23):0;
 const x=chapter===1?-2.46:-2.37,z=1.03,size=1.53;
 girl.position.set(x,.309+.127*beat*ease,z);girl.scale.setScalar(size);
 girl.rotation.y=.31+spin*TAU*(s.picks[4]===1?2:1)*ease;
 girlShadow.position.set(x,.309,z);girlShadow.scale.set(1.85*size,1.21*size,1);
 const dance=sin(pi*spin)*ease;
 gown.scale.x=gown.scale.z=1+.32*dance;gown.rotation.y=.07*sin(sec*1.9);
 top.rotation.z+=.15*dance*sin(spin*TAU)-.043*beat;head.rotation.x=-.116+.114*beat;
 head.rotation.y=.047+.087*sin(sec*1.01);
 paint(rose).color.set(chapter===2?[rose,'#418fc0','#9863ba'][s.picks[1]??2]:chapter===1?'#b1273b':rose);
 paint(pink).color.set(chapter===2?[pink,'#80bfe1','#c18add'][s.picks[1]??2]:chapter===1?'#dd4b50':pink);
 for(let i=0;i<2;i++)arms[i].shoulder.rotation.z+=(i?1:-1)*dance*.89;
 lamp.visible=false;
 if(!chapter){serveTea(t,sec,elapsed);return}
 const start=n===0;
 if(chapter===1){
  const b=pine;
  b.trunk.scale.setScalar(start?.914*(1-elapsed(0,.4)):elapsed(1,.83)*.925);
  b.cone.visible=n===1||n===2&&a<.6;b.cone.scale.setScalar(elapsed(0,.43)*(1-elapsed(1,.62)));
  b.sash.color.set(['#d23341','#edb245','#7ecfeb'][s.picks[2]??1]);
  b.bulb.color.set(['#fff7df','#ee3041','#73d7be'][s.picks[3]??1]);
  for(const [i,part] of [b.strings,b.baubles,b.candy,b.garland].entries()){
   const u=start?1:elapsed(i+2,.58);
   part.visible=u>0;part.scale.setScalar(u);part.rotation.y=(1-u)*ease*pi
  }
  b.lamps.forEach(({lamp,halo},i)=>{
   lamp.material.color.set(s.picks[5]?['#ff646e','#ffd865','#9cdcff','#6ef1be'][i%4]:'#ffdd87');
   halo.material.opacity=.65+.29*sin(sec*3+i)
  });
  const rise=start?1:elapsed(6,.91);
  b.star.visible=rise>0;b.star.position.set(-2.97*(1-rise),2.4+rise*2.62+sin(pi*rise)*1.13,.76*(1-rise));
  b.star.rotation.z=rise*TAU*ease+.092*sin(sec*2);
  const u=elapsed(7,.96);
  b.snow.scale.set(1+u,.994-u*.94,1);b.gift.visible=u>0;b.gift.scale.setScalar(u);
  b.gift.rotation.y=-.38-.18*sin(sec*1.4);
  if(n===7)arms[1].shoulder.rotation.z+=sin(pi*rise)*1.2
 }else{
  const b=midnight;
  const count=elapsed(5,.61)+elapsed(6,.61)+elapsed(7,.77),mid=elapsed(8,.91);
  b.hour.rotation.z=.112*(1-count/3);b.second.rotation.z=(3-count)*TAU/12-TAU*elapsed(0,.61)*ease;
  b.tower.scale.setScalar(1-.593*mid);b.tower.position.set(1.01+2.39*mid,.31,1.565-.41*mid);
  b.gift.visible=mid>0;b.gift.position.y=.31+3.58*(1-mid);b.gift.rotation.y=-.17+.13*sin(sec*2);b.gift.scale.setScalar(1.411*mid);
  b.lanterns.forEach((g,j)=>{
   const u=(sec*.104+j*.19)%1,lift=elapsed(2,.72);
   g.position.set(-4.6+(j*3.03)%9.32+.35*sin(j+sec)+(s.picks[2]?1:-1)*lift*u,1.24+u*(start?4.63:lift*4.83),-1.3);
   g.scale.setScalar((start?1:lift)*(1.13+.16*sin(sec+j))*sin(pi*u))
  });
  windows.forEach((w,i)=>w.material.opacity=count>i%3?.93:.24)
 }
}
function festivalSky(c,t){
 const s=state;
 if(chapter===1){
  c.save();c.fillStyle='#fff9ef';
  for(let i=0;i<68;i++){
   const r=1+i%4,u=(i*.618+(slow.matches?0:t)*(.042+r*.016))%1;
   c.globalAlpha=.41+.45*sin(pi*u);
   c.beginPath();c.arc(20+(77.67*i)%950+sin(7*u+i)*21,176+u*682,r,0,TAU);c.fill()
  }
  c.restore()
 }
 if(!chapter&&s.score===9){
  const u=clamp((t-s.last)/.86);
  c.save();c.globalAlpha=.8*sin(pi*u);c.lineWidth=4;c.strokeStyle='#fffada';c.lineCap='round';
  for(let i=0;i<3;i++){
   const y=522+i*19;
   c.beginPath();c.moveTo(397+u*103,y);c.bezierCurveTo(451+u*106,y-6,517+u*143,y+35,541+u*122,y-36);c.stroke()
  }
  c.restore()
 }
 if(chapter===2&&s.score>=5&&s.score<=8){
  const count=8-s.score;
  c.save();c.font='bold 56px Georgia,serif';c.textAlign='center';c.fillStyle='#fff2bb';c.shadowColor='#76343f';c.shadowBlur=9;
  c.fillText(count?String(count):'00:00',480,386);c.restore()
 }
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
 festivalSky(c,t);
 if(s.ready||s.won){
  c.save();c.fillStyle='#ffe594';c.shadowBlur=6;c.shadowColor='#ffc764';
  for(let j=0;j<20;j++){
   const a=TAU*j/20+t*.32,r=145+26*sin(j*1.78+t*2);
   sparkle(c,(chapter===1?682:566)+sin(a)*r,(chapter===1?710:chapter===2?651:569)+cos(a)*r,8+6*sin(t*4+j))
  }
  c.restore()
 }
 if(chapter!==2)return;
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
