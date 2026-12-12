import {RACES,WEAPONS,newRun,spawn,step,maxHP,dist,rng,note,itemReach} from './core.mjs?v=22';
import * as E from './story-economy.mjs?v=22';

export const STORY_VERSION=1;
export const CAMP={x:460,y:1452,r:170};
export const GATE_LINE=2740;
export const ZONES=[
 {id:'camp',label:'灯火のキャンプ',x0:290,x1:630},
 {id:'fringe',label:'木漏れ日の小径',x0:630,x1:1290},
 {id:'grove',label:'根絡みの林',x0:1290,x1:2080},
 {id:'gate',label:'古根の関門',x0:2080,x1:2740},
 {id:'deep',label:'黒茨の森',x0:2740,x1:3960}
];
const MARKS=[
 ['camp','waypoint','灯火のキャンプ',460,1452],
 ['stash','stash','スタッシュ',383,1395],
 ['anvil','forge','金床',532,1395],
 ['merchant','shop','旅の商人',556,1497],
 ['lectern','lectern','書見台',389,1516],
 ['caravan','caravan','襲われたキャラバン',1490,1068],
 ['book','book','苔むした魔導書',1830,1875],
 ['blue','blue','蒼い魔力の気配',2245,1015],
 ['gate','boss','古根の門番',2480,1452],
 ['gateWarp','waypoint','古根の関門',2500,1600],
 ['forest','boss','黒茨の主',3450,1452],
 ['forestWarp','waypoint','黒茨の祭壇',3420,1680]
];
const BOSS={
 gate:{row:['古根の門番','stag',0,0,32,'#aaa171'],hp:1080,d:19,v:89,xp:55,arena:205},
 forest:{row:['黒茨の主','thorn',0,0,43,'#907ab0'],hp:2550,d:30,v:109,xp:165,arena:235}
};
const SPECIAL={
 caravan:{k:'elite',name:'行商狩り',hp:137,d:12,v:92,xp:36},
 book:{k:'eliteWard',name:'古書の番兵',hp:256,d:16,v:81,xp:56},
 blue:{k:'eliteMoth',name:'蒼光の羽獣',hp:290,d:18,v:108,xp:61}
};
const QUEST={
 caravan:{title:'キャラバン救出',ready:'行商狩りを倒して、旅の商人を助ける。',reward:'キャンプに旅の商人が開店。銀貨で装備を買える。',color:'#e2b983'},
 book:{title:'封じられた魔導書',ready:'古書の番兵を倒して、魔導書を持ち帰る。',reward:'キャンプの書見台が解放。スキルポイント +3。',color:'#bba4e5'},
 blue:{title:'蒼光の羽獣',ready:'青く光る強敵を倒して、魔力結晶を手に入れる。',reward:'魔力結晶 +1。金床で好きな遺物を作れる。',color:'#7bd9ea'}
};
const BOSS_PRIZE={
 gate:'ワープ「古根の関門」が解放。東の森へ進める。宝箱も忘れずに。',
 forest:'第一章クリア。ワープ「黒茨の祭壇」が解放。足元に報酬の宝箱。'
};
export function storyCue(g){
 const q=g?.story?.cue;return q&&(q.until>g.sim)?q:null;
}
function cue(g,id,kind,title,detail,life=4.5){
 const serial=(g.story.cue?.serial||0)+1;
 g.story.cue={id,kind,title,detail,serial,until:g.sim+life};
 note(g,detail);
}
function encounterRing(g,e,color,clear=false){
 const r=e.boss?160:83,t=clear?.85:.7;
 g.fx.push({k:'ring',x:e.x,y:e.y,r,c:color,life:t,max:t});
 g.fx.push({k:'ring',x:e.x,y:e.y,r:r*.55,c:'#f3e5be',life:t*.5,max:t*.5});
}
const MOB={
 mite:[31,7,8,'hide'],wisp:[29,7,8,'spore'],brute:[57,10,14,'hide'],pack:[52,10,13,'fang'],
 spitter:[47,11,16,'spore'],ram:[83,13,21,'fang'],guard:[94,14,23,'ore'],
 bogcrab:[111,16,30,'ore'],stormroot:[99,16,30,'gem'],embercap:[88,15,27,'gem']
};
const GROUPS=[
 [640,1260,9,['mite','wisp','mite','brute'],1],
 [1055,1910,12,['brute','spitter','pack','ram'],1.07],
 [1815,2375,9,['guard','ram','embercap','brute'],1.22],
 [2800,3750,15,['bogcrab','stormroot','embercap','guard'],1.39]
];
function world(g){
 const places=MARKS.map(([id,kind,label,x,y])=>({id,kind,label,x,y}));
 const mobs=[],resources=[
  {id:'starter-tree',k:'wood',x:684,y:1450,r:29,hp:2,max:2,respawn:0},
  {id:'starter-stone',k:'stone',x:715,y:1545,r:23,hp:3,max:3,respawn:0},
  {id:'second-stone',k:'stone',x:790,y:1358,r:23,hp:3,max:3,respawn:0},
  {id:'iron-ridge',k:'ore',x:2115,y:1290,r:25,hp:4,max:4,respawn:0},
  {id:'iron-creek',k:'ore',x:2340,y:1590,r:25,hp:4,max:4,respawn:0},
  {id:'iron-deep',k:'ore',x:3140,y:1700,r:25,hp:4,max:4,respawn:0}
 ];
 for(const [left,right,n,ks,power] of GROUPS){
  for(let i=0;i<n;i++){
   const side=i%2?1:-1;
   const x=Math.round(left+(right-left)*(i+rng(g)*.59)/n),y=Math.round(CAMP.y+side*(92+rng(g)*(i<2?120:405)));
   mobs.push({id:'wild'+mobs.length,k:ks[Math.floor(rng(g)*ks.length)],x,y,power,respawn:0});
  }
 }
 for(let i=0;i<76;i++){
  const k=i%4===0?'stone':'wood',x=660+(i*191)%3030+(rng(g)-.5)*90,y=CAMP.y+(i%2?1:-1)*(120+(i*59)%643+(rng(g)-.5)*54);
  const candidate={id:'node'+i,k,x:Math.round(x),y:Math.round(y),r:k==='wood'?29:23,max:k==='wood'?2:3,respawn:0};
  if(Math.abs(x-GATE_LINE)<30||places.some(p=>dist(candidate,p)<105)||resources.some(p=>dist(candidate,p)<64))continue;
  resources.push({...candidate,hp:candidate.max});
 }
 return {field:'forest',camp:{...CAMP},zones:ZONES.map(z=>({...z})),places,mobs,resources,flags:{caravan:false,book:false,blue:false,gate:false,forest:false},gateLine:GATE_LINE,unlocked:{camp:true,gate:false,forest:false},deathCount:0,checkPoint:'camp'};
}
const active=g=>g.state==='play';
const mark=(g,id)=>g.story.places.find(p=>p.id===id);
const inside=(g,p=g.p)=>dist(g.story.camp,p)<g.story.camp.r;
const waypointFlag=id=>({camp:'camp',gateWarp:'gate',forestWarp:'forest'})[id];
const resourceActive=r=>r.hp>0;
function attach(g){
 Object.defineProperty(g,'storyHooks',{value:{defeat,protected:inside,engage,bound,boundFoe,canHit,harvest,projectile},configurable:true});
 return g;
}
export function newStory(race,seed=Date.now()>>>0){
 if(!RACES[race])race='human';
 const g=newRun(race,'woodblade',seed);
 g.mode='story';g.p.x=CAMP.x;g.p.y=CAMP.y;g.p.gold=0;g.p.known=[];g.p.slots=[null,null,null];
 g.p.hp=maxHP(g.p);Object.assign(g.p.bag[0],{level:1,storyId:'starter'});g.boxes=[];g.merchants=[];
 g.story=world(g);g.story.startSkills=g.p.known.slice();E.initEconomy(g);
 for(const b of g.story.mobs)wild(g,b);
 note(g,'キャンプの外で木と石を集め、金床で装備を作ろう。');
 return attach(g);
}
function wild(g,node){
 const e=spawn(g,null,node.k,node),[hp,d,xp,mat]=MOB[node.k];
 Object.assign(e,{home:{x:node.x,y:node.y},spawnId:node.id,hp:Math.round(hp*node.power),d:Math.round(d*node.power),storyXP:Math.round(xp*(node.power>1.3?1.14:1)),mat});
 e.max=e.hp;return e;
}
function special(g,id){
 const o=mark(g,id),b=SPECIAL[id],e=spawn(g,null,b.k,{x:o.x+43,y:o.y-19});
 Object.assign(e,{storyId:id,home:{x:e.x,y:e.y},name:b.name,hp:b.hp,max:b.hp,d:b.d,v:b.v,storyXP:b.xp,elite:true,recover:.65});
 const q=QUEST[id];encounterRing(g,e,q.color);cue(g,id,'quest-start',q.title,q.ready);return e;
}
function boss(g,id,replay=false){
 const o=mark(g,id),b=BOSS[id];
 g.arena={x:o.x,y:o.y,r:b.arena};
 // Start outside the boss's contact radius, but inside its telegraph ring.
 const west=g.p.x<=o.x;
 g.p.x=o.x+(west?-1:1)*(b.arena-30);g.p.y=o.y;
 const e=spawn(g,b.row,null,{x:o.x+25,y:o.y-8});
 Object.assign(e,{name:b.row[0],storyId:id,home:{x:e.x,y:e.y},hp:b.hp,max:b.hp,d:b.d,v:b.v,storyXP:b.xp,phase:id==='forest'?1:0,replay});
 g.shots=[];g.hazards=[];g.traps=[];g.sentry=null;g.p.echoStrike=null;g.p.iv=.7;
 encounterRing(g,e,'#f4a082');
 const detail=id==='gate'?'中ボス戦開始。突進のあとが攻撃のチャンス。':'フィールドボス戦開始。茨の予告円から離れよう。';
 cue(g,id,'boss-start',e.name+(replay?'（再戦）':''),detail,4.5);return e;
}
function bound(g){
 if(!g.story.flags.gate)g.p.x=Math.min(g.p.x,GATE_LINE-18);
}
function boundFoe(g,e){
 if(!e.home||e.boss||e.summoned)return;
 const c=g.story.camp,d=dist(c,e),r=c.r+e.r;
 if(d<r){const a=Math.atan2(e.y-c.y,e.x-c.x);e.x=c.x+Math.cos(a)*r;e.y=c.y+Math.sin(a)*r;}
 if(!g.story.flags.gate&&e.home.x<GATE_LINE)e.x=Math.min(e.x,GATE_LINE-e.r);
}
function canHit(g,e){return g.story.flags.gate||e.x<GATE_LINE;}
function engage(g,e,dt){
 if(e.boss||e.summoned)return true;
 if(!e.home)return false;
 const p=g.p,h=e.home,d=dist(e,p),da=dist(h,p),offset=dist(e,h);
 const isSpecial=!!e.storyId,limit=isSpecial?320:235;
 if(!g.arena&&!inside(g)&&da<limit+55&&d<(e.alert?limit+64:157)&&offset<limit){
  e.alert=true;
  // Do not let pursuit enter the camp.
  if(dist(g.story.camp,e)>g.story.camp.r+e.r)return true;
 }
 if(e.alert||e.warn||e.dash){e.alert=false;e.warn=null;e.dash=0;}
 e.age+=dt;e.flash=Math.max(0,e.flash-dt);
 const t=(g.sim+(e.seed||0)*7)*(isSpecial?.26:.42);
 const tx=h.x+Math.cos(t)*(isSpecial?12:34),ty=h.y+Math.sin(t*1.3)*(isSpecial?12:29);
 const a=Math.atan2(ty-e.y,tx-e.x),move=Math.min(Math.hypot(tx-e.x,ty-e.y),e.v*.48*dt);
 if(move>1e-4){e.x+=Math.cos(a)*move;e.y+=Math.sin(a)*move;e.a=a;}
 return false;
}
function harvested(g,o){
 if(--o.hp>0){g.fx.push({k:'ring',x:o.x,y:o.y,r:15,c:'#b1ad81',life:.23,max:.23});return;}
 const count=o.k==='wood'?3:2,got=E.giveMaterial(g,o.k,count);
 if(got===0){o.hp=1;note(g,'持ち物が満杯。キャンプのスタッシュに素材を預けよう。');return;}
 o.respawn=g.sim+(o.k==='wood'?44:56);
 g.fx.push({k:'ring',x:o.x,y:o.y,r:38,c:o.k==='wood'?'#b1ad81':'#ccc8bb',life:.4,max:.4});
 if(got<count)note(g,'持ち物が満杯。入りきらない素材は採集できなかった。');
}
function harvest(g,a,reach,arc,model){
 if(g.arena)return;
 const p=g.p,list=g.story.resources.filter(r=>resourceActive(r)&&canHit(g,r)&&dist(r,p)<reach+r.r*.46&&Math.abs(Math.atan2(Math.sin(Math.atan2(r.y-p.y,r.x-p.x)-a),Math.cos(Math.atan2(r.y-p.y,r.x-p.x)-a)))<(model==='flail'?.44:arc));
 list.sort((x,y)=>dist(x,p)-dist(y,p));
 if(list.length)harvested(g,list[0]);
}
function projectile(g,s,x,y,before){
 if(g.arena)return false;
 const dx=x-s.x,dy=y-s.y,len=dx*dx+dy*dy;if(len<1e-9)return false;
 let best=null;
 for(const o of g.story.resources){
  if(!resourceActive(o)||!canHit(g,o))continue;
  const t=((o.x-s.x)*dx+(o.y-11-s.y)*dy)/len,e=Math.max(0,Math.min(1,t));
  if(e>=before||e>1||Math.hypot(o.x-s.x-dx*e,o.y-11-s.y-dy*e)>o.r*.58)continue;
  before=e;best=o;
 }
 if(best)harvested(g,best);
 return !!best;
}
function defeat(g,e){
 const id=e.storyId,first=!g.story.flags[id];
 E.giveStoryXP(g,e.storyXP||8);
 if(!id){
  const node=g.story.mobs.find(x=>x.id===e.spawnId);
  if(node)node.respawn=g.sim+28;
  if(e.mat)E.giveMaterial(g,e.mat,1+(rng(g)<.18?1:0));
  g.p.gold+=1+(rng(g)<.31?1:0);return;
 }
 if(id==='blue'){
  if(first){g.story.flags.blue=true;E.giveMaterial(g,'crystal',1,{critical:true});encounterRing(g,e,QUEST[id].color,true);cue(g,id,'quest-clear','蒼光の羽獣を討伐',QUEST[id].reward,6);}
  return;
 }
 if(id==='caravan'||id==='book'){
  if(first){g.story.flags[id]=true;E.unlockStory(g,id);encounterRing(g,e,QUEST[id].color,true);cue(g,id,'quest-clear',id==='caravan'?'キャラバンを救出':'魔導書を回収',QUEST[id].reward,6);}
  return;
 }
 if(e.boss){
  if(first){g.story.flags[id]=true;g.story.unlocked[id]=true;g.story.checkPoint=id+'Warp';E.unlockStory(g,id);}
  g.arena=null;g.sentry=null;g.p.echoStrike=null;g.shots.forEach(s=>s.dead=true);g.traps=[];g.hazards=[];
  for(const o of g.entities)if(o.summoned===e.id)o.dead=true;
  g.p.hp=Math.min(maxHP(g.p),g.p.hp+Math.ceil(maxHP(g.p)*.30));
  const detail=first?BOSS_PRIZE[id]:'再戦クリア。足元の宝箱から報酬を受け取れる。';
  g.bossCleared={name:e.name,bell:id==='gate'?1:2,detail,replay:!first};
  g.drops.push({id:id+'Chest-'+e.id,storyId:id,kind:'chest',label:'ボスの宝箱',x:e.x,y:e.y,open:false,first});
  encounterRing(g,e,'#ffd79a',true);
  cue(g,id,'boss-clear',e.name+'を撃破',detail,6);
 }
}
export function stepStory(g,dt,input={}){
 if(!active(g))return;
 if(!g.arena){
  for(const o of g.story.resources)if(!o.hp&&o.respawn<=g.sim)o.hp=o.max;
  const alive=new Set(g.entities.filter(e=>!e.dead).map(e=>e.spawnId));
  for(const o of g.story.mobs)if(!alive.has(o.id)&&o.respawn<=g.sim&&dist(g.p,o)>176)wild(g,o);
  for(const id of Object.keys(SPECIAL)){
   if(!g.story.flags[id]&&!g.entities.some(e=>!e.dead&&e.storyId===id)&&dist(g.p,mark(g,id))<(id==='book'?64:id==='blue'?230:162)){
    special(g,id);
   }
  }
 }
 if(input.touch&&input.fire&&!g.arena){
  const p=g.p;
  let best=null,d=Math.min(itemReach(p)+11,input.touchTarget?dist(p,input.touchTarget)-10:Infinity);
  for(const o of g.story.resources){
   if(!resourceActive(o)||!canHit(g,o))continue;
   const gap=dist(p,o);if(gap<d){d=gap;best=o;}
  }
  if(best){input={...input,touchTarget:null,a:Math.atan2(best.y-p.y,best.x-p.x),projectileA:Math.atan2(best.y-11-p.y,best.x-p.x)};}
 }
 step(g,dt,input);
 // Full health is the one convenience guaranteed by returning to safety.
 if(active(g)&&inside(g))g.p.hp=Math.min(maxHP(g.p),g.p.hp+maxHP(g.p)*dt*.6);
}
export function storyNearby(g){
 if(!active(g)||g.arena)return null;
 const options=g.story.places.filter(o=>{
  if(o.kind==='boss')return o.id==='gate'||g.story.flags.gate;
  if(o.kind==='waypoint')return g.story.unlocked[waypointFlag(o.id)];
  if(o.kind==='shop')return g.story.flags.caravan;
  if(o.kind==='lectern')return g.story.flags.book;
  if(o.kind==='book'||o.kind==='caravan')return !g.story.flags[o.id];
  return o.kind!=='blue';
 });
 const visible=[...g.drops.filter(o=>!o.open),...options].filter(o=>dist(o,g.p)<(o.kind==='boss'?95:68));
 return visible.sort((a,b)=>dist(a,g.p)-dist(b,g.p))[0]||null;
}
export function interactStory(g,id){
 const o=id?([...g.drops,...g.story.places].find(p=>p.id===id&&dist(p,g.p)<(p.kind==='boss'?95:68))):storyNearby(g);
 if(!o||!active(g)||g.arena)return null;
 if(o.kind==='boss'){
  if(o.id==='forest'&&!g.story.flags.gate)return null;
  if(g.story.flags[o.id]){
   if(g.drops.some(p=>p.storyId===o.id&&!p.open)){note(g,'先に報酬の宝箱を開けよう。');return null;}
   return {...o,kind:'rematch'};
  }
  boss(g,o.id);return o;
 }
 if(o.kind==='chest'){
  if(o.open)return null;
  const reward=E.giveBossReward(g,o.storyId,o.first);if(!reward)return null;
  o.open=true;cue(g,o.storyId,'reward','ボス報酬を受け取った',reward.name+' ・ 銀貨 '+reward.currency+(reward.stored?'（装備はスタッシュへ）':''),5);return {...o,reward};
 }
 if((o.kind==='book'||o.kind==='caravan')&&!g.story.flags[o.id]&&!g.entities.some(e=>!e.dead&&e.storyId===o.id)){
  special(g,o.id);
 }
 if(o.kind==='waypoint'&&!g.story.unlocked[waypointFlag(o.id)])return null;
 if(o.kind==='shop'&&!g.story.flags.caravan||o.kind==='lectern'&&!g.story.flags.book)return null;
 return o;
}
export function startStoryRematch(g,id){
 const o=mark(g,id);
 if(!o||o.kind!=='boss'||dist(o,g.p)>95||!g.story.flags[id]||!active(g)||g.arena||g.drops.some(p=>p.storyId===id&&!p.open))return false;
 if(!E.consumeStoryMaterial(g,id+'Seal')){note(g,'再戦には対応した召喚アイテムが必要。');return false;}
 boss(g,id,true);return true;
}
export const resummonStory=startStoryRematch;
export function warpStory(g,id){
 const o=mark(g,id==='gate'?'gateWarp':id==='forest'?'forestWarp':id);
 if(!active(g)||!o||o.kind!=='waypoint'||!g.story.unlocked[waypointFlag(o.id)]||g.arena)return false;
 g.p.x=o.x;g.p.y=o.y;g.p.iv=1.1;g.p.roll=0;g.p.echoStrike=null;g.p.raceAnchor=null;
 g.shots=[];g.hazards=[];g.traps=[];g.sentry=null;
 if(o.id==='camp')g.p.hp=maxHP(g.p);
 note(g,o.label+'へ移動');return true;
}
export function storyRevive(g){
 if(g.state!=='dead')return false;
 if(g.arena){const replay=g.entities.find(e=>e.boss&&!e.dead&&e.replay);if(replay)E.giveMaterial(g,replay.storyId+'Seal',1,{critical:true});g.entities=g.entities.filter(e=>!e.boss&&!e.summoned);g.arena=null;}
 g.story.deathCount++;g.state='play';g.p.hp=maxHP(g.p);
 for(const k of ['roll','rollCd','cd','raceSurge','shift','shield','brace'])g.p[k]=0;
 g.p.skillCd=[0,0];warpStory(g,g.story.checkPoint);g.feed=[];note(g,'ワープ地点に戻った。素材と経験値は失っていない。');return true;
}
export function storyMapMarkers(g){
 const {flags,unlocked,places}=g.story;
 const live=id=>g.entities.find(e=>e.storyId===id&&!e.dead);
 const pins=places.filter(o=>o.kind==='waypoint'||o.kind==='boss'||Object.hasOwn(QUEST,o.id)).map(o=>{
  if(o.kind==='waypoint'){
   const go=waypointFlag(o.id),open=!!unlocked[go];
   return {...o,type:'waypoint',status:open?'open':'locked',detail:open?'ワープ可能':'ボス撃破で解放',go};
  }
  const engaged=!!live(o.id),cleared=!!flags[o.id];
  const status=engaged?'active':cleared?'clear':o.id==='forest'&&!flags.gate?'locked':'ready';
  const here=engaged?live(o.id):o;
  if(o.kind==='boss'){
   return {...o,x:here.x,y:here.y,type:'boss',status,detail:status==='locked'?'先に古根の門番を倒す':status==='clear'?o.id==='gate'?'東への道が開いた':'第一章クリア':o.id==='gate'?'中ボス。倒すと東への道が開く。':'フィールドボス。倒すと第一章クリア。'};
  }
  const q=QUEST[o.id];
  return {...o,x:here.x,y:here.y,label:q.title,type:'quest',status,detail:cleared?q.reward:q.ready};
 });
 return [...pins,...g.drops.filter(o=>!o.open&&o.storyId).map(o=>({...o,type:'chest',status:'ready',detail:'ボス撃破の報酬。近づいて調べる。'})),{...g.p,id:'player',label:'現在地',type:'player',status:'open'}];
}
export function storyObjective(g){
 if(g.arena)return (g.entities.find(e=>e.boss&&!e.dead)?.name||'ボス')+'を倒す';
 if(g.story.flags.forest)return g.drops.some(d=>d.storyId==='forest'&&!d.open)?'森を踏破 · 黒茨の主の宝箱を開ける':'森を踏破 · キャンプに帰還／探索を続ける';
 if(g.story.flags.gate&&g.drops.some(d=>d.storyId==='gate'&&!d.open))return '門番を撃破 · 足元の宝箱を開ける';
 if(g.story.flags.gate)return '東へ進み、森の最奥で黒茨の主を倒す';
 if(g.p.lv<3)return '東の小径で素材を集め、金床で装備を作る';
 return '東の古根の関門で門番を倒す';
}
export function packStory(g){
 if(g?.mode!=='story')return null;
 const refs=[],ids=new Map();
 const state=JSON.parse(JSON.stringify(g,(k,v)=>{
  if(!(v instanceof Set))return v;
  if(!ids.has(v)){ids.set(v,refs.length);refs.push([...v]);}
  return {$storySet:ids.get(v)};
 }));
 delete state.bossCleared;delete state.impactCue;delete state.fx;delete state.feed;
 return {version:STORY_VERSION,state,sets:refs};
}
export function unpackStory(save){
 try{
  if(save?.version!==STORY_VERSION||save.state?.mode!=='story')return null;
  const refs=(save.sets||[]).map(row=>new Set(row)),g=JSON.parse(JSON.stringify(save.state),(k,v)=>v&&Number.isInteger(v.$storySet)?refs[v.$storySet]:v);
  if(!RACES[g.p?.race]||!WEAPONS[g.p.bag?.[g.p.equip]?.k]||!Number.isFinite(g.p.x)||!Number.isFinite(g.p.y)||!Array.isArray(g.story?.mobs)||!Array.isArray(g.story?.places)||!Array.isArray(g.entities))return null;
  g.fx=[];g.feed=[];g.impactCue=null;return attach(g);
 }catch{return null;}
}
