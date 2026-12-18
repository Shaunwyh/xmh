import * as T from './vendor/three.module.js';
const game=document.createElement('section');
const book=document.getElementById('album-art');
const icon=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
const crown=icon('M3 6l4.5 4L12 3l4.5 7L21 6l-2 12H5zM6 21h12');
const back=document.createElement('button');
back.className='night-back';back.hidden=true;back.innerHTML=crown+' 晚安冒险 · 猫咪不肯回家';
game.className='night-game';
game.setAttribute('aria-label','互动折纸书，猫咪不肯回家');
game.innerHTML=`<div class="night-inner"><div class="night-art">
<canvas class="night-sky" aria-hidden="true"></canvas><canvas class="night-stage" tabindex="0" role="button" aria-describedby="night-task" aria-label="立体绘本，回车或空格完成当前互动"></canvas><canvas class="night-overlay" aria-hidden="true"></canvas>
<header class="night-top"><span class="night-label">${crown}公主的晚安冒险</span><button class="night-swap">看绘本 ${icon('M4 6q4-3 8 0 4-3 8 0v13q-4-3-8 0-4-3-8 0zM12 6v13')}</button></header>
<h2>猫咪不肯回家</h2></div>
<footer class="night-bottom">
<div id="night-task" class="night-instruction" aria-live="polite" aria-atomic="true"><span></span><small></small></div>
<div class="night-row">
<button type="button" class="night-action"><svg viewBox="0 0 28 26" aria-hidden="true"><g fill="currentColor"><ellipse cx="4" cy="10" rx="2.8" ry="4" transform="rotate(-22 4 10)"/><ellipse cx="10.4" cy="5.5" rx="3" ry="4.4" transform="rotate(-8 10 5)"/><ellipse cx="17.7" cy="5.5" rx="3" ry="4.4" transform="rotate(8 18 5)"/><ellipse cx="24" cy="10" rx="2.8" ry="4" transform="rotate(22 24 10)"/><path d="M5 21c0-3 4.5-10 9-10s9 7 9 10c0 6-6 2-9 2s-9 4-9-2"/></g></svg><span></span></button>
<button type="button" class="night-fish" hidden>${icon('M2 12Q9 1 17 10L22 6L21 12L22 18L17 14Q9 23 2 12Z M8 6.7Q13 12 8 17.3 M6 11.5v.4')}小鱼干</button>
<button type="button" class="night-yarn" hidden>${icon('M20 11A9 9 0 1 1 2 11A9 9 0 1 1 20 11M3 7Q10 8 15 19M2 10Q9 12 11 20M8 9Q10 5 16 4M11 11Q14 7 18 7M13 14Q16 11 20 11M12 20Q16 17 19 20T23 19')}毛线球</button>
</div>
<div class="night-steps" role="progressbar" aria-label="回家进度" aria-valuemin="0" aria-valuemax="3">${Array(3).fill(icon('M12 1l3.3 7.2L23 9.4l-5.6 5.5 1.25 7.6L12 19l-6.65 3.5 1.25-7.6L1 9.4l7.7-1.2Z')).join('<i></i>')}</div>
</footer></div>`;
const $=q=>game.querySelector('.night-'+q);
function switchGame(on){
  game.hidden=!on;back.hidden=on;
  if(book){book.inert=on;if(!on)window.dispatchEvent(new Event('resize'))}
  if(on)window.dispatchEvent(new Event('resize'));
}
if(book){book.before(game);book.after(back)}else document.body.append(game);
// Never let the floating audio toolbar cover a game action or the book controls.
if(book){
 const player=document.querySelector('.mini-player');
 let pending=false;
 function layout(){
  pending=false;
  const card=game.hidden?back:game;
  if(!player||!card.offsetWidth)return;
  const actions=book.parentElement.querySelector('.album-actions');
  const end=(actions||card).getBoundingClientRect().bottom;
  const {height,top}=player.getBoundingClientRect();
  const bottom=Math.min(innerHeight,window.visualViewport?.height||innerHeight);
  const clear=Math.min(top,bottom-height-12);
  player.classList.toggle('night-out-of-way',end>clear-6&&card.getBoundingClientRect().top<bottom);
 }
 function queueLayout(){if(!pending){pending=true;requestAnimationFrame(layout)}}
 const ro=new ResizeObserver(queueLayout);
 [game,book,back,player].forEach(el=>{if(el)ro.observe(el)});
 window.addEventListener('resize',queueLayout);
 window.addEventListener('scroll',queueLayout,{passive:true});
 window.visualViewport?.addEventListener('resize',queueLayout);
 window.visualViewport?.addEventListener('scroll',queueLayout);
 queueLayout()
}
$('swap').onclick=()=>switchGame(false);
back.onclick=()=>switchGame(true);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b)), mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>(t=clamp(t),t*t*(3-2*t)), TAU=Math.PI*2, pi=Math.PI, {sin,cos,abs,sqrt}=Math;
let seed=6768;
const rand=(a=0,b=1)=>a+((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)*(b-a);
const sample=xs=>xs[Math.floor(rand(0,xs.length))];
const sky=$('sky'),fx=$('overlay'),canvas=$('stage'),SIZE=1000,H=1020;
function drawSky(){
 const ctx=sky.getContext('2d'),c=ctx;
 sky.width=1600;sky.height=1632;c.scale(1.6,1.6);
 const stops=(g,list)=>{for(let [t,col] of list)g.addColorStop(t,col);return g};
 let gradient=stops(c.createLinearGradient(0,0,0,H),[[0,'#12263b'],[.23,'#213956'],[.43,'#42627c'],[.56,'#df907b'],[.64,'#688790'],[.94,'#11273a'],[1,'#11273a']]);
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
 c.fillStyle=stops(c.createLinearGradient(0,780,0,H),[[0,'#11273a00'],[.94,'#11273a']]);c.fillRect(0,780,1000,240);
 // Brass suspension wires and a cut-out crescent.
 for(const [x,y,r] of [[90,257,17],[146,192,10],[814,234,18],[938,296,14],[578,274,0]]){
   c.beginPath();c.moveTo(x,x===578?199:x<200||x>800?80:0);c.lineTo(x,y);c.lineWidth=1.3;c.strokeStyle='#ddb87572';c.stroke();
   if(!r)continue;
   c.save();c.translate(x,0);c.beginPath();for(let i=0;i<10;i++){const a=TAU*i/10,R=i%2?r*.45:r;c.lineTo(sin(a)*R,y-cos(a)*R)}c.closePath();
   c.shadowColor='#f7ba50';c.shadowBlur=16;c.fillStyle='#f1c572';c.fill();c.restore()
 }
 c.save();c.translate(580,298);c.rotate(-.46);
 c.beginPath();c.moveTo(0,-70);c.bezierCurveTo(-92,-68,-99,64,0,67);c.bezierCurveTo(49,70,68,30,68,12);c.bezierCurveTo(23,61,-54,6,0,-70);
 c.fillStyle=stops(c.createLinearGradient(0,-50,20,70),[[0,'#fff1ab'],[1,'#f2b34c']]);c.shadowBlur=33;c.shadowColor='#f9ca69a0';c.fill();c.strokeStyle='#ffe1a1';c.lineWidth=2;c.stroke();c.restore()
}
drawSky();
function init(){
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power',premultipliedAlpha:true});
renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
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
const rewardKey='castle-bedtime-lantern-1';
let found=false;
try{found=localStorage.getItem(rewardKey)==='yes'}catch{}
const pendant=node(palace,-1.41,2.14,.43);
cyl(pendant,0,-.39,0,.01,.01,.78,gold,6);star(pendant,0,-.84,.04,.17,'!#fff19d');glow(pendant,0,-.84,.12,1.1);
pendant.visible=found;
const leafEffects=[];
for(let i=0;i<16;i++){
 const o=foldLeaf(world,0,0,0,rand(.13,.285),0,sample(fallColors));
 o.visible=false;leafEffects.push({o,x:rand(1.9,4.68),y:rand(3.65,4.44),z:rand(.06,1.72),lag:rand(.04,.83),speed:rand(1.12,2.37)})
}
const prints=[];
for(let i=0;i<6;i++){
 const x=1.37-i*.47,g=node(world,x,.462+.064*cos(x*2),1.18+(i%2?.16:-.16));
 ball(g,0,0,0,.056,.012,.065,'!#ffec91',7);
 for(let j=-1;j<=1;j++)ball(g,-.079+.021*abs(j),0,j*.046,.021,.014,.019,'!#fff4ab',6);
 prints.push(g)
}
batch(tree,[starTag]);batch(palace,[litWindow,gate,pendant,...flags]);batch(ground,[ripples]);batch(gown);batch(head,[...eyes,...locks]);
batch(face,[...catEyes,...ear]);batch(lamp);batch(gate);
for(const g of [...locks,...panels])batch(g);
const ctx=fx.getContext('2d');
// Both toys fly out from the book. The fish floats and the wool rolls.
const fish=node(world),yarn=node(world);
ball(fish,0,0,0,.369,.221,.13,'#f89945');
cut(fish,[[.25,0],[.56,.215],[.49,0],[.56,-.215]],-.051,'#ea6335',.102);
cut(fish,[[-.12,.153],[.12,.331],[.18,.123]],-.016,'#e9663e');
ball(fish,-.17,.044,.116,.045,.045,.035,dark);
tube(fish,[[-.06,.18,.06],[-.007,.02,.133],[-.04,-.19,.067]],.025,'#fff2bd');
glow(fish,0,0,-.18,1.64,.48);batch(fish);
ball(yarn,0,0,0,.316,.316,.316,'#c63151');
for(let i=-2;i<=2;i++){
 const a=ring(yarn,0,0,0,.317,.024,i%2?'#ffaaa0':'#f57080');
 a.rotation.set(.25*i,.98,.91);
 const b=ring(yarn,0,0,0,.322,.018,i%2?'#ffafa1':'#ff7378');
 b.rotation.set(1.03,.28*i,-.82)
}
batch(yarn);
const slow=matchMedia('(prefers-reduced-motion: reduce)');
let step=0,clock=0,since=0,seq='',folded=0,catX=2.68,catSpeed=0,choice='',lastChoice='';
let wave=-10,wiggle=-10,shake=-10,twinkle=-10,pulse=-10,earTwitch=-10,echo=-10;
let bounce=-10,pet=-10,cheers=0,arrived=-10;
const point=vec(),lampHome=vec(),sparks=[];
let target={};
function resize(){
 const rect=canvas.getBoundingClientRect();if(!rect.width)return;
 const w=Math.min(1440,Math.round(rect.width*Math.min(2.6,Math.max(2,window.devicePixelRatio))));
 const h=Math.round(1.02*w);renderer.setSize(w,h,false);fx.width=w;fx.height=h;
 ctx.setTransform(w/1000,0,0,h/1020,0,0)
}
function project(v){const n=v.clone().project(cam);return {x:500*(1+n.x),y:510*(1-n.y)}}
const at=o=>project(o.getWorldPosition(point));
function label(text,action,stars){
 const choices=!action,focused=document.activeElement,refocus=$('row').contains(focused);
 $('instruction span').textContent=text;
 $('action span').textContent=action;
 $('action').hidden=choices;
 $('fish').hidden=$('yarn').hidden=!choices;
 if(refocus&&focused.hidden)(choices?$('fish'):$('action')).focus({preventScroll:true});
 $('steps').setAttribute('aria-valuenow',stars);
 $('steps').querySelectorAll('svg').forEach((el,j)=>el.classList.toggle('lit',j<stars));
 canvas.setAttribute('aria-label',choices?'帮小橘挑一个玩具':action);
 game.dataset.step=step;game.dataset.motion=seq||'idle'
}
function go(i,motion=''){
 step=i;seq=motion;since=clock;
 if(seq==='wake'){wiggle=wave=clock;label('咦，谁在叫我呀？','给它加油',0)}
 else if(seq==='jump'){shake=clock;label('三、二、一……跳！','给它加油',0)}
 else if(seq==='bridge'){twinkle=clock;label('看，纸桥自己铺开了！','给它加油',1)}
 else if(seq==='cross'){
  earTwitch=clock;
  label(choice==='fish'?'小鱼干，别跑！':'毛线球，等等我！','给它加油',1)
 }
 else if(seq==='return'){
  game.classList.add('cinematic');echo=clock+1.76;
  label('小橘在公主怀里打起了呼噜。','送颗爱心',2)
 }
 else if(i===0)label('小橘在装睡，尾巴却摇个不停。','叫醒小橘',0);
 else if(i===2)label('拿什么引小橘过桥呢？','',1);
 else if(i===4){arrived=wave=clock;label('小橘伸出了两只小爪子。','抱它回家',2)}
 else if(i===5)label('嘘，公主和小橘都睡着了。','再玩一次',3)
}
function restart(){
 game.classList.remove('cinematic');
 folded=catSpeed=cheers=0;catX=2.68;choice='';sparks.length=0;
 bounce=pet=earTwitch=wiggle=wave=twinkle=shake=echo=pulse=-10;
 leafEffects.forEach(l=>l.o.visible=false);
 go(0)
}
function sprinkle(p){
 if(!p)return;
 const n=slow.matches?2:8;
 for(let j=0;j<n;j++){
  const a=TAU*(j+rand(-.2,.2))/n,r=rand(57,128);
  sparks.push({x:p.x,y:p.y,dx:r*cos(a),dy:r*sin(a),start:clock,r:rand(8,17),heart:j%3===1})
 }
 if(sparks.length>64)sparks.splice(0,sparks.length-64)
}
function act(toy,spot){
 if(step===5){restart();return}
 const age=clock-since;
 const home=seq==='return',windowTime=home&&age>3.42;
 const headPos=windowTime?{x:500,y:430}:target.cat;
 sprinkle(spot||headPos);
 if(seq){
  // A tap during the animation always gets a response without skipping the story.
  pet=wiggle=earTwitch=clock;cheers++;
  if(!home)wave=clock;
  if(seq==='cross'&&clock-bounce>.54)bounce=clock;
  if(home){if(windowTime){pendant.visible=true;pulse=twinkle=clock}else echo=clock}
  if(spot)sprinkle(headPos);
  return
 }
 pet=-10;cheers=0;
 if(step===0)go(0,'wake');
 else if(step===2){
  choice=toy||(lastChoice==='fish'?'yarn':'fish');lastChoice=choice;
  go(2,'bridge')
 }else if(step===4)go(4,'return')
}
$('action').onclick=()=>act();
$('fish').onclick=()=>act('fish');
$('yarn').onclick=()=>act('yarn');
canvas.addEventListener('click',e=>{
 const r=canvas.getBoundingClientRect();
 act('',e.detail?{x:(e.clientX-r.left)*1000/r.width,y:(e.clientY-r.top)*1020/r.height}:null)
});
canvas.addEventListener('keydown',e=>{
 if(['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();if(!e.repeat)act()}
});
function update(dt){
 const t=clock-since;
 if(seq==='wake'&&t>.87)go(1,'jump');
 else if(seq==='jump'&&t>2.24)go(2);
 else if(seq==='bridge'){
  folded=smooth(t/.78);
  if(t>=.78)go(3,'cross')
 }else if(seq==='cross'){
  const u=clamp((t-.47)/2.42);
  // Ease in and out with a steady stride in the middle.
  catSpeed=4.36/2.42*(1-.76*cos(TAU*u));
  if(t<.47)catSpeed=0;
  catX=2.68-4.36*(u-.76*sin(TAU*u)/TAU);
  if(t>2.9){catX=-1.68;catSpeed=0;go(4)}
 }else if(seq==='return'){
  if(t>7.15){
   found=true;pendant.visible=true;try{localStorage.setItem(rewardKey,'yes')}catch{}go(5)
  }else if(t>3.42&&t-dt<=3.42)label('城堡里，亮起一盏星星灯。','送颗爱心',2)
 }
}

function pose(t){
 const age=t-since,wake=seq==='wake'?age:100,jump=seq==='jump'?age:-1,home=seq==='return'?age:step===5?9:0;
 const bend=smooth((home-.19)/.58)-smooth((home-1.27)/.79),hug=smooth((home-.65)/1.05),carry=smooth((home-1.12)/.95);
 const turn=smooth((home-3.45)/.65),walk=smooth((home-3.82)/1.8),inside=smooth((home-5.44)/.43),moving=home>3.82&&home<5.62;
 const sec=slow.matches?0:t;
 const nod=sin(sec*1.82),stir=clamp(1-(t-wiggle)/1.67),sway=sin((t-shake)*12)*Math.pow(clamp(1-(t-shake)/1.52),2);
 const pull=step===4?smooth((t-arrived)/.72):home>0?1:0;
 const focus=smooth(home/1.12),zoom=smooth((home-.45)/1.55)-smooth((home-3.25)/1.4),sleeping=smooth((home-5.15)/1.75);
 const amount=slow.matches?.25:1;
 cam.zoom=1+(.54*focus+1.42*zoom+2.26*sleeping)*amount;
 camTarget.set(-2.14*focus-.155*zoom,2.83-1.01*focus+.036*zoom+.37*sleeping,1.3*focus-walk*2.12);
 view();
 const look=step<2?.15:0;
 const stride=moving?sin(home*14):0;
 girl.position.set(-3.17+.67*pull+.356*walk,.377+.055*abs(stride),1.26-walk*2.13);
 girl.rotation.y=.576-.54*hug+pi*turn;
 girl.scale.setScalar(1-.66*smooth((home-4.1)/1.48)-.33*inside);girl.visible=home<5.82;
 girlShadow.position.set(girl.position.x,.38,girl.position.z);girlShadow.visible=girl.visible;
 gown.scale.y=1-.40*bend;gown.scale.x=1+.17*bend;
 top.position.y=1-.43*bend+.016*nod;
 top.rotation.x=bend*.243+carry*.03;top.rotation.z=.046*bend+.08*hug+.017*nod;
 head.rotation.set(-look+.009*carry+.038*nod,.12+.063*carry+.044*sin(sec),-.077-.095*carry+.033*nod);
 const blink=(sec%3.34)<.132&&sec>0;
 for(let i=0;i<2;i++){
  const s=i?1:-1,arm=arms[i],swing=sin(10*(t-wave))*clamp(1-(t-wave)/1.45);
  boots[i].position.z=.084+s*.117*stride;
  const resting=blink||home>2.3&&home<3.27;
  eyes[i].children.forEach(m=>m.visible=(m===smiles[i])===resting);
  locks[i].rotation.z=s*.09+.045*nod-.13*stride;
  arm.shoulder.rotation.set(-.11-1.10*hug-.183*bend+s*.17*stride,0,s*(i?1.05-.17*hug:.245+.075*nod+.94*abs(swing)-.32*hug));
  arm.fore.rotation.set(-.17+.30*hug-.24*bend,0,s*(i?.56-.91*hug:.08+abs(swing)-.99*hug));
  arm.fore.scale.y=1+(i?.39:.75)*hug
 }
 arms[1].grip.getWorldPosition(lampHome);lampHome.y-=.348;lampHome.z+=.052;
 lamp.position.copy(lampHome);
 // A small paper gift leaps from the princess's light and leads the kitten.
 fish.visible=step===3&&choice==='fish';yarn.visible=step===3&&choice==='yarn';
 if(step===3){
  const obj=choice==='fish'?fish:yarn;
  const u=smooth(age/.55),end=smooth((age-2.5)/.39);
  const arc=sin(pi*u),hops=(2.68-catX)*pi/1.12;
  const rise=choice==='fish'?1.31+.19*sin(age*8):.83+.48*abs(sin(hops));
  obj.position.set(mix(lampHome.x,catX-.87+.36*end,u),mix(lampHome.y,rise,u)+.95*arc,1.87);
  obj.rotation.set(-.07,.04,choice==='fish'?.31*cos(age*9):hops);
  obj.scale.setScalar(1.21*smooth(age/.18)*(1-end))
 }
 if(home>0)lamp.position.lerp(vec(-3.38,.693,1.38),smooth(home/.8));
 lamp.rotation.z=.112*sin(2.2*sec);
 lamp.scale.setScalar(1-.32*walk);
 fire.intensity=1.72+.24*sin(sec*6.9)+.13*nod;halo.material.opacity=.88+.06*sin(sec*6);
 const jumping=smooth((jump-.88)/.93),land=clamp((jump-1.8)/.43),flight=sin(pi*jumping);
 const crouch=.18*sin(pi*land)+.2*sin(pi*clamp((jump-.53)/.39));
 const branch=step<2&&jumping<.999;
 if(branch)cat.position.set(2.335+.34*jumping+.19*sway,2.105-1.744*jumping+flight*.968,-.015+1.195*jumping);
 else cat.position.set(catX,.36+.149*clamp(1-Math.pow((catX-.15)/1.68,2)),1.18);
 const waddling=catSpeed>.1,pace=(2.68-catX)*7.1;
 const testing=step===3?sin(pi*clamp((2.52-catX)/.89)):0;
 const hop=step===3?Math.max(sin(pi*clamp((t-bounce)/.52)),choice==='yarn'?sin(pi*clamp((age-1.35)/.67)):0):0;
 cat.position.y+=.52*hop*amount;
 if(step===4&&!seq)cat.position.y+=.04*abs(sin(sec*3.2));
 if(home>0){
   const carried=vec(.61+.186*bend,.252+.57*carry,.539+.152*bend).multiplyScalar(girl.scale.x);
   carried.applyQuaternion(girl.quaternion).add(girl.position);
   cat.position.lerp(carried,hug)
 }
 cat.scale.setScalar((1-.326*hug)*girl.scale.x);
 cat.visible=girl.visible;cat.rotation.y=-.324-.36*flight-.12*Math.max(0,jumping)-.66*(waddling?1:0)+hug*.245+pi*turn;
 catShadow.visible=!branch&&hug<.62;
 catShadow.position.set(cat.position.x,abs(catX-.14)<1.55?.561:.39,1.19);
 const stretching=sin(pi*clamp(wake/1.17));
 body.scale.set(1+.077*stretching,1-crouch+.117*stretching+.018*nod-.136*(waddling?1:0),1);
 body.rotation.z=.13*flight+.095*stretching+.049*nod+.134*hug+.16*hop;
 body.position.y=.033*abs(sin(pace))*catSpeed-.026*testing;
 face.rotation.y=step===0?.22*smooth(wake):-.131-.08*nod+.26*flight;
 face.rotation.x=-.12-.26*stretching+.25*flight+.18*(step===3?sin(t*1.7):0)+.26*testing;
 face.rotation.z=-.091+.049*sin(sec*2.03)+.121*sin(7*(t-wiggle))*stir;
 for(let i=0;i<4;i++){
   const s=i===0||i===3?-1:1,paw=paws[i];
   paw.rotation.z=s*.59*sin(pace)*catSpeed*.68+(i<2?-.67:.28)*flight+(i<2?-.86*stretching:0)-(i===1?.56:0)*testing;
   paw.position.y=.343+.12*clamp(s*cos(pace))*catSpeed+.084*hug+(i===1?.087:0)*testing;
   if(i<2&&step===4&&!seq){paw.rotation.x=-.95;paw.position.y+=.19+.033*sin(sec*5+i)}
   else paw.rotation.x=0;
   if(hop>0)paw.rotation.z+=hop*(i<2?-.55:.35);
   if(i<2){
    ear[i].rotation.z=(i?-.29:.29)+.158*sin(sec*2+i)*stir+.142*sin(t*20)*clamp(1-(t-earTwitch)*2);
    const closed=step===0&&wake===100?(sec%4<1.6):wake<.63||home>2||sec%3.98>3.83;
    catEyes[i].children.forEach(a=>a.visible=(a===catSmile[i])===closed)
   }
 }
 for(let i=0;i<tail.length;i++)tail[i].rotation.z=(i===0?(branch?-.65:1.14):branch?(i<6?-.148:.254):i<5?.17:-.24)+.092*sin(sec*2.32-i*.37)+.061*stir*sin(t*8-.33*i);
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
 fold(folded);
 prints.forEach((g,i)=>{g.visible=step===3&&catX<g.position.x-.22;g.scale.setScalar(.77+.184*sin(t*3+i))});
 ripples.position.z=.053*sin(sec*1.6);
 flags.forEach((f,i)=>f.rotation.y=.29*sin(sec*2+i));
 windows.forEach((w,i)=>w.material.opacity=.43+.118*sin(sec*2.42+i)+.53*clamp(1-(t-pulse)/1.81));
 gate.rotation.y=-1.85*(smooth(home/.91)-smooth((home-5.74)/.56));
 doorLight.material.opacity=.84*(smooth(home/.85)-smooth((home-5.74)/.59))+.35*clamp(1-(t-pulse));
 hearthLight.material.opacity=.41-.1*sleeping+.052*sin(sec*3);
 litWindow.visible=home>6.01;
 litWindow.scale.setScalar(smooth((home-6.01)/.51));
 little.rotation.z=-.098+.03*nod;tiny.rotation.z=.09+.038*sin(sec*1.45);
 pendant.rotation.z=.089*sin(sec*2);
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
 const c=ctx,age=t-since,Q=slow.matches?1:t;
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
 if(step===0&&!seq){
  for(let j=0;j<2;j++){
   const q=(Q*.53+.46*j)%1;c.globalAlpha=.3+.7*sin(pi*q);c.shadowBlur=3;c.fillStyle='#fff5c7';c.font='italic bold '+(19+q*15)+'px Georgia';
   c.fillText('z',target.cat.x+46+q*61,target.cat.y-25-q*55)
  }
 }
 if(t-echo>=0&&t-echo<1.75){
  for(let j=0;j<3;j++){
   const f=clamp((t-echo-j*.16)/1.3);c.save();c.globalAlpha=sin(f*pi);c.translate(target.girl.x+(seq==='return'?165:46)+j*29+7*sin(f*8),target.girl.y-36-110*f);
   c.scale(.7+.38*f,.7+.38*f);c.fillStyle='#ffac92';c.shadowColor='#d74d4a';c.beginPath();
   c.moveTo(0,12);c.bezierCurveTo(-30,-5,-9,-20,0,-8);c.bezierCurveTo(11,-20,29,-4,0,12);c.fill();c.restore()
  }
 }
 if(step===5){
  for(let j=0;j<15;j++){
   c.globalAlpha=(sin(Q*2+j)+1)*.4;sparkle(c,502+sin(TAU*j/15)*190,478+cos(TAU*j/15)*180,j%2?9:5);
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
 let voice='';
 if(seq==='wake')voice='喵？';
 else if(seq==='jump'&&age<.87)voice='嘿咻！';
 else if(step===2&&!seq)voice='喵～';
 else if(seq==='cross'&&age<1.1)voice=choice==='fish'?'好香！':'我的！';
 else if(step===4&&!seq)voice='抱抱！';
 if(t-pet<.75&&(seq!=='return'||age<2.7))voice=seq==='return'?'呼噜…':['喵呜！','咪～','喵！'][cheers%3];
 if(voice){
  const x=clamp(target.cat.x+100,94,901);
  const y=clamp(target.cat.y-129+5*sin(Q*3.2),230,792);
  c.save();c.translate(x,y);
  c.fillStyle='#fff1cf';c.shadowColor='#41232d66';c.shadowBlur=10;c.shadowOffsetY=5;
  c.font='bold 34px system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';
  const w=c.measureText(voice).width/2+20;
  c.beginPath();c.moveTo(0,-34);c.lineTo(w-32,-34);c.arc(w-32,0,34,-pi/2,pi/2);
  c.lineTo(-w+50,34);c.quadraticCurveTo(-w+44,43,-w+15,51);c.quadraticCurveTo(-w+22,42,-w+22,32);
  c.arc(-w+32,0,34,pi*.59,pi*1.5);c.closePath();c.fill();
  c.shadowBlur=0;c.shadowOffsetY=0;c.fillStyle='#743f31';c.textAlign='center';c.textBaseline='middle';
  c.fillText(voice,0,1);c.restore()
 }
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
 if(dt<(seq||sparks.length?1/62:1/33))return;
 clock+=dt;prev=now;update(dt);draw()
}
function sleep(){cancelAnimationFrame(frame);stopped=true}
const sizing=new ResizeObserver(()=>{resize();if(seen&&!game.hidden)draw()});sizing.observe(canvas);
const visibility=new IntersectionObserver(([e])=>{seen=e.isIntersecting});visibility.observe(game);
window.addEventListener('pagehide',e=>{if(e.persisted)return;sleep();visibility.disconnect();sizing.disconnect();renderer.dispose();
 scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}})
});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();sleep();unavailable()});
resize();restart();draw();frame=requestAnimationFrame(loop);
}
function unavailable(){
 if(book){switchGame(false);back.hidden=true;return}
 $('instruction span').textContent='这本立体书需要图形加速';
 $('instruction small').textContent='请用支持 WebGL 2 的浏览器打开。';
 $('row').hidden=true
}
try{init()}catch(err){console.error(err);unavailable()}
