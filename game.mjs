import {OPTIONS_KEY,UI_SIZES,options as normalizeOptions,frameBudget,nearbyTap} from './mobile-options.mjs?v=28';
import * as P from './progression.mjs?v=31';
import * as C from './core.mjs?v=31';
import {art} from './art.mjs?v=31';
import {codexPanel,CODEX_REGIONS} from './codex.mjs?v=31';
import {createSoundEngine} from './sound.mjs?v=28';
import * as S from './story.mjs?v=23';
import * as E from './story-economy.mjs?v=23';
import {storyIntro,storyHelp,storyView,storyPouch,forestEnd,storyArrival,storyDifficultyPanel,storySavePanel} from './story-ui.mjs?v=23';
import {BACKUP_MAX_BYTES,exportStorySave,parseStorySave,browserStoryState} from './story-save.mjs?v=23';
import {storyMapView,storyPinStyle} from './story-map.mjs?v=23';
const el=id=>document.getElementById(id), canvas=el('field'),view=art(canvas),ov=el('overlay'),map=el('map').getContext('2d');
const bind=(id,fn)=>el(id).addEventListener('click',fn);
const CAT=['近接','物理遠距離','魔法遠距離'], ST=['筋力','敏捷','知力','体力'];
const marks={human:'灯',orc:'牙',elf:'角'};
// Paused for the public build. Keep the campaign and its storage keys intact.
const STORY_ENABLED=false;
const SAVE='mossbell-hall-v1', CONT='mossbell-run-checkpoint-v1', STORY_SAVE='mossbell-forest-story-v1', STORY_PRE_CAMPAIGN='mossbell-forest-before-campaign-v1';
let settingsBack='home',prefs=normalizeOptions(null);
try{prefs=normalizeOptions(JSON.parse(localStorage.getItem(OPTIONS_KEY)||'null'),localStorage.getItem('mossbell-mute')==='true');}catch{}
let lossAward=null;
let loopLevel=0,selectedMode='standard',upTab='base',runAward=null,runSetup=null;
let entryMode='run',storyScreen='camp',storyFeedback='',storyReturn='play',storyHelpBack='menu',saveElapsed=0,storyRematch='';
const storyUI={forgeGroup:'weapon',recipe:'',material:'',mapView:'local',forgeAll:false,stashGear:false};
let storyClear={},difficultyTo='hard',pendingStoryRestore=null,checkedLegacyBackup=false,autoSavePending=false;
const saveInfo=o=>o?{field:fieldInfo(o).name,level:o.p.lv,hard:o.story.campaign?.mode==='hard'}:null;
const fieldInfo=run=>S.campaignInfo?.(run)??{id:'forest',index:0,name:'宵鐘の森'};
const keys=new Set(), edge=new Set(), salvagePicks=new Set();
let salvageMode=false,salvageConfirm=false,salvageReceipt='',previewRace='human',arsenalKind=0,codexKind='relics',codexRegion='plains',helpBack='home',bagKind='w';
const clearSalvage=()=>{salvageMode=salvageConfirm=false;salvagePicks.clear();salvageReceipt='';};
let bossBannerTime=0,lastStoryCue=null;
const unseenCount=items=>items.reduce((n,it)=>n+Number(!!it.unseen),0);
let hudCache={},g=null,screen='home',tab='kit',race=null,seed=0,cards=[],merchant=null,held=false,mouse=null,directional=false,stick={x:0,y:0},touchFire=false,usedTouch=matchMedia('(pointer: coarse)').matches,last=performance.now(),mapEvery=0,time=0,acc=0,storeNotice='',savedWin=false,bagPick='';
function makeSeed(){return crypto.getRandomValues(new Uint32Array(1))[0]||1;}
function timefmt(t){const n=Math.max(0,Math.ceil(t));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');}
function hall(){
 try {const x=JSON.parse(localStorage.getItem(SAVE)||'[]');return Array.isArray(x)?x.filter(a=>a&&C.RACES[a.race]&&C.WEAPONS[a.item?.k]&&Array.isArray(a.stats)&&Array.isArray(a.slots)).slice(0,30):[];} catch{return [];}
}
function readProfile(){
 try{
  const raw=JSON.parse(localStorage.getItem(P.PROFILE_KEY)||'null');
  const old=hall().length;
  return P.profile(raw??{clears:old,plus:old?1:0});
 }catch{return P.profile(null);}
}
function saveProfile(state){try{localStorage.setItem(P.PROFILE_KEY,JSON.stringify(state));return true;}catch{return false;}}
const unlockTables={race:C.RACES,weapon:C.WEAPONS,job:C.JOBS,skill:C.SKILLS};
const unlockNames=batch=>batch?Object.entries(batch).flatMap(([type,ids])=>ids.map(id=>unlockTables[type][id]?.[0])).filter(Boolean).map(safe).join('、'):'';
function upgradeScreen(){
 const state=readProfile();
 const tabs=[['base','ステータス'],['skillTraining','全体スキル'],['skill','個別スキル'],['relic','遺物'],['path','解放一覧']].map(([id,label])=>'<button type="button" class="btn quiet" data-act="uptab" data-v="'+id+'" aria-pressed="'+(upTab===id)+'">'+label+'</button>').join('');
 const list=upTab==='path'?P.RELEASES.map((batch,i)=>'<article class="upgrade-tile"><b>'+(i?'通算 '+i+' クリア':'最初から')+' · '+(i<=state.clears?'解放済み':'未解放')+'</b><small>'+unlockNames(batch)+'</small></article>').join(''):
 Object.entries(upTab==='base'?P.TRAINING:upTab==='skillTraining'?P.SKILL_TRAINING:upTab==='skill'?C.SKILLS:C.RELICS).map(([id,row])=>{
  const {level,cap,cost}=P.quote(state,upTab,id);
  const locked=upTab==='skill'&&state.clears<P.opensAt('skill',id);
  const summary=upTab==='base'||upTab==='skillTraining'?row[1]:upTab==='skill'?P.skillSummary(id):P.relicSummary(id);
  const current=upTab==='skillTraining'?'<small>現在 '+(id==='power'?'+'+level*6:'−'+level*4)+'%</small>':'';
  return '<article class="upgrade-tile"><b>'+safe(row[0])+' <span>Lv '+level+'/'+cap+'</span></b><small>'+safe(summary)+' / 段階</small>'+current+'<button type="button" class="btn mini '+(locked?'quiet':'')+'" data-act="upgrade" data-v="'+id+'" '+(locked||level>=cap||state.silver<cost?'disabled':'')+'>'+(locked?'解放：'+P.opensAt('skill',id)+'クリア':level>=cap?'最大':'強化　銀貨 '+cost)+'</button></article>';
 }).join('');
 return '<div class="panel upgrade-panel"><header><div><div class="eyebrow">LEGACY</div><h2>恒久強化</h2></div>'+button('タイトルへ','home','','quiet')+'</header><p class="upgrade-caption">持ち帰った銀貨 <b>'+state.silver+'</b>　・　通算クリア <b>'+state.clears+'</b><br>強化は次の新しいランから有効。遺物・スキルはラン中に入手して初めて効果を発揮します。'+(upTab==='skillTraining'?'<br>通常攻撃・遺物・種族の固有技は対象外。個別スキル強化とは重複します。':'')+'</p><nav class="upgrade-tabs" aria-label="恒久強化の分類">'+tabs+'</nav><div class="upgrade-grid" data-scroll="legacy-'+upTab+'">'+list+'</div></div>';
}
function difficultyScreen(){
 const state=readProfile(),opts=Array.from({length:P.MAX_PLUS-P.MIN_PLUS+1},(_,j)=>{
  const i=j+P.MIN_PLUS;
  return '<button type="button" data-act="setplus" data-v="'+i+'" class="btn '+(loopLevel===i?'primary':'quiet')+'" aria-pressed="'+(loopLevel===i)+'" '+(i>state.plus?'disabled':'')+'>'+P.difficultyLabel(i)+'</button>';
 }).join('');
 const modes=Object.entries(P.MODE).map(([id,m])=>'<button type="button" data-act="setmode" data-v="'+id+'" class="btn '+(id===selectedMode?'primary':'quiet')+'" aria-pressed="'+(id===selectedMode)+'">'+m.label+'ラン</button>').join('');
 const {hp,power,xp}=P.modifiers(loopLevel),m=P.MODE[selectedMode];
 const detail='敵HP補正 '+Math.round(hp*100)+'% · 敵の攻撃力 '+Math.round(power*100)+'% · 取得XP '+Math.round(xp*m.xp*100)+'%<br><b>銀貨の持ち帰り '+Math.round(P.silverRate(loopLevel)*100)+'%</b> · クリア報酬 +'+P.clearBonus(loopLevel,selectedMode)+'枚';
 return panel('NEW RUN','ランを設定','マイナス難易度は最初から選べます。次の難易度は、通常以上の解放済み最高難易度をクリアすると解放。','<div class="run-mode-grid" role="group" aria-label="ランの長さ">'+modes+'</div><p class="run-mode-caption">'+m.bells.map(t=>t/60+'分').join('・')+'にボス。どちらのランも通算クリアにカウントされます。</p><div class="difficulty-grid" role="group" aria-label="難易度">'+opts+'</div><p class="journal">'+detail+'</p>',button('種族を選ぶ','chooseorigin','','primary')+button('戻る','home','','quiet'),'difficulty-panel');
}
function savedCheckpoint(){
 try{const o=JSON.parse(localStorage.getItem(CONT)||'null');
 if([1,2,3].includes(o?.version)&&[1,2].includes(o.data?.phase)&&C.RACES[o.data.race]&&C.JOBS[o.data.p?.job]&&Array.isArray(o.data.p.bag)&&C.WEAPONS[C.weapon(o.data.p)?.k]){
  const d=o.data;if(o.version===3)return d;
  const scale=q=>o.version===1?{...q,x:q.x*C.WORLD.w/2400,y:q.y*C.WORLD.h/1760}:q;
  const t=(C.BELL_TIMES??[300,600,900])[d.phase-1];
  const oldFightTime=Math.max(0,(d.sim||0)-(d.t||0));
  return {...d,t,sim:t+oldFightTime,p:{...scale(d.p),raceCd:0,relics:d.p.relics??['wisp']},boxes:d.boxes.map(scale),merchants:d.merchants.map(scale),drops:d.drops.map(scale),eliteAt:t+60,packAt:t+25};
 }
 }catch{} return null;
}
const STORY_PRE_RESTORE='mossbell-story-before-restore-v1';
function savedStoryState(){
 try{return browserStoryState(localStorage,S,[['current',STORY_SAVE],['restore',STORY_PRE_RESTORE],['legacy',STORY_PRE_CAMPAIGN]]);}
 catch{return {game:null,hasData:true,problem:true};}
}
const readStory=()=>savedStoryState().game;
function writeStory(){
 if(!g?.story)return false;
 try{
  const payload=S.packStory(g);if(!payload||!payload.state)throw new Error('Could not save campaign state.');
  if(!checkedLegacyBackup){
   checkedLegacyBackup=true;
   try{
    const previous=localStorage.getItem(STORY_SAVE);
    if(previous&&!localStorage.getItem(STORY_PRE_CAMPAIGN)){
     const old=JSON.parse(previous);
     if(old?.state?.story&&!old.state.story.campaign&&S.unpackStory(old))localStorage.setItem(STORY_PRE_CAMPAIGN,previous);
    }
   }catch{}
  }
  localStorage.setItem(STORY_SAVE,JSON.stringify(payload));saveElapsed=0;return true;
 }
 catch{storyFeedback='セーブできませんでした。ブラウザの保存設定や空き容量を確認してください。';return false;}
}
function queueStoryAutosave(){
 if(autoSavePending||!g?.story)return;
 autoSavePending=true;saveElapsed=0;
 const active=g,save=()=>{autoSavePending=false;if(g===active&&g?.story)writeStory();};
 if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(save,{timeout:1200});
 else setTimeout(save,120);
}
function startStory(next){
 if(!next)return;g=next;tab='kit';bagPick='';bagKind='w';storyFeedback='';saveElapsed=0;storyClear={};Object.assign(storyUI,{forgeGroup:'weapon',recipe:'',material:'',mapView:'local',forgeAll:false,stashGear:false});
 view.cam.x=g.p.x;view.cam.y=g.p.y;change(g.state==='dead'?'storydead':'play');
}
function openStory(which,back='play'){
 if(!g?.story)return;storyScreen=which;if(which==='map')storyUI.mapView='local';storyReturn=back;storyFeedback='';change('storymenu');
}
function keepCheckpoint(){if(!g?.saved||g.pace!==1)return;
 try{localStorage.setItem(CONT,JSON.stringify({version:3,data:g.saved}));}catch{}
}
function discardCheckpoint(){if(!g)return;try{if(savedCheckpoint()?.seed===g.seed)localStorage.removeItem(CONT);}catch{}}
function bankDefeat(){
 lossAward=null;storeNotice='';
 if(!g||g.story||g.pace!==1||g.state!=='dead')return;
 const earned=P.claimLoss(readProfile(),'run:'+g.seed,g.p.gold,g.loop?.plus);
 if(!earned)return;
 if(earned.silver&&!saveProfile(earned.state)){storeNotice='銀貨を保存できませんでした。';return;}
 lossAward=earned;
}
function remember(){
 if(g?.story||savedWin||g.pace!==1||g.state!=='won')return;
 savedWin=true;runAward=null;storeNotice='';
 const oldHall=hall(),id='run:'+g.seed;
 const earned=P.claim(readProfile(),id,g.loop?.plus??0,g.p.gold,g.loop?.mode);
 if(earned&&!saveProfile(earned.state)){
  savedWin=false;storeNotice='このブラウザでは銀貨と解放状況を保存できませんでした。';return;
 }
 runAward=earned;discardCheckpoint();
 if(earned)try{localStorage.setItem(SAVE,JSON.stringify([C.record(g),...oldHall].slice(0,30)));}catch{storeNotice='進捗と銀貨は保存しましたが、殿堂には記録できませんでした。';}
}
const safe=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
function button(txt,act,value='',style=''){return '<button class="btn '+style+'" data-act="'+act+'" data-v="'+safe(value)+'">'+txt+'</button>';}
function journalIcon(action,label,path,pressed){
 return '<button type="button" class="btn journal-icon" data-act="'+action+'" title="'+label+'" aria-label="'+label+'"'+(pressed===undefined?'':' aria-pressed="'+pressed+'"')+'><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg></button>';
}
const currentArmed=p=>C.weapon(p)?.k!=='woodblade';
const gearLv=it=>g?.story?(it?.level??1):it?.t;
const rarity=it=>((g?.story?E.STORY_RARITY:C.RARITY)[it.rarity||0]??'コモン');
const equipStory=(it)=>!g?.story||E.canEquipStory(g,it)===true;
const needGear=it=>!equipStory(it)?'<span class="tag">必要Lv '+gearLv(it)+'</span>':'';
const affinity=w=>'適正 '+C.STAT[w[2]]+'（'+ST[w[2]]+'）';
function tag(s){return '<span class="tag">'+s+'</span>';}
function card(title,header,mark,desc,foot,act,v){return '<button class="card" data-act="'+act+'" data-v="'+safe(v)+'"><span class="mark">'+mark+'</span><span class="eyebrow">'+header+'</span><strong>'+title+'</strong><small>'+desc+'</small>'+(foot?'<div class="statsline">'+foot+'</div>':'')+'</button>';}
function gearIcon(k){
 k=C.weaponModel?.(k)??k;const p={flail:'M6 31l7-11m0 0 3-6 5-2 1-4m0 0 4-3 5 2 1 5-4 4-5-2-1-6z',scatter:'M5 23l6-3L25 9l5 1-1 4-8 6-4 8-7 3z M19 11l-6-6 M24 8l-1-6 M29 7l5-5',sentinel:'M16 31l2-15m0 0-6-5 1-6 6-3 7 3 1 6-9 5z M19 5l4 5-5 3-2-4z',spear:'M5 31 26 10m-6 1 12-7-6 13-6-6',chakram:'M28 18a10 10 0 1 1-20 0 10 10 0 1 1 20 0z M23 18a5 5 0 1 0-10 0 5 5 0 1 0 10 0z',club:'M8 27 20 10l8-4 3 4-5 8L12 30z',gloves:'M6 21v-9l4-4 3 4 3-5 3 4 4-1 5 7-4 9H12z',twins:'M7 27 23 8l4-2-1 6L10 30z M24 27 9 9 5 7l1 6 15 17z',sword:'M8 29l3-5-3-4 3-2 4 3L26 5l5-2-1 6-12 14 3 4-2 3-5-4-3 5z',bow:'M7 6q21 6 20 22M7 6l20 22M10 21 28 6m-8 2 8-2-2 8',cross:'M5 16q13-10 26 0l-9 4H14z M16 10v18h5V10m-4 3 4-5 4 5',sling:'M14 31V18L5 8l3-3 9 9 10-9 3 3-10 11v12z M7 8l20 0',staff:'M11 31 20 13m-3-7 5-4 6 4v7l-6 3-5-4z',wand:'M9 29 24 10m4-9v7m-4-3h8m-12 9 4-4',tome:'M5 8q6-3 13 0 6-3 13 0v18q-6-2-13 1-7-3-13 0z M18 8v19m-9-13 5 1m8 0 5-1'};
 return '<svg class="gear-icon" aria-hidden="true" viewBox="0 0 36 36"><path d="'+(p[k]||p.sword)+'" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"/></svg>';
}
const armorShapes={
 head:'M5 23v-5a13 13 0 0 1 26 0v5H22l-4-6-4 6z M18 5v12',
 body:'M12 7 6 9 3 18l6 3 3-5v14h12V16l3 5 6-3-3-9-6-2-6 5z M18 12v14',
 hands:'M10 30 7 17l4-4 4 4V8l4-2 3 4 3-1 4 4-3 15z',
 legs:'M10 6h16l3 24h-9l-2-13-2 13H7z M10 11h16',
 feet:'M11 6h13v13l6 4 2 6H7l1-5l3-6z M9 25h21',
 ring:'M12 11l6-7 6 7-6 5z M12 12a10 10 0 1 0 12 0'
};
function slotIcon(k){
 if(!armorShapes[k])return gearIcon(k);
 return '<svg class="gear-icon" aria-hidden="true" viewBox="0 0 36 36"><path d="'+armorShapes[k]+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>';
}
const pct=n=>Math.round(n*100);
const elementInfo=k=>C.ELEMENTS?.[k]??{name:'無属性',color:'#f0e8df',icon:'◇'};
function elementTag(k){
 const e=elementInfo(k);return '<span class="element-tag" style="--element:'+safe(e.color)+'">'+safe(e.icon)+' '+safe(e.name)+'</span>';
}
const weaponElement=it=>C.weaponElement?.(it)??'neutral';
const ancestry=k=>C.ANCESTRIES?.[k]??{mark:marks[k]||'◇',active:'固有スキル',passive:'',description:'',cooldown:30};
function resistText(res){
 return Object.entries(res||{}).filter(([,v])=>Math.abs(v)>=.005).map(([k,v])=>elementTag(k)+' '+(v>0?'+':'')+pct(v)+'%').join('　');
}
function itemGiftText(it){
 const gift=C.weaponGift?.(it);return gift?'<br><b class="gift-name">'+safe(gift.name)+'</b>：'+safe(gift.description):'';
}
const canBreak=(p,id)=>C.canSalvage(p,id)&&!(g?.story&&E.presetProtectsItem(g,C.gearItem(p,id)));
function breakValue(p,id){
 if(!canBreak(p,id))return 0;const i=Number(id.slice(2));
 return id[0]==='w'?C.recycleValue(p.bag[i]):C.gearValue(p.armory[i]);
}
function modsText(it){
 const a=C.armorMods(it);return [...a.stats.flatMap((v,i)=>v?[C.STAT[i]+' +'+v]:[]),...(a.def?['防御 +'+a.def]:[]),...(a.xp?['経験値 +'+pct(a.xp)+'%']:[]),...(a.haste?['攻撃速度 +'+pct(a.haste)+'%']:[])].join(' ・ ')+(a.res&&Object.values(a.res).some(v=>v)?'<br>耐性：'+resistText(a.res):'');
}
function storyComparison(p,item,type,slot){
 if(!g?.story||!item)return '';
 const old=type==='w'?C.weapon(p):p.gear?.[slot];
 if(!old||old===item)return '';
 const diff=(n,places=0)=>{const v=Number(n.toFixed(places));return (v>0?'+':'')+v;};
 const compare=type==='w'?
  [['威力',C.dmg(p,item)-C.dmg(p,old)],['間隔',C.attackInterval(p,item)-C.attackInterval(p,old),'秒',2],['射程',C.itemReach(p,item)-C.itemReach(p,old)]]:
  (()=>{const a=C.armorMods(item),b=C.armorMods(old);return [['防御',a.def-b.def,'',1],...a.stats.map((v,i)=>[C.STAT[i],v-b.stats[i]]),['経験値',(a.xp-b.xp)*100,'%',0],['攻撃速度',(a.haste-b.haste)*100,'%',0]];})();
 const changes=compare.filter(([,value])=>Math.abs(value)>.005);
 return changes.length?'<p class="journal gear-compare"><small>装備中との差：</small>'+changes.map(([label,val,unit='',places=0])=>label+' '+diff(val,places)+unit).join(' ・ ')+'</p>':'';
}
function kitScreen(p){
 const [type,ref]=(bagPick||(bagKind==='w'?'w:'+p.equip:'a:0')).split(':'),index=+ref;
 const bonus=C.armorBonuses(p),current=C.weapon(p),item=type==='a'?p.armory[index]:type==='e'?p.gear[ref]:p.bag[index];
 const armor=item&&C.ARMOR[item.k],weapon=item&&C.WEAPONS[item.k],selection=item?type+':'+ref:'';
 const list=bagKind==='w'?
  p.bag.map((it,i)=>[it,'w:'+i,(it.name??C.WEAPONS[it.k][0]),it.k,i===p.equip?'装備中':'装備Lv '+gearLv(it),['common','uncommon','rare','epic','legendary','mythic','unique'][it.rarity||0]]):
  p.armory.map((it,i)=>[it,'a:'+i,(it.name??C.ARMOR[it.k][0]),C.ARMOR[it.k][1],'装備Lv '+gearLv(it),['common','uncommon','rare'][it.t-1]]);
 const tiles=list.map(([it,id,display,icon,label,rarity])=>{
  const selected=salvageMode?salvagePicks.has(id):id===selection;
  return '<button class="bag-tile" data-act="'+(salvageMode?'pickbreak':'inspect')+'" data-v="'+id+'" data-item="'+id+'" data-tier="'+rarity+'" aria-pressed="'+selected+'" '+(salvageMode&&!canBreak(p,id)?'disabled':'')+' title="'+display+'">'+slotIcon(icon)+(it.unseen?'<span class="tile-new" aria-label="未確認の装備">NEW</span>':'')+(it.favorite?'<span class="tile-favorite" role="img" aria-label="お気に入り">★</span>':'')+'<b>'+display+'</b><small class="item-kind">'+(id[0]==='w'?'武器 · '+C.STAT[C.WEAPONS[it.k][2]]:'防具 · '+C.ARMOR_SLOTS[C.ARMOR[it.k][1]])+'</small><small>'+label+'</small>'+((id[0]==='w'&&weaponElement(it)!=='neutral')?'<i class="tile-element" style="color:'+safe(elementInfo(weaponElement(it)).color)+'">'+safe(elementInfo(weaponElement(it)).icon)+'</i>':'')+'</button>';
 }).join('');
 const chosen=[...salvagePicks].filter(id=>canBreak(p,id)),amount=chosen.reduce((n,id)=>n+breakValue(p,id),0);
 const bagTabs='<div class="bag-kinds" role="group" aria-label="手荷物の分類">'+[['w','武器',p.bag.length],['a','防具',p.armory.length]].map(([id,label,n])=>{
  const count=chosen.filter(it=>it[0]===id).length,unread=unseenCount(id==='w'?p.bag:p.armory);
  return '<button type="button" class="btn mini bag-kind" data-act="bagkind" data-v="'+id+'" aria-pressed="'+(bagKind===id)+'">'+label+' <small>'+n+'/24</small>'+(salvageMode&&count?' <small>選択 '+count+'</small>':unread?' <small class="bag-unseen">新着 '+unread+'</small>':'')+'</button>';
 }).join('')+'</div>';
 const bulk=salvageMode?'<div class="bulk-line"><small>選択 '+chosen.length+'件 ・ 銀貨 +'+amount+'</small></div><div class="actions bulk-actions">'+(salvageConfirm?button('確定して分解','breaknow','','mini danger'):('<button class="btn mini danger" data-act="breakreview" '+(!chosen.length?'disabled':'')+'>まとめて分解</button>'))+button('選択をやめる','breakcancel','','mini quiet')+'</div>':'<div class="bulk-line">'+button('複数選択','breakmode','','mini quiet')+'<small>'+(salvageReceipt||(!usedTouch?'右クリックで個別に分解':''))+'</small></div>';
 const storeGear=g?.story&&item&&type!=='e'&&E.isInCamp(g)&&!(type==='w'&&index===p.equip)&&!E.presetProtectsItem(g,item)?
  button('預ける','storygearstore',selection,'mini quiet'):'';
 const favorite=item?'<button class="btn mini quiet favorite-toggle" aria-pressed="'+!!item.favorite+'" data-act="favorite" data-v="'+selection+'">'+(item.favorite?'★ お気に入り解除':'☆ お気に入り')+'</button>':'';
 const inspect=armor?'<div class="gear-copy" data-scroll="gear-'+selection+'"><h3>'+safe(item.name??armor[0])+' '+tag('防具 ・ '+C.ARMOR_SLOTS[armor[1]]+' ・ 装備Lv '+gearLv(item))+'</h3><p class="journal">'+modsText(item)+'</p>'+storyComparison(p,item,type,armor[1])+'</div><div class="actions gear-actions">'+(type==='e'?button('外す','unequiparmor',ref,'mini quiet'):(equipStory(item)?button('装備','equiparmor',index,'mini primary'):needGear(item))+(canBreak(p,selection)?button('分解 +'+C.gearValue(item),'salvagearmor',index,'mini danger'):''))+favorite+storeGear+'</div>':
  weapon?'<div class="gear-copy" data-scroll="gear-'+selection+'"><h3>'+safe(item.name??weapon[0])+' '+tag('武器 ・ '+rarity(item))+'</h3><p class="journal"><b>'+affinity(weapon)+'</b> ・ '+CAT[weapon[1]]+' ・ '+elementTag(weaponElement(item))+' ・ 威力 '+Math.round(C.dmg(p,item))+' ・ 間隔 '+C.attackInterval(p,item).toFixed(2)+'秒 ・ 射程 '+Math.round(C.itemReach(p,item))+'</p><p class="journal">'+weapon[8]+(item.affix?'<br>'+C.AFFIX[item.affix][0]+'：'+C.AFFIX[item.affix][1]:'')+itemGiftText(item)+'</p>'+storyComparison(p,item,'w')+'</div><div class="actions gear-actions">'+(index===p.equip?tag('装備中'):(equipStory(item)?button('装備','equip',index,'mini primary'):needGear(item))+(canBreak(p,selection)?button('分解 +'+C.recycleValue(item),'salvage',index,'mini danger'):''))+favorite+storeGear+'</div>':'<p class="journal">手荷物から装備を選ぶ。</p>';
 const eq='<button class="equip-cell" data-act="inspect" data-v="w:'+p.equip+'" aria-pressed="'+(selection==='w:'+p.equip)+'">'+slotIcon(current.k)+'<span><small>武器</small><b>'+safe(current.name??C.WEAPONS[current.k][0])+'</b></span></button>'+
  Object.entries(C.ARMOR_SLOTS).map(([k,label])=>{const it=p.gear[k];return '<button class="equip-cell" data-act="inspect" data-v="e:'+k+'" aria-pressed="'+(selection==='e:'+k)+'" '+(!it?'disabled':'')+'>'+slotIcon(k)+'<span><small>'+label+'</small><b>'+(it?safe(it.name??C.ARMOR[it.k][0]):'空き')+'</b></span></button>';}).join('');
 const stats=p.stats.map((n,i)=>'<div class="kit-stat"><span><b>'+C.STAT[i]+'</b><small>'+ST[i]+'</small></span><strong>'+C.effective(p,i)+(bonus.stats[i]?'<small title="装備による加算"> (+'+bonus.stats[i]+')</small>':'')+'</strong><div>'+[1,3].map(q=>'<button class="btn mini" aria-label="'+ST[i]+'を'+q+'上げる" data-act="stat" data-v="'+i+':'+q+'" '+(p.points<q?'disabled':'')+'>＋'+q+'</button>').join('')+'</div></div>').join('');
 return '<div class="kit-layout"><section class="kit-bag" aria-label="手荷物"><h3>手荷物</h3><div class="bag-tools'+(salvageMode?' selecting':'')+'">'+bagTabs+bulk+'</div><div class="bag-grid kit-grid" data-scroll="bag-'+bagKind+'" aria-label="'+(bagKind==='w'?'武器':'防具')+'の一覧">'+(tiles||'<p class="bag-empty">'+(bagKind==='w'?'手荷物に武器がない。':'手荷物に防具がない。装備中の防具は右の装備欄で確認できる。')+'</p>')+'</div><div class="gear-detail" aria-label="選択中の装備">'+(salvageMode?(salvageConfirm?'<p class="journal">武器 '+chosen.filter(it=>it[0]==='w').length+' 件、防具 '+chosen.filter(it=>it[0]==='a').length+' 件を分解する。装備中・お気に入りの品は対象外。</p>':'<p class="journal">分解する品を選択。お気に入りは保護されます。</p>'):inspect)+'</div></section><section class="kit-profile" aria-label="装備と能力"><div class="kit-abilities"><h3>ステータス <small class="sp-status'+(p.points?' sp-ready':'')+'">'+(p.points?'● ':'')+'未使用SP '+p.points+'点</small></h3><div class="kit-stats">'+stats+'</div></div><div class="kit-profile-scroll" data-scroll="profile"><div class="kit-equipment"><h3>装備</h3><div class="equip-grid">'+eq+'</div></div><div class="kit-footnotes"><p class="kit-summary">HP '+Math.ceil(p.hp)+' / '+C.maxHP(p)+' ・ 防御 '+C.def(p).toFixed(1)+' ・ 経験値 +'+pct(bonus.xp)+'% ・ 攻撃速度 +'+pct(bonus.haste)+'%<br>'+(g.story&&p.lv>=E.STORY_LEVEL_CAP?'最大レベルに到達':'次のレベルまで '+Math.max(0,Math.ceil((g.story?E.storyXpNeed(p.lv):C.xpNeed(p.lv))-p.xp))+' XP')+'</p><p class="kit-summary kit-resist">耐性：'+(resistText(C.playerResists?.(p))||'なし')+'</p></div></div></section></div>';
}
function originPanel(){
 const r=C.RACES[previewRace],a=ancestry(previewRace);
 const slots=Object.entries(C.RACES).map(([k,d])=>!P.allowed({loop:runSetup},'race',k)&&entryMode!=='story'?'<div class="origin-tile locked-origin"><i>◇</i><span><b>'+safe(d[0])+'</b><small>'+P.opensAt('race',k)+'クリアで解放</small></span></div>':'<button class="origin-tile" data-act="previewrace" data-v="'+k+'" aria-pressed="'+(k===previewRace)+'"><i style="--lineage:'+safe(d[3])+'">'+safe(ancestry(k).mark)+'</i><span><b>'+safe(d[0])+'</b><small>'+safe(d[1])+'</small></span></button>').join('');
 const stats=r[2].map((n,i)=>'<div><dt>'+C.STAT[i]+'</dt><dd>'+n+'</dd></div>').join('');
 return panel('01 / ORIGIN','どこから来た？','','<div class="origin-layout"><div class="origin-list" data-scroll="origins" aria-label="種族一覧">'+slots+'</div><article class="origin-detail"><h3 style="--lineage:'+safe(r[3])+'">'+safe(r[0])+' <small>'+safe(r[1])+'</small></h3><dl class="origin-stats">'+stats+'</dl><p>'+safe(C.ancestryPassiveDescription(previewRace,entryMode==='run'))+'</p><p><b>固有スキル　'+safe(a.active)+'</b> <small>'+a.cooldown+'秒で再使用</small><br>'+safe(entryMode==='run'?C.ancestryAutoDescription(previewRace):a.description)+'</p></article></div>',button('この種族で進む','race',previewRace,'primary')+button('戻る',entryMode==='story'?'storyintro':'difficulty','','quiet'),'origin-panel');
}
function arsenalPanel(){
 const tabs=CAT.map((v,i)=>'<button class="tab" role="tab" aria-selected="'+(i===arsenalKind)+'" data-act="armtab" data-v="'+i+'">'+v+'</button>').join('');
 const listing=Object.entries(C.WEAPONS).filter(([,w])=>w[1]===arsenalKind).map(([k,w])=>'<div class="listrow arm-row">'+slotIcon(k)+'<div class="info"><b>'+safe(w[0])+'　'+elementTag(weaponElement(k))+'</b><small>'+safe(w[8])+'</small></div><span class="tag">'+affinity(w)+'</span></div>').join('');
 return panel('FIELD NOTES / ARMS','武器の手引き','同じ系統でも、射程と攻撃の当たり方が違う。','<div class="tabrow" role="tablist">'+tabs+'</div><div class="rows arm-list" data-scroll="arm-list">'+listing+'</div>',button('遊び方に戻る','helpdetailback','','quiet'),'arm-panel');
}
function guidePanel(){
 const topics=[
  ['01','移動・攻撃・回避','PCは <b>WASD／矢印</b> で移動、マウスで狙い、<b>左クリック</b>で攻撃、<b>Space</b>で回避。スマホは横持ちで、左下をドラッグ。右下の<b>攻撃</b>をタップすると近い敵を自動で狙う。長押しで連続攻撃。近接なら敵に近づいてから。遠距離では<b>白い芯と尾を引く弾が自分の攻撃</b>、<b>赤い輪の弾が敵の攻撃</b>。'],
  ['02','触れるだけで宝箱・店を開く','小地図の<b>◇が宝箱</b>、<b>△が行商人</b>。宝箱は触れるだけで中身を入手。行商人に触れると店が開き、一度離れるまで再び開かない。敵が約1%で落とす緑の回復薬も触れて拾う。HP満タンなら地面に残る。'],
  ['03','レベルアップしたらステータスポイントを振る','敵を倒すと経験値が直接入り、1レベルにつき<b>ステータスポイント（SP）が3点</b>たまる。<b>Esc</b>（スマホは右上の<b>Ⅱ</b>）で手帳を開き、<b>「装備・ステータス」→ ステータスの＋1／＋3</b>。未使用のSPがあると手帳アイコンが金色に光る。新しい装備もアイコンと手荷物の「NEW」で確認できる。振らずに貯めてもいい。迷ったら、武器の<b>適正</b>に振るか、倒されやすければVITに。<br><b>STR 筋力</b>：大剣など。<b>AGI 敏捷</b>：弓・双剣などと移動。<b>INT 知力</b>：杖など。<b>VIT 体力</b>：最大HPと防御。適正は装備条件ではなく、その武器の威力が伸びる能力。'],
  ['04','スキルは取った瞬間から発動','攻撃と回避は手動。<b>取得したスキルはセット不要</b>で、敵が近づくなど条件を満たすと自動発動する。種族の固有技も別枠で自動。合計6個まで習得でき、取得状況は手帳の「スキル」で確認できる。'],
  ['04+','通常攻撃を変える武器の型','最初のボスを倒すと「武器の型」をひとつ選べる。回避地点からの残像、踏み罠、周回刃など、武器を持ち替えても型は残る。'],
  ['05','行商人・レア宝箱','不要な装備は手荷物で<b>分解</b>して銀貨に。残したい品は<b>☆ お気に入り</b>で保護。行商人では武器・防具を買え、鍛造や品揃えの入れ替えもできる。毎分登場する<b>エリート</b>はレア宝箱を落とし、ときどき装備枠を使わない<b>遺物</b>も手に入る。'],
  ['06','三つの鐘とチェックポイント','<b>5分・10分・15分</b>（15分ラン）か<b>2分・5分</b>（5分ラン）にボスが出る。次の相手の弱点は小地図の下。戦闘中は時計が止まる。最初のボスで転職し、中ボスのあとにチェックポイント。倒されたらそこから再開できる。最後まで勝てば殿堂に記録される。'],
  ['07','体力回復とテスト用2倍速','通常の回復の節目は、5分・10分の中ボス撃破時（全回復）。レベルアップや店では回復しません。種族・スキル・遺物によっては戦闘中にも回復できます。左上の <b>1×／2×</b> でランの速度を切り替えられます。音量やUIの大きさはタイトルと手帳の設定から変更できます。'],
  ['08','銀貨の持ち帰りと難易度','クリアでも敗北でも、手元に残った銀貨を持ち帰る。クリアではさらに報酬が加わる。チェックポイント再挑戦では同じ銀貨を二重に受け取れない。持ち帰った銀貨はタイトルの<b>恒久強化</b>で次のランを強化できる。クリア回数で種族・武器・職業・スキルを解放。今遊べる最高難易度をクリアすると、次の難易度が選べる。']
 ];
 const cards=topics.map(([n,title,body])=>'<article class="guide-card"><h3><span>'+n+'</span>'+title+'</h3><p>'+body+'</p></article>').join('');
 return '<div class="panel guide-panel"><header class="guide-header"><div><div class="eyebrow">FIELD GUIDE</div><h2>遊び方</h2></div><div class="guide-actions">'+(STORY_ENABLED&&helpBack==='home'?button('ストーリーの遊び方','storyhelp','','quiet'):'')+button('武器の手引き','arsenal','','quiet')+button(helpBack==='menu'?'手帳に戻る':'タイトルへ','helpback','','primary')+'</div></header><div class="guide-scroll" role="region" tabindex="0" aria-label="遊び方の手順">'+cards+'</div></div>';
}
function statline(vals){return vals.map((s,i)=>C.STAT[i]+' '+s).join('　');}
function panel(code,title,sub,content,actions='',extra=''){return '<div class="panel '+extra+'"><div class="eyebrow">'+code+'</div><h2>'+title+'</h2>'+(sub?'<p class="sub">'+sub+'</p>':'')+content+(actions?'<div class="actions">'+actions+'</div>':'')+'</div>';}
function updateSpeedButton(){
 const b=el('speedToggle'),fast=prefs.speed===2;
 b.hidden=screen!=='play'||!!g?.story;
 b.textContent=fast?'2×':'1×';
 b.setAttribute('aria-pressed',String(fast));
 b.setAttribute('aria-label',fast?'通常速度に戻す':'テスト用の2倍速に切り替え');
}
function applyOptions(){
 el('screen-frame').style.setProperty('--ui-scale',UI_SIZES[prefs.size]);
 audio.volume(prefs.volume);audio.mute(!prefs.audio);
 updateSpeedButton();
}
function setOption(key,value){
 prefs=normalizeOptions({...prefs,[key]:value});
 try{localStorage.setItem(OPTIONS_KEY,JSON.stringify(prefs));}catch{}
 applyOptions();
 if(screen==='settings'){
  const focus=document.activeElement?.dataset.act,oldValue=document.activeElement?.dataset.v;
  drawMenu();
  if(!usedTouch&&focus)Array.from(ov.querySelectorAll('button[data-act]')).find(b=>b.dataset.act===focus&&b.dataset.v===oldValue)?.focus({preventScroll:true});
 }
}
function settingsPanel(){
 const group=(label,desc,act,choices,current)=>'<section class="settings-row"><div><h3>'+label+'</h3><p>'+desc+'</p></div><div class="settings-choices" role="group" aria-label="'+label+'">'+choices.map(([v,label])=>'<button class="btn quiet" data-act="'+act+'" data-v="'+v+'" aria-pressed="'+(v===current)+'">'+label+'</button>').join('')+'</div></section>';
 return '<div class="panel settings-panel"><header><div><div class="eyebrow">OPTIONS</div><h2>設定</h2></div>'+button(settingsBack==='menu'?'手帳に戻る':'タイトルへ','settingsback','','primary')+'</header><div class="settings-scroll" data-scroll="options">'+
  group('サウンド','効果音とボス撃破の音楽', 'opt-audio', [['on','オン'],['off','オフ']],prefs.audio?'on':'off')+
  group('音量','ゲーム全体の音量', 'opt-volume', [['0.3','小'],['0.65','中'],['1','大']],String(prefs.volume))+
  group('UIサイズ','文字・メニュー・スマホのボタンの大きさ', 'opt-size',[['small','小さめ'],['normal','標準'],['large','大きめ']],prefs.size)+
  group('ゲーム速度','ラン中の動きと時間を変更。プレイ中も左上から切り替えられます。', 'opt-speed',[['1','1倍'],['2','2倍']],String(prefs.speed))+
  '</div></div>';
}
function change(s){if(s!==screen){ov.scrollTop=0;clearSalvage();if(s==='dead')bankDefeat();}screen=s;resetInput();drawMenu(true);syncLayout();}
function show(s){const old=ov.scrollTop,scrolls=new Map([...ov.querySelectorAll('[data-scroll]')].map(e=>[e.dataset.scroll,e.scrollTop]));ov.innerHTML=s;ov.scrollTop=old;for(const e of ov.querySelectorAll('[data-scroll]'))e.scrollTop=scrolls.get(e.dataset.scroll)||0;}
function setHUD(v){el('hud').hidden=!v;el('touch').hidden=!v||screen!=='play';}
function drawMenu(focus=false){
 document.documentElement.classList.toggle('story-mode',!!g?.story);
 el('field').setAttribute('aria-label',g?.story?fieldInfo(g).name+'のフィールド':'森のフィールド');

 setHUD(!!g&&['play','menu','trade','choose'].includes(screen));
 updateSpeedButton();
 if(screen==='play'){show('');return;}
 if(screen==='bossclear'){
  const b=g.bossCleared;
  show('<div class="boss-clear-banner" role="status" aria-live="polite"><span class="boss-clear-bell" aria-hidden="true">◆</span><div class="eyebrow">'+(g.story?safe(fieldInfo(g).name):'第'+['一','二','三'][b.bell-1]+'の鐘')+'</div><h2>BOSS DEFEATED</h2><p>'+safe(b.name)+'を撃破</p>'+(!g.story&&b.bell<C.bellTimes(g).length?'<p class="story-clear-reward">HPが全回復</p>':'')+(g.story&&b.detail?'<p class="story-clear-reward">'+safe(b.detail)+'</p>':'')+'<div class="boss-clear-divider" aria-hidden="true"></div></div>');
 }else if(screen==='home'){
  const saved=savedCheckpoint();
  const storyOption=STORY_ENABLED?'<div><span class="eyebrow">STORY / キャンペーン</span>'+button('ストーリー','storyintro','','primary')+'</div>':'';
  const runOptions=button('ランを始める','start','','primary')+(saved?button(P.runMode(saved).label+'ランの続き','load','','quiet'):'');
  const entry=STORY_ENABLED?'<div class="hero-modes">'+storyOption+'<div><span class="eyebrow">ROGUELIKE / 5分・15分</span>'+runOptions+'</div></div>':'<div class="actions">'+runOptions+'</div>';
  show('<div class="panel hero"><img class="heroart" src="forest-seal.svg" alt=""><div class="smallcap">MOSSBELL</div><h1>宵鐘の森</h1><p class="lede">5分か15分。自分だけの戦い方を組み、森の鐘に挑もう。</p>'+entry+'<div class="actions">'+button('恒久強化','legacy')+button('殿堂','hall')+button('図鑑','codex')+button('遊び方','help','','quiet')+button('設定','settings','','quiet')+'</div><div class="version">PC / スマホ横持ち · 試遊版 31</div></div>');
 }else if(screen==='settings'){
  show(settingsPanel());
 }else if(screen==='legacy'){
  show(upgradeScreen());
 }else if(screen==='difficulty'){
  show(difficultyScreen());
 }else if(screen==='storyintro'||screen==='storyreplace'){
  const state=savedStoryState(),saved=state.game;
  const summary=saved?'セーブ：Lv '+saved.p.lv+' ・ '+fieldInfo(saved).name+(saved.story.campaign?.mode==='hard'?' ・ ハード':saved.story.campaign?.completed?' ・ ストーリークリア済み':''):'';
  const warn=state.recovery==='restore'?'現在のセーブを開けません。前回の復元前の控えから再開できます。':state.recovery==='legacy'?'現在のセーブを開けません。森の旧セーブの控えから再開できます。':state.problem?'このブラウザの保存データを読み込めませんでした。':'';
  show(storyIntro(!!saved,screen==='storyreplace',[warn,summary].filter(Boolean).join('　'),state.hasData));
 }else if(screen==='storysaveoptions'){
  show(storySavePanel(saveInfo(readStory()),saveInfo(pendingStoryRestore),storyFeedback));
 }else if(screen==='storyhelp'){
  show(storyHelp());
 }else if(screen==='storymenu'){
  show(storyScreen==='map'?storyMapView(g,C,S,storyFeedback,storyReturn,storyUI.mapView):storyView(g,storyScreen,E,C,S,storyFeedback,storyReturn,storyRematch,{...storyUI,iconFor:slotIcon}));
 }else if(screen==='storydifficulty'){
  show(storyDifficultyPanel(difficultyTo,storyReturn,storyFeedback,!!g.story.campaign?.cycles?.hard));
 }else if(screen==='storyrespec'){
  show(panel('BUILD RESET','ビルドを振り直す？','リセットポーションを1個使います。装備は失いません。','',button('やめる','storytab','builds','quiet')+button('ポーションを使う','storyrespec','','primary')));
 }else if(screen==='storydead'){
  show(panel('STORY / FALLEN','ワープ地点へ戻る','装備・素材・経験値は失いません。倒される前のボス戦はやり直しになります。','',button('ワープ地点へ戻る','storyrevive','','primary')+button('セーブしてタイトル','storysavequit','','quiet')));
 }else if(screen==='storywon'){
  show(forestEnd(g,S,storyClear));
 }else if(screen==='storyarrival'){
  show(storyArrival(g,S,C));
 }else if(screen==='race'){
  show(originPanel());
 }else if(screen==='starter'){
  show(panel('02 / FIRST ARM','旅の一振り',C.RACES[race][0]+'として森へ向かう。最初に持ち込める武器は、この中からひとつ。','<div class="cards">'+cards.map((k,i)=>{const w=C.WEAPONS[k];return card(w[0],'武器 ・ '+CAT[i],slotIcon(k),w[8],affinity(w)+'　基礎威力 '+w[3],'weapon',k);}).join('')+'</div>',button('種族を選び直す','chooseorigin','','quiet')));
 }else if(screen==='help'){
  show(guidePanel());
 }else if(screen==='arsenal'){
  show(arsenalPanel());
 }else if(screen==='codex'){
  show(codexPanel(codexKind,slotIcon,codexRegion,STORY_ENABLED));
  for(const portrait of ov.querySelectorAll('[data-enemy-portrait]'))view.enemyPortrait(portrait.dataset.enemyPortrait,portrait);
 }else if(screen==='hall'){
  const h=hall();show(panel('HALL OF ECHOES','冒険者の殿堂','最後の鐘を越えた旅人の姿を、使った武器や能力とともに残す。',h.length?'<div class="scroller">'+h.map(v=>'<div class="listrow hall-entry"><div><b>'+safe(C.RACES[v.race][0]+' / '+(C.JOBS[v.job]?.[0]??'旅人'))+'</b><small>LV '+safe(v.lv)+' ・ '+P.runMode({loop:v}).label+'ラン ・ '+P.difficultyLabel(Number.isInteger(v.plus)?v.plus:0)+' ・ '+safe(v.kills)+'体撃破 ・ '+safe(C.WEAPONS[v.item.k][0])+' '+safe(v.item.t)+'</small><small>'+safe(statline(v.stats))+'</small><small>'+[v.form&&C.FORMS[v.form]?.[0],...v.slots.map(k=>C.SKILLS[k]?.[0])].filter(Boolean).map(safe).join(' / ')+'</small></div><small>'+timefmt(Number(v.seconds)||0)+'</small></div>').join('')+'</div>':'<p class="journal">まだ記録はない。最初の鐘を聞きにいこう。</p>',button('戻る','home','','quiet')));
 }else if(screen==='menu'){
  const p=g.p,active=['kit','skills','relics',...(g.story?['materials']:[])],labels=['装備・ステータス','スキル','遺物','素材'];
  const toolbar='<div class="journal-icons" role="group" aria-label="一時停止の操作">'+
   journalIcon('help','遊び方','M8 8a4 4 0 1 1 6 3.5c-1.5.8-2 2-2 3.5m0 4h.01')+
   journalIcon('settings','設定','M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-5 2v4')+
   (g.story?journalIcon('storymap','マップ','M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16'):'')+
   journalIcon(g.story?'storysavequit':'quit',g.story?'セーブしてタイトル':'旅を中断','M13 4H5v16h8m3-8H9m6-4 4 4-4 4')+
   journalIcon('resume','旅に戻る','M6 6l12 12M6 18 18 6')+'</div>';
  let b='<div class="journal-nav"><div class="tabrow" role="tablist">'+active.map((k,i)=>'<button class="tab" role="tab" aria-selected="'+(tab===k)+'" data-act="tab" data-v="'+k+'">'+labels[i]+'</button>').join('')+'</div>'+toolbar+'</div><div class="journal-tab-content" role="tabpanel" data-scroll="journal-'+tab+'" data-journal="'+tab+'">';
  if(tab==='kit')b+=kitScreen(p);
  if(tab==='materials'&&g.story)b+=storyPouch(g,E,storyUI.material);
  if(tab==='relics'){b+='<div class="rows">'+(p.relics.map(k=>'<div class="listrow"><span class="relic-badge">'+C.RELICS[k][2]+'</span><div class="info"><b>'+C.RELICS[k][0]+'</b><small>'+C.relicDescription(k,!g.story)+'</small></div></div>').join('')||(g.story?'<p class="journal">青く光る強敵の魔力結晶を金床で遺物にできる。</p>':'<p class="journal">遺物はエリートのレア宝箱に入っていることがある。</p>'))+'</div>';}
  if(tab==='skills'&&!g.story){
   const a=ancestry(p.race),form=C.FORMS[p.form];
   b+='<div class="skill-perks"><p class="perk-chip"><b>固有：</b>'+safe(a.active)+' · '+safe(C.ancestryAutoDescription(p.race))+'<br>'+safe(C.ancestryPassiveDescription(p.race))+'</p>'+(form?'<p class="perk-chip"><b>武器の型：</b>'+form[0]+' · '+form[2]+'</p>':'')+'</div><div class="auto-summary">スキル '+C.learnedArts(g).length+'/'+C.ART_LIMIT+' · 習得した技はすべて有効</div><div class="auto-journal">'+C.learnedArts(g).map(k=>{const q=C.SKILLS[k];return '<div class="auto-tile"><b>'+safe(q[5]??(q[1]?'◇':'✦'))+' '+safe(q[0])+'</b><small>'+(q[1]?'常時':C.skillCooldown(k,true,p)+'秒 · 自動')+'</small><p>'+safe(C.skillDescription(k))+'</p></div>';}).join('')+'</div>';
  }
  if(tab==='skills'&&g.story){const an=ancestry(p.race);b+='<div class="skill-perks"><p class="perk-chip">種族：'+an.passive+'<br>固有スキル：'+an.active+'（'+an.cooldown+'秒） ・ '+an.description+'</p>'+(p.job?'<p class="perk-chip">職の固有効果：'+C.PERKS[p.job]+'</p>':'')+'</div><div class="rows skill-slots">'+p.slots.map((k,i)=>'<div class="listrow"><div class="info"><b>'+['Q  アクティブ','E  アクティブ','パッシブ'][i]+'</b><small>'+(k?C.SKILLS[k][3]:'まだ装備していない')+'</small></div><select data-slot="'+i+'" aria-label="'+['Q','E','パッシブ'][i]+'のスキル"><option value="">―</option>'+p.known.filter(s=>C.SKILLS[s][1]===+(i===2)).map(s=>'<option value="'+s+'"'+(s===k?' selected':'')+'>'+C.SKILLS[s][0]+'</option>').join('')+'</select></div>').join('')+'</div>';}
  show(panel('PAUSED','旅人の手帳','LV '+p.lv+' ・ '+C.RACES[p.race][0]+' ・ '+(C.JOBS[p.job]?.[0]||'無職')+' ・ 銀貨 '+p.gold,b+'</div>',button('旅に戻る','resume','','primary')+button('遊び方','help','','quiet')+(g.story?button('マップ','storymap','','quiet')+button('セーブしてタイトル','storysavequit','','quiet'):button('旅を中断','quit','','quiet'))+button('設定','settings','','quiet'),'kit-panel'));
 }else if(screen==='trade'){
  const m=merchant,p=g.p,it=C.weapon(p),cap=(it.rarity||0)>=3,
   armor=C.armorMarket(g,m).map(w=>'<div class="listrow"><div class="info"><b>'+C.ARMOR[w.k][0]+' ・ 装備Lv '+w.t+'</b><small>'+'防具 ・ '+C.ARMOR_SLOTS[C.ARMOR[w.k][1]]+' ・ '+modsText(w)+'</small></div><button class="btn mini" data-act="buyarmor" data-v="'+w.id+'" '+(p.gold<w.c||p.armory.length>=24?'disabled':'')+'>銀貨 '+w.c+'</button></div>').join('');show(panel('TRAVELLING SHOP','灰市の行商人','手持ちの銀貨 '+p.gold+'。不要な装備は「手荷物」で分解できる。','<div class="listrow"><div class="info"><b>品揃えを入れ替える</b><small>武器と防具の品揃えを更新。</small></div><button class="btn mini" data-act="rerollshop" '+(p.gold<C.shopRerollCost(g,m)?'disabled':'')+'>リロール　銀貨 '+C.shopRerollCost(g,m)+'</button></div><div class="rows">'+(C.market(g,m).map(w=>{const v=C.WEAPONS[w.k],off=w.c>p.gold||p.bag.length>=24;return '<div class="listrow"><div class="info"><b>'+(v[0]+' '+w.t)+'</b><small>'+('武器 ・ '+affinity(v)+' ・ '+elementTag(weaponElement(w))+' ・ '+v[8])+'</small></div><button class="btn mini" data-act="buy" data-v="'+w.id+'" '+(off?'disabled':'')+'>銀貨 '+w.c+'</button></div>';}).join('')||'<p class="journal">品切れです。次の鐘のあとに品が補充される。</p>')+armor+'</div><div class="gear-detail"><h3>鍛造：'+C.WEAPONS[it.k][0]+'</h3><p class="journal">'+(cap?'この武器は最高のレア度です。':'レア度を一段上げる。特殊効果がなければひとつ付く。')+'</p><button class="btn mini" data-act="temper" '+(cap||p.gold<C.temperCost(it)?'disabled':'')+'>鍛造　銀貨 '+C.temperCost(it)+'</button></div>',button('戻る','resume','','primary')+button('手荷物','openbag','','quiet')));
 }else if(screen==='choose'){
  const menu=g.pending[0],isJob=menu?.kind==='job',isRelic=menu?.kind==='relic',isForm=menu?.kind==='form',cat=C.WEAPONS[C.weapon(g.p).k][1],amount=12+(menu?.rerolls||0)*8;
  const opts='<div class="cards choice-solo">'+C.options(g).map(k=>{
   if(isForm){const [title,icon,description]=C.FORMS[k];return card(title,'武器の型',icon,description,'武器を替えても有効','choose',k);}
   if(isJob){const j=C.JOBS[k];return card(j[0],C.JOB_WEAPON[k]===cat?'装備中の武器と相性◎':CAT[C.JOB_WEAPON[k]],['◈','◐','✷','✚'][j[1]],C.perkDescription(k,!g.story),'基本技：'+C.SKILLS[j[3][0]][0],'choose',k);}
   if(k==='vigor')return card('銀貨を受け取る','REWARD','✺','銀貨13枚。','','choose',k);
   if(isRelic){const v=C.RELICS[k];return card(v[0],'遺物',v[2],C.relicDescription(k,!g.story),'ラン中に常時発動','choose',k);}
   const q=C.SKILLS[k];return card(q[0],q[1]?'常時':q[6]??'自動',q[5]??(q[1]?'◇':'✦'),C.skillDescription(k,!g.story),q[1]?'パッシブ':'再使用 '+C.skillCooldown(k,!g.story,g.p)+'秒','choose',k);
  }).join('')+'</div>';
  const again=isJob?'<span class="tag">所持銀貨 '+g.p.gold+'</span><button class="btn quiet" data-act="reroll" '+(g.p.gold<amount||(menu.rerolls||0)>=2||!C.canRerollJob(g)?'disabled':'')+'>候補を引き直す　銀貨 '+amount+'</button>':'';
  show(panel(isForm?'WEAPON FORM':isJob?'FIRST BELL / CLASS':isRelic?'RELIC':'A NEW ART',isForm?'武器の型を選ぶ':isJob?'何者になる？':isRelic?'森の遺物を選ぶ':'新しい技を覚える',isForm?'通常攻撃の使い方が変わる。このランの型をひとつ選ぶ。':isJob?'装備中の武器に合う職が必ず候補に入る。基本技と、職固有の効果を獲得。':isRelic?'ひとつ携える。遺物は装備枠を使わず、戦い方を変える。':'候補からひとつ覚える。覚えた技はセットせずにすぐ有効になる。',opts,again));
 }else if(screen==='dead'){
  const silver=lossAward?'<p class="journal">持ち帰った銀貨 <b>+'+lossAward.silver+'</b>。恒久強化に使えます。'+(lossAward.previous?'<br>チェックポイント再挑戦では、このランで持ち帰った額を超えた分だけ追加されます。':'')+'</p>':storeNotice?'<p class="journal">'+storeNotice+'</p>':'';
  const checkpoint=g.saved?'<p class="journal">最後の中ボス直後（'+timefmt(g.saved.t)+'）から再開できます。以降の戦利品と育成は巻き戻ります。</p>':'<p class="journal">まだ最初の鐘のチェックポイントには到達していません。</p>';
  show(panel('FALLEN','森に灯が消えた','倒れた地点 '+timefmt(g.t)+' ・ LV '+g.p.lv+' ・ '+g.kills+'体撃破。',silver+checkpoint,(g.saved?button('チェックポイントから','retry','','primary'):'')+button('恒久強化','legacy','','quiet')+button('最初から','restart','',g.saved?'quiet':'primary')+button('タイトル','home','','quiet')));
 }else if(screen==='quit'){
  show(panel('PAUSED','旅を中断する？','このランとチェックポイントは破棄されます。殿堂に残った記録は消えません。','',button('旅を続ける','menu','','primary')+button('中断してタイトル','abandon','','danger')));
 }else if(screen==='won'){
  const p=g.p;const reward=runAward?'<p class="journal">持ち帰った銀貨 <b>+'+runAward.silver+'</b>（未使用分の換算 '+runAward.carried+' ＋ クリア報酬 '+runAward.bonus+'）'+(runAward.newPlus?'<br>難易度 +'+runAward.newPlus+' 解放':'')+(runAward.unlocks?'<br>新規解放：'+unlockNames(runAward.unlocks):'')+'</p>':'';show(panel('THE FINAL BELL',P.runMode(g).label+'ラン クリア','森の奥から、もう鐘は聞こえない。', '<div class="rows"><div class="listrow"><div class="info"><b>'+C.RACES[p.race][0]+' / '+C.JOBS[p.job][0]+'</b><small>LV '+p.lv+' ・ '+g.kills+'体撃破 ・ '+timefmt(g.sim)+' ・ '+C.WEAPONS[C.weapon(p).k][0]+'</small><small>'+statline(p.stats)+'</small></div></div></div>'+reward+'<p class="journal">'+(storeNotice||'この旅人を殿堂に刻んだ。次は違う武器で森へ。')+'</p>',button('恒久強化','legacy','','primary')+button('殿堂を見る','hall','','quiet')+button('新しい旅','start','','quiet')));
 }
 if(focus&&!usedTouch)ov.querySelector('button')?.focus({preventScroll:true});
}
function currentShop(){
 if(screen!=='play'||g.arena||!g.story)return;
 if(g.story){const o=S.interactStory(g);if(!o)return;
  if(['camp','forge','stash','shop','lectern','builds'].includes(o.kind))openStory(o.kind);
  else if(o.kind==='waypoint')openStory(o.id==='camp'?'camp':'map');
  else if(o.kind==='rematch'){storyRematch=o.id;openStory('rematch');}
  else if(o.kind==='class-shrine')openStory('temple');
  else if(o.kind==='exit'&&o.traveled){view.cam.x=g.p.x;view.cam.y=g.p.y;mapEvery=0;change('storyarrival');}
  if(o.kind==='chest')sound('loot');
  writeStory();return;
 }
 }
function act(k,v){let p=g?.p;
 if(!STORY_ENABLED&&(k.startsWith('story')||k==='codexregion'||(k==='codextab'&&v==='campaign')))return;
 if(k==='home'){g=null;entryMode='run';change('home');}
 if(k==='storyintro'||k==='storyreplace'){change(k);return;}
 if(k==='storynew'){entryMode='story';g=null;change('race');return;}
 if(k==='storycontinue'){startStory(readStory());return;}
 if(k==='storysaveoptions'){pendingStoryRestore=null;storyFeedback='';change('storysaveoptions');return;}
 if(k==='storyexport'&&screen==='storysaveoptions'){
  const game=readStory();
  try{
   const data=exportStorySave(game,S);
   const url=URL.createObjectURL(new Blob([data],{type:'application/json'})),a=document.createElement('a');
   a.href=url;a.download='mossbell-story-lv'+game.p.lv+'.json';document.body.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(url),30000);
   storyFeedback='保存ファイルを書き出しました。ダウンロード先を確認してください。';
  }catch{storyFeedback='セーブを書き出せませんでした。';}
  drawMenu();return;
 }
 if(k==='storyrestorecancel'&&screen==='storysaveoptions'){pendingStoryRestore=null;storyFeedback='復元は取り消されました。';drawMenu();return;}
 if(k==='storyrestore'&&screen==='storysaveoptions'&&pendingStoryRestore){
  try{
   const now=localStorage.getItem(STORY_SAVE);
   let validPrevious=false;
   try{validPrevious=!!(now&&S.unpackStory(JSON.parse(now)));}catch{}
   if(validPrevious&&localStorage.getItem(STORY_PRE_RESTORE)!==now)localStorage.setItem(STORY_PRE_RESTORE,now);
   const payload=S.packStory(pendingStoryRestore);
   if(!S.unpackStory(payload))throw new Error('Could not restore');
   localStorage.setItem(STORY_SAVE,JSON.stringify(payload));
   pendingStoryRestore=null;storyFeedback='ストーリーのセーブを復元しました。';drawMenu();
  }catch{storyFeedback='復元できませんでした。今のセーブは変更されていません。';drawMenu();}
  return;
 }
 if(k==='storysavequit'&&g?.story){if(writeStory()){g=null;change('home');}else {openStory('map','menu');storyFeedback='セーブできなかったので、プレイを終了していません。';drawMenu();}return;}
 if(k==='storyrevive'&&g?.story){S.storyRevive(g);view.cam.x=g.p.x;view.cam.y=g.p.y;writeStory();change('play');return;}
 if(k==='storymap'&&g?.story){openStory('map',screen==='menu'?'menu':'play');return;}
 if(k==='storystop'&&screen==='storymenu'){change(v==='menu'?'menu':'play');return;}
 if(k==='storyhelpback'){change(storyHelpBack);return;}
 if(g?.story&&k==='storyhardask'&&E.isInCamp(g)&&typeof S.setStoryDifficulty==='function'){
  difficultyTo=v==='normal'?'normal':'hard';storyFeedback='';change('storydifficulty');return;
 }
 if(g?.story&&k==='storydifficulty'&&screen==='storydifficulty'){
  const ok=S.setStoryDifficulty?.(g,difficultyTo);
  if(ok===true||ok?.ok){view.cam.x=g.p.x;view.cam.y=g.p.y;mapEvery=0;writeStory();change(difficultyTo==='hard'?'storyarrival':'play');}
  else{storyFeedback=ok?.message??'今は難易度を切り替えられません。拠点で再度確認してください。';drawMenu();}
  return;
 }
 if(g?.story&&k==='storygearstore'&&screen==='menu'){
  const [type,ref]=String(v).split(':');
  const out=E.depositStoryGear?.(g,type==='w'?'weapon':'armor',+ref);
  if(out?.ok){bagPick='';writeStory();sound('soft');}
  salvageReceipt=out?.message??'この装備は預けられません。';drawMenu();return;
 }
 if(g?.story&&k==='storymapmode'&&storyScreen==='map'&&screen==='storymenu'){
  storyUI.mapView=v==='atlas'?'atlas':'local';storyFeedback='';drawMenu();
  ov.querySelector('[data-act="storymapmode"][aria-pressed=true]')?.focus({preventScroll:true});return;
 }
 if(g?.story&&['storyforgegroup','storyrecipe','storyrecipefilter','storystashmode','storymatinspect'].includes(k)){
  if(k==='storyforgegroup'){storyUI.forgeGroup=v;storyUI.recipe='';}
  if(k==='storyrecipe')storyUI.recipe=v;
  if(k==='storyrecipefilter'){storyUI.forgeAll=!storyUI.forgeAll;storyUI.recipe='';}
  if(k==='storystashmode')storyUI.stashGear=v==='gear';
  if(k==='storymatinspect')storyUI.material=v;
  storyFeedback='';drawMenu();
  if(!usedTouch)[...ov.querySelectorAll('button[data-act="'+k+'"]')].find(b=>b.dataset.v===v)?.focus({preventScroll:true});
  return;
 }
 if(g?.story&&['storytab','storywarp','storytravel','storyjob','storydeposit','storywithdraw','storywithdrawstack','storytakegear','storycraft','storybuy','storylearn','storypresetsave','storypresetload','storyrespecask','storyrespec','storyresummon'].includes(k)){
  if(k==='storytab'){if(screen==='menu')storyReturn='menu';storyScreen=v;storyFeedback='';change('storymenu');return;}
  if(k==='storyrespecask'){change('storyrespec');return;}
  const out=k==='storywarp'?S.warpStory(g,v):k==='storytravel'?S.travelStory(g,v):k==='storyjob'?E.chooseStoryJob?.(g,v):k==='storydeposit'?E.depositMaterials(g):k==='storywithdraw'||k==='storywithdrawstack'?E.withdrawMaterial(g,v,k==='storywithdrawstack'?E.STACK_SIZE:1):k==='storytakegear'?E.withdrawRewardGear(g,+v):
   k==='storycraft'?E.craftStory(g,v):k==='storybuy'?E.buyStory(g,v):k==='storylearn'?E.learnStorySkill(g,v):
   k==='storypresetsave'?E.saveStoryPreset(g,'ビルド '+(+v+1),+v):k==='storypresetload'?E.loadStoryPreset(g,+v):
   k==='storyresummon'?S.startStoryRematch(g,v):E.respecStory(g);
  const ok=out===true||out?.ok;
  storyFeedback=out?.message??(ok?'変更しました。':'今は実行できません。');
  if(ok){writeStory();sound('soft');}
  if((k==='storywarp'||k==='storytravel'||k==='storyresummon')&&ok){view.cam.x=g.p.x;view.cam.y=g.p.y;mapEvery=0;change('play');}
  else if(k==='storyrespec'){storyScreen='builds';change('storymenu');}else drawMenu();
  return;
 }

 if(k==='settings'&&(screen==='home'||screen==='menu')){settingsBack=screen;change('settings');return;}
 if(k==='settingsback'&&screen==='settings'){change(settingsBack);return;}
 if(screen==='settings'&&k.startsWith('opt-')){
  if(k==='opt-audio'){setOption('audio',v==='on');if(prefs.audio){audioReady();sound('soft');}}
  else if(k==='opt-volume'){setOption('volume',Number(v));if(prefs.audio){audioReady();sound('soft');}}
  else if(k==='opt-size')setOption('size',v);
  else if(k==='opt-speed')setOption('speed',Number(v));
  return;
 }
 if(k==='abandon'){discardCheckpoint();g=null;change('home');}
 if(k==='load'){const o=savedCheckpoint();if(o){const s=C.newRun(o.race,C.weapon(o.p).k,o.seed);s.saved=o.loop?o:{...o,autoRun:true};g=C.retry(s);bagPick='';bagKind='w';view.cam.x=g.p.x;view.cam.y=g.p.y;savedWin=false;change('play');}}
 if(k==='start'||k==='restart'){const previous=g?.loop;entryMode='run';g=null;loopLevel=k==='restart'?(previous?.plus??0):0;selectedMode=k==='restart'?P.modeId(previous?.mode):'standard';change('difficulty');}
 if(k==='setplus'&&screen==='difficulty'&&Number.isInteger(+v)&&+v>=P.MIN_PLUS&&+v<=readProfile().plus){loopLevel=+v;drawMenu();if(!usedTouch)ov.querySelector('[data-act="setplus"][aria-pressed="true"]')?.focus({preventScroll:true});}
 if(k==='setmode'&&screen==='difficulty'&&Object.hasOwn(P.MODE,v)){selectedMode=v;drawMenu();if(!usedTouch)ov.querySelector('[data-act="setmode"][aria-pressed="true"]')?.focus({preventScroll:true});}
 if(k==='chooseorigin'&&['difficulty','starter'].includes(screen)){runSetup=P.setup(readProfile(),loopLevel,selectedMode);if(!P.allowed({loop:runSetup},'race',previewRace))previewRace='human';change('race');}
 if(k==='legacy'){g=null;upTab='base';change('legacy');}
 if(k==='uptab'&&screen==='legacy'&&['base','relic','skill','skillTraining','path'].includes(v)){upTab=v;drawMenu();}
 if(k==='upgrade'&&screen==='legacy'){
  const state=readProfile(),table=upTab==='base'?P.TRAINING:upTab==='skillTraining'?P.SKILL_TRAINING:upTab==='relic'?C.RELICS:upTab==='skill'?C.SKILLS:{};
  const next=P.buyUpgrade(state,upTab,v,Object.hasOwn(table,v)&&(upTab!=='skill'||state.clears>=P.opensAt('skill',v)));
  if(next&&saveProfile(next)){sound('soft');drawMenu();}else if(next){el('announcement').textContent='強化を保存できませんでした。';}
 }
 if(k==='storyhelp'||(k==='help'&&g?.story)){storyHelpBack=screen;change('storyhelp');return;}
 if(k==='help'){helpBack=screen==='menu'?'menu':'home';change('help');}
 if(k==='helpback'&&screen==='help')change(helpBack);
 if(k==='helpdetailback'&&screen==='arsenal')change('help');
 if(k==='hall'||k==='arsenal'||k==='codex'||k==='menu'||k==='quit')change(k);
 if(k==='resume')change('play');
 if(k==='previewrace'&&C.RACES[v]&&(entryMode==='story'||P.allowed({loop:runSetup},'race',v))){previewRace=v;drawMenu();if(!usedTouch)ov.querySelector('[data-act=previewrace][aria-pressed=true]')?.focus({preventScroll:true});}
 if(k==='codextab'&&screen==='codex'&&['relics','weapons','armor','skills','mobs','elites','bosses','campaign'].includes(v)){
  if(codexKind===v)return;codexKind=v;drawMenu();
  if(!usedTouch)ov.querySelector('[data-act="codextab"][aria-pressed="true"]')?.focus({preventScroll:true});
 }
 if(k==='codexregion'&&screen==='codex'&&CODEX_REGIONS.includes(v)){
  if(codexRegion===v)return;codexRegion=v;drawMenu();
  if(!usedTouch)ov.querySelector('[data-act="codexregion"][aria-pressed=true]')?.focus({preventScroll:true});
 }
 if(k==='armtab'&&CAT[+v]){arsenalKind=+v;drawMenu();const a=ov.querySelector('.arm-list');if(a)a.scrollTop=0;if(!usedTouch)ov.querySelector('[data-act=armtab][aria-selected=true]')?.focus({preventScroll:true});}
 if(k==='race'&&C.RACES[v]&&(entryMode==='story'||P.allowed({loop:runSetup},'race',v))){race=v;seed=makeSeed();if(entryMode==='story'){startStory(S.newStory(v,seed));writeStory();return;}cards=C.starters(seed,runSetup);change('starter');}
 if(k==='weapon'&&cards.includes(v)){g=C.newRun(race,v,seed,1,runSetup);bagPick='';bagKind='w';view.cam.x=g.p.x;view.cam.y=g.p.y;savedWin=false;merchant=null;change('play');sound('bell');}
 if(k==='tab'){clearSalvage();tab=v;drawMenu();ov.querySelector('[data-act="tab"][data-v="'+v+'"]')?.focus({preventScroll:true});}
 if(k==='stat'){
  const [i,num]=v.split(':').map(Number);
  if((num===1||num===3)&&p.points>=num&&i>=0&&i<4){
   for(let n=0;n<num;n++)C.spend(g,i);
   sound('soft');drawMenu();
   (ov.querySelector('[data-act="stat"][data-v="'+v+'"]:not(:disabled)')||ov.querySelector('[data-act="stat"][data-v="'+i+':1"]:not(:disabled)')||ov.querySelector(usedTouch?'[data-act="tab"][aria-selected="true"]':'.kit-panel>.actions [data-act="resume"]'))?.focus({preventScroll:true});
  }
 }
 if(k==='openbag'){tab='kit';change('menu');}
 if(k==='breakmode'){clearSalvage();salvageMode=true;drawMenu();}
 if(k==='breakcancel'){clearSalvage();drawMenu();}
 if(k==='pickbreak'&&salvageMode&&canBreak(p,v)){
  if(salvagePicks.has(v))salvagePicks.delete(v);else salvagePicks.add(v);
  salvageConfirm=false;drawMenu();if(!usedTouch)ov.querySelector('[data-item="'+v+'"]')?.focus({preventScroll:true});
 }
 if(k==='breakreview'&&salvageMode&&salvagePicks.size){salvageConfirm=true;drawMenu();}
 if(k==='breaknow'&&salvageMode&&salvageConfirm){
  const found=[...salvagePicks].filter(id=>canBreak(p,id)),before=p.gold;
  for(const id of found.sort((a,b)=>Number(b.slice(2))-Number(a.slice(2))))(id[0]==='w'?C.salvage:C.salvageArmor)(g,Number(id.slice(2)));
  clearSalvage();bagPick='';salvageReceipt=found.length+'件分解 ・ 銀貨 +'+(p.gold-before);drawMenu();sound('soft');
 }
 if(k==='favorite'&&screen==='menu'&&tab==='kit'&&!salvageMode&&C.toggleFavorite(g,v)){
  drawMenu();ov.querySelector('[data-act="favorite"]')?.focus({preventScroll:true});
 }
 if(k==='bagkind'&&screen==='menu'&&tab==='kit'&&(v==='w'||v==='a')&&v!==bagKind){
  bagKind=v;bagPick='';drawMenu();
  if(!usedTouch)ov.querySelector('.bag-kind[aria-pressed="true"]')?.focus({preventScroll:true});
 }
 if(k==='inspect'){bagPick=v;bagKind=v.startsWith('w:')?'w':'a';const checked=C.gearItem(p,v);if(checked)delete checked.unseen;drawMenu();if(!usedTouch)ov.querySelector('[data-act=inspect][data-v="'+v+'"]')?.focus({preventScroll:true});}
 if(k==='equip'||k==='salvage'||k==='equiparmor'||k==='salvagearmor'||k==='unequiparmor'){
  let ok=false;
  if(k==='equip'&&equipStory(p.bag[+v]))ok=C.equip(g,+v);
  if(k==='salvage'&&canBreak(p,'w:'+v))ok=C.salvage(g,+v);
  if(k==='equiparmor'&&equipStory(p.armory[+v])){const slot=C.ARMOR[p.armory[+v]?.k]?.[1];ok=C.equipArmor(g,+v);if(ok)bagPick='e:'+slot;}
  if(k==='salvagearmor'&&canBreak(p,'a:'+v))ok=C.salvageArmor(g,+v);
  if(k==='unequiparmor')ok=C.removeArmor(g,v);
  if(ok){if(k!=='equiparmor')bagPick='';drawMenu();if(!usedTouch)ov.querySelector('[data-act="inspect"][aria-pressed="true"]')?.focus({preventScroll:true});sound('soft');}
 }
 if(k==='rerollshop'&&screen==='trade'&&C.rerollShop(g,merchant)){drawMenu();if(!usedTouch)ov.querySelector('[data-act="rerollshop"]:not(:disabled)')?.focus({preventScroll:true});sound('soft');}
 if(k==='buyarmor'&&C.buyArmor(g,merchant,v)){drawMenu();sound('loot');}
 if(k==='reroll'&&C.rerollJob(g))drawMenu(true);
 if(k==='temper'&&C.temper(g,merchant)){drawMenu();sound('loot');}
 if(k==='buy'){if(C.buy(g,merchant,v)){drawMenu();sound('loot');}}
 if(k==='choose'&&C.choose(g,v)){if(!g.pending.length)keepCheckpoint();change(g.pending.length?'choose':'play');}
 if(k==='retry'){const n=C.retry(g);if(n){g=n;view.cam.x=g.p.x;view.cam.y=g.p.y;change('play');}}
}
ov.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled){audioReady();act(b.dataset.act,b.dataset.v);}});
ov.addEventListener('contextmenu',e=>{
 const tile=e.target.closest('[data-item]');
 if(!tile||screen!=='menu'||tab!=='kit'||usedTouch)return;
 e.preventDefault();const id=tile.dataset.item;
 if(salvageMode||!canBreak(g.p,id))return;
 const v=breakValue(g.p,id);salvageReceipt='1件分解 ・ 銀貨 +'+v;
 act(id[0]==='w'?'salvage':'salvagearmor',id.slice(2));
});
ov.addEventListener('change',async e=>{
 if(screen==='storysaveoptions'&&e.target.id==='storySaveFile'){
  const file=e.target.files?.[0];if(!file)return;
  let parsed={ok:false,reason:'このファイルを開けませんでした。'};
  try{
   if(file.size>BACKUP_MAX_BYTES)parsed.reason='ファイルが大きすぎます。';
   else parsed=parseStorySave(await file.text(),S);
  }catch{}
  if(screen!=='storysaveoptions'||!e.target.isConnected)return;
  pendingStoryRestore=parsed.ok?parsed.game:null;storyFeedback=parsed.ok?'内容を確認してから復元してください。':parsed.reason;drawMenu();
 }
});
ov.addEventListener('change',e=>{if(e.target.matches('select[data-slot]')){const i=+e.target.dataset.slot;C.slot(g,i,e.target.value||null);drawMenu();ov.querySelector('select[data-slot="'+i+'"]')?.focus({preventScroll:true});}});
bind('storyMapBtn',()=>{if(screen==='play'&&g?.story)openStory('map');});
bind('pause',()=>{if(screen==='play'){tab='kit';change('menu');}});
function esc(){if(screen==='settings')change(settingsBack);else if(screen==='storyarrival'||screen==='storywon')change('play');else if(screen==='storymenu')change(storyReturn);else if(screen==='storyrespec'||screen==='storydifficulty')change('storymenu');else if(screen==='storyhelp')change(storyHelpBack);else if(screen==='storysaveoptions')change('storyintro');else if(screen==='storyintro'||screen==='storyreplace')change('home');else if(screen==='race'&&entryMode==='story')change('storyintro');else if(screen==='play'){tab='kit';change('menu');}else if(screen==='menu'||screen==='trade')change('play');else if(screen==='quit')change('menu');else if(screen==='starter')change('race');else if(screen==='arsenal')change('help');else if(screen==='help')change(helpBack);else if(screen==='race')change('difficulty');else if(['legacy','difficulty','hall','codex'].includes(screen))change('home');}
const intKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyF','KeyE','KeyQ','KeyR','KeyM','Space','Escape'];
addEventListener('keydown',e=>{if(!intKeys.includes(e.code))return;if(screen==='play'||e.code==='Escape')e.preventDefault();if(rotateBlocked&&e.code!=='Escape')return;if(e.code==='Escape'){if(!e.repeat)esc();return;}if(e.code==='KeyM'&&g?.story&&(screen==='play'||screen==='menu')&&!e.repeat){openStory('map',screen==='menu'?'menu':'play');return;}if(screen!=='play')return;audioReady();keys.add(e.code);if(!e.repeat){edge.add(e.code);if(e.code==='KeyF')currentShop();}});
addEventListener('keyup',e=>keys.delete(e.code));
function suspend(){if(g?.story)writeStory();resetInput();if(screen==='play'&&g)change('menu');}
addEventListener('blur',suspend);document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
const frame=el('screen-frame');
function landscapeView(){return portrait.matches&&usedTouch&&frame.clientWidth>frame.clientHeight;}
function screenPoint(e,target=canvas){
 const b=target.getBoundingClientRect();
 return landscapeView()?[e.clientY-b.top,b.right-e.clientX]:[e.clientX-b.left,e.clientY-b.top];
}
const canvasPoint=e=>screenPoint(e);
canvas.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){if(usedTouch&&!touchMode.matches){usedTouch=false;syncLayout();}mouse=canvasPoint(e);directional=true;}});
canvas.addEventListener('pointerdown',e=>{if(screen==='play'&&e.button===0&&e.pointerType!=='touch'){if(usedTouch&&!touchMode.matches){usedTouch=false;syncLayout();}audioReady();mouse=canvasPoint(e);held=true;edge.add('pointer');directional=true;}});
for(const ev of ['pointerup','pointercancel'])addEventListener(ev,e=>{if(e.pointerType!=='touch')held=false;});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
const touchStick=el('stick'),touchMode=matchMedia('(pointer: coarse)'),portrait=matchMedia('(orientation: portrait)');
const touchButtons=Object.fromEntries([...document.querySelectorAll('[data-touch]')].map(b=>[b.dataset.touch,b]));
const pointers=new Map();
let stickId=null,origin=null,fireUntil=0,rotateBlocked=false;
function clearStick(){stickId=null;origin=null;stick={x:0,y:0};touchStick.firstElementChild.style.transform='';touchStick.classList.remove('engaged');}
function resetInput(){
 held=false;touchFire=false;fireUntil=0;keys.clear();edge.clear();clearStick();
 for(const [id,b] of pointers){if(b.hasPointerCapture?.(id))b.releasePointerCapture(id);b.classList.remove('engaged');}
 pointers.clear();
}
function syncLayout(){
 document.documentElement.classList.toggle('touch-mode',usedTouch);
 const rotate=usedTouch&&portrait.matches&&!landscapeView()&&screen==='play';
 if(rotate!==rotateBlocked){rotateBlocked=rotate;resetInput();acc=0;}
 el('rotateHint').hidden=!rotate;
 el('touch').hidden=screen!=='play'||rotate;
}
touchMode.addEventListener('change',e=>{if(e.matches)usedTouch=true;syncLayout();});
portrait.addEventListener('change',()=>{resetInput();view.requestResize();syncLayout();});
const canTouch=()=>screen==='play'&&!rotateBlocked;
const enableTouch=e=>{if(e.pointerType==='touch'){usedTouch=true;syncLayout();}};
canvas.addEventListener('pointerdown',enableTouch);
touchStick.addEventListener('pointerdown',e=>{
 if(!canTouch()||stickId!==null||e.button!==0)return;
 e.preventDefault();enableTouch(e);audioReady();stickId=e.pointerId;origin=screenPoint(e,touchStick);
 touchStick.setPointerCapture(e.pointerId);pointers.set(e.pointerId,touchStick);touchStick.classList.add('engaged');
});
touchStick.addEventListener('pointermove',e=>{
 if(e.pointerId!==stickId||!origin)return;
 const point=screenPoint(e,touchStick),dx=point[0]-origin[0],dy=point[1]-origin[1],d=Math.hypot(dx,dy),range=touchStick.clientWidth*.36;
 stick=d<5?{x:0,y:0}:{x:dx/Math.max(d,range),y:dy/Math.max(d,range)};
 touchStick.firstElementChild.style.transform='translate('+stick.x*range*.79+'px,'+stick.y*range*.79+'px)';
});
function endPointer(e){
 const b=pointers.get(e.pointerId);if(!b||b!==e.currentTarget)return;pointers.delete(e.pointerId);b.classList.remove('engaged');
 if(b===touchStick)clearStick();
 if(b===touchButtons.fire){touchFire=false;if(e.type==='pointercancel'){fireUntil=0;edge.delete('pointer');}}
}
for(const b of [touchStick,...Object.values(touchButtons)])for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,endPointer);
for(const [k,b] of Object.entries(touchButtons)){
 b.addEventListener('pointerdown',e=>{
  if(!canTouch()||e.button!==0||[...pointers.values()].includes(b))return;
  e.preventDefault();enableTouch(e);audioReady();
  if(k==='interact'){currentShop();return;}
  b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,b);b.classList.add('engaged');
  if(k==='fire'){touchFire=true;fireUntil=performance.now()+200/(g?.story?1:prefs.speed);edge.add('pointer');}
  else edge.add(({roll:'Space',q:'KeyQ',e:'KeyE',race:'KeyR'})[k]);
 });
 // Keyboard/assistive activation without duplicating a physical pointer action.
 b.addEventListener('click',e=>{if(e.detail!==0||!canTouch())return;audioReady();
  if(k==='interact')currentShop();else {if(k==='fire')fireUntil=performance.now()+200/(g?.story?1:prefs.speed);edge.add(({fire:'pointer',roll:'Space',q:'KeyQ',e:'KeyE',race:'KeyR'})[k]);}
 });
}
// Mobile WebKit can treat a second tap as a browser gesture even after
// touch-action was applied. Cancel only close, fast, single-finger taps;
// combat already consumes pointerdown and ordinary buttons keep both clicks.
let contact=null,lastTap=null,lastReplay=null;
frame.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!usedTouch)enableTouch(e);},{capture:true,passive:true});
frame.addEventListener('touchstart',e=>{
 if(e.touches.length!==1){contact=null;lastTap=null;return;}
 const t=e.changedTouches[0];contact={id:t.identifier,x:t.clientX,y:t.clientY,ms:performance.now(),screen};
},{capture:true,passive:true});
frame.addEventListener('touchmove',e=>{
 if(!contact)return;
 const t=Array.from(e.touches).find(t=>t.identifier===contact.id);
 if(t&&Math.hypot(t.clientX-contact.x,t.clientY-contact.y)>12){contact=null;lastTap=null;}
},{capture:true,passive:true});
frame.addEventListener('touchcancel',()=>{contact=null;lastTap=null;},{capture:true,passive:true});
frame.addEventListener('touchend',e=>{
 const start=contact;contact=null;
 if(!start||e.touches.length||performance.now()-start.ms>430){lastTap=null;return;}
 const t=Array.from(e.changedTouches).find(t=>t.identifier===start.id);
 if(!t)return;
 const current={x:t.clientX,y:t.clientY,ms:performance.now(),screen:start.screen},last=lastTap;
 lastTap=current;
 if(!nearbyTap(last,current)||!e.cancelable)return;
 const target=e.target;
 if(target.closest('input,textarea,select,[contenteditable]'))return;
 e.preventDefault();
 const btn=target.closest('button');
 if(btn&&!btn.disabled&&!btn.closest('#touch')&&start.screen===screen){
  lastReplay={x:current.x,y:current.y,ms:current.ms};
  btn.click();
 }
},{capture:true,passive:false});
frame.addEventListener('click',e=>{
 if(!e.isTrusted||e.detail===0||!lastReplay)return;
 const close=performance.now()-lastReplay.ms<100&&Math.hypot(e.clientX-lastReplay.x,e.clientY-lastReplay.y)<26;
 if(close){lastReplay=null;e.preventDefault();e.stopImmediatePropagation();}
},{capture:true});
frame.addEventListener('dblclick',e=>{if(usedTouch)e.preventDefault();},{passive:false});
frame.addEventListener('selectstart',e=>{if(usedTouch&&!e.target.closest('input,textarea,select,[contenteditable]'))e.preventDefault();},{passive:false});
frame.addEventListener('contextmenu',e=>{if(usedTouch||e.target.closest('#touch'))e.preventDefault();},{passive:false});
for(const k of ['gesturestart','gesturechange'])frame.addEventListener(k,e=>{if(usedTouch)e.preventDefault();},{passive:false});
const audio=createSoundEngine();let impactWait=0;
applyOptions();
bind('speedToggle',()=>{
 if(screen!=='play'||g?.story)return;
 audioReady();setOption('speed',prefs.speed===2?1:2);sound('soft');
 if(document.activeElement===el('speedToggle')&&usedTouch)el('speedToggle').blur();
});
function audioReady(){audio.ready();}
function sound(type,strength=1){return audio.play(type,strength);}
function impactAudio(dt){
 impactWait=Math.max(0,impactWait-dt);
 const cue=g?.impactCue;
 if(!cue||impactWait>0)return;
 g.impactCue=null;
 if(!prefs.audio||document.hidden)return;
 const voice=cue.voice;
 const hit= ['staff','wand','tome','sentinel'].includes(voice)?'hitSpell':['bow','cross','scatter','sling'].includes(voice)?'hitShot':['club','gloves'].includes(voice)?'hitWood':voice?'hitSteel':null;
 const kind=cue.rank===2?'impactShield':cue.rank===3?(hit==='hitSpell'?'hitSpell':'impactHeavy'):(hit||['impact','impactArc'][cue.rank]||'impact');
 sound(kind,Math.min(1.12,.8+.08*Math.sqrt(cue.count)));
 impactWait=.056;
}
function cached(id,html){if(hudCache[id]===html)return;hudCache[id]=html;el(id).innerHTML=html;}
function hud(dt){const p=g.p;
 const news=unseenCount(p.bag)+unseenCount(p.armory),pause=el('pause'),cue=el('pauseCue');
 const hints=[p.points?'ステータスポイント '+p.points:'',news?'新しい装備 '+news+'件':''].filter(Boolean);
 pause.classList.toggle('pause-attention',!!p.points);pause.classList.toggle('pause-fresh',!p.points&&!!news);
 pause.setAttribute('aria-label','メニューを開く'+(hints.length?'：'+hints.join('、'):''));
 cue.hidden=!hints.length;cue.textContent=p.points?String(p.points):news?'新':'';

 const t=el('levelToast'),visible=screen==='play'&&g.levelCue>0;t.classList.toggle('lit',visible);t.setAttribute('aria-hidden',String(!visible));if(visible)cached('levelToast','<b>LEVEL UP</b> <span>LV '+p.lv+'　SP +3</span>');
 cached('relicStrip',p.relics.map(k=>'<span class="relic-badge" title="'+C.RELICS[k][0]+'">'+C.RELICS[k][2]+'</span>').join(''));
 el('waveTag').hidden=!(screen==='play'&&g.waveCue>0);if(g.waveCue>0)el('waveTag').textContent=g.entities.some(e=>(e.elite||e.k==='elite')&&!e.dead)?'強敵が接近':'群れが接近';
 el('bossArenaNote').hidden=!g.arena;el('bossArenaNote').textContent=g.story?'ボスの結界内で戦う':'鐘の結界内で戦う';
 const  boss=g.entities.find(e=>e.boss&&!e.dead);el('identity').textContent='LV '+p.lv+'  ·  '+(C.JOBS[p.job]?.[0]||C.RACES[p.race][0]);el('pfp').textContent=ancestry(p.race).mark;el('hpFill').parentElement.classList.toggle('braced',p.brace>0);el('hpFill').style.width=(p.hp/C.maxHP(p)*100)+'%';el('hpValue').textContent=Math.ceil(p.hp)+' / '+C.maxHP(p);const xp=el('xpFill'),need=g.story?E.storyXpNeed(p.lv):C.xpNeed(p.lv),capped=!!g.story&&p.lv>=E.STORY_LEVEL_CAP,xpNow=capped?need:p.xp;xp.style.width=(xpNow/need*100)+'%';xp.parentElement.setAttribute('aria-valuemax',need);xp.parentElement.setAttribute('aria-valuenow',Math.floor(xpNow));xp.parentElement.setAttribute('aria-label',capped?'最大レベルに到達':'次のレベルまでの経験値');el('gold').textContent=p.gold;el('points').textContent=[p.points?'未使用SP '+p.points:'',news?'新着装備 '+news+'件':''].filter(Boolean).join(' ・ ')+(hints.length&&!usedTouch?' · Esc':'');
 const next=C.nextBoss?.(g),bells=C.bellTimes(g),bellAt=bells[g.phase]??bells.at(-1);
 el('clock').textContent=boss?'BOSS':g.story?'':timefmt(bellAt-g.t);
 el('clock').hidden=!!g.story&&!boss;
 const place=el('storyFieldName'),info=g.story?fieldInfo(g):null;
 place.hidden=!info||!!boss;if(info)place.textContent=info.name;
 el('phaseLabel').textContent=info?((g.story.campaign?.mode==='hard'?'HARD / ':'STORY / ')+(info.id==='abyss'?'最終章':'第'+(info.index+1)+'章')):(g.loop?.plus?'難易度 '+P.difficultyLabel(g.loop.plus)+' ・ ':'')+(boss?'鐘が鳴った':'次の鐘 '+(g.phase+1)+' / '+bells.length);
 el('storyMapBtn').hidden=!g.story||screen!=='play';
 const pouch=el('storyCapacity');
 pouch.hidden=!g.story;
 if(g.story){
  const n=E.materialSlots(E.initEconomy(g).pack),cap=E.materialCapacity?.(g)??E.MATERIAL_CAP,count=n+'/'+cap;
  pouch.querySelector('b').textContent=count;pouch.classList.toggle('full',n>=cap);
  pouch.setAttribute('aria-label','素材ポーチ '+n+' / '+cap+'枠');
 }
 el('storyObjective').hidden=!g.story||screen!=='play';
 if(g.story){
  const source=g.story.places,gateOpen=g.story.flags.gate,bossClear=g.story.flags.forest;
  const unopened=g.drops.find(o=>!o.open&&o.kind==='chest'&&o.storyId===(bossClear?'forest':gateOpen?'gate':''));
  const nextTarget=unopened??source.find(o=>o.id===(bossClear?'exit':gateOpen?'forest':'gate'));
  const tracking=!g.arena&&nextTarget&&(fieldInfo(g).id!=='forest'||currentArmed(g.p)||bossClear||gateOpen);
  const dx=tracking?nextTarget.x-g.p.x:0,dy=tracking?nextTarget.y-g.p.y:0;
  const dir=tracking&&Math.hypot(dx,dy)>88?['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(Math.atan2(dy,dx)*4/Math.PI)+8)%8]:'';
  cached('storyObjective',(dir?'<b class="goal-arrow" aria-hidden="true">'+dir+'</b> ':'')+safe(S.storyObjective(g)));
 }
 const storyNotice=el('storyCue'),storyEvent=screen==='play'&&S.storyCue(g);
 storyNotice.hidden=!storyEvent;
 if(storyEvent){
  const types={'quest-start':'サイドクエスト開始','quest-clear':'サイドクエスト達成','boss-start':'ボス出現','boss-clear':'ボス撃破','reward':'報酬獲得','chapter-enter':'新しい地域','boss-advice':'ボス攻略のヒント'};
  storyNotice.dataset.kind=storyEvent.kind;
  cached('storyCue','<small>'+safe(types[storyEvent.kind]??'旅の記録')+'</small><b>'+safe(storyEvent.title)+'</b><span>'+safe(storyEvent.detail)+'</span>');
  if(storyEvent!==lastStoryCue){
   lastStoryCue=storyEvent;
   if(storyEvent.kind==='boss-start')sound('bell');
   else if(storyEvent.kind==='quest-start')sound('soft');
   else if(storyEvent.kind==='chapter-enter')sound('journey');
   else if(storyEvent.kind==='quest-clear'){sound('quest');writeStory();}
  }
 }
 el('bossHud').hidden=!boss;if(boss){el('bossName').textContent=boss.name;el('bossFill').style.width=Math.max(0,boss.hp/boss.max*100)+'%';}document.querySelectorAll('.clock-pips i').forEach((a,i)=>{a.hidden=i>=bells.length;a.classList.toggle('on',i<g.phase);});
 el('bossForecast').hidden=!next||!!g.story;
 if(next&&!g.story)cached('bossForecast','<small>'+safe(boss?'交戦中':'次のボス')+' ・ '+safe(next.name)+'</small><b>弱点 '+elementTag(next.weak)+'</b><small>使用 '+elementTag(next.element)+'　耐性 '+elementTag(next.resist)+'</small>');
 const innate=ancestry(p.race),racialCd=Math.ceil(p.raceCd||0),returnReady=p.race==='owl'&&!!p.raceAnchor;
 touchButtons.race.classList.toggle('cool',racialCd>0);touchButtons.race.classList.toggle('return-ready',!!returnReady);
 touchButtons.race.firstElementChild.textContent=innate.mark;
 touchButtons.race.lastElementChild.textContent=returnReady?'帰還':racialCd>0?racialCd+'秒':'固有';
 touchButtons.race.setAttribute('aria-label',returnReady?'固有スキル：印へ帰還':'固有スキル：'+innate.active+(racialCd>0?' 残り'+racialCd+'秒':''));
 const n=!g.story||g.arena?null:S.storyNearby(g);
 touchButtons.interact.disabled=!n;
 touchButtons.interact.classList.toggle('interact-ready',!!n);
 for(const [i,k] of ['q','e'].entries()){
  const b=touchButtons[k],sk=C.SKILLS[p.slots[i]],cd=Math.ceil(p.skillCd[i]);
  b.classList.toggle('cool',cd>0);b.disabled=!sk;
  b.lastElementChild.textContent=cd>0?cd+'秒':'技';
  b.setAttribute('aria-label',(sk?.[0]||'スキル'+(i+1))+(cd>0?' 残り'+cd+'秒':''));
 }
 touchButtons.roll.classList.toggle('cool',p.rollCd>0);
 el('prompt').textContent=n?(usedTouch?'調べる：':'F  ·  ')+(g.story?n.label:n.kind==='shop'?'行商人':n.rare?'レア宝箱を開ける':'宝箱を開ける'):g.story?'':g.t<9?'小地図の◇は宝箱':g.t<20?'敵が近づくとスキルが自動発動':'';
 cached('feed',g.feed.map(o=>'<div>'+safe(o.s)+'</div>').join(''));
 const it=C.weapon(p);
 const arts=el('autoArts');arts.hidden=!!g.story;
 if(!g.story){
  const coolTag=(name,icon,cd)=>'<span class="auto-chip'+(cd>0?' cool':'')+'" title="'+safe(name)+'"><b>'+safe(icon)+'</b><span>'+safe(name)+'</span><small>'+(cd>0?Math.ceil(cd)+'秒':'準備OK')+'</small></span>';
  cached('autoArts',C.learnedArts(g).filter(k=>!C.SKILLS[k][1]).map(k=>coolTag(C.SKILLS[k][0],C.SKILLS[k][5]??'✦',p.artCds?.[k]||0)).join('')+coolTag(innate.active,'◇',racialCd));
 }
 cached('loadout',usedTouch||!g.story?'':[['左クリック',safe(it.name??C.WEAPONS[it.k][0])+' '+gearLv(it),0],...p.slots.slice(0,2).map((s,i)=>[['Q','E'][i],C.SKILLS[s]?.[0]||'―',p.skillCd[i]]),['R',returnReady?'印へ帰還':innate.active,racialCd],['常時',C.SKILLS[p.slots[2]]?.[0]||'―',0]].map(([a,b,c])=>'<div class="slot'+(c>0?' cool':'')+'"><b>'+a+(c>0?' '+Math.ceil(c)+'s':'')+'</b><span>'+b+'</span></div>').join(''));
 mapEvery-=dt;if(mapEvery>0)return;mapEvery=.14;map.clearRect(0,0,144,105);map.fillStyle='#20202c';map.fillRect(0,0,144,105);
 const mark=(o,co,size,kind)=>{let x=5+o.x/C.WORLD.w*134,y=5+o.y/C.WORLD.h*95;map.beginPath();if(kind==='tri'){map.moveTo(x,y-size);map.lineTo(x+size,y+size);map.lineTo(x-size,y+size);map.closePath();}else if(kind==='diamond'){map.moveTo(x,y-size);map.lineTo(x+size,y);map.lineTo(x,y+size);map.lineTo(x-size,y);map.closePath();}else map.arc(x,y,size,0,Math.PI*2);map.fillStyle=co;map.fill();};
 if(g.story){
  for(const q of S.storyMapMarkers(g)){const {color,shape}=storyPinStyle(q);mark(q,color,q.type==='boss'?4:3,shape);}
 }else{
  for(const b of [...g.boxes,...g.drops])if(!b.open)mark(b,b.kind==='heal'?'#a9ecd0':b.rare?'#b9a4f2':'#c7a46e',b.rare?3.3:2.2,b.kind==='heal'?'dot':'diamond');for(const m of g.merchants)mark(m,'#9ecbd1',3,'tri');if(boss)mark(boss,'#f38586',4,'diamond');mark(p,'#fff0cc',3.3);
 }
}
function getInput(){
 const d=(a,b)=>keys.has(a)||keys.has(b);
 const x=(+d('KeyD','ArrowRight'))-(+d('KeyA','ArrowLeft'))+stick.x,y=(+d('KeyS','ArrowDown'))-(+d('KeyW','ArrowUp'))+stick.y;let a=g.p.face,projectileA,meleeA,touchTarget;
 const fire=held||touchFire||edge.has('pointer')||(fireUntil>performance.now());
 if(directional&&mouse&&!usedTouch){const q=view.world(...mouse);a=Math.atan2(q.y-g.p.y,q.x-g.p.x);projectileA=Math.atan2(q.y+C.SHOT_HEIGHT/C.FLOOR_Y-g.p.y,q.x-g.p.x);
  if(fire&&!g.story&&!C.WEAPONS[C.weapon(g.p).k][1]){
   // Aiming at a sprite should not aim at the ground behind its head.
   const hover=g.entities.find(e=>!e.dead&&C.projectileEntry({...q,z:0,r:1.8},e,q.x,q.y)===0);
   if(hover)meleeA=Math.atan2(hover.y-g.p.y,hover.x-g.p.x);
  }}
 else if(usedTouch){
  if(x||y)a=Math.atan2(y,x);
  if(fire||edge.has('KeyQ')||edge.has('KeyE')||edge.has('KeyR'))touchTarget=touchAim();
 }
 return {x,y,a,projectileA,meleeA,touchTarget,touch:usedTouch,fire,roll:edge.has('Space'),q:edge.has('KeyQ'),e:edge.has('KeyE'),race:edge.has('KeyR')};
}
function touchAim(){return C.closestTouchTarget(g.p,g.entities,view.bodyVisible);}
let hudIn=0,renderIn=0;
function loop(now){const dt=Math.min(.09,(now-last)/1000);last=now;time+=dt;
 if(g&&screen==='play'&&!rotateBlocked){
   acc+=frameBudget(dt,prefs,!!g.story);while(acc>=1/60&&screen==='play'){const oldLV=g.p.lv,oldX=g.p.hp,oldZ=g.p.cd,oldBoss=g.entities.some(e=>e.boss&&!e.dead);const input=getInput();if(g.story){S.stepStory(g,1/60,input);saveElapsed+=1/60;if(saveElapsed>=18)queueStoryAutosave();}else C.step(g,1/60,input);edge.clear();acc-=1/60;
    if(g.p.lv>oldLV&&!g.bossCleared)sound('level');if(g.p.cd>oldZ+.025)fireUntil=0;
    if(g.weaponSounds?.length){for(const cue of g.weaponSounds)sound(cue.key,cue.echo?.48:.85);g.weaponSounds.length=0;}
    if(g.skillSound){sound(g.skillSound,.96);g.skillSound=null;}if(g.p.hp<oldX)sound('hurt');
    if(!g.story&&!oldBoss&&g.entities.some(e=>e.boss&&!e.dead))sound('bell');
    if(!g.story&&!g.bossCleared&&g.state==='play'&&!g.pending.length){const contact=C.touchWorld(g);if(contact?.opened||contact?.healed>0)sound('loot');if(contact?.shop!==undefined){merchant=contact.shop;change('trade');}}
    if(g.bossCleared){if(!g.story&&g.state==='play'&&!g.pending.length&&g.saved?.phase===g.phase)keepCheckpoint();if(g.state==='won'&&!g.story)remember();if(g.story)writeStory();bossBannerTime=1.5;sound(g.state==='won'||(g.story&&g.bossCleared.campaignFinal)?'finale':'clear');change('bossclear');}
    else if(g.state==='won'){remember();sound('finale');change('won');}
    else if(g.state==='dead')change(g.story?'storydead':'dead');
    else if(g.pending.length)change('choose');
   }
 }else acc=0;
 impactAudio(dt);
 if(screen==='bossclear'&&!document.hidden&&(bossBannerTime-=dt)<=0){
  const cleared=g.bossCleared;g.bossCleared=null;if(g.story)storyClear=cleared;
  change(g.story?(cleared.bell===2&&!cleared.replay?'storywon':'play'):g.state==='won'?'won':g.state==='dead'?'dead':g.pending.length?'choose':'play');
 }
 hudIn+=dt;
 if(g&&!el('hud').hidden&&hudIn>=.045){hud(hudIn);hudIn=0;}
 // Keep field and input at full rate. Menus need no high-rate scenery underneath.
 renderIn+=dt;
 if(screen==='play'||renderIn>=1/24){
  const target=usedTouch&&screen==='play'&&!rotateBlocked?touchAim():null;
  const reach=target&&C.dist(g.p,target)<=C.itemReach(g.p)+target.r;
  view.render(g,renderIn,time,{mouse:usedTouch?null:mouse,target,inReach:reach},screen);renderIn=0;
 }
 requestAnimationFrame(loop);
}
const onViewportResize=()=>{view.requestResize();syncLayout();};
addEventListener('resize',onViewportResize);
window.visualViewport?.addEventListener('resize',onViewportResize);
window.addEventListener('pageshow',onViewportResize);
window.addEventListener('pagehide',()=>{if(g?.story)writeStory();});
drawMenu();syncLayout();requestAnimationFrame(loop);
