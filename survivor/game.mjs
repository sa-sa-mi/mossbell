import * as C from './core.mjs?v=2';
import * as V from './rules.mjs?v=2';
import {art} from './art.mjs?v=2';
import {createSoundEngine} from '../sound.mjs?v=28';
import {MIN_PLUS,difficultyLabel} from '../progression.mjs?v=31';

const $=id=>document.getElementById(id);
const root=$('app'), frameEl=$('screen-frame'), map=$('minimap').getContext('2d'), menu=$('menu'), move=$('move'), view=art($('field')), audio=createSoundEngine();
const glyph=['⚔','➶','✶'],keys=new Set(),touch=matchMedia('(any-pointer:coarse)'), portrait=matchMedia('(orientation: portrait)');
let usedTouch=touch.matches,lootTime=0,mapIn=0;
const SAVE='mossbell-survival-preview-v1';
let bank=readBank(),screen='home',race='human',mode='standard',plus=0,g=null,rate=1,result=null,muted=false,cueTime=0,impactWait=0,touchAxis={x:0,y:0},pid=null,origin=null;
const cache=new Map(), escape=s=>String(s??'').replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
function readBank(){try{return V.parseBank(JSON.parse(localStorage.getItem(SAVE)||'null'));}catch{return V.parseBank(null);}}
function persist(next){try{localStorage.setItem(SAVE,JSON.stringify(next));return true;}catch{return false;}}
function fmt(t){t=Math.max(0,Math.ceil(t));return Math.floor(t/60).toString().padStart(2,'0')+':'+(t%60).toString().padStart(2,'0');}
function btn(text,act,v='',cl='',attrs=''){return '<button type="button" data-act="'+act+'" data-value="'+v+'" class="'+cl+'" '+attrs+'>'+text+'</button>';}
const name=(t,k)=>(t==='w'?C.WEAPONS[k]:t==='s'?C.SKILLS[k]:V.RELIC[k])?.[0]??'銀貨';
const symbol=(t,k)=>t==='w'?glyph[C.WEAPONS[k][1]]:t==='s'?(C.SKILLS[k][5]??'✧'):V.RELIC[k][1];
const kind=t=>({w:'武器',s:'スキル',r:'遺物',b:'報酬'}[t]);
const pct=n=>(n<0?'−':'+')+Math.round(Math.abs(n)*1000)/10+'%';
function description(o){
 const k=o.id,t=o.type;
 if(t==='r'){const [, ,label,amount]=V.RELIC[k];return label+' '+(k==='mirror'?'+'+o.rank+'発':pct(amount*o.rank))+(o.rank===1?'':'（合計）');}
 if(t==='w')return C.WEAPONS[k][8].replace(/。AGIで攻撃後の隙が縮む。/,'。');
 if(t==='s')return C.skillDescription(k);
 return 'すべての枠が最大レベル。銀貨5枚を受け取る。';
}
function card(o,i){
 const t=o.type;
 const rank=o.rank>1?(t==='r'?'効果を強化':V.RANK_TEXT[t][o.rank-1]):t==='s'?'自動発動 · 基本 '+C.skillCooldown(o.id,true,g.p)+'秒':t==='w'?'自動攻撃 · 基本 '+C.attackInterval(g.p,{k:o.id}).toFixed(2)+'秒':'';
 return '<button class="tile" type="button" data-act="take" data-value="'+i+'"><span class="type '+t+'">'+(i+1)+'　'+kind(t)+' · '+(o.rank===1?'新規':'Lv '+(o.rank-1)+' → '+o.rank)+'</span><strong>'+escape(name(t,o.id))+'</strong><p>'+escape(description(o))+'</p><span class="foot">'+escape(rank)+'</span></button>';
}
function slots(p,type,empty=true){
 const arr=type==='r'?Object.entries(p.survivor.relics).map(([id,lv])=>[type,id,lv]):['w','s'].flatMap(t=>Object.entries(p.survivor[t]).map(([id,lv])=>[t,id,lv]));
 return arr.map(([t,k,lv])=>'<span class="token '+t+'" title="'+escape(name(t,k)+' Lv '+lv)+'" aria-label="'+escape(name(t,k)+' レベル '+lv)+'">'+symbol(t,k)+'<small>'+lv+'</small></span>').join('')+(empty?'<span class="token empty">·</span>'.repeat(Math.max(0,(type==='r'?V.RELIC_LIMIT:V.attackLimit(p))-arr.length)):'');
}
function list(p,type){
 const arr=type==='r'?Object.entries(p.survivor.relics).map(([id,lv])=>[type,id,lv]):['w','s'].flatMap(t=>Object.entries(p.survivor[t]).map(([id,lv])=>[t,id,lv]));
 return arr.length?'<div class="list">'+arr.map(([t,id,lv])=>'<div><b>'+escape(name(t,id))+' Lv '+lv+'</b><small>'+escape(description({type:t,id,rank:lv}))+'</small></div>').join('')+'</div>':'<p class="sub">未取得</p>';
}
const panel=(label,title,body,cls='')=>'<article class="panel '+cls+'"><div class="kicker">'+label+'</div><h2>'+title+'</h2>'+body+'</article>';
function show(next){
 screen=next;keys.clear();resetStick();menu.hidden=screen==='play';
 $('hud').hidden=!g||!['play','draft','pause'].includes(screen);
 move.hidden=screen!=='play'||!usedTouch;draw();
 if(!menu.hidden){menu.tabIndex=-1;menu.focus({preventScroll:true});}
}
function draw(){
 if(screen==='home'){
  menu.innerHTML='<article class="panel home"><img src="../forest-seal.svg" alt=""><div class="kicker">MOSSBELL · SURVIVAL PREVIEW</div><h1>宵鐘の森</h1><p class="sub">操作は移動だけ。武器とスキルを組み合わせ、鐘が鳴る森で生き延びる。</p><div class="wallet">✦ 銀貨 '+bank.silver+'</div><div class="actions">'+btn('キャラを選ぶ','setup','','primary')+btn('殿堂','hall')+btn('遊び方','help')+'</div><p class="sub" style="margin-top:.85rem"><a href="../">従来版へ</a> · セーブは別々です</p></article>';
 }else if(screen==='help'){
  menu.innerHTML=panel('HOW TO PLAY','遊び方','<p>PCは WASD／矢印キー、スマホは横向き表示で、画面左側をドラッグして移動します。攻撃ボタンも回避ボタンもありません。攻撃は自動です。</p><p>敵を倒すと経験値が直接入り、レベルアップで時間が止まります。3枚から1枚を選び、武器・スキルは同じ攻撃枠、遺物は別の6枠に入ります。同じものを選ぶと最大Lv 5まで強化できます。</p><p>金の宝箱は取得済みの武器・スキル・遺物を1つ強化し、銀貨も手に入ります。エリートの紫の宝箱は2つ強化。小地図のひし形が目印です。銀貨は敗北でも持ち帰り、次回から使うキャラを解放できます。ボスの攻撃は地面の予告で避けましょう。</p><div class="actions">'+btn('戻る','home')+'</div>');
 }else if(screen==='setup'){
  const races=Object.entries(V.RACE).map(([id,r])=>{
   const open=bank.owned.includes(id),current=id===race,button=open?btn(current?'選択中':'選ぶ','select',id,current?'primary':'','aria-pressed="'+current+'"'):btn('✦ '+r.cost+' で解放','unlock',id,'',bank.silver<r.cost?'disabled':'');
   return '<div class="race '+(current?'current':'')+'"><b style="color:'+C.RACES[id][3]+'">'+C.ANCESTRIES[id].mark+' '+C.RACES[id][0]+'</b><small>'+r.text+'</small><small>初期：'+name('w',r.w)+'</small>'+button+'</div>';
  }).join('');
  menu.innerHTML=panel('SELECT','キャラクター','<p class="wallet">✦ 銀貨 '+bank.silver+'　<span class="sub">選択中：'+C.RACES[race][0]+'</span></p><div class="row"><label>長さ <select id="mode"><option value="standard" '+(mode==='standard'?'selected':'')+'>15分</option><option value="short" '+(mode==='short'?'selected':'')+'>5分</option></select></label><label>難易度 <select id="plus">'+Array.from({length:bank.plus-MIN_PLUS+1},(_,i)=>i+MIN_PLUS).map(n=>'<option value="'+n+'" '+(n===plus?'selected':'')+'>'+difficultyLabel(n)+'</option>').join('')+'</select></label>'+btn('出発','start','','primary')+btn('戻る','home')+'</div><div class="raceGrid">'+races+'</div>');
 }else if(screen==='draft'){
  const p=g.p,cards=C.draft(g);
  menu.innerHTML=panel('LEVEL UP · LV '+g.pending[0].lv,'次の一手を選ぶ','<p class="sub">武器・スキル '+(Object.keys(p.survivor.w).length+Object.keys(p.survivor.s).length)+' / '+V.attackLimit(p)+'　　遺物 '+Object.keys(p.survivor.relics).length+' / 6</p><div class="grid">'+cards.map(card).join('')+'</div>','choice');
 }else if(screen==='pause'){
  const p=g.p;
  menu.innerHTML=panel('PAUSED','ビルドを確認','<div class="stats"><span>最大HP '+Math.round(C.maxHP(p))+'</span><span>攻撃力 '+pct(V.growth(p)*(1+V.bonus(p,'force'))-1)+'</span><span>移動速度 '+pct(V.growth(p)*(V.RACE[p.race].move??1)*(1+V.bonus(p,'stride'))-1)+'</span></div><h3>武器・スキル</h3>'+list(p,'w')+'<h3>遺物</h3>'+list(p,'r')+'<div class="actions">'+btn('再開','resume','','primary')+btn(muted?'音：オフ':'音：オン','audio')+btn('ランを終了','quit')+'</div>');
 }else if(screen==='quit'){
  menu.innerHTML=panel('RETIRE','ランを終了する？','<p class="sub">獲得した銀貨は持ち帰れます。このランは再開できません。</p><div class="actions">'+btn('続ける','resume','','primary')+btn('銀貨を持って終了','retire')+'</div>');
 }else if(screen==='result'){
  menu.innerHTML=panel(result.won?'SURVIVED':'RUN ENDED',result.won?'最後の鐘を越えた':result.retired?'森を出た':'森に倒れた','<p class="sub">'+C.RACES[g.race][0]+' · Lv '+g.p.lv+' · 撃破 '+g.kills+' · '+fmt(g.sim)+'</p><p class="wallet">持ち帰り：銀貨 '+result.award+' 枚'+(!result.saved?'（このブラウザでは保存できませんでした）':'')+'</p>'+(result.unlock?'<p>難易度 '+difficultyLabel(bank.plus)+' を解放</p>':'')+'<div class="actions">'+btn('キャラを選ぶ','setup','','primary')+btn('タイトル','home')+'</div>');
 }else if(screen==='hall'){
  menu.innerHTML=panel('RECORDS','殿堂',(bank.records.length?'<div class="list">'+bank.records.map(r=>'<div><b>'+C.RACES[r.race][0]+' · 撃破 '+Math.floor(r.kills)+'</b><small>'+fmt(r.seconds||0)+' · '+difficultyLabel(r.plus)+'</small></div>').join('')+'</div>':'<p class="sub">まだクリア記録がありません。</p>')+'<div class="actions">'+btn('戻る','home')+'</div>');
 }
}
function end(retired=false){
 if(result)return;
 const p=g.p,r={id:'survivor:'+g.seed,won:g.state==='won',retired,race:g.race,kills:g.kills,lv:p.lv,seconds:g.sim,mode:g.loop.mode,plus:g.loop.plus,mint:V.bonus(p,'mint'),coins:p.gold};
 const q=V.bankRun(bank,r),saved=persist(q.bank);
 result={...r,award:q.award,saved,unlock:q.bank.plus>bank.plus};bank=q.bank;
 audio.play(r.won?'finale':'hurt');show('result');
}
function action(k,value){
 audio.ready();
 if(k==='start'&&screen==='setup'){
  if(!bank.owned.includes(race))return;
  const seed=crypto.getRandomValues(new Uint32Array(1))[0]||1;
  g=C.survivorRun(race,seed,mode,plus);rate=1;result=null;cueTime=lootTime=mapIn=0;cache.clear();timeDebt=0;show('play');audio.play('journey');
 }else if(k==='select'&&bank.owned.includes(value)){
  race=value;draw();menu.querySelector('[data-act="start"]')?.focus({preventScroll:true});
 }else if(k==='unlock'){
  const q=V.purchase(bank,value);if(q){bank=q;persist(bank);race=value;draw();audio.play('loot');}
 }else if(k==='take'&&screen==='draft'&&C.takeDraft(g,Number(value))){
  audio.play('loot');show(g.pending.length?'draft':'play');
 }else if(k==='speed'&&screen==='play'){rate=rate===1?2:1;$('speed').textContent=rate+'×';}
 else if(k==='pause'&&screen==='play')show('pause');
 else if(k==='resume'&&(screen==='pause'||screen==='quit'))show('play');
 else if(k==='quit'&&screen==='pause')show('quit');
 else if(k==='retire'&&screen==='quit')end(true);
 else if(k==='audio'&&screen==='pause'){muted=!muted;audio.mute(muted);draw();}
 else if(['home','help','hall','setup'].includes(k)){
  if(k==='home'||k==='setup'){g=null;$('speed').textContent='1×';}
  show(k);
 }
}
root.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(b)action(b.dataset.act,b.dataset.value);});
menu.addEventListener('change',e=>{if(e.target.id==='mode')mode=e.target.value;if(e.target.id==='plus')plus=Number(e.target.value);});
const movement=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
addEventListener('keydown',e=>{
 if(e.code==='Escape'&&!e.repeat){if(screen==='play')show('pause');else if(screen==='pause')show('play');else if(screen==='quit')show('pause');return;}
 if(screen==='draft'&&!e.repeat&&/^Digit[123]$/.test(e.code)){action('take',Number(e.code.at(-1))-1);return;}
 if(screen!=='play'||!movement.includes(e.code))return;
 keys.add(e.code);e.preventDefault();
});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{if(screen==='play')show('pause');});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&screen==='play')show('pause');});
function resetStick(){pid=null;origin=null;$('stick').style.left='';$('stick').style.top='';$('stick').style.bottom='';$('stick').firstElementChild.style.transform='';touchAxis={x:0,y:0};}
function local(e){
 const rect=frameEl.getBoundingClientRect();
 return V.localPoint(e.clientX,e.clientY,rect,usedTouch&&portrait.matches&&frameEl.clientWidth>frameEl.clientHeight);
}
function setStick(e){const [x,y]=local(e),dx=x-origin.x,dy=y-origin.y,d=Math.hypot(dx,dy),rad=38,scale=d>rad?rad/d:1;touchAxis={x:d<7?0:dx*scale/rad,y:d<7?0:dy*scale/rad};$('stick').firstElementChild.style.transform='translate('+dx*scale+'px,'+dy*scale+'px)';}
move.addEventListener('pointerdown',e=>{
 if(screen!=='play'||pid!==null)return;
 e.preventDefault();audio.ready();pid=e.pointerId;const [x,y]=local(e);origin={x,y};
 const ring=$('stick');ring.style.left=(x-39)+'px';ring.style.top=(y-39)+'px';ring.style.bottom='auto';
 move.setPointerCapture(pid);setStick(e);
},{passive:false});
move.addEventListener('pointermove',e=>{if(pid===e.pointerId)setStick(e);});
for(const event of ['pointerup','pointercancel','lostpointercapture'])move.addEventListener(event,e=>{if(pid===e.pointerId)resetStick();});
for(const event of ['gesturestart','gesturechange','contextmenu','selectstart'])root.addEventListener(event,e=>{if(screen==='play')e.preventDefault();},{passive:false});
function syncLayout(){
 document.documentElement.classList.toggle('touch-mode',usedTouch);
 move.hidden=screen!=='play'||!usedTouch;resetStick();keys.clear();view.requestResize();
}
touch.addEventListener('change',()=>{usedTouch=touch.matches;syncLayout();});
portrait.addEventListener('change',syncLayout);
root.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!usedTouch){usedTouch=true;syncLayout();}},{capture:true});
function html(id,value){if(cache.get(id)!==value){cache.set(id,value);$(id).innerHTML=value;}}
function bar(id,f){$(id).style.width=(Math.max(0,Math.min(1,f))*100).toFixed(2)+'%';}
function drawMap(){
 const scale=(x,y)=>[6+x/C.WORLD.w*116,6+y/C.WORLD.h*78];
 map.clearRect(0,0,128,90);map.fillStyle='#212531';map.fillRect(0,0,128,90);
 if(g.arena){const [x,y]=scale(g.arena.x,g.arena.y);map.beginPath();map.ellipse(x,y,g.arena.r/C.WORLD.w*116,g.arena.r/C.WORLD.h*78,0,0,Math.PI*2);map.strokeStyle='#bb8d79';map.stroke();}
 function pin(o,color,r,diamond=false){
  const [x,y]=scale(o.x,o.y);map.beginPath();
  if(diamond){map.moveTo(x,y-r);map.lineTo(x+r,y);map.lineTo(x,y+r);map.lineTo(x-r,y);map.closePath();}
  else map.arc(x,y,r,0,Math.PI*2);
  map.fillStyle=color;map.fill();
 }
 for(const o of [...g.boxes,...g.drops])if(o.kind==='chest'&&!o.open)pin(o,o.rare?'#c6b4ff':'#d7b877',o.rare?3:2,true);
 for(const e of g.entities)if(!e.dead&&(e.elite||e.boss))pin(e,'#df8c87',e.boss?3:2);
 pin(g.p,'#f8ebbb',3);
}
function hud(delta){
 const p=g.p,b=g.entities.find(e=>e.boss&&!e.dead),bell=C.bellTimes(g)[g.phase];
 html('label',b?'ボス戦':('次の鐘 '+(g.phase+1)+' / '+C.bellTimes(g).length));
 html('timer',b?'⚑':fmt((bell??g.t)-g.t));bar('playerXp',p.xp/C.survivorXP(p.lv));
 html('raceMark',C.ANCESTRIES[p.race].mark);html('statusText','<b>LV '+p.lv+' · '+C.RACES[p.race][0]+'</b>');
 html('balance','<b>✦</b> '+p.gold+'　<span>撃破 '+g.kills+'</span>');
 const next=C.nextBoss(g);html('forecast',next?'次のボス　'+escape(next.name)+'<b>弱点 '+escape(C.ELEMENTS[next.weak]?.name??'なし')+'</b>':'');
 if((mapIn-=delta)<=0){mapIn=.12;drawMap();}
 const max=C.maxHP(p);bar('hp',p.hp/max);html('hpReadout',Math.ceil(p.hp)+' / '+Math.ceil(max));$('hp').parentElement.setAttribute('aria-label','HP '+Math.ceil(p.hp)+' / '+Math.ceil(max));
 html('attacks',slots(p,'w'));html('relics',slots(p,'r'));
 $('boss').hidden=!b;if(b){html('bossName',escape(b.name)+'　弱点 '+(C.ELEMENTS[b.weak]?.name??'なし'));bar('bossHp',b.hp/b.max);}
 html('notice',escape(g.feed[0]?.s??''));$('banner').hidden=cueTime<=0;$('lootCue').hidden=lootTime<=0;
}
let prior=performance.now(),timeDebt=0;
const dt=1/60,pressed=(a,b)=>keys.has(a)||keys.has(b);
function frame(now){
 const delta=Math.min(.05,Math.max(0,(now-prior)/1000));prior=now;
 if(screen==='play'&&g){
  timeDebt+=delta*rate;cueTime=Math.max(0,cueTime-delta);lootTime=Math.max(0,lootTime-delta);impactWait=Math.max(0,impactWait-delta);
  const x=Number(pressed('KeyD','ArrowRight'))-Number(pressed('KeyA','ArrowLeft'))+touchAxis.x,y=Number(pressed('KeyS','ArrowDown'))-Number(pressed('KeyW','ArrowUp'))+touchAxis.y;
  const phase=g.phase;
  while(timeDebt>=dt&&g.state==='play'&&!g.pending.length){C.step(g,dt,{x,y,a:(x||y)?Math.atan2(y,x):g.p.face});timeDebt-=dt;C.touchWorld(g);}
  if(g.treasureCue){
   const o=g.treasureCue;g.treasureCue=null;lootTime=3.6;
   html('lootCue','<strong>'+(o.rare?'希少宝箱':'宝箱を開けた')+'</strong><span>'+escape([...o.labels,'銀貨 +'+o.coins].join('　／　'))+'</span>');
   audio.play(o.rare?'quest':'loot',.9);
  }
  if(g.weaponSounds?.length){audio.play(g.weaponSounds[0].key,.42);g.weaponSounds.length=0;}
  if(g.skillSound){audio.play(g.skillSound,.54);g.skillSound=null;}
  if(g.impactCue&&impactWait<=0){audio.play(g.impactCue.rank>=3?'impactHeavy':g.impactCue.rank===2?'impactShield':'impact',.54);g.impactCue=null;impactWait=.09;}
  if(phase!==g.phase&&g.bossCleared&&g.state==='play'){cueTime=1.9;html('banner',escape(g.bossCleared.name)+' 撃破');audio.play('clear');}
  if(g.state!=='play')end();
  else if(g.pending.length){timeDebt=0;audio.play('level');show('draft');}
 }
 view.render(g,delta,now/1000,null,screen);
 if(g&&!$('hud').hidden)hud(delta);
 requestAnimationFrame(frame);
}
addEventListener('storage',e=>{if(e.key===SAVE){bank=readBank();plus=Math.min(plus,bank.plus);if(['home','setup','hall'].includes(screen))draw();}});
syncLayout();show('home');requestAnimationFrame(frame);
