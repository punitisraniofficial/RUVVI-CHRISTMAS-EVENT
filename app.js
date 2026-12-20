/*
 BACKEND HANDOFF
 - Set CONFIG.minecraftFormUrl to a Google Forms responder viewform URL and CONFIG.artTicketUrl
   to the Discord ticket panel's message link. Verify the form signed out before publishing.
 - Integrate Supabase Auth. Replace the demo adapter below with authenticated calls to list
   released challenges, load the player's progress and submit an answer; all unlocking,
   solution comparison and scoring must run on the server. Use row-level security for
   progress. Never embed a service-role key, private clues, or actual answer keys.
 - Return only display names and scores from a leaderboard endpoint. Remove the demo date,
   simulated feedback selector and UI demo label for the public release.
*/
const CONFIG = {minecraftFormUrl:'', artTicketUrl:''};
const puzzles=Array.from({length:6},(_,i)=>({id:'day-'+(i+1),day:i+20,title:'Day '+(i+1),
 prompt:['Count the decorations in the clue picture.','Look for a letter tucked in the illustration.','Find a repeating symbol.','Identify the odd one out.','Put the fragments in order.','Bring your fragments together and solve the final riddle.'][i],
 image:'',code:'Fragment '+(i+1)}));
const rooms=[
 {id:'lounge',title:'Christmas Lounge',prompt:'Find the clue hidden near the fireplace.',image:''},
 {id:'workshop',title:'Ornament Workshop',prompt:'Check the ornaments for something that does not match.',image:''},
 {id:'vault',title:'Winter Vault',prompt:'Use the room clues to open the final lock.',image:''}];
const demoScores=[{name:'Demo player A',score:3},{name:'Demo player B',score:2},{name:'Demo player C',score:1}];
const $=id=>document.getElementById(id);
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const stateKey='winter-burrow-ui-demo-v1';
function readProgress(){try{
 const v=JSON.parse(localStorage.getItem(stateKey));
 return {puzzles:Array.isArray(v?.puzzles)?v.puzzles:[],rooms:Array.isArray(v?.rooms)?v.rooms:[]};
}catch{return {puzzles:[],rooms:[]}}}
const state=readProgress();
function writeProgress(){try{localStorage.setItem(stateKey,JSON.stringify(state))}catch{}}
const adapter={
 async submitAnswer({answer,outcome}) {
  // Simulated result; accepts no official answer and sends no request.
  await new Promise(resolve=>setTimeout(resolve,240));
  if(outcome==='offline') throw new Error('Simulated connection error');
  return answer.trim()&&outcome==='accept' ? {accepted:true} : {accepted:false};
 }
};
let selected=null,focusedTile=null,episode=0,freshId='';
const doorSvg = key => '<svg class="door-graphic" viewBox="0 0 80 94" aria-hidden="true"><path d="M9 89V36a31 31 0 0 1 62 0v53Z" fill="#6f3c46" stroke="#4d2931" stroke-width="2"/><g class="door-leaf" fill="#ae737d" stroke="#fff0d5" stroke-width="1.4"><path d="M13 87V36a27 27 0 0 1 54 0v51Z"/><path d="M23 75V38a17 17 0 0 1 34 0v37ZM16 86h48" fill="none"/><circle cx="58" cy="55" r="2" fill="#f5da9b"/></g><path d="M6 89h68v3H6Z" fill="#a77b5a"/>'+(
 key==='locked'?'<path d="M34 52v-5a6 6 0 0 1 12 0v5" stroke="#fff2dd" fill="none" stroke-width="2"/><rect x="32" y="51" width="16" height="12" rx="2" fill="#fff2dd"/>':
 key==='complete'?'<circle cx="40" cy="52" r="12" fill="#651631" stroke="#f0b6c1"/><path d="m34 52 4 4 8-9" stroke="#fff2dd" stroke-width="2" fill="none"/>':
 '<path d="m40 40 2 8 8 2-8 2-2 8-2-8-8-2 8-2Z" fill="#ffe5a1"/>')+'</svg>';
