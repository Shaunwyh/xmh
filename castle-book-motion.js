import * as THREE from './vendor/three.module.js';

// One physical action for every chapter. Local time restarts on entry; transforms
// are restored by the renderer before each frame, so revisiting cannot accumulate drift.
const ACTIONS={
 starlight:['look-up','walk-with-lantern','search-the-grass','catch-the-star','light-the-lantern','release-the-star','wave-goodnight'],
 rain:['open-the-umbrella','walk-in-rain','touch-the-reflection','splash-the-puddle','close-the-umbrella','dry-the-umbrella'],
 picnic:['prepare-ingredients','stir-and-spill','wait-by-the-oven','place-the-strawberry','taste-the-cake','cover-the-cake'],
 garden:['plant-a-seed','water-the-soil','watch-the-sprout','draw-a-label','shelter-from-wind','watch-the-bud','water-the-flower'],
 'paper-plane':['look-at-the-drawing','write-on-the-back','fold-the-wings','pick-up-the-plane','launch-the-plane','find-the-ribbon','leave-it-by-the-window'],
 'little-joys':['walk-outside','catch-a-leaf','free-the-pinwheel','taste-warm-bread','rest-on-the-bench','fill-the-jar','close-the-jar']
};
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const lerp=(a,b,p)=>a+(b-a)*p;

