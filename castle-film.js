const chapters = [
  {
    "name": "雨天初见",
    "t": 0.0,
    "end": 52.25
  },
  {
    "name": "给苏苏送零食",
    "t": 52.25,
    "end": 135.25
  },
  {
    "name": "书和游戏机",
    "t": 135.25,
    "end": 226.667
  },
  {
    "name": "顺路一起走",
    "t": 226.667,
    "end": 290.292
  },
  {
    "name": "泡桐花落在她发间",
    "t": 290.292,
    "end": 352.917
  },
  {
    "name": "你留着吧，送你了",
    "t": 352.917,
    "end": 405.125
  },
  {
    "name": "找到玩伴",
    "t": 405.125,
    "end": 490.875
  },
  {
    "name": "周末的约定",
    "t": 490.875,
    "end": 550.5
  },
  {
    "name": "她开始来找我",
    "t": 550.5,
    "end": 600.292
  },
  {
    "name": "你也加班啊",
    "t": 600.292,
    "end": 658.5
  },
  {
    "name": "你有我没有",
    "t": 658.5,
    "end": 736.458
  },
  {
    "name": "我不是喝酒了吗",
    "t": 736.458,
    "end": 792.458
  },
  {
    "name": "夏天和生日蛋糕",
    "t": 792.458,
    "end": 843.5
  },
  {
    "name": "七点的烟花",
    "t": 843.5,
    "end": 892.083
  },
  {
    "name": "做我的女朋友吧",
    "t": 892.083,
    "end": 960.0
  },
  {
    "name": "晚安，迷糊宝宝",
    "t": 960.0,
    "end": 1016.375
  }
];