function openChallenge(kind,item,b){
 selected={kind,item};episode++;focusedTile=b;
 $('challenge-label').textContent=kind==='puzzles'?'Advent clue sheet · preview':'Room clue sheet · preview';
 $('challenge-title').textContent=item.title;$('challenge-prompt').textContent=item.prompt;
 $('clue-image').replaceChildren(item.image ? Object.assign(node('img'),{src:item.image,alt:item.imageAlt||'Clue illustration'}) : node('span','Clue artwork will appear here'));
 $('answer-form').hidden=state[kind].includes(item.id);
 $('answer').value='';$('check-answer').disabled=false;$('check-answer').textContent='Try demo answer';
 feedback(state[kind].includes(item.id)?'Already completed in this browser.':'No official answers are checked in this demo.',state[kind].includes(item.id)?'ok':'');
 $('challenge').showModal();
}
function feedback(text,tone){$('answer-feedback').textContent=text;$('answer-feedback').dataset.tone=tone}
function renderPuzzles(){
 const day=Number($('demo-day').value);
 $('puzzle-count').textContent=puzzles.filter(p=>state.puzzles.includes(p.id)).length+' of 6 fragments collected';
 $('puzzle-grid').replaceChildren(...puzzles.map(p=>{
  const done=state.puzzles.includes(p.id),locked=p.day>day&&!done,key=done?'complete':locked?'locked':'open';
  const b=node('button','','door');b.type='button';b.disabled=locked;b.dataset.state=key;b.dataset.clueId=p.id;
  b.innerHTML=doorSvg(key);b.append(node('strong',p.title),node('small',p.day+' Dec'),node('span',done?'Solved':locked?'Locked':'Available','badge'));
  b.addEventListener('click',()=>{b.classList.add('opening');openChallenge('puzzles',p,b)});return b;
 }));
 $('fragment-strip').replaceChildren(...puzzles.map((p,i)=>{
  const done=state.puzzles.includes(p.id);
  const f=node('span',done?'✓':String(i+1),'fragment'+(done?' sealed':'')+(freshId===p.id?' fresh':''));
  f.setAttribute('aria-label',p.code+(done?' collected':' missing'));return f;
 }));
}
function renderRooms(){
 const board=$('rooms');
 board.querySelectorAll('.room').forEach(e=>e.remove());
 for(const [i,p] of rooms.entries()){
  const done=state.rooms.includes(p.id),locked=i>0&&!state.rooms.includes(rooms[i-1].id);
  const b=node('button','','room');b.type='button';b.disabled=locked;b.dataset.state=done?'complete':locked?'locked':'open';b.dataset.clueId=p.id;
  b.append(node('small','Room 0'+(i+1)),node('strong',p.title),node('span',done?'Cleared':locked?'Locked':'Current room','badge'));
  b.addEventListener('click',()=>openChallenge('rooms',p,b));board.append(b);
 }
 for(const [i,path] of [...board.querySelectorAll('.trail')].entries())path.classList.toggle('cleared',state.rooms.includes(rooms[i].id));
 const userScore=rooms.filter(r=>state.rooms.includes(r.id)).length;
 const entries=[...demoScores,{name:'You (demo)',score:userScore}].sort((a,b)=>b.score-a.score);
 let rank=0,last=-1;
 $('leaderboard').replaceChildren(...entries.map((e,i)=>{
  if(e.score!==last)rank=i+1;last=e.score;
  const row=node('tr','','');if(e.name==='You (demo)')row.className='player-score';
  row.append(node('td',String(rank)),node('td',e.name),node('td',e.score+' / '+rooms.length));return row;
 }));
}
$('demo-day').addEventListener('change',renderPuzzles);
$('answer-form').addEventListener('submit',async e=>{
 e.preventDefault();if(!selected)return;
 const answer=$('answer').value.trim(),ticket=episode,{kind,item}=selected;
 if(!answer){feedback('Enter a sample answer to continue.','error');$('answer').focus();return}
 $('check-answer').disabled=true;$('check-answer').textContent='Checking…';feedback('Checking the sample answer.','');
 try{
  const result=await adapter.submitAnswer({kind,id:item.id,answer,outcome:$('demo-outcome').value});
  if(ticket!==episode)return;
  if(!result.accepted){feedback('Not quite. This is the demo retry state.','error');$('answer').select();return}
  if(!state[kind].includes(item.id))state[kind].push(item.id);
  freshId=item.id;writeProgress();renderPuzzles();renderRooms();
  $('answer-form').hidden=true;feedback(kind==='puzzles'?'Demo fragment collected.':'Demo room cleared. The next room is open if available.','ok');$('close-clue').focus();
 }catch{
  if(ticket===episode)feedback('Couldn’t check that answer in the demo. You can try again.','error');
 }finally{
  if(ticket===episode){$('check-answer').disabled=false;$('check-answer').textContent='Try demo answer'}
 }
});
$('challenge').addEventListener('close',()=>{
 const id=selected?.item.id;episode++;selected=null;
 document.querySelector('[data-clue-id="'+(id||'none')+'"]')?.focus();
 focusedTile?.classList.remove('opening');
});
function link(url,text){const a=node('a',text,'btn');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function setupForms(){
 let form;
 try{const u=new URL(CONFIG.minecraftFormUrl);
  if(u.origin==='https://docs.google.com'&&/^\/forms\/(?:u\/\d+\/)?d\/(?:e\/)?[\w-]+\/viewform\/?$/.test(u.pathname))form=u;
 }catch{}
 const mount=$('minecraft-form');
 if(form){const embed=new URL(form);embed.searchParams.set('embedded','true');const f=node('iframe','','form-frame');f.src=embed.href;f.title='Minecraft community submission form';f.loading='lazy';mount.append(f,link(form.href,'Open in Google Forms'))}
 else{mount.append(node('span','Registration form not connected','badge preview'),node('p','The official Google Form will appear here when it’s added. No entries are collected in this preview.','muted'))}
 let ticket;
 try{const u=new URL(CONFIG.artTicketUrl);if(u.origin==='https://discord.com'&&/^\/channels\/\d+\/\d+\/\d+\/?$/.test(u.pathname))ticket=u}catch{}
 if(ticket)$('art-action').append(link(ticket.href,'Open private submission panel'));
 else $('art-action').append(node('span','Entry link not connected','badge preview'));
}
const links=[...document.querySelectorAll('[data-page]')],views=[...document.querySelectorAll('[data-view]')];
const ids={puzzles:'puzzles-title',hunt:'hunt-title',art:'art-title',minecraft:'mc-title',credits:'credits-title',schedule:'schedule-title',team:'team-title'};
const destinations={
 puzzles:['Advent Hall','Ruvvi’s Puzzles'],
 hunt:['Lookout Spire Station','Christmas Treasure Hunt'],
 art:['Ornament Junction','Christmas Art Contest'],
 minecraft:['Blockwood Terminal','Minecraft Community']
};
const counter=$('ticket-counter'),ride=$('fiesta-ride');
let current,rideTimer,rideTarget;
function cancelRide(){
 clearTimeout(rideTimer);rideTarget=null;ride.classList.remove('is-running');
 if(ride.open)ride.close();
}
function navigate(focus=false){
 const requested=location.hash.slice(1);
 const page=Object.hasOwn(ids,requested)?requested:null;
 const next=page||(requested==='map'?'map':'tickets');
 counter.hidden=next!=='tickets';
 $('map').hidden=next!=='map';
 $('event-content').hidden=!page;
 for(const v of views)v.hidden=v.dataset.view!==page;
 for(const a of links){if(a.dataset.page===next)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
 if(focus)$(page?ids[page]:next==='map'?'title':'ticket-station-title')?.focus();
 current=next;
}
function finishRide(){
 const target=rideTarget;
 if(!target)return;
 cancelRide();
 location.hash=target;
}
window.addEventListener('hashchange',()=>{if(rideTarget)cancelRide();navigate(true)});
$('skip-ride').addEventListener('click',finishRide);
ride.addEventListener('cancel',event=>{event.preventDefault();finishRide()});
links.forEach(a=>a.addEventListener('click',event=>{
 const target=a.dataset.page;
 if(current===target){$(ids[current])?.focus();return;}
 if(!a.hasAttribute('data-ride')||!Object.hasOwn(destinations,target)||reduce.matches||event.defaultPrevented||
     event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||typeof ride.showModal!=='function')return;
 event.preventDefault();
 if(ride.open)return;
 rideTarget=target;
 $('ride-title').textContent=destinations[target][0];
 $('ride-event').textContent=destinations[target][1];
 ride.showModal();
 $('skip-ride').focus({preventScroll:true});
 ride.classList.add('is-running');
 rideTimer=setTimeout(finishRide,1500);
}));
navigate();
renderPuzzles();renderRooms();setupForms();
const intro=$('intro'),introStage=$('intro-stage'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let introTimer,frame;
function stopIntroPlayback(){clearTimeout(introTimer);cancelAnimationFrame(frame);introStage.classList.remove('playing')}
function startIntroPlayback(){stopIntroPlayback();frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>{if(!intro.open||document.hidden)return;introStage.classList.add('playing');introTimer=setTimeout(()=>{if(intro.open)intro.close()},2800)})})}
let pending=false; // The ticket counter is the first screen. The logo can still be replayed from the map.
function playIntro(){if(intro.open||document.hidden)return;pending=false;intro.showModal();startIntroPlayback()}
$('replay').addEventListener('click',playIntro);
intro.addEventListener('close',stopIntroPlayback);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopIntroPlayback();else if(intro.open)startIntroPlayback();else if(pending&&!reduce.matches)playIntro()});
if(pending)playIntro();