export function createStoryMotion(id,phase,api,props){
 const {g,princess,castle,popup,cut,shape,rectShape,mesh,paper,line,flatDisk,colors}=api;
 const n=props.nodes,limbs=princess.userData.limbs;
 const extra=(x,z)=>popup(g,x,z);
 const sceneName=ACTIONS[id]?.[phase]||id+'-'+phase;
 // Castle becomes a backdrop, giving the chapter's action the foreground.
 castle.position.set(-2.7,.35,-1.4);castle.scale.setScalar(.57);
 princess.scale.setScalar(1.15);princess.position.set(-.15,.35,.65);
 const restLimbs=Object.fromEntries(Object.entries(limbs).map(([key,node])=>[key,node.position.clone()]));
 function pose(name,t=0,still=false){
  const sway=still?0:Math.sin(t*1.1)*.025;
  limbs.head.rotation.z=sway;limbs.left.rotation.z=.08;limbs.right.rotation.z=-.12;
  if(name==='look'){limbs.head.rotation.z=.15+sway;limbs.right.rotation.z=.5;}
  if(name==='walk'){limbs.left.rotation.z=.15+Math.sin(t*3)*.22;limbs.right.rotation.z=-.2-Math.sin(t*3)*.22;princess.rotation.z+=still?0:Math.sin(t*3)*.045;princess.position.y+=still?0:Math.abs(Math.sin(t*3))*.08;}
  if(name==='reach'){limbs.head.rotation.z=-.13+sway;limbs.left.rotation.z=.25;limbs.right.rotation.z=1.05+sway;}
  if(name==='hold'){limbs.head.rotation.z=-.08+sway;limbs.left.rotation.z=-.55;limbs.right.rotation.z=.65;}
  if(name==='bend'){princess.rotation.z=-.2;limbs.head.rotation.z=-.12;limbs.right.rotation.z=.7;limbs.left.rotation.z=-.25;}
  if(name==='sit'){limbs.body.scale.y=.72;limbs.head.position.y-=.42;limbs.left.position.y-=.42;limbs.right.position.y-=.42;limbs.head.rotation.z=-.12+sway;limbs.left.rotation.z=-.3;limbs.right.rotation.z=.45;}
  if(name==='stir'){limbs.head.rotation.z=-.15;limbs.right.rotation.z=.7+(still?0:Math.sin(t*3.2)*.35);limbs.left.rotation.z=-.4;}
  if(name==='sleep'){limbs.head.rotation.z=.28+sway*.4;limbs.body.scale.y=1+(still?0:Math.sin(t*.8)*.012);limbs.right.rotation.z=.45;limbs.left.rotation.z=-.35;princess.rotation.z=.04;}
  if(name==='wave'){limbs.right.rotation.z=1.8+(still?0:Math.sin(t*2.4)*.22);limbs.head.rotation.z=.08+sway;}
 }
 function large(node,scale=1.25){node.scale.multiplyScalar(scale);}
 function pencilInHand(){const pencil=new THREE.Group();limbs.right.add(pencil);pencil.position.set(.38,-.16,.15);pencil.rotation.z=-.35;
  cut(shape([[-.025,0],[.025,0],[.025,.4],[0,.49],[-.025,.4]]),colors.gold,pencil,0,0,0,.02);return pencil;}
 function backdropWindow(x=-.25,z=-.65){const p=extra(x,z);cut(rectShape(2.15,2.7,.48),colors.ivory,p,0,0,0,.045);cut(rectShape(1.83,2.35,.4),paper('#b8c6ac'),p,0,.18,.07,.018);line([[0,.2,.12],[0,2.5,.12]],colors.white,p,.035);line([[-.9,1.36,.12],[.9,1.36,.12]],colors.white,p,.035);return p;}
 let update=()=>{};
 if(id==='starlight'){
  const {star,lamp,grass}=n;large(lamp,1.35);large(star,1.25);
  princess.position.x=[-.2,-.55,.15,-.35,-.25,.15,-.1][phase];
  lamp.position.x=phase===0?1.8:phase>=5?-1.45:.95;
  if(phase===2){large(grass,1.45);grass.position.x=1.2;grass.position.z=1.1;}
  if(phase===3){star.position.x=.75;star.position.z=.75;}
  if(phase===4){star.visible=false;lamp.position.set(.85,1.3,.7);}
  if(phase>=5){castle.position.set(-1.8,.35,-1.15);castle.scale.setScalar(.72);}
  const x=princess.position.x;
  update=(t,still)=>{
   if(phase===0){pose('look',t,still);star.rotation.z=still?0:Math.sin(t*1.5)*.2;}
   if(phase===1){pose('walk',t,still);princess.position.x=x+(still?.35:lerp(-.35,.45,smooth(t/4)));lamp.rotation.z=still?0:Math.sin(t*2)*.12;}
   if(phase===2){pose('bend',t,still);princess.position.y-=.18;grass.rotation.z=still?.05:Math.sin(t*1.5)*.16;star.position.x+=still?0:Math.sin(t)*.4;}
   if(phase===3){pose('reach',t,still);star.position.y=still?.35:lerp(.95,.1,smooth(t/3));}
   if(phase===4){pose('hold',t,still);lamp.rotation.z=still?0:Math.sin(t*.9)*.08;}
   if(phase===5){pose('reach',t,still);star.position.set(lerp(.7,-1.55,smooth((still?2:t)/5)),lerp(.2,1.4,smooth((still?2:t)/5)),.2);}
   if(phase===6)pose('wave',t,still);
  };
 }
 if(id==='rain'){
  const {umbrella,puddle,ripples,splash}=n;
  princess.position.x=phase===0?-.45:phase===3?.2:-.35;
  umbrella.position.x=phase===0?1.55:phase===5?2.2:.05;
  if(phase===0)backdropWindow(-.7,-.65);
  if(phase===2||phase===3){puddle.scale.multiplyScalar(1.45);puddle.position.x=1.25;ripples.forEach(r=>{r.position.x=1.25;r.scale.multiplyScalar(1.3);});splash.position.x=1.25;}
  const canopy=umbrella.children.filter(c=>c.geometry?.type==='ExtrudeGeometry');
  update=(t,still)=>{
   const p=still?.7:smooth(t/3);
   if(phase===0){pose('reach',t,still);umbrella.scale.setScalar(lerp(.35,.66,p));umbrella.rotation.z=lerp(.6,-.1,p);}
   if(phase===1){pose('walk',t,still);princess.position.x+=still?0:Math.sin(t*.6)*.22;umbrella.rotation.z=still?-.05:Math.sin(t*1.5)*.07;}
   if(phase===2){pose('bend',t,still);princess.position.x=.05;princess.position.y-=.2;ripples.forEach((r,i)=>r.scale.setScalar(1+((still?.4:t*.3+i*.3)%1)*.8));}
   if(phase===3){pose('hold',t,still);const hop=still?.2:Math.max(0,Math.sin(t*2))*.42;princess.position.y+=hop;princess.position.x=.6;splash.position.y=.35+hop*.8;splash.scale.setScalar(still?1.2:1+Math.max(0,Math.sin(t*2))*.6);}
   if(phase===4){pose('look',t,still);canopy.forEach(c=>c.scale.x=lerp(1,.22,p));umbrella.rotation.z=.28;}
   if(phase===5){pose('sit',t,still);princess.position.x=-.3;umbrella.rotation.z=.35+(still?0:Math.sin(t*.7)*.04);}
  };
 }
 if(id==='picnic'){
  const {table,bowl,cake,oven,cup,box,recipe}=n;table.position.x=1.2;table.scale.setScalar(1.12);princess.position.x=-.5;
  castle.visible=false;backdropWindow(-1.55,-1.1);
  if(phase===2){princess.position.x=-.6;oven.position.x=1.3;large(oven,1.35);cake.position.x=1.3;}
  if(phase===3||phase===4){cake.position.set(1.4,1.26,1.35);large(cake,1.3);}
  if(phase===5){box.position.set(1.25,.35,1.3);large(box,1.4);}
  const ingredients=extra(1.25,1.25);ingredients.visible=phase===0;
  for(const x of [-.3,.15]){const egg=mesh(new THREE.SphereGeometry(.13,12,10),colors.ivory,ingredients,x,1.2,.19);egg.scale.y=1.25;}
  const fork=extra(.95,1.52);fork.visible=phase===4;cut(rectShape(.04,.5,.008),colors.gold,fork,0,1.25,.1,.02);for(let i=0;i<3;i++)cut(rectShape(.025,.17,.005),colors.gold,fork,-.05+i*.05,1.73,.1,.015);
  update=(t,still)=>{
   if(phase===0){pose('look',t,still);limbs.left.rotation.z=-.4;recipe.rotation.z=.08;}
   if(phase===1){pose('stir',t,still);n.flour.forEach((f,i)=>{f.position.y=.9+(still?.15:Math.abs(Math.sin(t*2+i))*.48);f.position.x+=still?0:Math.sin(t+i)*.12;});}
   if(phase===2){pose('sit',t,still);limbs.head.rotation.z=still?-.05:Math.sin(t*.7)*.08;}
   if(phase===3){pose('reach',t,still);limbs.right.rotation.z=1.1+(still?0:Math.sin(t*1.3)*.22);cake.children.filter(o=>o.geometry?.type==='SphereGeometry').forEach((b,i)=>b.position.y=.54+(still?0:Math.max(0,1-(t-i*.6)/2)*.7));}
   if(phase===4){pose('hold',t,still);limbs.right.rotation.z=.9+(still?0:Math.sin(t*1.5)*.15);fork.rotation.z=still?-.2:-.2+Math.sin(t*1.5)*.25;}
   if(phase===5){pose('sit',t,still);const lid=box.children[1];lid.rotation.x=lerp(-.65,0,still?1:smooth(t/3));limbs.right.rotation.z=.65;}
  };
 }
 if(id==='garden'){
  const {pot,blossom,petals,can,sign}=n;pot.position.x=1.25;pot.scale.setScalar(1.3);princess.position.x=-.5;can.position.x=.1;sign.position.x=2.2;
  const seed=extra(.65,1.2);seed.visible=phase===0;mesh(new THREE.SphereGeometry(.07,10,8),colors.gold,seed,0,1.7,.1);
  if(phase===3||phase===6)pencilInHand();
  update=(t,still)=>{
   if(phase===0){pose('reach',t,still);seed.position.x=lerp(.3,1.25,still?1:smooth(t/3));seed.position.y=lerp(.35,-.6,still?1:smooth(t/3));}
   if(phase===1||phase===6){pose('hold',t,still);can.rotation.z=-.3+(still?0:Math.sin(t*.9)*.06);}
   if(phase===2){pose('bend',t,still);princess.position.y-=.2;blossom.scale.setScalar(lerp(.12,.4,still?.7:smooth(t/4)));}
   if(phase===3){pose('sit',t,still);limbs.right.rotation.z=.8+(still?0:Math.sin(t*2)*.16);}
   if(phase===4){pose('reach',t,still);princess.position.x=-.2;limbs.left.rotation.z=-1.2;blossom.rotation.z=still?-.07:Math.sin(t*2)*.14;}
   if(phase===5){pose('bend',t,still);petals.scale.setScalar(lerp(.18,.62,still?.7:smooth(t/5)));}
   if(phase===6){limbs.head.rotation.z=.08;petals.scale.setScalar(.95+(still?0:Math.sin(t*.65)*.05));}
  };
 }
 if(id==='paper-plane'){
  const {plane,desk,note,wing,ribbon}=n;princess.position.x=-.45;desk.position.x=1.2;large(plane,1.45);
  if(phase===1)pencilInHand();
  if(phase===2){plane.position.set(1.1,1.8,.9);desk.visible=true;}
  if(phase===3)plane.position.set(1.25,.4,1.3);
  if(phase===5){plane.position.x=2.1;princess.position.x=.5;}
  if(phase===6){backdropWindow(1,-.6);plane.position.set(1.6,1.35,.45);}
  const pieces=wing.children.filter(c=>c.geometry?.type==='ExtrudeGeometry');
  update=(t,still)=>{
   if(phase===0){pose('look',t,still);limbs.head.rotation.z=-.18+(still?0:Math.sin(t*.8)*.035);}
   if(phase===1){pose('stir',t,still);limbs.right.rotation.z=.8+(still?0:Math.sin(t*2.8)*.14);note.rotation.z=-.07;}
   if(phase===2){pose('hold',t,still);const fold=lerp(-1.05,0,still?.8:smooth(t/4));pieces.forEach((p,i)=>p.rotation.y=fold*(i%2?1:-1));}
   if(phase===3){pose('bend',t,still);princess.position.y-=.28;plane.position.y+=still?.25:lerp(0,.65,smooth(t/3));}
   if(phase===4){pose('reach',t,still);const fly=still?.6:(t%7)/7;plane.position.set(lerp(.65,2.9,smooth(fly)),2.1+Math.sin(fly*Math.PI)*.8,1.3-fly*.5);plane.rotation.z=-.15+Math.sin(fly*Math.PI*2)*.3;}
   if(phase===5){pose('reach',t,still);limbs.right.rotation.z=1.45;ribbon.rotation.z=still?.08:Math.sin(t*1.4)*.16;}
   if(phase===6){pose('sleep',t,still);plane.rotation.z=.03;}
  };
 }
 if(id==='little-joys'){
  const {jar,lid,joyLeaf,slips,falling,caught,mill,rotor,bread}=n;
  princess.position.x=[-.6,-.2,-.35,-.35,-.25,-.3,-.35][phase];
  if(phase===0){jar.position.set(-1.45,1.2,-.65);jar.scale.setScalar(.65);}
  if(phase===1){falling.position.x=.9;falling.scale.setScalar(1.2);}
  if(phase===2){mill.position.set(1.3,.35,.3);mill.scale.setScalar(1.35);}
  if(phase===3){bread.position.set(.9,.85,.95);bread.scale.setScalar(1.25);}
  if(phase>=5){jar.position.set(1.35,.35,1.2);jar.scale.setScalar(1.35);}
  const twig=extra(1.1,.42);twig.visible=phase===2;line([[.7,2.5,.12],[.3,2.12,.12],[0,2.6,.12]],colors.ink,twig,.025);
  update=(t,still)=>{
   if(phase===0){pose('walk',t,still);princess.position.x+=lerp(-.5,.5,still?.5:smooth(t/4));}
   if(phase===1){pose('reach',t,still);const fall=still?.85:smooth(Math.min(t,4)/4);caught.position.y=lerp(2.8,1.65,fall);caught.position.x=lerp(.75,0,fall);caught.rotation.z=still?.18:Math.sin(t*1.4)*.4*(1-fall);}
   if(phase===2){pose('reach',t,still);twig.rotation.z=lerp(0,-.9,still?1:smooth(t/2));twig.position.y-=lerp(0,.35,still?1:smooth(t/2));rotor.rotation.z=still?-.65:-Math.max(0,t-1.5)*2.6;}
   if(phase===3){pose('hold',t,still);bread.position.y+=still?.1:Math.sin(t*1.3)*.12;limbs.head.rotation.z=-.13;}
   if(phase===4){pose('sit',t,still);princess.position.x=.75;princess.position.y+=.25;limbs.right.rotation.z=.25;}
   if(phase===5){pose('reach',t,still);const p=still?1:smooth(t/3.5);joyLeaf.position.y=lerp(1.8,.25,p);slips.forEach((s,i)=>s.position.y=lerp(2+i*.25,i===0?.55:.8,still?1:smooth((t-i*.7)/4)));}
   if(phase===6){pose('sleep',t,still);lid.position.y+=lerp(.7,0,still?1:smooth(t/2.5));lid.rotation.z=lerp(.25,0,still?1:smooth(t/2.5));}
  };
 }
 return{name:sceneName,update(t,still,calm){
  Object.entries(limbs).forEach(([key,node])=>node.position.copy(restLimbs[key]));
  update(still?2.5:t,still);
  if(calm){limbs.head.rotation.z+=.05;}
 }};
}
