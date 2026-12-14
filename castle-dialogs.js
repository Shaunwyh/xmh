// One page lock is shared by stacked native dialogs. Browser chrome is outside
// the page's control; keep a stable frame unless the visible viewport is smaller.
let snapshot=null;
const root=document.documentElement;
const viewport=window.visualViewport;
function updateVisibleBottom(){
 if(!snapshot)return;
 const bottom=viewport?.height>0 ? Math.min(innerHeight,viewport.height+viewport.offsetTop) : innerHeight;
 root.style.setProperty('--dialog-visible-bottom',`${Math.floor(bottom)}px`);
}
function frameHeight(){
 if(!CSS.supports('height','100svh'))return Math.round(innerHeight);
 const probe=document.createElement('div');probe.style.cssText='position:fixed;height:100svh;width:0;visibility:hidden;pointer-events:none';document.body.append(probe);
 const stableHeight=probe.getBoundingClientRect().height;probe.remove();return Math.round(Math.min(innerHeight,stableHeight));
}
function lockPage(){
 if(snapshot)return;
 snapshot={x:window.scrollX,y:window.scrollY,width:window.innerWidth,scrollBehavior:root.style.scrollBehavior};
 root.style.setProperty('--dialog-frame-height',`${frameHeight()}px`);
 updateVisibleBottom();
 root.style.setProperty('--dialog-page-top',`${-snapshot.y}px`);
 root.style.setProperty('--dialog-scrollbar-gap',`${Math.max(0,innerWidth-root.clientWidth)}px`);
 root.style.scrollBehavior='auto';root.classList.add('dialog-open');
}
function unlockPage(){
 if(!snapshot||document.querySelector('dialog[open]'))return;
 const saved=snapshot;snapshot=null;root.classList.remove('dialog-open');
 root.style.removeProperty('--dialog-page-top');root.style.removeProperty('--dialog-scrollbar-gap');root.style.removeProperty('--dialog-frame-height');
 root.style.removeProperty('--dialog-visible-bottom');
 window.scrollTo(saved.x,saved.y);requestAnimationFrame(()=>{if(!snapshot)root.style.scrollBehavior=saved.scrollBehavior;});
}
export function showDialog(dialog){
 if(dialog.open)return;
 lockPage();try{dialog.showModal();}catch(error){unlockPage();throw error;}
}
for(const dialog of document.querySelectorAll('dialog')){
 dialog.addEventListener('close',()=>queueMicrotask(unlockPage));
 // Prevent scroll chaining and elastic page movement at the edges on older iOS.
 let touch=null;
 dialog.addEventListener('touchstart',event=>{touch=event.touches.length===1?{x:event.touches[0].clientX,y:event.touches[0].clientY}:null;},{passive:true});
 dialog.addEventListener('touchmove',event=>{
  if(!touch||event.touches.length!==1)return;
  const point=event.touches[0],dy=point.clientY-touch.y,dx=point.clientX-touch.x;touch={x:point.clientX,y:point.clientY};
  if(Math.abs(dx)>Math.abs(dy)||event.target.closest('input,textarea,[contenteditable="true"]'))return;
  for(let el=event.target;el&&dialog.contains(el);el=el.parentElement){
   if(el.scrollHeight>el.clientHeight+1&&/(auto|scroll)/.test(getComputedStyle(el).overflowY)){
    if(dy>0&&el.scrollTop>1||dy<0&&el.scrollTop+el.clientHeight<el.scrollHeight-1)return;
   }
  }
  if(event.cancelable)event.preventDefault();
 },{passive:false});
 dialog.addEventListener('touchend',()=>touch=null,{passive:true});dialog.addEventListener('touchcancel',()=>touch=null,{passive:true});
}
// Keep the stable frame across toolbar changes and recompute it on rotation.
window.addEventListener('resize',()=>{
 if(!snapshot)return;
 if(Math.abs(innerWidth-snapshot.width)>=2){
  snapshot.width=innerWidth;
  root.style.setProperty('--dialog-frame-height',`${frameHeight()}px`);
 }
 updateVisibleBottom();
},{passive:true});
viewport?.addEventListener('resize',updateVisibleBottom,{passive:true});
viewport?.addEventListener('scroll',updateVisibleBottom,{passive:true});
