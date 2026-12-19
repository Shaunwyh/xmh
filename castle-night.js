const game=document.createElement('section');

const icon=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
const crown=icon('M3 6l4.5 4L12 3l4.5 7L21 6l-2 12H5zM6 21h12');
const chapters=[
 ['迷湖公主，晚安','给迷湖公主的睡帽别上星星'],['城堡圣诞夜','把小松果变成圣诞树'],['跨年零点钟','敲响新年的第一声钟']
];
const receiptIds=['moon','christmas','midnight'];
const giftIcon=icon('M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C2 9 5 1 9 4l3 5c10 0 7-8 3-5z');
const heartIcon=icon('M12 21 3 12C-3 4 7 0 12 7 17 0 27 4 21 12Z');
const badge=()=>giftIcon+'藏有礼物';
// Only the site owner enables an occasion here, independently of story releases.
// Use a fresh id per occasion. Optional startsAt / endsAt are ISO dates with +08:00.
// Optional gifts (names) and message narrow the choices and change the reveal.
const giftEvent=null;
const giftStart=giftEvent?.startsAt?Date.parse(giftEvent.startsAt):-Infinity;
const giftEnd=giftEvent?.endsAt?Date.parse(giftEvent.endsAt):Infinity;
const claimedKey=giftEvent?.id?'xmh-gift-sent-v1:'+giftEvent.id:null;
let sentHere=false;
function giftAvailable(now=Date.now()){
 if(!claimedKey||sentHere||!(giftStart<=now&&now<giftEnd))return false;
 try{return localStorage.getItem(claimedKey)!=='1'}catch{return true}
}
const covers=chapters.map((_,i)=>'assets/night/chapter-'+(i+1)+'.webp?v=9');
const slots=document.getElementById('castle-adventure');
// One story at a time. These are one-off releases at midnight in China.
const releaseDates=[
 Date.parse('2026-12-24T00:00:00+08:00'),
 Date.parse('2026-12-31T00:00:00+08:00')
];
function storyAt(now){
 return now<releaseDates[0]?0:now<releaseDates[1]?1:2
}
let chapter=storyAt(Date.now());

game.className='night-game';

