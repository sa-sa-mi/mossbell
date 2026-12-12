import {RACES,WEAPONS,ARMOR,SKILLS,RELICS,JOBS,newRun,spawn,step,maxHP,dist,rng,note,itemReach,ELEMENTS} from './core.mjs?v=23';
import * as E from './story-economy.mjs?v=23';

import {CAMPAIGN_FIELDS,REGION_LAYOUTS,REGION_TASKS,region} from './campaign-world.mjs?v=23';
import {CAMPAIGN_BEASTS} from './campaign-beasts.mjs?v=23';
export const STORY_VERSION=1;
export const STORY_HARD_READY=true;
const HARD_LEVELS=[65,69,73,77,81,85,89,93,97,99];
const HARD_REGIONS=Object.fromEntries(CAMPAIGN_FIELDS.map(({id},index)=>[id,{...region(id),mode:'hard',levelMin:HARD_LEVELS[index],levelMax:HARD_LEVELS[index+1],subtitle:'ハード：'+region(id).subtitle}]));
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
const FALLBACK_MOBS={
 plains:['ram','pack','brute','wisp'],cave:['bogcrab','spitter','wisp','guard'],
 graveyard:['spitter','guard','wisp','brute'],mountain:['stormroot','ram','guard','pack'],
 snow:['rimebat','guard','bogcrab','spitter'],volcano:['embercap','ram','guard','brute'],
 temple:['guard','stormroot','wisp','spitter'],abyss:['spitter','stormroot','bogcrab','rimebat']
};
const COUNTER={neutral:'water',water:'thunder',curse:'holy',thunder:'ice',ice:'fire',fire:'water',holy:'curse'};
const CAMP_KINDS=new Set(['waypoint','stash','forge','shop','lectern']);
function ensureCampaign(g){
 const w=g.story, c=w.campaign??={active:w.field??'forest',mode:'normal',hard:false,visited:['forest'],unlocked:['forest'],finished:[],visits:{},facilities:{caravan:!!w.flags.caravan,book:!!w.flags.book},completed:false,normalCompleted:false,templeDiscovered:false};
 c.hard=c.mode==='hard';
 c.cycles??={};
 const f=region(w.field??c.active);
 c.active=f.id;
 if(w.flags.forest&&!c.finished.includes(f.id)){c.finished.push(f.id);if(f.next&&!c.unlocked.includes(f.next))c.unlocked.push(f.next);}
 if(f.id==='abyss'&&w.flags.forest){c.completed=true;if(!c.hard)c.normalCompleted=true;}
 if(f.next&&!w.places.some(o=>o.kind==='exit')){
  const [x,y]=REGION_LAYOUTS[f.id]?.exit??[3770,1452];
  w.places.push({id:'exit',kind:'exit',label:region(f.next).name+'への道',target:f.next,x,y});
 }
 return c;
}
function fieldInfo(g,id){
 const f=region(id),hard=g?.story?.campaign?.mode==='hard';
 return hard?HARD_REGIONS[f.id]:f;
}
export function campaignInfo(g){return fieldInfo(g,g?.story?.field??g?.story?.campaign?.active);}
export function campaignFields(g){
 const c=g?.story?.campaign,active=campaignInfo(g).id;
 return CAMPAIGN_FIELDS.map((f,index)=>({...fieldInfo(g,f.id),index,visited:c?c.visited.includes(f.id):f.id==='forest',unlocked:c?c.unlocked.includes(f.id):f.id==='forest',cleared:c?c.finished.includes(f.id):!!(f.id==='forest'&&g?.story?.flags?.forest),active:active===f.id}));
}
function regionalWorld(g,f,facilities){
 const layout=REGION_LAYOUTS[f.id],task=REGION_TASKS[f.id];
 const route=[[CAMP.x,CAMP.y],...layout.turns,layout.gate,layout.boss,...(layout.exit?[layout.exit]:[])],gateLine=layout.gate[0]+260;
 const routeY=x=>{
  for(let i=1;i<route.length;i++)if(x<route[i][0]){
   const [x0,y0]=route[i-1],[x1,y1]=route[i];return y0+(y1-y0)*Math.max(0,(x-x0)/(x1-x0));
  }
  return route.at(-1)[1];
 };
 const places=MARKS.filter(([id,kind])=>CAMP_KINDS.has(kind)||['blue','gate','forest'].includes(id)).map(([id,kind,label,x,y])=>({id,kind,label,x,y}));
 const o=id=>places.find(p=>p.id===id);
 const roster=CAMPAIGN_BEASTS[f.id],gate=roster?.gate?.name??f.gate?.[0],boss=roster?.boss?.name??f.boss?.[0];
 o('camp').label=f.camp;o('blue').label='蒼い魔力の気配';o('gate').label=gate??'深淵の番人';o('forest').label=boss??'深淵の王';
 for(const [key,xy] of [['gate',layout.gate],['forest',layout.boss]])Object.assign(o(key),{x:xy[0],y:xy[1]});
 Object.assign(o('gateWarp'),{label:f.zone[2],x:o('gate').x,y:o('gate').y+146});
 Object.assign(o('forestWarp'),{label:f.zone[3],x:o('forest').x-30,y:o('forest').y+170});
 o('blue').x=2310-f.index%3*145;o('blue').y=f.index%2?1080:1840;
 if(task?.kind==='escort'){
  const [x,y]=task.position;places.push({id:'trial',kind:'guide-quest',label:task.title,x,y});
 }else if(task){
  for(const [i,[label,x,y]] of task.nodes.entries())places.push({id:'quest-'+i,kind:'quest-node',label,x,y,step:i,done:false});
  if(task.shelter){const [x,y]=task.shelter;places.push({id:'shelter',kind:'waypoint',label:'水門の避難所',x,y,r:84});}
 }else places.push({id:'trial',kind:'trial',label:f.trial,x:1815,y:1360});
 if(f.id==='mountain')places.push({id:'jobShrine',kind:'class-shrine',label:'転職の祠',x:1340,y:1435});
 const mobs=[],resources=[],groups=[[640,1240,11,1],[1060,1900,13,1.06],[1790,2390,11,1.16],[gateLine+48,3710,19,1.31]];
 for(const [left,right,n,power] of groups){
  for(let i=0;i<n;i++){
   const x=Math.round(left+(right-left)*(i+rng(g)*.59)/n),y=Math.round(routeY(x)+(i%2?1:-1)*(82+rng(g)*(i<2?170:382)));
   const variants=roster?.mobs||[],rank=(g.seed>>>0)+i+left,record=variants[rank%Math.max(1,variants.length)];
   mobs.push({id:'wild'+mobs.length,k:record?.base??FALLBACK_MOBS[f.id][rank%4],record:record?.id,x,y,power,respawn:0});
  }
 }
 for(let i=0;i<68;i++){
  const k=i%6===0?'wood':i%6===1?'stone':f.primary, visual=k==='wood'||k==='stone'?k:f.gather;
  const x=650+(i*197)%3030+(rng(g)-.5)*74,y=routeY(x)+(i%2?1:-1)*(99+(i*59)%550+(rng(g)-.5)*50);
  const candidate={id:'node'+i,k,visual,x:Math.round(x),y:Math.round(y),r:visual==='wood'?29:23,max:k==='wood'?2:k==='stone'?3:4,respawn:0};
  if(Math.abs(x-gateLine)<37||places.some(p=>dist(candidate,p)<97)||resources.some(p=>dist(candidate,p)<65))continue;
  resources.push({...candidate,hp:candidate.max});
 }
 resources.push({id:'starter-local',k:f.primary,visual:f.gather,x:703,y:1426,r:24,hp:4,max:4,respawn:0});
 const zones=ZONES.map((z,i)=>({...z,...(i===3?{x1:gateLine}:i===4?{x0:gateLine}:{}),label:i?f.zone[i-1]:f.camp}));
 return {field:f.id,camp:{...CAMP},route,zones,places,mobs,resources,flags:{...facilities,blue:false,trial:false,gate:false,forest:false},gateLine,unlocked:{camp:true,gate:false,forest:false,shelter:false},side:{steps:[],escort:null},deathCount:0,checkPoint:'camp',landHazards:f.hazards.map(([x,y,r],i)=>({id:'hazard'+i,x,y:Math.round(y+routeY(x)-CAMP.y),r,next:0,k:f.hazardName,element:f.element}))};
}
const sceneKeys=['entities','drops'];
function enterField(g,f,allowFirst){
 const c=ensureCampaign(g);
 if(!active(g)||g.arena||f.id===c.active||!c.unlocked.includes(f.id)||(!allowFirst&&!c.visited.includes(f.id)))return false;
 const {campaign,economy,startSkills,cue:previousCue,...scene}=g.story;
 campaign.facilities.caravan||=!!scene.flags.caravan;
 campaign.facilities.book||=!!scene.flags.book;
 campaign.visits[scene.field]={scene,...Object.fromEntries(sceneKeys.map(k=>[k,g[k]]))};
 const saved=campaign.visits[f.id];delete campaign.visits[f.id];
 const current=saved?.scene??regionalWorld(g,f,campaign.facilities);
 current.flags.caravan=campaign.facilities.caravan;current.flags.book=campaign.facilities.book;
 g.story={...current,campaign,economy,startSkills,cue:previousCue};
 if(!campaign.visited.includes(f.id))campaign.visited.push(f.id);
 ensureCampaign(g);
 for(const k of sceneKeys)g[k]=saved?.[k]??[];
 if(!saved)for(const o of current.mobs)wild(g,o);
 E.markStoryField(g,f.id);
 g.p.x=current.camp.x;g.p.y=current.camp.y;g.p.roll=0;g.p.iv=1;g.p.echoStrike=null;g.p.raceAnchor=null;
 g.shots=[];g.hazards=[];g.traps=[];g.sentry=null;g.fx=[];g.feed=[];g.bossCleared=null;
 cue(g,f.id,'chapter-enter',f.name,f.subtitle,6);
 return true;
}
export function travelStory(g,id){return !!g?.story&&CAMPAIGN_FIELDS.some(f=>f.id===id)&&enterField(g,fieldInfo(g,id),false);}
export function canStartStoryHard(g){
 const c=g?.story?.campaign;
 return STORY_HARD_READY&&!!c&&c.mode!=='hard'&&!!(c.normalCompleted||c.completed)&&active(g)&&!g.arena&&inside(g);
}
export function setStoryDifficulty(g,mode){
 if(!g?.story||!['hard','normal'].includes(mode))return false;
 const c=ensureCampaign(g);
 if(mode===c.mode||g.arena||!active(g)||!inside(g)||(mode==='hard'&&!canStartStoryHard(g)))return false;
 const {campaign,economy,startSkills,cue:previousCue,...scene}=g.story;
 const {cycles,...progress}=campaign;
 if(mode==='normal'&&!cycles.normal)return false;
 cycles[c.mode]={progress,scene,...Object.fromEntries(sceneKeys.map(k=>[k,g[k]]))};
 const cached=cycles[mode];delete cycles[mode];
 const facilities={...campaign.facilities};
 const next=cached?.progress??{active:'forest',mode,hard:mode==='hard',visited:['forest'],unlocked:['forest'],finished:[],visits:{},facilities,templeDiscovered:campaign.templeDiscovered,templeAnnounced:campaign.templeAnnounced,completed:false};
 const current=cached?.scene??world(g);
 current.flags.caravan||=facilities.caravan;current.flags.book||=facilities.book;
 g.story={...current,economy,startSkills,cue:previousCue,campaign:{...next,cycles,normalCompleted:true}};
 ensureCampaign(g);
 for(const k of sceneKeys)g[k]=cached?.[k]??[];
 if(!cached)for(const node of current.mobs)wild(g,node);
 E.markStoryField(g,current.field);
 g.p.x=current.camp.x;g.p.y=current.camp.y;g.p.roll=0;g.p.iv=1;g.p.echoStrike=null;g.p.raceAnchor=null;g.p.hp=maxHP(g.p);
 g.shots=[];g.hazards=[];g.traps=[];g.sentry=null;g.fx=[];g.feed=[];g.bossCleared=null;
 cue(g,current.field,'chapter-enter',mode==='hard'?'ハードの旅':'通常の旅',mode==='hard'?'装備と成長を引き継いだ。森から新しい戦いへ。':'通常の旅に戻った。地域の進行もそのまま。',6);
 return true;
}
const active=g=>g.state==='play';
const mark=(g,id)=>g.story.places.find(p=>p.id===id);
const inside=(g,p=g.p)=>dist(g.story.camp,p)<g.story.camp.r;
const protectedZone=(g,p=g.p)=>inside(g,p)||!!(g.story.unlocked.shelter&&g.story.places.some(o=>o.id==='shelter'&&dist(o,p)<o.r));
const waypointFlag=id=>({camp:'camp',gateWarp:'gate',forestWarp:'forest',shelter:'shelter'})[id];
const resourceActive=r=>r.hp>0;
function attach(g){
 Object.defineProperty(g,'storyHooks',{value:{defeat,protected:protectedZone,engage,bound,boundFoe,canHit,harvest,projectile},configurable:true});
 return g;
}
export function newStory(race,seed=Date.now()>>>0){
 if(!RACES[race])race='human';
 const g=newRun(race,'woodblade',seed);
 g.mode='story';g.p.x=CAMP.x;g.p.y=CAMP.y;g.p.gold=0;g.p.known=[];g.p.slots=[null,null,null];
 g.p.hp=maxHP(g.p);Object.assign(g.p.bag[0],{level:1,storyId:'starter'});g.boxes=[];g.merchants=[];
 g.story=world(g);ensureCampaign(g);g.story.startSkills=g.p.known.slice();E.initEconomy(g);E.markStoryField(g,'forest');
 for(const b of g.story.mobs)wild(g,b);
 note(g,'キャンプの外で木と石を集め、金床で装備を作ろう。');
 return attach(g);
}
const xpAt=(f,fraction)=>Math.max(11,Math.ceil(E.storyXpNeed(Math.round((f.levelMin+f.levelMax)*.5))*fraction));
function applyRecord(e,row){
 if(!row)return;
 Object.assign(e,{campaignKind:row.id,name:row.name,r:row.r,element:row.element,weak:row.weak,resist:row.resist,hue:row.hue,v:row.v});
}
function wild(g,node){
 const f=campaignInfo(g),hard=f.mode==='hard',e=spawn(g,null,node.k,node);
 if(f.id==='forest'){
  const [hp,d,xp,mat]=MOB[node.k];
  Object.assign(e,{home:{x:node.x,y:node.y},spawnId:node.id,hp:Math.round(hp*node.power),d:Math.round(d*node.power),storyXP:Math.round(xp*(node.power>1.3?1.14:1)),mat});
  if(hard){
   const element=['fire','water','thunder','ice','holy','curse'][e.id%6];
   Object.assign(e,{hp:Math.round(560+hp*11*node.power),d:Math.round(48+d*2.4*node.power),storyXP:xpAt(f,.19),element,weak:COUNTER[element],resist:element});
  }
 }else{
  const row=CAMPAIGN_BEASTS[f.id]?.mobs.find(q=>q.id===node.record);
  applyRecord(e,row);
  const h=(row?.hp??75)*(hard?7.5+f.index*.50:1.45+f.index*.29)*node.power;
  Object.assign(e,{home:{x:node.x,y:node.y},spawnId:node.id,hp:Math.round(h),d:Math.round((row?.d??12)*(hard?2.37+f.index*.27:1.13+f.index*.23)*node.power+(hard?36:0)),storyXP:xpAt(f,node.power>1.19?.185:.146),mat:f.primary,sideMat:row?.mat,secondary:f.secondary});
 }
 e.max=e.hp;return e;
}
// Resonant wildlife shares the region's recognizable silhouette and attacks,
// but the blue aura marks a one-time crystal reward.
const RESONANCE_VARIANT={plains:0,cave:1,graveyard:0,mountain:0,snow:2,volcano:1,temple:2,abyss:1};
const blueRecord=f=>CAMPAIGN_BEASTS[f.id]?.mobs[RESONANCE_VARIANT[f.id]];
const blueName=f=>blueRecord(f)?'蒼光の'+blueRecord(f).name:QUEST.blue.title;
function special(g,id){
 const f=campaignInfo(g),o=mark(g,id),isTrial=id==='trial';
 const b=SPECIAL[id]??{k:'eliteWard',name:f.trial,hp:260,d:16,v:89,xp:56}, record=id==='blue'?blueRecord(f):null;
 const e=spawn(g,null,record?.base??b.k,{x:o.x+43,y:o.y-19});
 applyRecord(e,record);
 const scale=f.mode==='hard'?8+f.index*.35:f.id==='forest'?1:1.60+f.index*.63;
 Object.assign(e,{storyId:id,home:{x:e.x,y:e.y},name:record?blueName(f):b.name,hp:Math.round(b.hp*scale),max:Math.round(b.hp*scale),d:f.mode==='hard'?Math.round(25+b.d*scale*.66):f.id==='forest'?b.d:Math.round(b.d*scale*.81),v:record?.v??b.v,storyXP:f.id==='forest'&&f.mode!=='hard'?b.xp:xpAt(f,.52),elite:true,recover:.65});
 if(f.index&&isTrial){
  e.element=f.element;e.weak=COUNTER[f.element];e.resist=f.element;
 }
 const q=QUEST[id]??{title:f.trial,color:'#bfacf1',ready:'地域の強敵を倒し、希少素材とスキルポイントを手に入れる。'};
 encounterRing(g,e,q.color);cue(g,id,'quest-start',record?blueName(f):q.title,q.ready);return e;
}
function boss(g,id,replay=false){
 const f=campaignInfo(g),hard=f.mode==='hard',o=mark(g,id),data=CAMPAIGN_BEASTS[f.id]?.[id==='gate'?'gate':'boss'];
 const isEarly=!hard&&f.index>0&&f.index<=2;
 const b=f.id==='forest'?{...BOSS[id]}:{
  row:[o.label,data?.base??(id==='gate'?f.gate?.[1]??'thorn':f.boss?.[1]??'eclipse'),0,0,data?.r??(id==='gate'?35:44),data?.hue??'#a8a69d'],
  hp:Math.max(id==='gate'?2450:3700,Math.round((data?.hp??2000+f.index*1350)*(id==='gate'?1.27+f.index*.028:1.35+f.index*.043))),
  d:Math.round((data?.d??19+f.index*6)*(1.12+f.index*.088)),v:data?.v??105,xp:xpAt(f,id==='gate'?.78:1.37),arena:id==='gate'?223:251
 };
 if(isEarly){
  b.d=Math.max(12,Math.round(b.d*(f.id==='cave'?.77:.82)));
  b.v=Math.round(b.v*.93);
  if(f.id==='cave'&&id==='forest')b.hp=Math.round(b.hp*.92);
 }
 if(f.id==='abyss'&&id==='forest')b.hp=Math.round(b.hp*(hard?1.22:1.15));
 if(hard){
  b.hp=Math.round(Math.max(b.hp*1.8,(id==='gate'?14400:20800)+f.index*(id==='gate'?1370:1930)));
  b.d=Math.round(Math.max(107+f.index*8,b.d*1.29));
  b.xp=xpAt(f,id==='gate'?.74:1.27);
 }
 g.arena={x:o.x,y:o.y,r:b.arena};
 // Start outside the boss contact radius but inside its telegraph ring.
 const west=g.p.x<=o.x;
 g.p.x=o.x+(west?-1:1)*(b.arena-30);g.p.y=o.y;
 const e=spawn(g,b.row,null,{x:o.x+25,y:o.y-8});
 applyRecord(e,data);
 Object.assign(e,{name:b.row[0],storyId:id,home:{x:e.x,y:e.y},hp:b.hp,max:b.hp,d:b.d,v:b.v,storyXP:b.xp,phase:hard?(id==='forest'?2:1):id==='forest'?1:0,replay,storyHard:hard,storyEase:isEarly});
 g.shots=[];g.hazards=[];g.traps=[];g.sentry=null;g.p.echoStrike=null;g.p.iv=.7;
 encounterRing(g,e,'#f4a082');
 const detail=data?data.behavior+' 技の直後は反撃のチャンス。':(id==='gate'?'中ボス戦開始。突進のあとが攻撃のチャンス。':'フィールドボス戦開始。茨の予告円から離れよう。');
 cue(g,id,'boss-start',e.name+(replay?'（再戦）':''),detail,4.5);return e;
}
function bound(g){
 if(!g.story.flags.gate)g.p.x=Math.min(g.p.x,(g.story.gateLine??GATE_LINE)-18);
}
function boundFoe(g,e){
 if(!e.home||e.boss||e.summoned)return;
 const areas=[g.story.camp];
 if(g.story.unlocked.shelter){const s=mark(g,'shelter');if(s)areas.push(s);}
 for(const c of areas){const d=dist(c,e),r=c.r+e.r;if(d<r){const a=Math.atan2(e.y-c.y,e.x-c.x);e.x=c.x+Math.cos(a)*r;e.y=c.y+Math.sin(a)*r;}}
 const line=g.story.gateLine??GATE_LINE;
 if(!g.story.flags.gate&&e.home.x<line)e.x=Math.min(e.x,line-e.r);
}
function canHit(g,e){return g.story.flags.gate||e.x<(g.story.gateLine??GATE_LINE);}
function engage(g,e,dt){
 if(e.boss||e.summoned)return true;
 if(!e.home)return false;
 const p=g.p,h=e.home,d=dist(e,p),da=dist(h,p),offset=dist(e,h);
 const isSpecial=!!e.storyId,limit=isSpecial?320:235;
 if(!g.arena&&!protectedZone(g)&&da<limit+55&&d<(e.alert?limit+64:157)&&offset<limit){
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
 const count=o.k==='wood'?3:o.k==='stone'||o.k==='ore'?2:3,got=E.giveMaterial(g,o.k,count);
 if(got===0){o.hp=1;note(g,'持ち物が満杯。キャンプのスタッシュに素材を預けよう。');return;}
 o.respawn=g.sim+(o.k==='wood'?44:o.visual==='grass'?32:56);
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
function finishSide(g,f,task,p){
 const s=g.story;
 if(s.flags.trial)return;
 s.flags.trial=true;
 for(const o of s.places)if(o.kind==='quest-node'||o.kind==='guide-quest')o.done=true;
 for(const i of task.quench??[])if(s.landHazards[i])s.landHazards[i].quenched=true;
 // Already-telegraphed terrain attacks can safely subside when their source is shut.
 if(task.quench?.length)g.hazards=g.hazards.filter(h=>!h.terrain);
 if(task.shelter)s.unlocked.shelter=true;
 if(task.bonusPrimary)E.giveMaterial(g,f.primary,task.bonusPrimary,{critical:true});
 E.giveMaterial(g,f.secondary,3,{critical:true});
 E.giveStorySkillPoints(g,2,(s.campaign.mode==='hard'?'hard:':'')+f.id+':trial');
 const reward=(E.MATERIALS[f.secondary]?.name??'希少素材')+' +3 ・ スキルポイント +2。';
 const detail=task.shelter?'安全な「水門の避難所」とワープを解放。'+reward:task.quench?.length?'周辺の危険地形が一部停止。'+reward:task.kind==='escort'?'案内役が無事に石標へ到着。'+reward:reward;
 encounterRing(g,{x:p.x,y:p.y},'#bda6ea',true);
 cue(g,'trial','quest-clear',task.title+'を達成',detail+(task.lore?' '+task.lore:''),6.8);
}
function useQuestNode(g,o){
 const f=campaignInfo(g),s=g.story,task=REGION_TASKS[f.id];
 if(!task||o.done||s.flags.trial)return null;
 if(task.ordered&&o.step!==s.side.steps.length){note(g,'先に西側の足跡を調べると場所がわかる。');return null;}
 s.side.steps.push(o.id);o.done=true;
 if(s.side.steps.length>=task.nodes.length)finishSide(g,f,task,o);
 else{
  const hint=task.ordered?'足跡は東へ続く。地図の「雪に埋もれた荷箱」を追おう。':'記録 '+s.side.steps.length+' / '+task.nodes.length+'。地図で残りの地点を確認。';
  encounterRing(g,{x:o.x,y:o.y},'#bda6ea');
  cue(g,o.id,'quest-start',o.label,hint,4.8);
 }
 return o;
}
function startEscort(g,o){
 const s=g.story,f=campaignInfo(g),task=REGION_TASKS[f.id];
 if(o.done||s.flags.trial||s.side.escort||task?.kind!=='escort')return null;
 s.side.escort={step:0,ids:[]};
 cue(g,'trial','quest-start',task.title,'案内役の近くで東へ。敵が来たら片づける。',6.6);
 return o;
}
function escortStep(g,dt,f){
 const s=g.story,state=s.side?.escort,task=REGION_TASKS[f.id];
 if(!state||s.flags.trial||task?.kind!=='escort'||g.arena)return;
 const o=mark(g,'trial');
 if(dist(o,g.p)>165)return;
 if(state.ids.some(id=>g.entities.some(e=>e.id===id&&!e.dead)))return;
 state.ids=[];
 if(state.step>=task.path.length){finishSide(g,f,task,o);return;}
 const [x,y]=task.path[state.step],dx=x-o.x,dy=y-o.y,remaining=Math.hypot(dx,dy);
 if(remaining>3){
  const move=Math.min(remaining,97*dt);
  o.x+=dx/remaining*move;o.y+=dy/remaining*move;return;
 }
 state.step++;
 if(state.step<=2){
  const roster=CAMPAIGN_BEASTS[f.id].mobs;
  for(const sign of [-1,1]){
   const row=roster[(state.step+(sign+1)/2)%roster.length];
   const e=wild(g,{id:'escort'+(g.seq+1),k:row.base,record:row.id,x:o.x+67,y:o.y+sign*73,power:1.05});
   e.alert=true;state.ids.push(e.id);
  }
  cue(g,'trial','quest-start','草原の群れが襲来','案内役が立ち止まった。2体を倒して先へ進む。',4.2);
 }else finishSide(g,f,task,o);
}
function abyssPhase(g,f){
 if(f.id!=='abyss'||!g.arena)return;
 const e=g.entities.find(o=>o.boss&&o.storyId==='forest'&&!o.dead);
 if(!e)return;
 const oldPhase=e.storyBeat||0,normal=!e.storyHard;
 const reached=e.hp/e.max<=(normal?.28:.35)?2:e.hp/e.max<=(normal?.58:.68)?1:0;
 if(reached<=oldPhase||(normal&&g.sim<(e.storyPhaseReady||0)))return;
 // On Normal, land both clearly announced circles in sequence, even if a
 // burst crossed both thresholds at once. Hard retains its original overlaps.
 const phase=normal?oldPhase+1:reached;
 e.storyBeat=phase;
 e.warn=null;e.campaignDash=null;e.dash=0;e.recover=normal?.66:.35;e.cd=phase===2?1.8:1.55;
 const r=phase===2?57:48,count=phase===2?(e.storyHard?7:6):4,t=phase===2?1.28:1.03;
 const {x,y}=g.arena,a=Math.atan2(g.p.y-y,g.p.x-x);
 if(normal){
  // Let the new circles be the threat, not an invisible old projectile.
  g.shots=g.shots.filter(s=>!s.foe);
  g.hazards=[];
  g.p.iv=Math.max(g.p.iv,.62);
  for(const add of g.entities)if(add.summoned===e.id&&!add.dead){
   add.warn=null;add.campaignDash=null;add.dash=0;add.recover=Math.max(add.recover||0,.68);
  }
  e.storyPhaseReady=g.sim+t+.48;
  // A small mint ring distinguishes the safe center from the new danger rings.
  g.arena.safeCenterUntil=g.sim+t;
  g.fx.push({k:'ring',x,y,r:54,c:'#b8e0c7',life:t,max:t});
 }
 for(let i=0;i<count;i++){
  const angle=a+i*Math.PI*2/count;
  g.hazards.push({x:x+Math.cos(angle)*128,y:y+Math.sin(angle)*128,r,t,max:t,d:e.d*.88,element:phase===2?'curse':'holy'});
 }
 encounterRing(g,e,phase===2?'#c4a0e2':'#e9cb8a');
 cue(g,'abyss-phase','boss-start',phase===2?'最後の鐘':'光の残響',
  phase===2?(normal?'紫の予告円を避け、緑の中心か円の外へ。':'原核が最後の鐘を鳴らす。紫の予告範囲から逃れる。'):'原核の光が弾ける。中心か予告円の間へ。',4.6);
}
function defeat(g,e){
 const id=e.storyId,first=!g.story.flags[id],f=campaignInfo(g),campaign=ensureCampaign(g);
 E.giveStoryXP(g,e.replay?Math.ceil((e.storyXP||8)*.36):e.storyXP||8);
 if(!id){
  const node=g.story.mobs.find(x=>x.id===e.spawnId);
  if(node)node.respawn=g.sim+28;
  if(e.mat)E.giveMaterial(g,e.mat,1+(rng(g)<.18?1:0));
  if(e.secondary&&rng(g)<.28)E.giveMaterial(g,e.secondary,1);
  if(e.sideMat&&rng(g)<.30)E.giveMaterial(g,e.sideMat,1);
  g.p.gold+=1+Math.floor(f.index*.55)+(rng(g)<.31?1:0);return;
 }
 if(id==='blue'){
  if(first){g.story.flags.blue=true;E.giveMaterial(g,'crystal',1,{critical:true});encounterRing(g,e,QUEST[id].color,true);cue(g,id,'quest-clear',(e.name??QUEST[id].title)+'を討伐',QUEST[id].reward,6);}
  return;
 }
 if(id==='caravan'||id==='book'){
  if(first){g.story.flags[id]=true;campaign.facilities[id]=true;E.unlockStory(g,id);encounterRing(g,e,QUEST[id].color,true);cue(g,id,'quest-clear',id==='caravan'?'キャラバンを救出':'魔導書を回収',QUEST[id].reward,6);}
  return;
 }
 if(id==='trial'){
  if(first){g.story.flags.trial=true;E.giveMaterial(g,f.secondary,3,{critical:true});E.giveStorySkillPoints(g,2,(campaign.mode==='hard'?'hard:':'')+f.id+':trial');encounterRing(g,e,'#bfa3ec',true);cue(g,id,'quest-clear',f.trial+'を達成',(E.MATERIALS[f.secondary]?.name??'希少素材')+' +3 ・ スキルポイント +2。',6);}
  return;
 }
 if(e.boss){
  if(first){
   g.story.flags[id]=true;g.story.unlocked[id]=true;g.story.checkPoint=id+'Warp';E.unlockCampaign(g,f,id);ensureCampaign(g);
  }
  g.arena=null;g.sentry=null;g.p.echoStrike=null;g.shots.forEach(s=>s.dead=true);g.traps=[];g.hazards=[];
  for(const o of g.entities)if(o.summoned===e.id)o.dead=true;
  g.p.hp=Math.min(maxHP(g.p),g.p.hp+Math.ceil(maxHP(g.p)*.30));
  const detail=!first?'再戦クリア。足元の宝箱から報酬を受け取れる。':f.id==='forest'&&campaign.mode==='normal'?BOSS_PRIZE[id]:id==='gate'?'ワープ解放。東の奥地へ進める。足元に宝箱。':f.next?'ワープ解放。東の出口から'+region(f.next).name+'へ。足元に宝箱。':'深淵を踏破し、物語をクリア。足元に最後の宝箱。';
  g.bossCleared={name:e.name,bell:id==='gate'?1:2,field:f.id,campaignFinal:first&&f.id==='abyss'&&id==='forest',detail,replay:!first};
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
  for(const id of [...Object.keys(SPECIAL),'trial']){
   const at=mark(g,id);if(at&&!g.story.flags[id]&&!g.entities.some(e=>!e.dead&&e.storyId===id)&&dist(g.p,at)<(id==='book'?64:id==='blue'?230:162)){
    special(g,id);
   }
  }
 }
 const f=campaignInfo(g),c=g.story.campaign,shrine=mark(g,'jobShrine');
 escortStep(g,dt,f);abyssPhase(g,f);
 if(shrine&&!c.templeDiscovered&&dist(g.p,shrine)<135){
  c.templeDiscovered=true;
  if(g.p.lv<30)cue(g,'jobShrine','quest-start','転職の祠を発見','Lv30から転職できる。到達したら知らせる。',5.8);
 }
 if(c.templeDiscovered&&g.p.lv>=30&&!c.templeAnnounced){c.templeAnnounced=true;cue(g,'jobShrine','quest-start','転職の祠','Lv30に到達。山岳の祠で職業を選べる。',6);}
 if(!g.arena&&g.story.landHazards){
  const color=ELEMENTS[f.element]?.color??'#ead5a0';
  for(const [i,o] of g.story.landHazards.entries()){
   if(o.quenched||g.sim<o.next||dist(o,g.p)>o.r+76)continue;
   const t=f.id==='mountain'?.64:f.id==='snow'?1.20:.90;
   o.next=g.sim+Math.max(4.2,7.1-f.index*.24)+(i%2)*.61;
   const spots=f.id==='temple'||f.id==='abyss'?[o,{...o,x:o.x+96,y:o.y+52,r:o.r*.72}]:f.id==='volcano'?[o,{...o,x:o.x-85,y:o.y-40,r:o.r*.73}]:[o];
   for(const q of spots)g.hazards.push({x:q.x,y:q.y,r:q.r,t,max:t,d:11+f.index*6,element:f.element,terrain:true});
   g.fx.push({k:'ring',x:o.x,y:o.y,r:o.r,c:color,life:t,max:t});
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
 if(active(g)&&protectedZone(g))g.p.hp=Math.min(maxHP(g.p),g.p.hp+maxHP(g.p)*dt*.6);
}
export function storyNearby(g){
 if(!active(g)||g.arena)return null;
 const options=g.story.places.filter(o=>{
  if(o.kind==='boss')return o.id==='gate'||g.story.flags.gate;
  if(o.kind==='waypoint')return g.story.unlocked[waypointFlag(o.id)];
  if(o.kind==='shop')return g.story.flags.caravan;
  if(o.kind==='lectern')return g.story.flags.book;
  if(o.kind==='book'||o.kind==='caravan'||o.kind==='trial')return !g.story.flags[o.id];
  if(o.kind==='quest-node'||o.kind==='guide-quest')return !o.done;
  return o.kind!=='blue';
 });
 const visible=[...g.drops.filter(o=>!o.open),...options].filter(o=>dist(o,g.p)<(o.kind==='boss'?95:68));
 return visible.sort((a,b)=>dist(a,g.p)-dist(b,g.p))[0]||null;
}
export function interactStory(g,id){
 const o=id?([...g.drops,...g.story.places].find(p=>p.id===id&&dist(p,g.p)<(p.kind==='boss'?95:68))):storyNearby(g);
 if(!o||!active(g)||g.arena)return null;
 if(o.kind==='quest-node')return useQuestNode(g,o);
 if(o.kind==='guide-quest')return startEscort(g,o);
 if(o.kind==='exit'){
  if(!g.story.flags.forest){note(g,'フィールドボスを倒すまで進めない。');return null;}
  return enterField(g,fieldInfo(g,o.target),true)?{...o,traveled:true}:null;
 }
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
  const reward=E.giveCampaignReward(g,campaignInfo(g),o.storyId,o.first);if(!reward)return null;
  o.open=true;cue(g,o.storyId,'reward','ボス報酬を受け取った',reward.name+' ・ 銀貨 '+reward.currency+(reward.stored?'（装備はスタッシュへ）':''),5);return {...o,reward};
 }
 if((o.kind==='book'||o.kind==='caravan'||o.kind==='trial')&&!g.story.flags[o.id]&&!g.entities.some(e=>!e.dead&&e.storyId===o.id)){
  special(g,o.id);
 }
 if(o.kind==='waypoint'&&!g.story.unlocked[waypointFlag(o.id)])return null;
 if(o.kind==='shop'&&!g.story.flags.caravan||o.kind==='lectern'&&!g.story.flags.book)return null;
 return o;
}
export function startStoryRematch(g,id){
 const o=mark(g,id);
 if(!o||o.kind!=='boss'||dist(o,g.p)>95||!g.story.flags[id]||!active(g)||g.arena||g.drops.some(p=>p.storyId===id&&!p.open))return false;
 if(!E.consumeStoryMaterial(g,E.forCampaignSeal(campaignInfo(g),id))){note(g,'再戦には対応した召喚アイテムが必要。');return false;}
 boss(g,id,true);return true;
}
export const resummonStory=startStoryRematch;
export function warpStory(g,id){
 const o=mark(g,id==='gate'?'gateWarp':id==='forest'?'forestWarp':id);
 if(!active(g)||!o||o.kind!=='waypoint'||!g.story.unlocked[waypointFlag(o.id)]||g.arena)return false;
 g.p.x=o.x;g.p.y=o.y;g.p.iv=1.1;g.p.roll=0;g.p.echoStrike=null;g.p.raceAnchor=null;
 g.shots=[];g.hazards=[];g.traps=[];g.sentry=null;
 if(o.id==='camp'||o.id==='shelter')g.p.hp=maxHP(g.p);
 note(g,o.label+'へ移動');return true;
}
export function storyRevive(g){
 if(g.state!=='dead')return false;
 const failed=g.arena&&g.entities.find(e=>e.boss&&!e.dead);
 if(g.arena){
  if(failed?.replay)E.giveMaterial(g,E.forCampaignSeal(campaignInfo(g),failed.storyId),1,{critical:true});
  g.entities=g.entities.filter(e=>!e.boss&&!e.summoned);g.arena=null;
 }
 g.story.deathCount++;g.state='play';g.p.hp=maxHP(g.p);
 for(const k of ['roll','rollCd','cd','raceSurge','shift','shield','brace'])g.p[k]=0;
 g.p.skillCd=[0,0];if(g.story.cue)g.story.cue.until=g.sim;
 warpStory(g,g.story.checkPoint);g.feed=[];
 note(g,'ワープ地点に戻った。素材と経験値は失っていない。');
 if(failed&&campaignInfo(g).index){
  const falls=g.story.bossFalls??={};falls[failed.storyId]=(falls[failed.storyId]||0)+1;
  // Advice is non-invasive: retries never silently change opponent or gear.
  if(falls[failed.storyId]<=2){
   const weak=ELEMENTS[failed.weak]?.name,f=campaignInfo(g);
   const gear=weak?'弱点は'+weak+'。金床の属性武器と手帳の装備を確認。':'ボスの技を避けた直後が反撃のチャンス。';
   const advice=CAMPAIGN_BEASTS[f.id]?.[failed.storyId==='gate'?'gate':'boss']?.behavior;
   cue(g,failed.storyId,'boss-advice',failed.name+'への対策', (weak?'弱点：'+weak+'。':'')+(advice??gear),9);
  }
 }
 return true;
}
export function storyMapMarkers(g){
 const {flags,unlocked,places}=g.story,f=campaignInfo(g);
 const live=id=>g.entities.find(e=>e.storyId===id&&!e.dead);
 const pins=places.filter(o=>['waypoint','boss','exit','class-shrine','trial','quest-node','guide-quest'].includes(o.kind)||Object.hasOwn(QUEST,o.id)).map(o=>{
  if(o.kind==='exit')return {...o,type:'exit',status:flags.forest?'open':'locked',detail:flags.forest?'東の出口を調べて'+region(o.target).name+'へ。':'フィールドボスの撃破後に開く。'};
  if(o.kind==='quest-node'||o.kind==='guide-quest'){
   const task=REGION_TASKS[f.id],side=g.story.side;
   const status=o.done?'clear':o.kind==='guide-quest'&&side.escort?'active':'ready';
   const n=task?.nodes?.length;
   return {...o,type:'quest',status,detail:o.done?'達成済み。':n?task.ready+' ('+side.steps.length+'/'+n+')':task.ready};
  }
  if(o.kind==='class-shrine')return {...o,type:'quest',status:g.p.job?'clear':g.p.lv>=30?'ready':'locked',detail:g.p.job?'転職済み。祠で職業を確認。':'近づいて調べる。Lv30から転職可能。'};
  if(o.kind==='waypoint'){
   const go=waypointFlag(o.id),open=!!unlocked[go];
   return {...o,type:'waypoint',status:open?'open':'locked',detail:open?'ワープ可能':'ボス撃破で解放',go};
  }
  const engaged=!!live(o.id),cleared=!!flags[o.id];
  const status=engaged?'active':cleared?'clear':o.id==='forest'&&!flags.gate?'locked':'ready';
  const here=engaged?live(o.id):o;
  if(o.kind==='boss'){
   const weak=CAMPAIGN_BEASTS[f.id]?.[o.id==='gate'?'gate':'boss']?.weak??(f.id==='forest'?(o.id==='gate'?'water':'holy'):COUNTER[f.element]);
   return {...o,x:here.x,y:here.y,type:'boss',status,weak,detail:status==='locked'?'先に中ボスを倒す':status==='clear'?o.id==='gate'?'東への道が開いた':f.next?'地域を踏破':'物語をクリア':o.id==='gate'?(f.id==='volcano'?'中ボス。金床で水属性の武器を作って備えられる。':'中ボス。倒すと東への道が開く。'):(f.id==='cave'?'フィールドボス。金床で氷属性の武器を作って備えられる。':'フィールドボス。倒すと地域を踏破。')};
  }
  const q=QUEST[o.id]??{title:f.trial,ready:'地域の強敵に挑む。',reward:'希少素材とスキルポイントを獲得。'};
  return {...o,x:here.x,y:here.y,label:o.id==='blue'?blueName(f):q.title,type:'quest',status,detail:cleared?q.reward:q.ready};
 });
 return [...pins,...g.drops.filter(o=>!o.open&&o.storyId).map(o=>({...o,type:'chest',status:'ready',detail:'ボス撃破の報酬。近づいて調べる。'})),{x:g.p.x,y:g.p.y,id:'player',label:'現在地',type:'player',status:'open'}];
}
export function storyObjective(g){
 const f=campaignInfo(g);
 if(g.arena)return (g.entities.find(e=>e.boss&&!e.dead)?.name||'ボス')+'を倒す';
 if(g.story.flags.forest){
  if(g.drops.some(d=>d.storyId==='forest'&&!d.open))return '踏破 · フィールドボスの宝箱を開ける';
  return f.id==='forest'?'森を踏破 · 東の出口から'+region(f.next).name+'へ進む':f.next?'東の出口から'+region(f.next).name+'へ進む':'深淵を踏破 · 探索を続ける';
 }
 if(g.story.flags.gate&&g.drops.some(d=>d.storyId==='gate'&&!d.open))return '中ボス撃破 · 足元の宝箱を開ける';
 if(g.story.flags.gate)return '東へ進み、'+(mark(g,'forest')?.label??'フィールドボス')+'を倒す';
 if(f.id==='forest'&&g.story.campaign.mode==='normal'&&g.p.bag[g.p.equip]?.k==='woodblade'){
  return g.p.bag.some(it=>it.k!=='woodblade')?'手帳で作った武器を装備してから、東へ':'東の小径で素材を集め、金床で装備を作る';
 }
 return '東へ進み、'+(mark(g,'gate')?.label??'中ボス')+'を倒す';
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
  const p=g.p, registered=(registry,id)=>typeof id==='string'&&Object.hasOwn(registry,id);
  if(!registered(RACES,p?.race)||!Number.isInteger(p.equip)||!Array.isArray(p.bag)||!p.bag[p.equip]||
     !p.bag.every(it=>registered(WEAPONS,it?.k))||!Array.isArray(p.armory)||!p.armory.every(it=>registered(ARMOR,it?.k))||
     !p.gear||Object.entries(p.gear).some(([slot,it])=>!registered(ARMOR,it?.k)||ARMOR[it.k][1]!==slot)||
     !Array.isArray(p.known)||!p.known.every(id=>registered(SKILLS,id))||
     !Array.isArray(p.slots)||p.slots.length!==3||!p.slots.every(id=>id==null||registered(SKILLS,id))||
     !Array.isArray(p.relics)||!p.relics.every(id=>registered(RELICS,id))||(p.job!=null&&!registered(JOBS,p.job))||
     !Number.isFinite(p.x)||!Number.isFinite(p.y)||!Array.isArray(g.story?.mobs)||!Array.isArray(g.story?.places)||!Array.isArray(g.entities))return null;
  ensureCampaign(g);E.markStoryField(g,g.story.field);g.fx=[];g.feed=[];g.impactCue=null;
  const glow=(g.arena?.safeCenterUntil??0)-g.sim;
  if(glow>0){const {x,y}=g.arena;g.fx.push({k:'ring',x,y,r:54,c:'#b8e0c7',life:glow,max:glow});}
  return attach(g);
 }catch{return null;}
}
