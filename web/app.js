'use strict';
const $=sel=>document.querySelector(sel);
const stage=$('#stage'),nav=$('#nav'),frame=$('#frame');
const titles=['On the Exhale',...ui.techniques,'Unguided meditation'];
const practices=[
  {min:7,form:0,info:'Feel the air move through your nose. Breathe in naturally. As you breathe out, let your shoulders drop and soften your jaw. Find a rhythm that feels comfortable.',cues:['Breathe in','Breathe out']},
  {min:5,form:0,info:'Notice where you feel your breath most clearly. Rest your attention there. When your mind wanders, gently return to the next breath.',cues:['Feel the breath come in','Notice the flow of air','Feel the breath go out','Return to your breath']},
  {min:10,form:1,info:'Slowly move your attention from your feet to the crown of your head. Notice warmth, weight and touch. Spend a few breaths with each part of your body.',cues:['Feel your feet','Move up to your lower legs','Feel your thighs and hips','Notice your belly rise and fall','Feel your back and chest','Relax your shoulders and arms','Notice how your face feels','Feel your whole body']},
  {min:5,form:2,info:'Choose one thing to focus on, like the point at the center of the pattern. When your mind wanders, gently bring your gaze back.',cues:['Soften your gaze','Notice the center point','Return to the center']},
  {min:10,form:3,info:'Choose a word like “still.” Repeat it silently as you breathe out. When your mind wanders, return to the sound of the word.',cues:['Bring your word to mind','Repeat it as you breathe out','Listen to the rhythm']},
  {min:10,form:4,info:'Begin with a wish for yourself, such as “May I be at peace.” Then bring to mind a loved one, someone you know in passing and finally all living beings. Offer each the same wish.',cues:['May I be at peace','May someone I love be at peace','May someone I know be at peace','May all beings be at peace']},
  {min:10,form:5,info:'Find a quiet, familiar place. Walk a little slower than usual and look ahead. Notice how your weight shifts from one foot to the other.',cues:['Feel your feet move','Feel the ground beneath you','Notice each step']},
  {min:7,form:6,info:'Close your eyes and picture a place where you feel at ease. Notice the light, what’s near and far, and the sounds around you. Let the details come into focus.',cues:['Picture a peaceful place','Notice where the light falls','Listen to the sounds','Feel the air on your skin']},
  {min:10,form:7,info:'Let sounds, thoughts and sensations come and go. If you get caught up in a thought, gently widen your attention to take in your surroundings again.',cues:['Listen to the sounds','Notice sensations','Watch thoughts come and go','Take in your surroundings']},
  {min:10,form:7,info:'',cues:['']}
];
const tabs=['Today','Timer','Sounds','Journal'];
const keys=['today','timer','sound','book'];
const dataKey='tishe-practice-v1';
const flowers=["Poppy","Iris","Calla","Cyclamen"];
const db={flower:0,vol:36,amb:0,bell:true,motion:true,favs:[],entries:[],timer:10};
let durable=true;
try {Object.assign(db,JSON.parse(localStorage.getItem(dataKey)||'{}'))} catch{durable=false}
if(!Number.isInteger(db.flower)||!flowers[db.flower]) db.flower=0;
const flowerURL=i=>flowers[i].toLowerCase()+".png";
function save(){try{localStorage.setItem(dataKey,JSON.stringify(db));durable=true}catch{durable=false}}
sound.set(db.vol);
const svg=(contents,view='0 0 24 24',cl='')=>`<svg aria-hidden="true" focusable="false" class="${cl}" viewBox="${view}" xmlns="http://www.w3.org/2000/svg">${contents}</svg>`;
function icon(name,fill=false,line=1.6){
  return svg(`<g fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="${line}" stroke-linecap="round" stroke-linejoin="round">${ui.strokes[name]}</g>`);
}
function form(i){return svg(ui.forms[i],'-55 -51 110 102','form')}
function btn(act,label,content,cl='',attrs=''){
  return `<button type="button" class="${cl}" data-action="${act}" aria-label="${label}" ${attrs}>${content}</button>`;
}
const ib=(act,label,name,extra='')=>btn(act,label,icon(name),'ico',extra);
const saver=i=>btn('fav:'+i,db.favs.includes(i)?'Remove from favorites · '+titles[i]:'Add to favorites · '+titles[i],icon('bookmark',db.favs.includes(i)),'ico saver',`aria-pressed="${db.favs.includes(i)}"`);
const play=(i,min)=>btn('start:'+i,`Start ${titles[i]} · ${min} min`,icon('play'),'play');
const bar=(title='',right='',left=ib('back','Back','back'))=>`<div class="bar">${left||'<span></span>'}<p>${title}</p>${right||'<span></span>'}</div>`;
const page=(html,cl='')=>`<section class="page ${cl}">${html}</section>`;
const fmt=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
const safe=txt=>String(txt).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const dateStr=(time)=>new Date(time).toLocaleDateString('en-US',{day:'numeric',month:'long'})+' · '+new Date(time).toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'});
const duration=t=>t<60?t+' sec':Math.floor(t/60)+' min'+(t%60?' '+t%60+' sec':'');
let stack=[{view:'home',tab:0}],tickId,session,toastId,preview=0,previewStop,lock;
const route=()=>stack[stack.length-1];
function toast(text){
  const n=$('#notice');n.textContent=text;n.classList.add('show');
  clearTimeout(toastId);toastId=setTimeout(()=>n.classList.remove('show'),2100);
}
function stopSample(){clearTimeout(previewStop);preview=0;sound.stop()}
function go(view,params={}){
  route().pos=stage.scrollTop;
  stack.push({view,tab:route().tab,...params});
  render();
}
function tab(i){stack=[{view:['home','timer','sounds','journal'][i],tab:i}];render()}
function back(){
  if(route().view==='live'){openEnd();return}
  if(stack.length>1)stack.pop();else return tab(0);
  render();
}
$('#status').innerHTML=`<time>9:41</time>${svg(ui.status,'296 18.8 75 13')}`;
const logo=`<div class="logo" role="img" aria-label="Tishe">${svg(ui.sigil,'0 0 28 28')}${svg(ui.mark,'0 0 90 24')}</div>`;
function home(){
  return `<section class="home" aria-label="Today">
    <div class="brandbar">${logo}<div class="tools">${ib('saved','Favorites','bookmark')}${ib('settings','Settings','tune')}</div></div>
    <div class="art"><img src="${flowerURL(db.flower)}" alt="" draggable="false" fetchpriority="high"></div>
    <button class="cover-hit" tabindex="-1" aria-hidden="true" data-action="detail:0"></button>
    <div class="main-practice">
       <h1>${btn('detail:0','About On the Exhale','<span class="meta">Today’s practice<i></i>7 min</span><span class="title">On the Exhale</span>','headline')}</h1>
       ${play(0,7)}
    </div>
    <div class="tech-heading"><h2>Techniques</h2>${btn('all','All techniques','See all'+icon('chev',false,2.1),'see-all')}</div>
    <div class="techs">${[1,2,3].map(i=>btn('detail:'+i,titles[i],form(i-1)+'<span>'+titles[i]+'</span>','tech')).join('')}</div>
  </section>`
}
function catalog(saved){
  const ids=saved?db.favs:[1,2,3,4,5,6,7,8];
  const body=ids.length?`<div class="list">${ids.map(i=>`<div class="row">${btn('detail:'+i,titles[i],form(practices[i].form)+'<span>'+titles[i]+'</span>','pick')}${saver(i)}</div>`).join('')}</div>`:
    `<div class="empty">${form(4)}<h2>Saved practices</h2><p class="explain">Tap the bookmark next to a technique to save it here.</p>${btn('all','Choose a technique','Choose a technique','text-action')}</div>`;
  return page(`${bar()}<h1>${saved?'Favorites':'All techniques'}</h1>${body}`,'catalog')
}
function counter(m){
  return `<div class="counter">${ib('step:-1','Subtract one minute','minus',m<=1?'disabled':'')}<output aria-live="polite">${m} min</output>${ib('step:1','Add one minute','plus',m>=60?'disabled':'')}</div>`;
}
function toggle(k,title,ic){
  return btn('toggle:'+k,title,`<span>${icon(ic)}${title}</span><span class="switch"></span>`,'setting',`role="switch" aria-checked="${db[k]}"`)
}
function soundsLink(){
  return btn('ambient','Choose a background sound · '+sound.names[db.amb],`<span>${icon('sound')}Sound</span><span class="select-value">${sound.names[db.amb]}${icon('chev')}</span>`,'setting')
}
function slider(key,label,n,min,max){
  return `<input type="range" min="${min}" max="${max}" value="${n}" aria-label="${label}" data-range="${key}" style="--p:${100*(n-min)/(max-min)}%">`;
}
function detail(i){
  const item=practices[i],m=route().min??=item.min;
  return page(`${bar(i===0?'Today’s practice':'Technique',saver(i))}
    <div class="artwork">${form(item.form)}</div>
    <h1>${titles[i]}</h1><p class="explain">${item.info}</p>
    ${soundsLink()}<div class="launch">${counter(m)}${play(i,m)}</div>`,'detail')
}
function timer(){
  const m=route().min??=db.timer;
  return page(`<h1>Timer</h1><div class="artwork">${form(7)}</div>${counter(m)}${slider('length','Duration in minutes',m,1,60)}${soundsLink()}${toggle('bell','End bell','bell')}${btn('start:9','Start meditation',icon('play')+'Start','cta')}`,'timer')
}
function volume(){
  return `<div class="volume"><div><span>Volume</span><b>${db.vol}%</b></div>${slider('volume','Volume',db.vol,0,100)}</div>`
}
function settings(){
  return page(`${bar()}<h1>Settings</h1>
    <section class="wallpapers" aria-labelledby="wall-title"><h2 id="wall-title">Home screen wallpaper</h2>
    <div class="blooms">${flowers.map((name,i)=>btn('flower:'+i,name,
      `<img alt="" src="${flowerURL(i)}"><span>${name}</span>${icon('ok')}`,
      'bloom',`aria-pressed="${db.flower===i}"`)).join('')}</div></section>
    ${soundsLink()}${toggle('bell','End bell','bell')}${toggle('motion','Animations','today')}${volume()}
    ${btn('chime','Preview bell',icon('play')+'Preview bell','cta secondary')}
    <p class="explain">Your favorites, settings and journal entries are stored only in this browser.</p>`,'settings')
}
const waves=[
  '<path d="M3 16h26"/>',
  '<path d="M1 13q4-6 10-1t10 1q5-4 10-1M1 21q4-6 10-1t10 1q5-4 10-1"/>',
  '<path d="m9 6-5 10M17 6l-9 19M25 6l-9 19m12-10-5 10"/>',
  '<path d="M2 12h16a4 4 0 1 0-4-4M2 17h24a3.5 3.5 0 1 0-3.5-3.5M7 22h10a3.5 3.5 0 1 1-3.5 3.5"/>',
  '<circle cx="12" cy="16" r="8"/><circle cx="20" cy="16" r="8"/>'
];
function soundItems(){
  return sound.names.map((name,i)=>{
    const shape=svg(`<g fill="none" stroke="${i?ui.cols[i-1]:'currentColor'}" stroke-width="1.25" stroke-linecap="round">${waves[i]}</g>`,'0 0 32 32');
    const tick=i===db.amb?' <span class="tick">'+icon('ok')+'</span>':'';
    const listen=i?btn('sample:'+i,(i===preview?'Stop · ':'Preview · ')+name,icon(i===preview?'pause':'play'),'ico',`aria-pressed="${i===preview}"`):'<span class="ico"></span>';
    return `<div class="row sample">${btn('choose:'+i,name,shape+name+tick,'soundline',`aria-pressed="${i===db.amb}"`)}${listen}</div>`
  }).join('')
}
function sounds(){
  return page(`${route().sub?bar('Background sound'):''}<h1>Sounds</h1><div id="tracks">${soundItems()}</div>${volume()}${route().sub?btn('back','Done','Done','cta'):''}`,'sounds')
}
function journal(){
  let body=`<div class="empty">${form(6)}<h2>Your first entry</h2><p class="explain">Completed sessions will appear here. After each one, you can jot down what you noticed.</p>${btn('all','Choose a practice','Choose a practice','text-action')}</div>`;
  if(db.entries.length){
    body=db.entries.map((e,i)=>btn('entry:'+i,`${titles[e.i]}, ${dateStr(e.date)}`,`<span><p>${titles[e.i]}</p><small>${dateStr(e.date)} · ${duration(e.sec)}</small>${e.note?'<p class="note">'+safe(e.note)+'</p>':''}</span>${icon('chev')}`,'split')).join('')
  }
  return page('<h1>Journal</h1>'+body,'journal')
}
function entry(index,done=false){
  const e=db.entries[index];
  return page(`${done?'':bar('Journal')}<div class="artwork">${form(practices[e.i].form)}</div>
    <h1>${done?'Session complete':titles[e.i]}</h1><p class="explain">${done?titles[e.i]:dateStr(e.date)} · ${duration(e.sec)}</p>
    <label>What did you notice?<textarea id="note" maxlength="1200" placeholder="Write a few words">${safe(e.note)}</textarea></label>
    ${btn('save-note',done?'Done':'Save',done?'Done':'Save','cta')}
    ${!durable?'<p class="explain">Your browser couldn’t save this entry. It will disappear when you close this page.</p>':''}`,'finish')
}
function render(){
  $('#notice').classList.remove('show');
  const {view,tab:t,id,pos}=route();
  if(view!=='live')stopSample();
  nav.hidden=['live','done'].includes(view);
  nav.innerHTML=nav.hidden?'':tabs.map((name,i)=>btn('tab:'+i,name,icon(keys[i],t===i&&i===0,i===0?1.75:1.55)+'<span>'+name+'</span>','nav-item',i===t?'aria-current="page"':'')).join('');
  const screens={home,timer,sounds,journal,settings,detail:()=>detail(id),all:()=>catalog(false),saved:()=>catalog(true),entry:()=>entry(id),live:player,done:()=>entry(0,true)};
  stage.innerHTML=screens[view]();
  stage.scrollTop=pos||0;
  stage.focus({preventScroll:true});
  if(view==='live')tick();
}
function audioAction(){
  if(!db.amb)return ib('live-sounds','Background sound','mute');
  return ib('live-sounds',session.mute?'Unmute sound':'Mute sound',session.mute?'mute':'audio');
}
function player(){
  return page(`${bar(session.i===0?'Today’s practice':'Meditation',session.i===9?'':saver(session.i),ib('stop','Close session','close'))}
  <h1>${titles[session.i]}</h1>
  <div class="aura">${form(practices[session.i].form)}</div>
  <div class="phase" aria-live="polite"></div><div class="clock" role="timer">${fmt(session.length)}</div>
  <div class="progress"><span></span></div>
  <div class="control">${audioAction()}${btn('pause','Pause',icon('pause'),'play')}${ib('stop','End session','stop')}</div>`,'player')
}
async function awake(){
  try{
    if(navigator.wakeLock&&!lock&&session?.running&&document.visibilityState==='visible'){
      const l=await navigator.wakeLock.request('screen');
      if(!session?.running){l.release();return}
      lock=l;l.addEventListener('release',()=>{if(lock===l)lock=null});
    }
  }catch{}
}
function releaseLock(){if(lock){lock.release().catch(()=>{});lock=null}}
function start(i){
  const m=route().min||practices[i].min;
  stopSample();
  session={i,length:m*60,running:true,total:0,mark:Date.now(),mute:false};
  if(db.bell||db.amb)sound.enable();
  if(!sound.play(db.amb))toast('Audio is unavailable in this browser');
  go('live');awake();tickId=setInterval(tick,70);
}
const elapsed=()=>Math.min(session.length,session.total+(session.running?Math.max(0,Date.now()-session.mark)/1000:0));
function tick(){
  if(!session||route().view!=='live')return;
  const {i,length,running}=session,item=practices[i],s=elapsed();
  if(s>=length){finish(true);return}
  const a=s/length;
  const countdown=fmt(Math.ceil(length-s));
  if($('.clock').textContent!==countdown)$('.clock').textContent=countdown;
  $('.progress span').style.transform='scaleX('+a+')';
  let phase=item.cues[Math.min(item.cues.length-1,Math.floor(a*item.cues.length))];
  const cycle=s%10;
  if(i===0)phase=cycle<4?'Breathe in':'Breathe out';
  if(!running)phase='Paused';
  if($('.phase').textContent!==phase)$('.phase').textContent=phase;
  if(db.motion&&i!==3){
    const t=i===0?(cycle<4?cycle/4:(10-cycle)/6):(s%13/6.5);
    $('.aura').style.setProperty('--breath',.87-.13*Math.cos(Math.PI*t));
  }
}
function pause(){
  if(!session)return;
  if(session.running){
    session.total=elapsed();session.running=false;
    sound.stop();releaseLock();
  } else {
    session.mark=Date.now();session.running=true;
    if(!session.mute)sound.play(db.amb);
    awake();
  }
  $('[data-action="pause"]').outerHTML=btn('pause',session.running?'Pause':'Resume',icon(session.running?'pause':'play'),'play');
  tick();
}
function modal(markup){
  stage.inert=true;
  frame.insertAdjacentHTML('beforeend',`<div class="modal-layer"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="modal-title">${markup}</div></div>`);
  $('.sheet button').focus({preventScroll:true});
}
function closeModal(){
  const popup=$('.modal-layer');
  if(!popup)return;
  popup.remove();stage.inert=false;
  if(session?.resume){session.resume=false;pause()}
}
function openEnd(){
  session.resume=session.running;if(session.running)pause();
  modal(`<h2 id="modal-title">End session?</h2><p>Elapsed ${duration(Math.floor(elapsed()))}</p>
  ${btn('return','Return to session','Return to session','cta')}
  ${elapsed()>=1?btn('finish','End and save to journal','End and save','cta secondary'):''}
  ${btn('discard','Exit without saving','Exit without saving','text-action')}`)
}
function liveSound(){
  if(!db.amb){
    session.resume=session.running;if(session.running)pause();
    modal(`<h2 id="modal-title">Background sound</h2>${sound.names.map((n,i)=>btn('live-choose:'+i,n,'<span>'+n+'</span>'+(i===db.amb?icon('ok'):''),'setting')).join('')}${btn('return','Cancel','Cancel','text-action')}`);
  } else {
    session.mute=!session.mute;
    if(session.mute)sound.stop();else if(session.running)sound.play(db.amb);
    $('[data-action="live-sounds"]').outerHTML=audioAction();
  }
}
function finish(natural=false,discard=false){
  if(!session)return;
  const sec=natural?session.length:Math.max(1,Math.floor(elapsed()));
  const i=session.i;
  clearInterval(tickId);session=null;closeModal();sound.stop();releaseLock();
  if(natural&&db.bell)sound.bell();
  if(discard){stack.pop();render();return}
  db.entries.unshift({i,date:Date.now(),sec,note:''});save();
  stack=[{view:'done',tab:3}];render();
}
function setMinutes(n){
  const m=Math.max(1,Math.min(60,n));route().min=m;
  if(route().view==='timer'){db.timer=m;save()}
  $('.counter output').textContent=m+' min';
  $('[data-action="step:-1"]').disabled=m<=1;
  $('[data-action="step:1"]').disabled=m>=60;
  const r=$('[data-range="length"]');
  if(r){r.value=m;paint(r)}
  const startButton=$('.launch .play');
  if(startButton)startButton.setAttribute('aria-label','Start '+titles[route().id]+' · '+m+' min');
}
function paint(r){r.style.setProperty('--p',100*(r.value-r.min)/(r.max-r.min)+'%')}
function previewSound(n){
  const prev=preview;stopSample();
  if(prev!==n){
    preview=n;
    if(!sound.play(n)){toast('Couldn’t start audio');preview=0}
    previewStop=setTimeout(()=>{stopSample();if($('#tracks'))$('#tracks').innerHTML=soundItems()},18000);
  }
  $('#tracks').innerHTML=soundItems()
}
frame.addEventListener('input',event=>{
  const r=event.target;
  const key=r.dataset.range;
  if(key==='volume'){db.vol=+r.value;$('.volume b').textContent=db.vol+'%';sound.set(db.vol);save();paint(r)}
  if(key==='length')setMinutes(+r.value);
});
frame.addEventListener('click',event=>{
  if(event.target.matches('.modal-layer')){closeModal();return}
  const b=event.target.closest('button[data-action]');
  if(!b||b.disabled)return;
  const [action,value]=b.dataset.action.split(':'),n=Number(value);
  switch(action){
    case 'flower':
      db.flower=n;
      document.querySelectorAll('.bloom').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
      save();
      break;
    case 'tab':tab(n);break;
    case 'back':back();break;
    case 'settings':case 'saved':case 'all':go(action);break;
    case 'entry':case 'detail':go(action,{id:n});break;
    case 'ambient':go('sounds',{sub:true});break;
    case 'step':setMinutes(route().min+n);break;
    case 'start':start(n);break;
    case 'toggle':
      db[value]=!db[value];b.setAttribute('aria-checked',String(db[value]));save();break;
    case 'fav':{
      const add=!db.favs.includes(n);
      db.favs=add?[n,...db.favs]:db.favs.filter(j=>j!==n);
      save();
      if(route().view==='saved'){route().pos=stage.scrollTop;render()}else b.outerHTML=saver(n);
      toast(add?'Added to favorites':'Removed from favorites');
      break;
    }
    case 'choose':stopSample();db.amb=n;save();$('#tracks').innerHTML=soundItems();break;
    case 'chime':if(!sound.bell())toast('Audio unavailable');break;
    case 'sample':previewSound(n);break;
    case 'pause':pause();break;
    case 'stop':openEnd();break;
    case 'return':closeModal();break;
    case 'finish':finish();break;
    case 'discard':finish(false,true);break;
    case 'live-sounds':liveSound();break;
    case 'live-choose':db.amb=n;save();closeModal();$('[data-action="live-sounds"]').outerHTML=audioAction();break;
    case 'save-note':
      db.entries[route().id||0].note=$('#note').value.trim();save();
      if(route().view==='done')tab(0);else back();
      toast(durable?'Journal entry':'This entry will disappear when you close this page');
      break;
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if($('.modal-layer'))closeModal();
    else if(route().view!=='done')back();
  }
  if(e.key==='Tab'&&$('.modal-layer')){
    const controls=$('.sheet').querySelectorAll('button'),first=controls[0],last=controls[controls.length-1];
    if(e.shiftKey&&document.activeElement===first){last.focus();e.preventDefault()}
    else if(!e.shiftKey&&document.activeElement===last){first.focus();e.preventDefault()}
  }
});
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='visible'&&session){tick();awake()}
  if(document.hidden&&preview){stopSample();if($('#tracks'))$('#tracks').innerHTML=soundItems()}
});
render();