game.innerHTML=`<div class="night-inner"><div class="night-art">
<canvas class="night-sky" aria-hidden="true"></canvas><canvas class="night-stage" tabindex="0" role="button" aria-describedby="night-task" aria-label="城堡故事，回车或空格完成当前互动"></canvas><canvas class="night-overlay" aria-hidden="true"></canvas>
<header class="night-top"><span class="night-label">${crown}<span>迷湖公主</span></span><button class="night-history" hidden type="button" aria-controls="night-letter" aria-haspopup="dialog"><span>${heartIcon}我的心愿</span></button>
</header>
<div class="night-heading"><h2 class="night-title"></h2></div>
<div class="night-surprise" hidden></div></div>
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

const canvas=$('stage'),shell=$('row');
let state,season,sceneLoad,stepTimer;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
async function displayScene(){
 const bedtime=chapter===0;
 for(const item of game.querySelectorAll('canvas'))item.hidden=bedtime;
 $('lullaby').hidden=!bedtime;
 if(bedtime){
  game.classList.remove('night-still');
  game.style.setProperty('--night-deep','#182242');
  game.style.removeProperty('--cover');
  for(const star of stars){star.classList.remove('collected');star.disabled=false}
  delete game.dataset.blanket;
  return;
 }
 game.style.setProperty('--cover','url("'+covers[chapter]+'")');
 if(!season){
  game.classList.add('night-still');
  game.setAttribute('aria-busy','true');
  try{
   sceneLoad ||= import('./castle-season.js?v=moon-1').then(m=>m.createScene(game));
   season=await sceneLoad;
  }catch{
   // Keep the still, the steps and the gift flow available on slow devices.
   return;
  }finally{game.removeAttribute('aria-busy')}
 }
 if(chapter)season.enter(chapter,state);
}
const stories=[
 [
  ['公主说：“再摘三颗星星，我就睡。”','摘一颗星星',.48],
  ['第一颗，别在公主的睡帽上。','再摘一颗',.48],
  ['“我才没困呢……哈——欠！”','摘下最后一颗',.55],
  ['给迷湖公主盖哪条云被子？','草莓云|牛奶云',.76],
  ['“再说一句晚安，我就闭眼。”','熄灯，说晚安',1.05]
 ],
 [
  ['雪落在了城堡的窗台上。','摇响雪铃',.43],
  ['咦，变成松果了！捧点雪试试。','捧一捧雪',.83],
  ['长成小树啦，系一圈丝带。','莓果红|香槟金|冰湖蓝',.57],
  ['树枝上挂哪一种彩球？','珍珠白|苹果红|薄荷绿',.59],
  ['再挂几根拐杖糖。','挂上糖果',.58],
  ['迷湖公主想给小树点灯。','暖黄灯|彩色灯',.71],
  ['树顶还空着，摘颗星星吧。','把星星挂上去',.91],
  ['树顶的星星亮了，雪地也亮了。','轻轻拂过雪地',1.12]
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
const ordinaryEndings=[
 '晚安，迷湖公主。今晚换我守着你。',
 '雪还在下，小树陪城堡亮了一整夜。',
 '新年的第一朵烟花，我们一起看啦。'
];
function updateGift(active){
 state.gift=active;
 const hint=$('surprise');
 hint.hidden=!active;
 hint.innerHTML=active?badge():'';
}
function updateHistory(){
 $('history').hidden=records().length===0;
}
function startStory(){
 forgetNote();chapter=storyAt(Date.now());
 state={score:0,won:false,last:-12,until:0,starts:[],picks:[],flares:[],plan:stories[chapter]};
 updateGift(giftAvailable());
 updateHistory();
 $('label span').textContent=chapter?'迷湖公主':'蛋糕城堡';
 $('title').textContent=chapters[chapter][0];
 game.dataset.chapter=chapter+1;game.setAttribute('aria-label',chapters[chapter][0]);
 game.classList.remove('won');
 const bar=$('steps');
 bar.setAttribute('aria-label','故事进度');bar.setAttribute('aria-valuemax',state.plan.length);
 bar.innerHTML='<i></i>'.repeat(state.plan.length);

 clearTimeout(stepTimer);
 displayScene();describe()
}
// An open game keeps its own ending and gift receipt across midnight.
let releaseTimer;
function refreshSeason(event){
 clearTimeout(releaseTimer);
 if(document.hidden)return;
 const now=Date.now(),today=storyAt(now);
 const idle=state.score===0||(state.won&&event?.type!=='close');
 if(chapter!==today&&!letter.open&&!pending&&idle)startStory();
 updateHistory();
 // Never reset the current scene or interrupt an open wish at a time boundary.
 const active=giftAvailable(now);
 if(!letter.open&&!pending&&!state.won&&state.gift!==active){
  updateGift(active);
  if(!state.until)describe()
 }
 const next=Math.min(...[releaseDates[today],giftStart,giftEnd].filter(t=>t>now));
 if(Number.isFinite(next))releaseTimer=setTimeout(refreshSeason,Math.min(next-now,86400000))
}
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
 if(!chapter){
  const lamp=bedtimeArtPanel.querySelector('.moon-lamp');
  lamp.disabled=score!==4;
  lamp.setAttribute('aria-hidden',String(lamp.disabled));
 }
 canvas.setAttribute('aria-label',msg);game.dataset.step=score;game.dataset.motion='idle'
}
function finish(text,showReceipt=false){
 state.ready=false;state.won=true;game.classList.add('won');if(chapter)season?.celebrate();
 if(showReceipt){setButtons(text,['再玩一次','查看心愿'],'finish');return}
 if(!chapter){
  setButtons(text,['听睡前故事'],'sleep');
  shell.firstChild.onclick=()=>window.dispatchEvent(new Event('castle-play-request'));
  return
 }
 else setButtons(text,['再玩一次'],'catch')
}
function describe(){
 const s=state,n=s.score;
 if(n===s.plan.length){
  if(!s.gift){finish(ordinaryEndings[chapter]);return}
  s.ready=true;
  setButtons(giftEvent.message||['嘘，公主的枕头下藏着一份礼物。','圣诞快乐！树下有份礼物。','元旦快乐！烟花变成了新年礼物。'][chapter],['拆开礼物','再玩一次'],'prize');
  return
 }
 let [line,options,,kind]=s.plan[n];
 if(s.gift&&chapter===1&&n===0)line='平安夜，圣诞树藏着一个秘密。';
 if(s.gift&&chapter===1&&n===7){line='听，雪地里有沙沙声。';options='拨开树下的雪'}
 setButtons(line,options.split('|'),kind||(options.includes('|')?'choice':'catch'))
}
function playChapter(i,point){
 const s=state,n=s.score;
 if(letter.open)return;
 if(s.until){if(point)season?.sprinkle(point);return}
 if(s.ready||s.won){
  if(point&&chapter===2){season?.launch(s.picks[3],clamp(point.x,148,852),clamp(point.y,308,564),0);return}
  if(s.ready&&i!==1)writeWish();
  else if(s.won&&i===1&&!$('history').hidden)$('history').click();
  else startStory();
  return
 }
 const len=shell.children.length;
 if(i==null)i=clamp(Math.floor((point?.x??500)*len/1000),0,len-1);

 if(!chapter){
  if(n<3){
   const star=stars[i]?.classList.contains('collected')?null:stars[i];
   const chosen=star||stars.find(el=>!el.classList.contains('collected'));
   chosen.classList.add('collected');
   if(chosen===document.activeElement)shell.firstChild?.focus({preventScroll:true});
   chosen.disabled=true;
  }
  if(n===3)game.dataset.blanket=i?'milk':'berry';
 }
 s.score++;s.picks.push(i);s.starts[n]=-10;
 if(chapter)season?.tap(n,i,point,len);
 s.until=true;game.dataset.motion='reward';game.dataset.step=s.score;
 stepTimer=setTimeout(()=>{
  if(s!==state)return;
  s.until=false;describe();
 },matchMedia('(prefers-reduced-motion: reduce)').matches?100:s.plan[n][2]*1000);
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
// Original illustrations from the Christmas tree. The artwork stays separate from the game bundle.
const giftImages=['star-ship','perfume','snow-scarf','pearl','sunglasses','lakers'].map(key=>'assets/night/surprise-'+key+'.webp?v=1');
const gifts=[
 {name:'护肤礼盒',line:'这一盒，留给每天睡前的十分钟。',ask:'平时喜欢哪个品牌？',options:['海蓝之谜','兰蔻','资生堂','SK-II']},
 {name:'香水礼盒',line:'想让你喜欢的味道，陪你走过这个冬天。',ask:'喜欢哪种香气？',options:['花香','木质香','果香','茶香']},
 {name:'围巾',line:'风大的时候，替我把你裹暖一点。',ask:'喜欢什么颜色？',options:['炭灰','奶白','驼色','酒红']},
 {name:'耳坠',line:'想把星光和第一场雪，悄悄挂在你耳边。',ask:'喜欢哪个品牌？',options:['香奈儿','迪奥','LV','Miu Miu']},
 {name:'墨镜',line:'冬天也有好阳光，戴上它去兜风吧。',ask:'喜欢什么镜框？',options:['方框','圆框','飞行员','猫眼']},
 {name:'詹姆斯手办',line:'想把湖人 23 号的主场，搬到你的书桌上。'}
];
const writeOwn=gifts.length;
const giftOrder=[[0,1,2,3,4,5],[2,3,0,1,4,5],[4,5,0,1,2,3]];
function picture(id){
 const frame=document.createElement('div');frame.className='wish-picture';frame.dataset.gift=id;
 const image=document.createElement('img');image.src=giftImages[id];image.alt='';image.draggable=false;
 frame.append(image);return frame
}


function records(){
 try{
  const rows=JSON.parse(localStorage.getItem(historyKey)||'[]');
  return rows.filter(r=>r&&typeof r.note==='string'&&(receiptIds.includes(r.story)||['tea',2,3].includes(r.story))&&Number.isFinite(r.time)&&typeof r.id==='string')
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
 if(selection===writeOwn)return extra;
 if(selection<0)return '';
 return '「'+chapters[chapter][0]+'」\n'+gifts[selection].name+(preference?' · '+preference:'')+(extra?'\n'+extra:'')
}
function present(view){
 reviewing=view==='review';warn.textContent='';
 const history=view==='history',pick=view==='pick',edit=view==='edit',custom=selection===writeOwn;
 field('header span').textContent='✦　'+(history?'迷湖公主的城堡':chapters[chapter][0]);
 field('h3').textContent=history?'我的心愿':pick?'最喜欢哪一份礼物？':reviewing?'迷湖公主的心愿笺':custom?'自己写一张':gifts[selection].name;
 historyList.hidden=!history;options.hidden=!pick;
 panel.hidden=history||pick||custom;prompts.hidden=!edit||custom;
 receipt.hidden=!reviewing;receipt.textContent=reviewing?previewText():'';
 field('.wish-write').hidden=!edit;
 field('label').textContent=custom?'写下心愿':'再添一句（选填）';
 note.placeholder=custom?'我想……':'还想悄悄说点什么？';
 field('.wish-privacy').textContent=history?'这里只显示在这个浏览器里寄出的心愿。':'只寄给讲故事的我，本机也会留一份。';
 field('.wish-privacy').hidden=!history&&!reviewing;
 field('.wish-actions').hidden=history||pick;
 backNote.textContent=reviewing?'再改一下':'重新挑选';
 sendNote.textContent=reviewing?'确认寄出':'看看心愿笺';
 field('output').textContent=note.value.length+' / 120';
 if(!panel.hidden){
  const gift=gifts[selection];
  art.replaceChildren(picture(selection));
  prompts.replaceChildren();
  if(edit&&!custom){
   const line=document.createElement('p');line.textContent=gift.line;prompts.append(line);
  }
  if(edit&&gift.options){
   const prompt=document.createElement('strong');prompt.textContent=gift.ask;prompts.append(prompt);
   const choices=document.createElement('div');choices.className='wish-swatches';
   gift.options.forEach(str=>{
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
 if(!giftAvailable()){refreshSeason();return}
 library=false;options.replaceChildren();
 const choices=giftOrder[chapter].filter(id=>!giftEvent.gifts||giftEvent.gifts.includes(gifts[id].name));
 for(const id of [...choices,writeOwn]){
  const el=document.createElement('button');el.type='button';
  if(id===writeOwn){
   el.className='wish-custom';el.textContent='自己写一张心愿笺  ›'
  }else{
   const label=document.createElement('span');label.textContent=gifts[id].name;
   el.className='wish-gift';el.append(picture(id),label)
  }
  el.onclick=()=>{
   selection=id;preference=manuscripts[id]?.preference||'';note.value=manuscripts[id]?.text||'';
   present('edit');
   if(id===writeOwn)note.focus()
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
  head.textContent=new Date(r.time).toLocaleDateString('zh-CN')+' · '+((r.story===3||r.story==='tea')?'城堡下午茶':r.story===2?'往日心愿':chapters[receiptIds.indexOf(r.story)][0])+' · 已寄出';
  text.textContent=r.note;remove.type='button';remove.textContent='移除本机记录';
  remove.onclick=()=>{
   if(!remove.dataset.armed){remove.dataset.armed='yes';remove.textContent='确认移除本机记录';return}
   try{
    localStorage.setItem(historyKey,JSON.stringify(records().filter(row=>row.id!==r.id)));
    updateHistory();
    if($('history').hidden){
     if(shell.dataset.variant==='finish')finish('心愿已寄出。');
     letter.close()
    }else renderHistory()
   }
   catch{warn.textContent='暂时无法移除，请稍后再试。'}
  };
  card.append(head,text,remove);historyList.append(card)
 });
 const go=document.createElement('button');go.type='button';go.className='wish-go';
 go.textContent='回到故事';go.onclick=()=>letter.close();
 historyList.append(go)
}
$('history').onclick=()=>{if($('history').hidden)return;library=true;renderHistory();revealLetter()};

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
 if(!giftAvailable()){warn.textContent=Date.now()>=giftEnd?'这次寄心愿的时间已过。':'这次的心愿已经寄出啦。';return}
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
  // The receipt can be removed without making this same occasion available again.
  sentHere=true;
  try{localStorage.setItem(claimedKey,'1')}catch{}
  const stored=saveRecord(draftKey,message);letter.close();forgetNote();state.ready=false;
  updateGift(false);updateHistory();
  finish(stored?'寄出啦，在「我的心愿」里可以回看。':'已寄出，本机未能保存记录。',stored)
 }else{
  warn.textContent='还没收到投递回执，心愿仍在这里。请稍后重试。';sendNote.textContent='重新投递'
 }
};
canvas.addEventListener('click',e=>{
 const r=canvas.getBoundingClientRect();
 playChapter(null,e.detail?{x:(e.clientX-r.left)*1000/r.width,y:(e.clientY-r.top)*1020/r.height}:null)
});
canvas.addEventListener('keydown',e=>{
 if(['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();if(!e.repeat)playChapter(0)}
});

// The stars are real buttons. The text action offers the same path by keyboard.
const bedtimeArtPanel=document.createElement('div');
bedtimeArtPanel.className='night-lullaby';
bedtimeArtPanel.innerHTML=bedtimeArt();
$('art').prepend(bedtimeArtPanel);
const stars=[...bedtimeArtPanel.querySelectorAll('.moon-star')];
stars.forEach((star,i)=>star.addEventListener('click',()=>{
 if(!chapter&&state.score<3&&!state.until)playChapter(i)
}));
bedtimeArtPanel.querySelector('.moon-lamp').onclick=()=>{
 if(!chapter&&state.score===4&&!state.until)playChapter(0)
};
startStory();refreshSeason();
window.addEventListener('pagehide',()=>clearTimeout(releaseTimer));
window.addEventListener('pageshow',refreshSeason);
window.addEventListener('storage',e=>{
 if(e.key===historyKey||e.key===claimedKey||e.key===null)refreshSeason()
});
document.addEventListener('visibilitychange',refreshSeason);
letter.addEventListener('close',refreshSeason);

// A little paper theatre. The star buttons fly into their own slots on the cap.
function bedtimeArt(){
 const dots=Array.from({length:82},(_,i)=>{
  const x=(i*137.4+7)%400, y=10+(i*i*31.6+i*131)%300;
  return `<circle cx="${Math.round(x)}" cy="${Math.round(y)}" r="${(i%4+2)/5}" opacity="${(i%6+2)/9}"/>`
 }).join('');
 const tower=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">
  <path d="M-13 0h26l3 85h-32Z" fill="#454471"/><path d="M0 0h13l3 85H0Z" fill="#323460"/>
  <path d="M-18 1Q-4-19 0-42Q6-13 18 1Z" fill="#b8758b"/><path d="M0-42Q6-13 18 1H0Z" fill="#815376"/>
  <path d="M0-42V-58l16 5-16 5" stroke="#edc07d" fill="#e5a75d"/>
  <path d="M-18 1h36" stroke="#edbd8c" stroke-width="2"/>
  <path class="moon-window" d="M-4 22v-8a4 5 0 0 1 8 0v8Zm0 23v-8a4 5 0 0 1 8 0v8Z"/>
 </g>`;
 const star=`<path d="M24 3 Q26 3 31 15 L44 18 Q47 19 37 30 L38 43 Q38 45 24 38 Q9 45 10 42 L11 30 Q0 20 4 18 L17 15 Q22 3 24 3Z" fill="#ffdb83" stroke="#fff3bd" stroke-width="2"/><path d="M15 22l6-2 3-7" stroke="#fff5c9" fill="none" stroke-width="3" stroke-linecap="round"/>`;
 return `<svg class="moon-sky" aria-hidden="true" viewBox="0 0 400 408">
 <defs>
  <linearGradient id="m-sky" x2="0" y2="1"><stop stop-color="#101936"/><stop offset=".53" stop-color="#3c477c"/><stop offset=".79" stop-color="#9d7698"/><stop offset="1" stop-color="#192344"/></linearGradient>
  <radialGradient id="m-aura"><stop stop-color="#ffe2a6" stop-opacity=".51"/><stop offset="1" stop-color="#ffd19b" stop-opacity="0"/></radialGradient>
  <radialGradient id="m-face" cx=".46" cy=".4" r=".65"><stop stop-color="#ffe5c6"/><stop offset=".74" stop-color="#ffd6b1"/><stop offset="1" stop-color="#e59f82"/></radialGradient>
  <linearGradient id="m-hair" x2=".25" y2="1"><stop stop-color="#99674c"/><stop offset=".5" stop-color="#684033"/><stop offset="1" stop-color="#482a30"/></linearGradient>
  <linearGradient id="m-rose" x2="1" y2=".25"><stop stop-color="#b55f73"/><stop offset=".5" stop-color="#e99993"/><stop offset="1" stop-color="#b55f73"/></linearGradient>
  <linearGradient id="m-cap" x2=".22" y2="1"><stop stop-color="#bc91bb"/><stop offset=".8" stop-color="#78518d"/></linearGradient>
  <linearGradient id="m-bed" x2="0" y2="1"><stop stop-color="#ffebdb"/><stop offset=".45" stop-color="#d8c4da"/><stop offset="1" stop-color="#7379ab"/></linearGradient>
  <linearGradient id="m-quilt" x2=".1" y2="1"><stop stop-color="var(--quilt-top)"/><stop offset="1" stop-color="var(--quilt-base)"/></linearGradient>
  <path id="m-spark" d="M0-7Q1-1 5 0Q1 1 0 7Q-1 1-5 0Q-1-1 0-7"/>
 </defs>
 <path fill="url(#m-sky)" d="M0 0h400v408H0z"/>
 <g fill="#ffebc2">${dots}
 <use href="#m-spark" x="72" y="88"/><use href="#m-spark" x="265" y="120"/><use href="#m-spark" x="119" y="195"/><use href="#m-spark" x="319" y="73"/><use href="#m-spark" x="288" y="230"/>
 </g>
 <g fill="none" stroke="#ffdd9c" stroke-width=".8" opacity=".4">
 <path d="M59 255Q199 43 347 229" stroke-dasharray="2 7"/>
 <path d="M0 114Q25 153 69 102T147 116 M400 93Q372 124 348 95T275 103" opacity=".42"/>
 </g>
 <g transform="translate(54 102) rotate(-20)">
  <circle fill="url(#m-aura)" r="43"/><path d="M4-16 A17 17 0 1 0 15 7 A15 15 0 0 1 4-16" fill="#ffe4a8"/>
 </g>
 <ellipse class="moon-aura" cx="200" cy="222" rx="148" ry="145" fill="url(#m-aura)"/>
 <path fill="#555582" d="M0 269Q32 235 76 275Q170 322 250 288Q348 230 400 268V380H0Z"/>
 <path fill="#323765" d="M0 278Q74 268 187 343Q316 264 400 284V407H0Z"/>
 ${tower(52,277,.82)}${tower(24,297,.62)}${tower(78,305,.65)}${tower(354,267,.86)}${tower(326,293,.65)}${tower(382,291,.68)}
 <path d="M0 335Q26 294 87 322T214 336Q283 299 323 320T400 307V408H0Z" fill="#242d52"/>
 <path fill="url(#m-bed)" d="M121 266C80 280 108 309 147 310C166 333 209 329 230 315C285 327 321 287 282 261C291 226 238 231 226 244Q166 217 121 266"/>
 <!-- The storybook princess: chestnut fringe, rose nightdress and a little gold crown. -->
 <path d="M137 205Q112 219 119 270Q121 295 105 303Q129 320 164 304L237 308Q279 316 292 299Q279 298 280 268Q285 212 259 199Z" fill="url(#m-hair)" stroke="#efb280" stroke-width="1.5"/>
 <path d="M146 307Q147 245 200 250Q255 248 255 307Q201 327 146 307Z" fill="url(#m-rose)"/>
 <path d="M178 255q-20 7-11 20q9 9 32-3q23 12 33 3q9-13-12-20" fill="#fff1dc"/>
 <g class="moon-head">
  <path fill="url(#m-hair)" d="M133 230Q113 139 201 139Q287 139 267 237L233 246H152Z"/>
  <ellipse fill="url(#m-face)" cx="200" cy="212" rx="57" ry="53"/>
  <path fill="url(#m-hair)" d="M134 212Q132 147 200 149Q264 142 267 210Q238 207 221 185Q200 202 142 207Z"/>
  <path d="M143 185Q113 234 139 259Q153 275 129 280Q161 291 155 255Q137 237 154 196M254 183Q284 225 257 264Q249 280 271 283Q234 290 245 251Q258 232 244 197" fill="url(#m-hair)"/>
  <path d="M140 203Q130 231 146 253M261 204Q271 229 253 256M174 196Q194 193 207 185" stroke="#b87b54" opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/>
  <ellipse fill="#ee988e" opacity=".68" rx="11" ry="6" cx="162" cy="235"/>
  <ellipse fill="#ee988e" opacity=".68" rx="11" ry="6" cx="238" cy="235"/>
  <g class="moon-awake">
   <g fill="#462731"><ellipse cx="176" cy="220" rx="5.5" ry="7.5"/><ellipse cx="224" cy="220" rx="5.5" ry="7.5"/></g>
   <g fill="#fff6df"><circle cx="174.5" cy="217" r="2"/><circle cx="222.5" cy="217" r="2"/></g>
   <path d="M194 239q6 7 12 0" fill="none" stroke="#a55a58" stroke-width="2.5" stroke-linecap="round"/>
  </g>
  <g class="moon-drowsy" stroke="#64333a" fill="none" stroke-width="3" stroke-linecap="round">
   <path d="M166 219q10 11 20 0m28 0q10 11 20 0"/><ellipse class="moon-yawn" rx="5" ry="7" cx="200" cy="238" fill="#a95657" stroke="none"/>
   <path class="moon-smile" d="M194 239q6 6 12 0" stroke-width="2.4" stroke="#a55a58"/>
  </g>
 <g transform="rotate(-8 200 170)">
 <path d="M132 182Q160 95 246 130Q278 145 288 187Q270 170 252 177Z" fill="url(#m-cap)" stroke="#d4aad2" stroke-width="1.5"/>
 <path d="M141 168Q193 132 262 169" fill="none" stroke="#f7d8bc" stroke-width="1.5" stroke-dasharray="2 5"/>
 <path d="M129 177Q174 147 260 172Q277 180 263 193Q196 168 135 193Q122 194 129 177" fill="#ffe2d5" stroke="#fff0db" stroke-width="2"/>
 <g transform="translate(217 180) rotate(5)">
   <path fill="#f5c366" stroke="#fff0b2" stroke-linejoin="round" stroke-width="1.5" d="M-12 6l-3-14 9 5 6-9 6 9 9-5-3 14Z"/>
   <circle cy="1" r="3" fill="#d76476"/>
  </g>
 <circle r="12" cx="286" cy="186" fill="#ffdfd0" stroke="#fff7dc" stroke-width="2"/>
 </g>
 </g>
 <g fill="#ffd7b9" stroke="#d99282" stroke-width="1">
 <path d="M157 293q8-26 29-12l13 10q0 9-13 9l-20 1Z"/><path d="M243 293q-8-26-29-12l-13 10q0 9 13 9l20 1Z"/>
 </g>
 <g class="moon-quilt">
 <path d="M104 282Q102 261 129 263Q142 242 163 259Q183 253 200 265Q221 254 233 261Q251 244 273 262Q298 256 301 283Q331 306 297 321Q277 351 237 341Q202 360 160 339Q126 351 99 319Q71 294 104 275" fill="url(#m-quilt)" stroke="#fff1d7" stroke-width="2"/>
 <path d="M110 278Q175 268 220 292T305 293M100 297Q164 290 225 311T300 308" stroke="#fff6de" stroke-width="2" fill="none" opacity=".5" stroke-dasharray="3 5"/>
 <g fill="#fff5d8"><use href="#m-spark" x="135" y="294"/><use href="#m-spark" x="252" y="274"/><use href="#m-spark" x="213" y="324"/></g>
 </g>
 <path d="M0 370Q8 346 47 350Q73 312 111 344Q147 330 168 354Q217 337 246 363Q293 323 322 346Q348 323 366 347Q387 337 400 352V410H0Z" fill="#182242"/>
 <g class="moon-lamp-glow" transform="translate(0 7)"><circle fill="url(#m-aura)" cx="200" cy="344" r="47"/>
 <path d="M191 337q9-30 18 0" fill="none" stroke="#e7a968" stroke-width="2"/>
 <rect x="189" y="336" width="22" height="25" rx="7" fill="#ffde8c" stroke="#d9985b" stroke-width="3"/>
 <path d="M187 336h26m-25 25h24" stroke="#ebaf62" stroke-width="4" stroke-linecap="round"/></g>
 </svg>
 ${[0,1,2].map(i=>`<button type="button" aria-label="为公主摘下第${i+1}颗星星" class="moon-star star-${i}"><svg viewBox="0 0 48 48" aria-hidden="true">${star}</svg></button>`).join('')}
 <button type="button" class="moon-lamp" aria-label="关掉小夜灯" disabled></button>`;
}
