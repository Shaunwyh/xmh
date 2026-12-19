import * as T from './vendor/three.module.js';

// Only Christmas and New Year's Eve need WebGL. The controller also works
// with its still illustration if this optional module cannot load.
export function createScene(game) {
const $=q=>game.querySelector('.night-'+q);
let state,chapter,melodyContext;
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
if(!renderer)useStill();else game.classList.remove("night-still");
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
const garden=node(world),grounds=[];
const stages=[null,null,null];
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
  (chapter===1?buildChristmas:buildClock)(group)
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
function sprinkle(p){
 if(!p)return;
 const n=slow.matches?2:8;
 for(let j=0;j<n;j++){
  const a=TAU*(j+rand(-.2,.2))/n,r=rand(57,128);
  sparks.push({x:p.x,y:p.y,dx:r*cos(a),dy:r*sin(a),start:clock,r:rand(8,17),heart:j%3===1})
 }
 if(sparks.length>64)sparks.splice(0,sparks.length-64)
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
  b.snow.scale.set(1+u,.994-u*(s.gift ? .94 : .22),1);b.gift.visible=s.gift&&u>0;b.gift.scale.setScalar(u);
  b.gift.rotation.y=-.38-.18*sin(sec*1.4);
  if(n===7)arms[1].shoulder.rotation.z+=sin(pi*rise)*1.2
 }else{
  const b=midnight;
  const count=elapsed(5,.61)+elapsed(6,.61)+elapsed(7,.77),mid=s.gift?elapsed(8,.91):0;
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
 if(s.ready){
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
 if(!state||game.dataset.chapter==="1"||!seen||document.hidden||game.hidden||document.querySelector('dialog[open]')){prev=now;return}
 const dt=Math.min((now-prev)*.001,.09);
 if(dt<(state.until||sparks.length?1/62:1/33))return;
 clock+=dt;prev=now;draw()
}
function sleep(){cancelAnimationFrame(frame);stopped=true}
const sizing=new ResizeObserver(()=>{resize();if(seen&&!game.hidden)draw()});sizing.observe(canvas);
const visibility=new IntersectionObserver(([e])=>{seen=e.isIntersecting});visibility.observe(game);
window.addEventListener('pagehide',e=>{if(e.persisted)return;sleep();visibility.disconnect();sizing.disconnect();renderer.dispose();
 scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}})
});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();useStill()});

resize();
frame=requestAnimationFrame(loop);
function enter(next,story){
 chapter=next;state=story;
 if(!game.classList.contains('night-still'))resize();
 sparks.length=0;shake=wave=pulse=echo=twinkle=-15;
 dressScene();draw()
}
function tap(n,i,point,len){
 const s=state;
 sprinkle(point||{x:len===3?[270,500,730][i]:532,y:582});
 wave=clock;s.last=clock;s.starts[n]=clock;
 if(chapter===1){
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
}
return {enter,tap,launch,sprinkle,celebrate(){
 twinkle=echo=pulse=clock;sprinkle({x:500,y:512})
}};
}