// Scoped to story 41. The existing audio element owns time, play mode and history.
export function mountFilm({player,audio,reader,position,duration,seekTo,play,togglePlay,refreshReader,setReading,notify}) {
  const get = id=>document.getElementById(id);
  const visual=player.querySelector('.player-visual'), head=player.querySelector('.head-title');
  const title=head.textContent, rail=get('player-seek'), controls=player.querySelector('.reader-controls');
  const modes=controls.querySelector('.reading-modes');
  const pad=n=>String(n).padStart(2,'0');
  const clock=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60));
  const cut=t=>{
    for(let i=chapters.length-1;i>0;i--)if(chapters[i].t<=t+.00001)return i;
    return 0;
  };
  const clamp=t=>Math.min(duration(),Math.max(0,t));
  visual.insertAdjacentHTML('beforeend',`
    <section class="film-only theater">
      <div class="screen" id="film-screen" tabindex="0" role="button" aria-label="点按播放或暂停，左右拖动微调，暂停后左右键逐帧查看">
        <video id="film-movie" muted playsinline webkit-playsinline="true" x5-video-player-type="h5-page" disablepictureinpicture disableremoteplayback preload="none" aria-hidden="true"></video>
        <canvas id="film-proxy" width="180" height="102" hidden></canvas>
        <img id="film-cover" alt="" hidden>
        <span id="film-start" hidden><svg viewBox="0 0 24 24"><path d="M7 4L20 12 7 20Z" fill="currentColor"/></svg></span>
        <output id="film-stamp" hidden></output>
      </div>
      <div class="scene-info">
        <button type="button" id="film-jump" title="查看当前章节"><span id="film-n"></span><span id="film-name"></span><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>
        <span class="film-hint"><svg viewBox="0 0 24 24"><path d="M2 12h20M6 8l-4 4 4 4M18 8l4 4-4 4"/></svg>拖动画面微调</span>
      </div>
    </section>`);
  modes.querySelector('[data-reading="immersive"]').insertAdjacentHTML('afterend','<button type="button" class="film-only" id="film-tab">章节</button>');
  reader.insertAdjacentHTML('afterend','<nav class="film-only" id="film-parts" aria-label="章节目录"></nav>');
  controls.insertAdjacentHTML('beforeend','<span class="film-only" id="film-count">'+chapters.length+' 章</span>');
  rail.insertAdjacentHTML('afterend','<div class="film-only" id="film-ticks"></div><div class="film-only" id="film-tip" hidden><canvas width="180" height="102"></canvas><span></span></div>');
  const screen=get('film-screen'), video=get('film-movie'), preview=get('film-proxy'), cover=get('film-cover');
  const stamp=get('film-stamp'),tab=get('film-tab'),list=get('film-parts'),tip=get('film-tip'),start=get('film-start');
  const poster=tip.querySelector('canvas'),label=tip.querySelector('span');
  const rows=[], maps=new Map(), overview=new Image(), total=chapters[chapters.length-1].end;
  const base='assets/susu-film/';
  const content=player.querySelector('.player-content');
  const viewport=window.visualViewport;
  const sheets=['speed-sheet','volume-sheet','mode-sheet'].map(get);
  let active=false, index=-1, broken=false, dragging=null, changeFrame=0, settle=0;
  const visible=()=>active && player.open && !document.hidden && !broken && screen.offsetWidth>0;
  // A WebView can resize its visible area independently of the layout viewport.
  // Reserve the actual header, controls and safe-area padding before sizing the frame.
  function layout(){
    if(!active||!player.open)return;
    const top=Math.max(0,Math.round(viewport?.offsetTop||0));
    const h=Math.max(1,Math.floor(Math.min(innerHeight-top,viewport?.height||innerHeight)));
    const handset=innerWidth<900 || (innerWidth<1100 && h<=560);
    const side=innerWidth>=470 && (h<=535 || !handset);
    player.classList.toggle('film-handset',handset);
    player.classList.toggle('film-side',side);
    player.classList.toggle('film-tight',h<=635);
    player.classList.toggle('film-low',h<=510);
    player.style.setProperty('--film-top',top+'px');
    player.style.setProperty('--film-height',h+'px');
    if(handset){
      const style=getComputedStyle(player);
      const bottomGap=Math.max(18,parseFloat(style.paddingBottom)+6);
      const topGap=Math.max(12,parseFloat(style.paddingTop)+4);
      for(const sheet of sheets){
        sheet.style.setProperty('--film-sheet-anchor',top+h-bottomGap+'px');
        sheet.style.setProperty('--film-sheet-limit',Math.max(0,h-topGap-bottomGap)+'px');
      }
    }
    const info=visual.querySelector('.scene-info');
    const outer=el=>{
      const style=getComputedStyle(el);
      return el.offsetHeight+parseFloat(style.marginTop)+parseFloat(style.marginBottom);
    };
    const room=content.clientHeight-outer(info)-(side?0:outer(controls)+(h<=510?84:112));
    const width=Math.max(0,Math.floor((room-2)*30/17));
    player.style.setProperty('--film-width',width+'px');
    player.classList.toggle('film-tiny',room<62);
  }
  let resizeFrame=0;
  function resize(){
    if(!active||!player.open||resizeFrame)return;
    resizeFrame=requestAnimationFrame(()=>{
      resizeFrame=0;
      if(!active||!player.open)return;
      layout();reveal();sync();
    });
  }
  for(const target of [window,viewport])target?.addEventListener('resize',resize,{passive:true});
  viewport?.addEventListener('scroll',resize,{passive:true});
  new ResizeObserver(resize).observe(content);
  // The small overview is usable before the local, one-second tiles arrive.
  // Limit decoded tile memory and fetch only the part currently being browsed.
  function ensureMap(n){
    if(maps.has(n))return maps.get(n);
    const img=new Image();
    img.decoding='async';img.fetchPriority='low';
    img.src=base+'map-'+pad(n)+'.jpg';
    maps.set(n,img);
    if(maps.size>3)maps.delete(maps.keys().next().value);
    return img;
  }
  const thumb=(c,t)=>{
    const second=Math.max(0,Math.min(Math.floor(total),Math.round(t)));
    const n=Math.floor(second/120);
    const detail=maps.get(n);
    const img=detail?.naturalWidth?detail:overview;
    if(!img?.naturalWidth)return false;
    const tile=img===overview?Math.round(second/5):second%120;
    const key=(img===overview?'overview':'frame')+second;
    if(c.dataset.frame!==key){
      const w=img.naturalWidth/12,h=img.naturalHeight/(img===overview?17:10);
      c.getContext('2d',{alpha:false}).drawImage(img,tile%12*w,Math.floor(tile/12)*h,w,h,0,0,c.width,c.height);
      c.dataset.frame=key;
    }
    return true;
  };
  function preload(){
    if(video.hasAttribute('src'))return;
    cover.src=base+'cover.jpg';video.poster=cover.src;
    video.muted=true;video.defaultMuted=true;video.playsInline=true;
    video.preload='metadata';video.src=base+'scene.mp4';video.load();
    overview.decoding='async';overview.fetchPriority='low';overview.src=base+'overview.jpg';
    rows.forEach((r,i)=>{
      const img=r.querySelector('img');
      img.loading='lazy';img.src=base+'part-'+pad(i)+'.jpg';
    });
  }
  function reveal(force=false){
    const b=rows[index];if(!b||!list.clientHeight)return;
    const y=b.offsetTop-list.scrollTop;
    if(force||y<0||y+b.offsetHeight>list.clientHeight)
      list.scrollTop=Math.max(0,b.offsetTop-(list.clientHeight-b.offsetHeight)*.4);
  }
  function showList(on){
    player.classList.toggle('film-list',on);
    tab.setAttribute('aria-pressed',String(on));
    modes.querySelectorAll('button[data-reading]').forEach(b=>b.setAttribute('aria-pressed',String(!on&&b.dataset.reading===player.dataset.reading)));
    if(active)layout();
    if(on)reveal(true); else if(active)requestAnimationFrame(()=>refreshReader(position(),true));
  }
  chapters.forEach(({name,t},i)=>{
    const b=document.createElement('button');
    b.type='button';
    b.innerHTML='<span class="part-picture"><img alt=""><span>'+pad(i+1)+'</span></span><strong></strong><time>'+clock(t)+'</time>';
    b.querySelector('strong').textContent=name;
    b.setAttribute('aria-label','第'+(i+1)+'章 '+name+' '+clock(t));
    b.addEventListener('click',()=>{if(!dragging){seekTo(t);play()}});
    list.append(b);rows.push(b);
    if(i){const tick=document.createElement('i');tick.style.left=t/total*100+'%';get('film-ticks').append(tick)}
  });
  tab.addEventListener('click',()=>showList(true));
  get('film-jump').addEventListener('click',()=>showList(true));
  modes.querySelectorAll('[data-reading]').forEach(b=>b.addEventListener('click',()=>showList(false)));
  function display(t,manual=false){
    if(!active)return;
    const idx=cut(t);
    if(idx!==index){
      rows[index]?.removeAttribute('aria-current');
      index=idx;rows[index].setAttribute('aria-current','true');
      get('film-n').textContent=pad(index+1);
      get('film-name').textContent=chapters[index].name;
      if(!manual)reveal();
    }
    if(manual){
      rail.value=t;rail.style.setProperty('--progress',t/duration()*100+'%');
      rail.setAttribute('aria-valuetext',clock(t)+' '+chapters[index].name);
      get('player-elapsed').textContent=clock(t);
      stamp.textContent=clock(t)+'.'+Math.floor(t*10+1e-6)%10+'  ·  '+chapters[index].name;
    }
  }
  function defaultView(){
    if(active && player.open)setReading('immersive');
    showList(false);
  }
  function setTrack(track){
    if(dragging)endDrag(null,true,false);
    active=track.id==='susu-petal-earrings';index=-1;
    rows.forEach(b=>b.removeAttribute('aria-current'));
    player.classList.toggle('has-film',active);defaultView();
    head.textContent=active?track.title:title;rail.step=active?'.05':'.1';
    if(active){audio.preload='metadata';display(position());resize()}
    else {audio.preload='none';video.pause()}
    requestAnimationFrame(sync);
  }
  function seekPicture(t,enableProxy=true){
    const latest=clamp(t);
    const diff=Math.abs(video.currentTime-latest);
    // Long-distance scrubs use a cached contact sheet. Decode the final full-size
    // frame only when the pointer slows or lifts, never queue stale seeks.
    clearTimeout(settle);
    if(enableProxy && diff>.6 && thumb(preview,latest)){
      preview.hidden=false;
      if(dragging?.kind==='bar'){
        settle=setTimeout(()=>{if(dragging&&visible())seekPicture(dragging.target,false)},55);
        return;
      }
    }
    if(video.readyState===0 || video.seeking)return;
    if(diff>.002)video.currentTime=latest;
    else preview.hidden=true;
  }
  function follow(){
    if(!visible()||dragging||audio.paused||audio.seeking||audio.readyState<2||video.seeking||video.readyState<1)return;
    if(video.playbackRate!==audio.playbackRate)video.playbackRate=audio.playbackRate;
    if(video.paused)video.play().catch(()=>{});
  }
  function sync(){
    if(!visible()){video.pause();return}
    preload();
    if(dragging)return;
    const t=position(), paused=audio.paused||audio.ended;
    if(!paused)ensureMap(Math.floor(t/120));
    display(t);
    cover.hidden=!(t<.01&&paused);start.hidden=cover.hidden;
    if(paused||audio.seeking||audio.readyState<2)video.pause();
    if(!video.readyState || video.seeking)return;
    const diff=t-video.currentTime;
    if(Math.abs(diff)>((paused||audio.seeking) ? .024 : .28)){
      seekPicture(t);return;
    }
    preview.hidden=true; follow();
    // Small hardware-clock differences should never cause a visible seek.
    if(!paused&&!video.paused && Math.abs(diff)>.025)video.playbackRate=audio.playbackRate*(diff>0?1.035:.965);
  }
  video.addEventListener('loadedmetadata',()=>{if(visible())seekPicture(dragging?.target??position())});
  video.addEventListener('seeked',()=>{
    if(!visible())return;
    const t=dragging?.target??position();
    if(Math.abs(t-video.currentTime)>((dragging||audio.paused) ? .016 : .35)){
      seekPicture(t);return;
    }
    preview.hidden=true;
    if(!dragging)follow();
  });
  video.addEventListener('canplay',()=>{if(!dragging)sync()});
  video.addEventListener('error',()=>{
    broken=true;player.classList.add('film-failed');
    if(active)notify('未找到动画，仍可听原声和点选章节。');
  });
  for(const ev of ['play','pause','seeking','seeked','playing','ratechange','loadedmetadata','timeupdate'])audio.addEventListener(ev,sync);
  audio.addEventListener('waiting',()=>video.pause());
  new MutationObserver(changes=>{
    if(active && player.open && changes.some(change=>change.attributeName==='open'))defaultView();
    resize();
    sync();
    if(active&&player.open)reveal();
  }).observe(player,{attributes:true,attributeFilter:['open','data-reading']});
  new ResizeObserver(sync).observe(screen);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',()=>video.pause());
  function progressAt(e,r){
    return clamp((e.clientX-r.left-8)/Math.max(1,r.width-16)*duration());
  }
  function hover(t,r){
    if(!thumb(poster,t))return;
    label.textContent=clock(t)+'  '+chapters[cut(t)].name;
    tip.hidden=false;
    const half=tip.offsetWidth/2;
    tip.style.left=Math.max(half,Math.min(r.width-half,8+(r.width-16)*t/duration()))+'px';
  }
  function paint(){
    changeFrame=0;
    if(!dragging||!dragging.moved)return;
    const t=dragging.target;
    tip.hidden=true;
    stamp.hidden=false;cover.hidden=true;start.hidden=true;
    seekPicture(t);display(t,true);
  }
  function moveDrag(e){
    if(!dragging||dragging.id!==e.pointerId)return;
    const d=dragging,dx=e.clientX-d.x;
    if(!d.moved){
      if(d.kind==='picture'&&Math.abs(dx)<4)return;
      d.moved=true;
      audio.pause();video.pause();player.classList.add('film-scrub');
    }
    const raw=d.kind==='bar'?progressAt(e,d.r):d.from+dx/d.r.width*18;
    d.target=clamp(Math.round(raw*20)/20);
    if(!changeFrame)changeFrame=requestAnimationFrame(paint);
  }
  function beginDrag(e,kind){
    if(!active||dragging||e.button!==0||!e.isPrimary)return;
    e.preventDefault();const el=e.currentTarget;
    el.focus({preventScroll:true});el.setPointerCapture(e.pointerId);
    const from=position();
    ensureMap(Math.floor(from/120));
    dragging={id:e.pointerId,el,kind,x:e.clientX,r:el.getBoundingClientRect(),from,target:from,moved:false,resume:!audio.paused};
    moveDrag(e);
  }
  function endDrag(e,cancel=false,resume=true){
    const d=dragging;if(!d||e&&d.id!==e.pointerId)return;
    if(!cancel&&e)moveDrag(e);
    cancelAnimationFrame(changeFrame);changeFrame=0;
    if(d.moved&&!cancel)paint();
    dragging=null;clearTimeout(settle);player.classList.remove('film-scrub');
    stamp.hidden=true;tip.hidden=true;
    if(d.el.hasPointerCapture(d.id))d.el.releasePointerCapture(d.id);
    if(!d.moved){if(!cancel)togglePlay();return}
    if(resume){
      seekTo(cancel?d.from:d.target);reveal();sync();
      if(d.resume)play();
    }
  }
  for(const [el,kind] of [[screen,'picture'],[rail,'bar']]){
    el.addEventListener('pointerdown',e=>beginDrag(e,kind));
    el.addEventListener('pointermove',e=>{
      if(!active)return;
      if(dragging)moveDrag(e);
      else if(kind==='bar'&&e.pointerType==='mouse'&&screen.offsetWidth){
        const r=rail.getBoundingClientRect();hover(progressAt(e,r),r);
      }
    });
    el.addEventListener('pointerup',e=>endDrag(e));
    for(const name of ['pointercancel','lostpointercapture'])el.addEventListener(name,e=>endDrag(e,true));
    el.addEventListener('pointerleave',()=>{if(!dragging)tip.hidden=true});
  }
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&dragging){e.preventDefault();endDrag(null,true)}
  });
  player.addEventListener('close',()=>{if(dragging)endDrag(null,true);video.pause();tip.hidden=true});
  screen.addEventListener('keydown',e=>{
    if(!active)return;
    if(e.key==='Enter'||e.key===' ')togglePlay();
    else if(['ArrowLeft','ArrowRight'].includes(e.key)){
      const dir=e.key==='ArrowLeft'?-1:1;
      seekTo(audio.paused?(Math.round(position()*20)+dir)/20:position()+dir*5);
    } else return;
    e.preventDefault();e.stopPropagation();
  });
  screen.addEventListener('click',e=>{if(e.detail===0)togglePlay()});
  function prime(){
    if(!visible())return;
    preload();
    if(video.paused)video.play().catch(()=>{});
  }
  return {setTrack,move(t){if(active&&!dragging)display(t)},sync,prime,isDragging:()=>Boolean(dragging?.moved)};
}
