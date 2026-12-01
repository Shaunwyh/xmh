import * as THREE from './vendor/three.module.js';

// Each page changes the princess's activity and the paper props around her.
export function createStoryScene(id,phase,api){
 const {g,princess,castle,popup,cut,shape,rectShape,mesh,paper,line,flatDisk,colors,addStar}=api;
 const group=(x=0,z=0)=>popup(g,x,z),props={};
 const sphere=(parent,r,x,y,z,mat)=>mesh(new THREE.SphereGeometry(r,12,8),mat,parent,x,y,z);
 const ring=(parent,r,x,y,z,mat)=>{const o=mesh(new THREE.TorusGeometry(r,.014,5,40),mat,parent,x,y,z);o.rotation.x=-Math.PI/2;return o;};
 function lantern(x,z,lit){
  const p=group(x,z);cut(rectShape(.34,.5,.05),lit?paper('#f3cf7f',{emissive:'#e4b451',emissiveIntensity:.35}):colors.ivory,p,0,.25,0,.04);
  for(const side of [-1,1])cut(rectShape(.025,.5,.005),colors.gold,p,side*.16,.25,.06,.01);
  cut(rectShape(.42,.05,.015),colors.gold,p,0,.21,.04);cut(rectShape(.42,.06,.015),colors.gold,p,0,.73,.04);
  line([[-.13,.8,.02],[-.13,1,.02],[.13,1,.02],[.13,.8,.02]],colors.gold,p,.012);return p;
 }
 if(id==='starlight'){
  princess.position.set([1,1.65,1.25,.9,1.1,.75,.85][phase],.35,[.55,.72,.75,.65,.6,.55,.65][phase]);
  const star=addStar(group(phase===0?-1.4:phase===1?2.5:phase===2?1.95:phase>=5?-.25:1.8,.38),0,phase===0?2.5:phase<3?1.1:phase===3?1.66:phase===4?1:3.15,.08,.21);
  star.parent.visible=phase!==6;
  const lamp=lantern(phase===0?2.25:phase<3?1.35:phase===3?1.8:phase===4?1.8:-1.1,phase>=5?-.1:.9,phase===4);
  if(phase===0)lamp.scale.setScalar(.65);
  if(phase===5){lamp.position.y=1.65;lamp.scale.setScalar(.7);}
  if(phase===6){lamp.scale.setScalar(.65);lamp.position.y=1.5;addStar(group(-1.55,-.8),0,3.1,.04,.16);}
  const grass=group(1.95,.95);grass.visible=phase===2;
  for(let k=0;k<7;k++)cut(shape([[0,0],[-.07,.75+k%3*.12],[.14,.38],[.21,0]]),k%2?colors.sage:colors.darkSage,grass,-.6+k*.2,0,.04+k*.01,.015);
  props.update=(t,still)=>{
   if(!still){
    if(phase===1){princess.position.x+=Math.sin(t*.65)*.1;princess.rotation.z+=Math.sin(t*2)*.035;}
    if(phase===2){princess.rotation.z-=.12;grass.rotation.z=Math.sin(t)*.07;}
    if(phase===3){princess.rotation.z-=.05;star.position.y=1.66+Math.sin(t*1.4)*.12;}
    if(phase===5){const rise=(t*.18)%1;star.position.y=2.1+rise*1.3;star.rotation.z=rise*.5;}
    else star.rotation.z=Math.sin(t*.9)*.15;
    lamp.rotation.z=Math.sin(t*.8)*.045;
   }
  };
  props.tap=(p,calm)=>{const b=Math.sin(p*Math.PI);star.scale.setScalar(1+b*(calm?.1:.35));lamp.rotation.z+=b*.18;};
 }
 if(id==='rain'){
  princess.position.set(phase===0?1:phase===2?1.05:phase===3?1.65:1.35,.35,.55);
  const umbrella=group(phase===0?2.4:phase===5?2.65:1.3,.65);
  const canopy=new THREE.Shape();canopy.moveTo(-1.1,2.68);canopy.quadraticCurveTo(-1,3.45,0,3.5);canopy.quadraticCurveTo(1,3.45,1.1,2.68);
  for(let i=0;i<4;i++){const right=1.1-i*.55;canopy.quadraticCurveTo(right-.275,2.87,right-.55,2.68);}canopy.closePath();
  cut(canopy,colors.pink,umbrella,0,0,0,.045);
  cut(shape([[0,3.5],[-.55,2.68],[0,2.82],[.55,2.68]]),colors.blush,umbrella,0,0,.055,.018);
  line([[0,3.55,.04],[0,1.1,.04],[-.1,.94,.04],[-.24,.98,.04],[-.25,1.12,.04]],colors.gold,umbrella,.022);
  for(const x of [-.55,.55])line([[0,3.5,.08],[x*.62,3.2,.08],[x,2.73,.08]],colors.ivory,umbrella,.009);
  if(phase===0||phase===5){umbrella.scale.setScalar(.48);umbrella.rotation.z=.35;}
  const rain=group(-.1,-1.0),rainMat=new THREE.MeshBasicMaterial({color:'#819888',transparent:true,opacity:.6,depthWrite:false});
  const drops=new THREE.InstancedMesh(new THREE.BoxGeometry(.018,.15,.012),rainMat,32);drops.castShadow=false;rain.add(drops);rain.visible=phase<5;
  const dummy=new THREE.Object3D(),puddle=flatDisk(.72,paper('#a7b5a0',{roughness:.45}),g,1.95,.39,1.4);puddle.rotation.x=-Math.PI/2;puddle.scale.y=.48;puddle.visible=phase>=2;
  const ripples=[];
  for(let i=0;i<3;i++){const r=ring(g,.3+i*.17,1.95,.41,1.4,colors.white);r.visible=phase>=2; ripples.push(r);}
  const prints=group(.7,1.8);prints.visible=phase>=3;
  for(let i=0;i<6;i++){const shoe=flatDisk(.045,colors.ink,prints,-.4+i*.32,.02,(i%2)*.2);shoe.rotation.x=-Math.PI/2;shoe.scale.y=1.9;}
  if(phase===5){const rainbow=group(.3,-1.6);['#bd8372','#ceab70','#b2b788','#93a390'].forEach((color,i)=>{const points=[];for(let k=0;k<=30;k++){const a=k/30*Math.PI;points.push([Math.cos(a)*(2.35-i*.13),1.55+Math.sin(a)*(1.5-i*.13),-.04-i*.01]);}line(points,paper(color),rainbow,.052);});}
  const splash=group(2,1.38);splash.visible=phase===3;
  for(let i=0;i<7;i++){const d=sphere(splash,.035,-.5+i*.15,.3+(i%3)*.15,.02,colors.sage);d.scale.y=1.8;}
  props.update=(t,still)=>{
   if(!still){
    if(phase===1)princess.rotation.z+=Math.sin(t*1.8)*.035;
    if(phase===2)princess.rotation.z-=.1;
    if(phase===3){const hop=Math.max(0,Math.sin(t*1.6));princess.position.y+=hop*.16;splash.position.y=.35+hop*.3;}
    umbrella.rotation.z+=(phase===4?.2:0)+Math.sin(t*.8)*.025;
    ripples.forEach((r,i)=>r.scale.setScalar(.88+Math.sin(t*1.4-i)*.12));
   }
   for(let i=0;i<32;i++){const travel=((still?.36:t*(phase===4?.2:.48))+i*.117)%1;dummy.position.set(-3.65+(i*1.618%7.2)-travel*.13,3.9-travel*2.4,-.23+(i%3)*.11);dummy.rotation.z=-.18;dummy.updateMatrix();drops.setMatrixAt(i,dummy.matrix);}drops.instanceMatrix.needsUpdate=true;
  };
  props.tap=(p,calm)=>{const b=Math.sin(p*Math.PI);umbrella.rotation.z+=b*(calm?.05:.15);ripples.forEach(r=>r.scale.setScalar(1+b*.5));};
 }
 if(id==='picnic'){
  princess.position.set(phase===2?2.05:.65,.35,.35);
  const table=group(1.5,1.2);cut(rectShape(2.2,.12,.035),colors.ink,table,0,.65,0,.06);cut(rectShape(1.98,.62,.03),colors.ivory,table,0,0,.035,.04);
  for(let i=0;i<8;i++)cut(rectShape(.1,.62,.005),i%2?colors.blush:colors.white,table,-.85+i*.24,0,.09,.008);
  cut(shape([[-1.12,.75],[1.12,.75],[1.15,.53],[.88,.45],[.6,.53],[.32,.45],[.04,.53],[-.24,.45],[-.52,.53],[-.8,.45],[-1.15,.53]]),colors.white,table,0,0,.12,.02);
  const bowl=new THREE.Group();bowl.position.set(-.15,.82,.06);table.add(bowl);bowl.visible=phase<2;
  cut(shape([[-.45,.28],[.45,.28],[.33,0],[-.33,0]]),colors.sage,bowl,0,0,.02,.04);
  line([[0,.21,.09],[.12,.64,.09]],colors.gold,bowl,.025);
  const sack=cut(rectShape(.3,.53,.02),colors.ivory,table,.7,.78,0);sack.visible=phase<2;
  const flour=[];for(let i=0;i<12;i++){const f=flatDisk(.02,colors.white,table,-.7+(i*.618)%1.5,.84+(i%4)*.1,.17);f.visible=phase===1;flour.push(f);}
  const cake=group(1.6,1.25);cake.position.y=1.17;cake.visible=phase>=2&&phase<5;
  cut(rectShape(.95,.38,.03),colors.peach,cake,0,0,.02,.18);cut(rectShape(.98,.09,.025),colors.white,cake,0,.13,.22,.025);cut(rectShape(1.02,.1,.03),colors.white,cake,0,.36,.15,.1);
  for(const x of [-.34,0,.28]){const berry=sphere(cake,.08,x,.54,.22,colors.pink);berry.scale.set(.8,1.15,.5);berry.visible=phase>=3;}
  const oven=group(.95,.48);oven.visible=phase===2;
  cut(rectShape(1.3,1.05,.08),colors.sage,oven,0,0,.05,.1);cut(rectShape(1.02,.65,.04),colors.ink,oven,0,.13,.18,.02);cut(rectShape(.83,.43,.03),colors.gold,oven,0,.24,.22,.01);line([[-.35,.9,.24],[.35,.9,.24]],colors.white,oven,.018);cake.scale.setScalar(phase===2?.6:1);if(phase===2)cake.position.set(.95,.62,.7);
  const cup=group(2.35,1.45);cup.visible=phase>=4;cut(rectShape(.28,.27,.04),colors.white,cup,0,.8,0,.05);line([[.12,1,.06],[.3,1.04,.06],[.3,.87,.06],[.12,.86,.06]],colors.gold,cup,.014);
  const steam=[];for(let i=0;i<3;i++){const p=line([[0,0,0],[.03,.1,0],[-.01,.22,0]],colors.ivory,cup,.008);p.position.set(-.08+i*.08,1.12,.04);steam.push(p);}
  const box=group(1.45,1.3);box.visible=phase===5;cut(rectShape(.94,.48,.03),colors.blush,box,0,.8,.05,.08);cut(shape([[-.54,1.28],[.54,1.28],[.44,1.65],[-.44,1.65]]),colors.white,box,0,0,.12,.025);
  const recipe=group(-.1,1.55);recipe.rotation.z=.12;cut(rectShape(.43,.58,.02),colors.white,recipe,0,.02,.05);for(let i=0;i<4;i++)line([[-.14,.15+i*.1,.1],[.14,.15+i*.1,.1]],colors.gold,recipe,.006);
  props.update=(t,still)=>{if(still)return;if(phase===1){bowl.rotation.z=Math.sin(t*2)*.09;princess.rotation.z+=Math.sin(t*2)*.035;flour.forEach((f,i)=>f.position.y=.88+Math.abs(Math.sin(t+i))*.2);}if(phase===2)princess.rotation.z+=Math.sin(t*.7)*.035;if(phase===3)cake.rotation.z=Math.sin(t*.65)*.035;if(phase>=4)steam.forEach((p,i)=>p.scale.y=.7+Math.sin(t+i)*.2);};
  props.tap=(p,calm)=>{const b=Math.sin(p*Math.PI);cake.position.y+=b*(calm?.03:.09);bowl.rotation.z+=b*.12;};
 }
 if(id==='garden'){
  princess.position.set(phase===4?.65:.3,.35,.6);
  const pot=group(1.7,1.1);cut(shape([[-.4,0],[.4,0],[.5,.58],[-.5,.58]]),colors.pink,pot,0,0,0,.06);cut(rectShape(1.04,.12,.03),colors.blush,pot,0,.51,.09,.06);
  const soil=flatDisk(.4,colors.ink,pot,0,.59,.01);soil.rotation.x=-Math.PI/2;soil.scale.y=.38;
  const blossom=new THREE.Group();blossom.position.y=.59;pot.add(blossom);blossom.visible=phase>=2;
  line([[0,0,0],[-.02,.55,0],[0,1.22,0]],colors.darkSage,blossom,.025);
  cut(shape([[0,.41],[-.45,.49],[-.39,.81],[-.03,.67]]),colors.sage,blossom,0,0,.02,.018);cut(shape([[0,.58],[.39,.7],[.47,.98],[.07,.87]]),colors.sage,blossom,0,0,.035,.018);
  const petals=new THREE.Group();petals.position.y=1.29;blossom.add(petals);
  for(let i=0;i<7;i++){const a=i/7*Math.PI*2,p=flatDisk(.2,i%2?colors.blush:colors.pink,petals,Math.cos(a)*.2,Math.sin(a)*.2,.05);p.scale.set(.83,1.1,1);p.rotation.z=a;}
  flatDisk(.15,colors.gold,petals,0,0,.09);petals.visible=phase>=5;petals.scale.setScalar(phase===6?1:.25);blossom.scale.setScalar(phase===2?.25:phase===3?.65:1);
  const can=group(.55,.95);cut(rectShape(.44,.33,.05),colors.sage,can,0,1.14,0,.06);cut(shape([[.19,1.24],[.5,1.48],[.55,1.42],[.25,1.13]]),colors.darkSage,can,0,0,.04,.018);line([[-.19,1.4,.05],[-.39,1.5,.05],[-.43,1.23,.05],[-.2,1.21,.05]],colors.darkSage,can,.022);can.visible=phase===1||phase===6;
  const droplets=[];for(let i=0;i<4;i++){const d=sphere(can,.025,.59+i*.06,1.4-i*.14,.1,colors.gold);d.castShadow=false;droplets.push(d);}
  if(phase===0){const seeds=group(.85,1.4);cut(rectShape(.34,.44,.02),colors.ivory,seeds,0,.15,.05,.02);sphere(seeds,.06,-.1,.2,.14,colors.gold);line([[-.1,.4,.08],[.1,.4,.08]],colors.sage,seeds,.009);}
  if(phase===3){const stool=group(.5,.75);cut(rectShape(.52,.08,.02),colors.blush,stool,0,.5,0,.04);for(const x of [-.18,.18])cut(rectShape(.05,.5,.01),colors.ink,stool,x,0,-.03,.03);}
  if(phase===4){const shelter=group(1.35,.03);for(const x of [-1.3,1.3])cut(rectShape(.06,2.9,.01),colors.gold,shelter,x,0,0,.03);cut(shape([[-1.5,2.65],[0,3.2],[1.5,2.65],[1.3,2.4],[0,2.93],[-1.3,2.4]]),colors.sage,shelter,0,0,.04,.025);princess.rotation.z=-.08;}
  const sign=group(2.6,1.4);cut(rectShape(.34,.36,.02),colors.ivory,sign,0,.34,.05,.02);cut(rectShape(.03,.4,.005),colors.gold,sign,0,0,0,.01);
  if(phase===6){for(let i=0;i<5;i++){const a=i/5*Math.PI*2;flatDisk(.035,colors.pink,sign,Math.cos(a)*.05,.51+Math.sin(a)*.05,.09);}flatDisk(.025,colors.gold,sign,0,.51,.1);}
  props.update=(t,still)=>{
   if(!still){if(phase===4)blossom.rotation.z=Math.sin(t*1.7)*.075;if(phase===5)petals.scale.setScalar(.25+(1-Math.cos(t*.7))*.15);if(phase===6){petals.scale.setScalar(.95+Math.sin(t*.6)*.05);petals.rotation.z=Math.sin(t*.6)*.045;}}
   if(phase===1||phase===6){can.rotation.z=-.16+(still?0:Math.sin(t*.7)*.03);droplets.forEach((d,i)=>{const fall=((still?.4:t*.7)+i*.24)%1;d.position.y=1.38-fall*.54;d.position.x=.58+fall*.32;});}
  };
  props.tap=(p,calm)=>{const b=Math.sin(p*Math.PI);blossom.rotation.z+=b*(calm?.03:.13);if(phase===6)petals.rotation.z+=b*.2;};
 }
 return props;
}
