import { AFFIX, ARMOR, JOBS, RACES, RELICS, SKILLS, WEAPONS, armorBonuses, copy, dist, maxHP, note, rng } from './core.mjs?v=23';

export const STORY_LEVEL_CAP=99;
export const STORY_RARITY=['コモン','アンコモン','レア','エピック','レジェンダリー','ミシック','ユニーク'];
export const MATERIAL_CAP=12, STACK_SIZE=20, PRESET_CAP=4;
export const MATERIALS={
 wood:{name:'木材',icon:'▰',description:'森の木を攻撃して集める。'},
 stone:{name:'石材',icon:'◆',description:'森の岩を攻撃して集める。'},
 hide:{name:'獣皮',icon:'▧',description:'森の獣が落とす。防具によく使う。'},
 fang:{name:'獣の牙',icon:'◈',description:'森の獣が落とす。強い刃や召喚に使う。'},
 spore:{name:'胞子粉',icon:'✦',description:'森の菌や霊が落とす。術具や薬に使う。'},
 ore:{name:'森鉄鉱',icon:'◒',description:'森の奥の鉱脈から採れる金属鉱石。'},
 gem:{name:'森の魔法石',icon:'♦',description:'森の奥の強敵が落とす。属性武器などに使う。'},
 crystal:{name:'魔力結晶',icon:'✧',description:'青く発光する特別な魔物の結晶。遺物の作成に1個必要。枠が足りなければ保管庫へ届く。'},
 respec:{name:'星ほどきの薬',icon:'✣',description:'キャンプで使うと、ステータス・スキル・遺物を選び直せる。'},
 gateSeal:{name:'根門の呼び鈴',icon:'♬',description:'根門の番犬の跡地で使うと再戦できる。'},
 forestSeal:{name:'深森の呼び鈴',icon:'♪',description:'森の主の跡地で使うと再戦できる。'},
};
const kit=(kind,key,level,ingredients,name,rarity=0,unlock=null)=>({name:name??(kind==='weapon'?WEAPONS:ARMOR)[key][0],kind,key,level,rarity,ingredients,description:(kind==='weapon'?WEAPONS[key][8]:'装備するとステータスや耐性が変化する。'),unlock});
const supply=(kind,key,ingredients,unlock)=>({name:MATERIALS[key].name,kind,key,ingredients,unlock,description:MATERIALS[key].description});
export const RECIPES={
 stoneSword:kit('weapon','sword',1,{wood:2,stone:4},'石の大剣'),
 woodBow:kit('weapon','bow',1,{wood:5,fang:1},'木の弓'),
 stoneSling:kit('weapon','sling',1,{wood:3,stone:3,hide:1},'石投げ紐'),
 woodSpear:kit('weapon','spear',1,{wood:4,stone:2},'石穂の槍'),
 trailCoat:kit('armor','coat',1,{wood:1,hide:4},'獣皮の外套'),
 trailGloves:kit('armor','wraps',1,{hide:3,fang:1}),
 trailBoots:kit('armor','boots',1,{hide:3,wood:2}),
 ironGauntlet:kit('weapon','gloves',5,{ore:4,hide:2},null,1),
 boneCrossbow:kit('weapon','cross',5,{wood:5,fang:4,ore:2},null,1),
 studyRing:kit('armor','study',5,{ore:3,spore:3},null,1),
 boneHelmet:kit('armor','helm',5,{ore:3,fang:3},null,1),
 barkGreaves:kit('armor','greaves',5,{wood:6,hide:3,ore:2},null,1),
 fireBlade:kit('weapon','emberSword',5,{ore:5,gem:1,fang:2},'火種の大剣',1,'gate'),
 waterCrossbow:kit('weapon','tideCross',5,{ore:3,gem:1,wood:4},'清水の弩',1,'gate'),
 arcaneStaff:kit('weapon','staff',5,{gem:1,spore:4,wood:4},null,1),
 spiritWand:kit('weapon','wand',5,{gem:1,spore:3,wood:5},null,1),
 ironPlate:kit('armor','plate',10,{ore:8,hide:4,gem:1},null,1,'gate'),
 reedGloves:kit('armor','reedGrips',5,{wood:4,hide:3,gem:1},null,1,'gate'),
 wardPants:kit('armor','wardPants',10,{hide:5,spore:5,gem:1},null,1,'gate'),
 respec:supply('potion','respec',{gem:2,spore:8,wood:6},'gate'),
 gateSeal:supply('summon','gateSeal',{fang:10,ore:7,gem:1},'gate'),
 forestSeal:supply('summon','forestSeal',{fang:14,ore:10,gem:2,spore:8},'forest'),
};
const RELIC_COST={wisp:{spore:4},thorn:{wood:5},reach:{fang:3},anchor:{stone:6},tithe:{ore:3}};
for(const [key,cost] of Object.entries(RELIC_COST)){
 const [name,description]=RELICS[key]; RECIPES['relic-'+key]={name,kind:'relic',key,ingredients:{crystal:1,...cost},description};
}
export const CAMPAIGN_FIELDS={
 plains:{name:'草原',primary:'sunfiber',secondary:'amber',materials:['陽草の繊維','風の琥珀'],level:10,hard:65,weapons:['twins','bow','sentinel'],armor:['wraps','boots']},
 cave:{name:'洞窟',primary:'azureore',secondary:'pearl',materials:['蒼砂鉱','深水真珠'],level:15,hard:70,weapons:['flail','tideCross','wand'],armor:['ironShell','reedGrips']},
 graveyard:{name:'墓地',primary:'graveglass',secondary:'soulshard',materials:['墓硝子','霊魂の欠片'],level:20,hard:75,weapons:['sunGloves','chakram','hexTome'],armor:['wardPants','eclipseRing']},
 mountain:{name:'山岳',primary:'stormore',secondary:'fulgurite',materials:['雷層鉱','雷晶'],level:30,hard:80,weapons:['spear','stormBow','tome'],armor:['helm','ironShell']},
 snow:{name:'雪原',primary:'frostquartz',secondary:'icecore',materials:['霜水晶','雪精の核'],level:35,hard:85,weapons:['emberSword','cross','rimeStaff'],armor:['plate','iceShoes']},
 volcano:{name:'火山',primary:'cinderore',secondary:'magmaheart',materials:['熔滓鉱','熔芯石'],level:45,hard:90,weapons:['gloves','tideCross','staff'],armor:['ashMask','reedGrips']},
 temple:{name:'神域',primary:'relicbronze',secondary:'sunstone',materials:['古銅の片','陽輪石'],level:50,hard:95,weapons:['sunGloves','scatter','sentinel'],armor:['sabatons','wardPants']},
 abyss:{name:'深淵',primary:'voidglass',secondary:'abysscore',materials:['虚の硝子','深淵の核'],level:55,hard:95,weapons:['emberSword','stormBow','hexTome'],armor:['eclipseRing','plate']},
};
export const CAMPAIGN_MATERIALS=Object.fromEntries(Object.entries(CAMPAIGN_FIELDS).map(([id,{primary,secondary}])=>[id,{primary,secondary}]));
const fieldId=f=>typeof f==='string'?f:f?.id;
export const forCampaignSeal=(f,boss)=>fieldId(f)==='forest'?boss+'Seal':fieldId(f)+'-'+boss+'-seal';

const regionalKeys=Object.keys(CAMPAIGN_FIELDS);
const regionMax=Object.fromEntries(regionalKeys.map((id,i)=>[id,[17,24,30,37,44,51,59,65][i]]));
for(const [i,[id,f]] of Object.entries(CAMPAIGN_FIELDS).entries()){
 const {name,primary,secondary,materials,weapons,armor,level,hard}=f;
 MATERIALS[primary]={name:materials[0],icon:'◒',description:name+'に分布する素材。採集か生息する敵から手に入る。'};
 MATERIALS[secondary]={name:materials[1],icon:'♦',description:name+'の強敵が落とす素材。ボスの宝箱にも入る。'};
 for(const kind of ['normal','hard']){
  const isHard=kind==='hard', gearLevel=isHard?hard:level;
  const keyBase=id+'-'+kind+'-',rarity=isHard?3:1+i%2;
  for(const [n,key] of weapons.entries()){
   const label=WEAPONS[key][0]+'・'+(isHard?'極':name);
   RECIPES[keyBase+'w'+n]={...kit('weapon',key,gearLevel,{[primary]:isHard?8:6,[secondary]:isHard?2:1},label,rarity),field:id,hard:isHard};
  }
  for(const [n,key] of armor.entries()){
   const label=ARMOR[key][0]+'・'+(isHard?'極':name);
   RECIPES[keyBase+'a'+n]={...kit('armor',key,gearLevel,{[primary]:isHard?7:5,[secondary]:isHard?2:1},label,rarity),field:id,hard:isHard};
  }
  if(id==='abyss'&&isHard){
   for(const [n,key] of weapons.entries())RECIPES[keyBase+'final'+n]={...kit('weapon',key,99,{[primary]:13,[secondary]:5},WEAPONS[key][0]+'・終章',4),field:id,hard:true,regionalBoss:id+':forest'};
   for(const [n,key] of armor.entries())RECIPES[keyBase+'finalArmor'+n]={...kit('armor',key,99,{[primary]:12,[secondary]:4},ARMOR[key][0]+'・終章',4),field:id,hard:true,regionalBoss:id+':forest'};
  }
 }
 for(const [k,boss] of [['門番','gate'],['フィールドボス','forest']]){
  const key=forCampaignSeal(id,boss);
  MATERIALS[key]={name:name+'の呼び鈴（'+k+'）',icon:'♬',description:name+'にある'+k+'の跡地で再戦を始める。'};
  RECIPES[key]={...supply('summon',key,{[primary]:boss==='gate'?9:12,[secondary]:boss==='gate'?2:3}),field:id,regionalBoss:id+':'+boss};
 }
 RECIPES[id+'-respec']={name:'星ほどきの薬（'+name+'の調合）',kind:'potion',key:'respec',ingredients:{[primary]:8,[secondary]:2},description:MATERIALS.respec.description,field:id};
}
// Accessible affinity pivots use guaranteed first-clear materials and local gathering.
RECIPES.plainsLamp={...kit('weapon','wand',10,{sunfiber:4,gem:1},'風灯の片杖',1),field:'plains'};
RECIPES.caveLightning={...kit('weapon','storyStormWand',15,{azureore:5,gem:1},null,1),field:'cave'};
RECIPES.caveLightningPole={...kit('weapon','storyStormSpear',15,{azureore:5,gem:1},null,1),field:'cave'};
for(const [suffix,key] of [['Spear','storyRimeSpear'],['Bow','storyRimeBow'],['Staff','rimeStaff']]){
 RECIPES['caveRime'+suffix]={...kit('weapon',key,15,{azureore:5,stone:3},suffix==='Staff'?'晶霜の杖':null,1),field:'cave'};
}
// The furnace blocks the first local secondary material; all three builds can
// make a counter from ordinary deposits and common stone before approaching it.
for(const [suffix,key] of [['Spear','storyTideSpear'],['Staff','storyTideStaff'],['Bow','storyTideBow']]){
 RECIPES['volcanoTide'+suffix]={...kit('weapon',key,45,{cinderore:5,stone:3},null,2),field:'volcano'};
}
RECIPES.abyssHolyPole={...kit('weapon','storySunSpear',55,{voidglass:5,sunstone:1},null,2),field:'abyss'};
RECIPES.templeHoly={...kit('weapon','storySunStaff',50,{relicbronze:5,sunstone:1},null,2),field:'temple'};
for(const [id,key] of [['Edge','storyDuskSword'],['Bow','storyDuskBow'],['Book','hexTome']]){
 RECIPES['templeDusk'+id]={...kit('weapon',key,50,{relicbronze:4,sunstone:2},id==='Book'?'宵影の魔書':null,2),field:'temple'};
}

const ADVANCED_RELICS={plains:['shutter','swiftroot'],cave:['dewflask','thimble'],graveyard:['kincoin','bloom'],mountain:['tempo','crossroads'],snow:['frostBell','bellDust'],volcano:['cinder','salve'],temple:['silkmote']};
for(const [id,items] of Object.entries(ADVANCED_RELICS)){
 for(const key of items){
  const [name,description]=RELICS[key];
  RECIPES['relic-'+key]={name,description,kind:'relic',key,ingredients:{crystal:1,[CAMPAIGN_FIELDS[id].primary]:5},field:id};
 }
}

export const hardStory=g=>!!(g.story?.campaign?.hard||g.story?.campaign?.mode==='hard'||g.story?.difficulty==='hard');
const cycleKey=(g,id)=>hardStory(g)?'hard:'+id:id;
export function markStoryField(g,field){
 const id=fieldId(field);
 if(!Object.hasOwn(CAMPAIGN_FIELDS,id)&&id!=='forest')return false;
 const e=initEconomy(g);
 e.visited[cycleKey(g,id)]=true;
 return true;
}
export function unlockCampaign(g,field,boss){
 const id=fieldId(field);
 if(id==='forest'&&!hardStory(g))return unlockStory(g,boss);
 if(!(Object.hasOwn(CAMPAIGN_FIELDS,id)||id==='forest')||!['gate','forest','book','caravan'].includes(boss))return false;
 const e=initEconomy(g),key=cycleKey(g,id+':'+boss);
 markStoryField(g,id);
 if(e.clears[key])return false;
 e.clears[key]=true;
 const points=boss==='caravan'?0:boss==='forest'?3:2;
 if(points)giveStorySkillPoints(g,points,key);
 return true;
}
function seenRegion(g,id,hard=false){
 const e=initEconomy(g),visits=g.story.campaign?.visited;
 return id===(g.story.field||'forest')&&(!hard||hardStory(g))||
  !!e.visited[(hard?'hard:':'')+id]||
  !hard&&Array.isArray(visits)&&visits.includes(id);
}
const clearedRegion=(g,key,hard=false)=>!!initEconomy(g).clears[(hard?'hard:':'')+key];
export function storyRecipeEntries(g){
 return Object.entries(RECIPES).filter(([,r])=>!r.field||seenRegion(g,r.field,r.hard));
}

const SKILL_COST={cleave:1,shield:1,charge:2,dashcut:2,fan:1,orb:2,frost:1,light:2,iron:2,finesse:2,spark:2,mercy:2,surge:1,pulse:1,lance:2,snare:2,ward:2,drawroot:2,still:2,prism:2,backshot:2,sunward:2,salt:2,emberline:2,redoubt:2,cadence:2,arcbolt:2,tidewave:2};
export const STORY_SKILLS=Object.freeze(Object.keys(SKILL_COST).map(key=>({key,cost:SKILL_COST[key],name:SKILLS[key][0],description:SKILLS[key][3],passive:SKILLS[key][1]===1})));
export const storySkillCost=id=>Object.hasOwn(SKILL_COST,id)?SKILL_COST[id]:Infinity;
const validMaterial=id=>typeof id==='string'&&Object.hasOwn(MATERIALS,id);
const posInt=n=>Number.isFinite(n)?Math.max(0,Math.floor(n)):0;
const amount=(items,id)=>Object.hasOwn(items,id)?posInt(items[id]):0;
const setCount=(store,id,n)=>{if(n>0)store[id]=n;else delete store[id];};
const success=message=>({ok:true,message});
const failure=message=>({ok:false,message});
export const isInCamp=g=>!!g?.p&&!!g.story?.camp&&dist(g.p,g.story.camp)<=g.story.camp.r;
const inCamp=()=>failure('キャンプに戻ると使えます。');
export function initEconomy(g){
 const s=g.story;
 if(!s.economy)s.economy={pack:{},stash:{},unlocks:{},claimed:{},skillPoints:0,skillTotal:0,crystalTotal:0,presets:[],bossRewards:{},purchases:{},seq:0};
 const e=s.economy;e.visited??={};e.clears??={}; return e;
}
export const materialSlots=items=>Object.values(items).reduce((a,n)=>a+Math.ceil(posInt(n)/STACK_SIZE),0);
export function materialCount(g,id){const e=initEconomy(g);return amount(e.pack,id)+amount(e.stash,id);}
export function materialCapacity(g){
 const visited=initEconomy(g).visited;
 const regions=regionalKeys.filter(id=>visited[id]||visited['hard:'+id]||g.story.campaign?.visited?.includes?.(id)).length;
 return MATERIAL_CAP+Math.min(12,regions*2);
}
function freeFor(g,items,id){
 const existing=amount(items,id),partial=(STACK_SIZE-existing%STACK_SIZE)%STACK_SIZE;
 return partial+Math.max(0,materialCapacity(g)-materialSlots(items))*STACK_SIZE;
}
export function giveMaterial(g,id,count=1,{critical=false}={}){
 if(!validMaterial(id))return 0;
 const e=initEconomy(g), wanted=posInt(count),qty=Math.min(wanted,freeFor(g,e.pack,id));
 setCount(e.pack,id,amount(e.pack,id)+qty);
 if(critical||id==='crystal'){
  setCount(e.stash,id,amount(e.stash,id)+wanted-qty);
  if(id==='crystal')e.crystalTotal+=wanted;
  return wanted;
 }
 return qty;
}
export function depositMaterials(g){
 if(!isInCamp(g))return inCamp();
 const e=initEconomy(g);
 for(const [id,n] of Object.entries(e.pack))setCount(e.stash,id,amount(e.stash,id)+n);
 e.pack={};
 return success('素材をすべて保管庫に入れました。');
}
export function withdrawMaterial(g,id,n=1){
 if(!isInCamp(g))return inCamp();
 const e=initEconomy(g);
 if(!validMaterial(id))return failure('不明な素材です。');
 const qty=Math.min(amount(e.stash,id),posInt(n),freeFor(g,e.pack,id));
 if(!qty)return failure('保管庫に素材がないか、素材ポーチがいっぱいです。');
 setCount(e.stash,id,amount(e.stash,id)-qty); setCount(e.pack,id,amount(e.pack,id)+qty);
 return {...success(MATERIALS[id].name+'を '+qty+' 個取り出しました。'),quantity:qty};
}
const unlocked=(g,id)=>!!(g.story.flags?.[id]||initEconomy(g).unlocks[id]);
export function giveStorySkillPoints(g,n=1,source=null){
 const e=initEconomy(g);
 if(source&&e.claimed[source])return 0;
 if(source)e.claimed[source]=true;
 const gain=posInt(n); e.skillPoints+=gain;e.skillTotal+=gain;
 return gain;
}
export function unlockStory(g,id){
 if(!['caravan','book','gate','forest'].includes(id))return false;
 const e=initEconomy(g);
 if(e.unlocks[id])return false;
 e.unlocks[id]=true;
 const points={book:3,gate:2,forest:3}[id]??0;
 if(points)giveStorySkillPoints(g,points,id);
 return true;
}
export const storyXpNeed=lv=>Math.floor(45+14*lv+.75*lv*lv);
export function giveStoryXP(g,n){
 const p=g.p;
 if(!Number.isFinite(n)||n<=0||p.lv>=STORY_LEVEL_CAP)return 0;
 p.xp+=n*(p.relics?.includes('tithe')?1.35:1)*(1+armorBonuses(p).xp);
 let levels=0;
 while(p.lv<STORY_LEVEL_CAP&&p.xp>=storyXpNeed(p.lv)){
  p.xp-=storyXpNeed(p.lv++);
  levels++;p.points+=3;p.hp=Math.min(maxHP(p),p.hp+(p.slots[2]==='mercy'?11:3));
 }
 if(p.lv>=STORY_LEVEL_CAP)p.xp=0;
 if(levels){g.levelCue=2.4;if(g.feed)note(g,'Lv '+p.lv+' ・ ステータスポイント +'+(levels*3));}
 return levels;
}
export const isGearLevel=n=>Number.isInteger(n)&&(n===1||n===99||(n>=5&&n<=95&&n%5===0));
export const gearLevelFor=n=>n>=99?99:n>=5?Math.min(95,Math.floor(n/5)*5):1;
export function bossGearLevel(g,field){
 const id=fieldId(field),f=CAMPAIGN_FIELDS[id];
 const cap=hardStory(g)?(id==='abyss'?99:id==='forest'?65:(f?.hard??65)+5):regionMax[id]??11;
 return gearLevelFor(Math.min(g.p.lv,cap));
}
export function canEquipStory(g,item){return !!item&&(!g.story||((item.level??1)<=g.p.lv));}
function buildItem(g,kind,key,level,rarity=0,affix=null,name=null,extra={}){
 const e=initEconomy(g);
 return {k:key,t:Math.max(1,Math.ceil(level/5)+(kind==='weapon'&&rarity===6?1:0)),level,rarity,unseen:true,storyId:'s'+(++e.seq),...(affix?{affix}:{}),...(name?{name}:{}),...extra};
}
function addGear(g,kind,item,critical=false){
 const e=initEconomy(g),list=kind==='weapon'?g.p.bag:g.p.armory;
 if(list.length>=24){
  if(!critical)return false;
  (e.reserveGear??=[]).push({kind,item});
 }else list.push(item);
 return true;
}
export function withdrawRewardGear(g,index){
 if(!isInCamp(g))return inCamp();
 const e=initEconomy(g), row=e.reserveGear?.[index];
 if(!row)return failure('保管中の装備がありません。');
 if(!addGear(g,row.kind,row.item))return failure('装備欄に空きがありません。');
 e.reserveGear.splice(index,1);return success('保管していた装備を取り出しました。');
}
export function depositStoryGear(g,kind,index){
 if(!isInCamp(g))return inCamp();
 if(!['weapon','armor'].includes(kind)||!Number.isInteger(index)||index<0)return failure('装備を選び直してください。');
 const p=g.p,list=kind==='weapon'?p.bag:p.armory,it=list[index];
 if(!it)return failure('装備が見つかりません。');
 if(kind==='weapon'&&index===p.equip)return failure('装備中の品は預けられません。');
 if(presetProtectsItem(g,it))return failure('登録済みプリセットで使用中の装備です。');
 if(kind==='weapon'&&index<p.equip)p.equip--;
 list.splice(index,1);
 (initEconomy(g).reserveGear??=[]).push({kind,item:it});
 return success('装備をスタッシュに預けました。');
}
const available=(stores,ingredients)=>Object.entries(ingredients).find(([id,n])=>stores.reduce((sum,store)=>sum+amount(store,id),0)<n);
function consume(stores,ingredients){
 if(available(stores,ingredients))return false;
 for(const [id,count] of Object.entries(ingredients)){
  let left=count;
  for(const store of stores){
   const n=Math.min(left,amount(store,id));
   setCount(store,id,amount(store,id)-n);left-=n;
  }
 }
 return true;
}
export function consumeStoryMaterial(g,id,count=1,{campStash=false}={}){
 if(!validMaterial(id)||!posInt(count))return false;
 const e=initEconomy(g);
 return consume(campStash&&isInCamp(g)?[e.pack,e.stash]:[e.pack],{[id]:posInt(count)});
}
const GATE_LABEL={gate:'根門の番犬を倒すと解放',forest:'森の主を倒すと解放'};
export function recipeStatus(g,id){
 if(!isInCamp(g))return inCamp();
 const r=Object.hasOwn(RECIPES,id)?RECIPES[id]:null,e=initEconomy(g),p=g.p;
 if(!r)return failure('不明なレシピです。');
 if(r.unlock&&!unlocked(g,r.unlock))return failure(GATE_LABEL[r.unlock]);
 if(r.field&&!seenRegion(g,r.field,r.hard))return failure('その地域に到達すると解放されます。');
 if(r.regionalBoss&&!clearedRegion(g,r.regionalBoss,r.hard)&&!(hardStory(g)&&clearedRegion(g,r.regionalBoss,true)))return failure('地域の対応するボスを倒すと解放されます。');
 if((r.kind==='weapon'&&p.bag.length>=24)||(r.kind==='armor'&&p.armory.length>=24))return failure('装備欄に空きがありません。');
 if(r.kind==='relic'&&p.relics.includes(r.key))return failure('この遺物は作成済みです。');
 const missing=available([e.pack,e.stash],r.ingredients);
 if(missing)return failure(MATERIALS[missing[0]].name+' あと '+(missing[1]-materialCount(g,missing[0]))+' 個');
 return success(r.level>p.lv?'作成可能 ・ 装備はLv '+r.level+'から':'作成できます。');
}
export function craftStory(g,id){
 const status=recipeStatus(g,id);if(!status.ok)return status;
 const r=RECIPES[id], e=initEconomy(g);
 consume([e.pack,e.stash],r.ingredients);
 if(r.kind==='weapon'||r.kind==='armor')addGear(g,r.kind,buildItem(g,r.kind,r.key,r.level,r.rarity,null,r.name));
 else if(r.kind==='relic')g.p.relics.push(r.key);
 else {
  // A crafted consumable never disappears when crafting with a full pouch.
  const actual=giveMaterial(g,r.key,1);
  if(actual===0)setCount(e.stash,r.key,amount(e.stash,r.key)+1);
 }
 return success(r.name+'を作成しました。');
}
const stockRow=(id,kind,key,level,cost,affix,rarity,name=null)=>({id,kind,key,level,cost,rarity,affix,name:name??(kind==='weapon'?WEAPONS:ARMOR)[key][0],description:affix?AFFIX[affix][1]:'旅の装備。',item:{k:key,t:Math.max(1,Math.ceil(level/5)),level,rarity,affix,name:name??(kind==='weapon'?WEAPONS:ARMOR)[key][0]}});
const STOCK=[
 [stockRow('trailTwin','weapon','twins',1,26,'swift',1,'旅商の双剣'),stockRow('roadCoat','armor','coat',1,19,null,1,'旅商の外套')],
 [stockRow('quickSpear','weapon','spear',5,52,'reach',2,'行商槍・遠枝'),stockRow('livingWand','weapon','wand',5,54,'vital',2,'旅灯の小枝'),stockRow('hareRing','armor','pulseRing',5,46,null,1,'行商人の指輪')],
 [stockRow('stormMerchant','weapon','stormBow',10,103,'echo',3,'巡礼の雷弓'),stockRow('tideMerchant','weapon','tideCross',10,110,'reach',3,'水路の貫通弩'),stockRow('longBoots','armor','sabatons',10,75,null,2,'巡礼の長靴')],
];
const regionalStock=(g,f)=>{
 const {name,weapons,armor,level,hard}=CAMPAIGN_FIELDS[f],isHard=hardStory(g);
 const i=regionalKeys.indexOf(f), key=cycleKey(g,f);
 const lv=isHard?hard:level,cost=isHard?260+26*i:90+18*i;
 const keys=[weapons[0],weapons[1],weapons[2],armor[0],armor[1]];
 const choices=keys.map((k,j)=>{
  const kind=j<3?'weapon':'armor';const base=(kind==='weapon'?WEAPONS:ARMOR)[k][0];
  const row=stockRow(key+'-stock-'+j,kind,k,lv,cost+(j===2?8:j>2?-12:0),['vital','swift','echo'][j]??null,isHard?4:2,'商旅の'+base+'・'+name+(isHard?'（極）':''));
  return {...row,description:(row.affix?AFFIX[row.affix][1]+' ・ ':'')+name+'で仕入れた装備。'};
 });
 return choices;
};
export function storyStock(g){
 if(!unlocked(g,'caravan'))return [];
 const e=initEconomy(g), tier=unlocked(g,'forest')?2:unlocked(g,'gate')?1:0;
 const mostRecent=regionalKeys.filter(id=>clearedRegion(g,id+':forest',hardStory(g))||clearedRegion(g,id+':gate',hardStory(g))).slice(-2);
 const offers=mostRecent.length?mostRecent.flatMap(id=>regionalStock(g,id)):STOCK.slice(0,tier+1).flat();
 return [...offers.map(entry=>({...entry,sold:!!e.purchases[entry.id]})),
  {id:'heal',kind:'heal',name:'商人の薬湯',cost:mostRecent.length?(hardStory(g)?40:20+regionalKeys.indexOf(mostRecent.at(-1))*3):[8,13,18][tier],description:'最大HPの35%を回復。'}];
}
export function buyStory(g,id){
 if(!isInCamp(g))return inCamp();
 const e=initEconomy(g),p=g.p,row=storyStock(g).find(it=>it.id===id);
 if(!row)return failure('キャラバンを助けると商人がキャンプに来ます。');
 if(row.sold)return failure('売り切れです。');
 if(p.gold<row.cost)return failure('銀貨が足りません。');
 if(row.kind==='heal'){
  if(p.hp>=maxHP(p))return failure('HPはすでに満タンです。');
  p.hp=Math.min(maxHP(p),p.hp+Math.ceil(maxHP(p)*.35)+(p.relics.includes('dewflask')?18:0));
 }else{
  const list=row.kind==='weapon'?p.bag:p.armory;
  if(list.length>=24)return failure('装備欄に空きがありません。');
  addGear(g,row.kind,buildItem(g,row.kind,row.key,row.level,row.rarity,row.affix,row.name));
  e.purchases[id]=true;
 }
 p.gold-=row.cost;
 return success(row.name+'を購入しました。');
}
export function giveBossReward(g,id,first=true){
 if(!['gate','forest'].includes(id))return null;
 const e=initEconomy(g), initial=!e.bossRewards[id];
 if(first&&!initial)return null;
 if(initial)unlockStory(g,id);
 e.bossRewards[id]=(e.bossRewards[id]||0)+1;
 const p=g.p, equipped=WEAPONS[p.bag[p.equip]?.k],category=equipped?.[1]??0;
 const keys=id==='gate'?['spear','chakram','sentinel']:['sunGloves','tideCross','hexTome'];
 const names=id==='gate'?['根門の突牙','根を巡る牙環','番犬の置灯']:['樹冠を砕く光拳','樹冠を穿つ水弩','樹冠を染める夜書'];
 // Boss gear is usable now and wins at its own tier. Level never skips a tier.
 const lv=bossGearLevel(g,'forest');
 const rarities=initial?(id==='forest'?[[3,.72],[4,.96],[5,.993],[6,1]]:[[2,.82],[3,.97],[4,.999],[5,1]]):[[2,.8],[3,.97],[4,.995],[5,.999],[6,1]];
 const roll=rng(g);
 const rarity=rarities.find(([,upper])=>roll<upper)?.[0]??rarities.at(-1)[0];
 const item=buildItem(g,'weapon',keys[category],lv,rarity,id==='forest'?'echo':'reach',names[category],{source:id});
 item.t+=1; // a boss weapon exceeds a crafted weapon of the same level and archetype
 addGear(g,'weapon',item,true);
 const currency=initial?(id==='forest'?65:29):(id==='forest'?27:13);
 p.gold+=currency;
 giveMaterial(g,'gem',initial?(id==='forest'?3:2):1,{critical:true});
 return {item,name:item.name,currency,stored:e.reserveGear?.some(row=>row.item===item)??false};
}
export function giveCampaignReward(g,field,boss,first=true){
 const id=fieldId(field);
 if(id==='forest'&&!hardStory(g))return giveBossReward(g,boss,first);
 const f=CAMPAIGN_FIELDS[id]??(id==='forest'?{name:'森',weapons:['sword','bow','staff'],armor:['coat','helm'],primary:'ore',secondary:'gem'}:null);
 if(!f||!['gate','forest'].includes(boss))return null;
 const e=initEconomy(g),p=g.p,key=cycleKey(g,id+':'+boss),initial=!e.bossRewards[key];
 if(first&&!initial)return null;
 if(initial)unlockCampaign(g,id,boss);
 e.bossRewards[key]=(e.bossRewards[key]||0)+1;
 const current=p.bag[p.equip], category=WEAPONS[current?.k]?.[1]??0;
 const lv=bossGearLevel(g,id), roll=rng(g), final=boss==='forest';
 const rarity=roll<(final?.006:.001)?6:roll<(final?.06:.01)?5:roll<(final?.22:.07)?4:final||roll<.30?3:2;
 // Keep the current build usable: a boss upgrade uses the player's own weapon type.
 const type=current?.k&&current.k!=='woodblade'&&Object.hasOwn(WEAPONS,current.k)?current.k:f.weapons[category];
 const name=(final?'勝章':'門印')+'の'+WEAPONS[type][0]+'・'+f.name+(hardStory(g)?'（極）':'');
 const item=buildItem(g,'weapon',type,lv,rarity,final?'echo':'reach',name,{source:key});
 item.t+=1;
 const weaponWasFull=p.bag.length>=24;
 addGear(g,'weapon',item,true);
 let armor=null;
 if(final){
  const armorKey=f.armor.find(k=>!p.gear[ARMOR[k][1]]||p.gear[ARMOR[k][1]].level<lv)??f.armor[0];
  armor=buildItem(g,'armor',armorKey,lv,Math.min(rarity,4),null,ARMOR[armorKey][0]+'・'+f.name+'の勝章',{source:key});
  addGear(g,'armor',armor,true);
 }
 const index=Math.max(0,regionalKeys.indexOf(id));
 const firstPayout=(final?70:35)+index*12+(hardStory(g)?45:0),currency=initial?firstPayout:Math.max(12,Math.floor(firstPayout*.43));
 p.gold+=currency;
 giveMaterial(g,f.primary,initial?(final?7:4):(final?3:2),{critical:true});
 giveMaterial(g,f.secondary,initial?(final?3:2):1,{critical:true});
 return {item,name,armor,currency,stored:weaponWasFull};
}
export const STORY_JOB_LEVEL=30;
export function nearStoryJobShrine(g){
 if(!g.story||g.story.field!=='mountain')return false;
 const shrine=g.story.places?.find(o=>o.kind==='class-shrine'||o.id==='jobShrine');
 return !!shrine&&dist(shrine,g.p)<=85;
}
export function storyJobs(g){
 return Object.entries(JOBS).map(([key,data])=>({key,name:data[0],description:data[2],stat:data[1],minLevel:STORY_JOB_LEVEL,
  chosen:g.p.job===key,available:g.p.lv>=STORY_JOB_LEVEL&&!g.p.job&&nearStoryJobShrine(g)}));
}
export function chooseStoryJob(g,id){
 if(!nearStoryJobShrine(g))return failure('山岳の職業神殿で転職できます。');
 if(g.p.lv<STORY_JOB_LEVEL)return failure('転職にはLv '+STORY_JOB_LEVEL+'が必要です。');
 if(!Object.hasOwn(JOBS,id))return failure('指定の職業は見つかりません。');
 if(g.p.job)return failure('職業選択済みです。星ほどきの薬で選び直せます。');
 const p=g.p;p.job=id;p.jobCd=0;p.jobWard=0;
 const signature=JOBS[id][3][0];
 p.storyJobSkill=null;
 if(!p.known.includes(signature)){
  p.known.push(signature);p.storyJobSkill=signature;
  const slot=p.slots.slice(0,2).indexOf(null);if(slot>=0)p.slots[slot]=signature;
 }
 const e=initEconomy(g);
 giveStorySkillPoints(g,2,'job-shrine');e.unlockedJobs=true;
 return success(JOBS[id][0]+'に転職しました。固有スキル：'+SKILLS[signature][0]+'。');
}
export function learnStorySkill(g,id){
 if(!isInCamp(g))return inCamp();
 const e=initEconomy(g),p=g.p,cost=storySkillCost(id);
 if(!unlocked(g,'book'))return failure('森で魔物が守る本を見つけると、書見台が使えます。');
 if(!Number.isFinite(cost))return failure('この本には載っていないスキルです。');
 if(p.known.includes(id))return failure('習得済みのスキルです。');
 if(e.skillPoints<cost)return failure('スキルポイントが足りません。');
 e.skillPoints-=cost;p.known.push(id);
 const slot=SKILLS[id][1]?2:p.slots.slice(0,2).indexOf(null);
 if(slot>=0&&(!SKILLS[id][1]||p.slots[2]==='wander'))p.slots[slot]=id;
 return success(SKILLS[id][0]+'を習得しました。');
}
export function presetProtectsItem(g,item){
 const id=item?.storyId;
 if(!id||!g.story)return false;
 return initEconomy(g).presets.some(p=>p&&(p.weapon===id||Object.values(p.armor).includes(id)));
}
function ownedId(g,item){
 if(!item)return null;
 if(!item.storyId)item.storyId='s'+(++initEconomy(g).seq);
 return item.storyId;
}
export function saveStoryPreset(g,name,index=null){
 if(!isInCamp(g))return inCamp();
 const e=initEconomy(g),p=g.p;
 const existing=e.presets.findIndex(x=>!x);
 const i=index===null?(existing>=0?existing:e.presets.length):index;
 if(!Number.isInteger(i)||i<0||i>=PRESET_CAP)return failure('プリセットは最大'+PRESET_CAP+'枠です。');
 e.presets[i]={name:(typeof name==='string'?name.trim().slice(0,18):'')||'プリセット '+(i+1),stats:p.stats.slice(),known:p.known.slice(),slots:p.slots.slice(),relics:p.relics.slice(),job:p.job??null,storyJobSkill:p.storyJobSkill??null,weapon:ownedId(g,p.bag[p.equip]),armor:Object.fromEntries(Object.entries(p.gear).map(([part,it])=>[part,ownedId(g,it)]))};
 return success(e.presets[i].name+'を保存しました。');
}
function updateCrystalBalance(g,before,after){
 const e=initEconomy(g),delta=after-before;
 if(delta>0&&!consume([e.pack,e.stash],{crystal:delta}))return false;
 if(delta<0)setCount(e.stash,'crystal',amount(e.stash,'crystal')-delta);
 return true;
}
const baseSkills=g=>g.story.startSkills??['wander'];
export function loadStoryPreset(g,index){
 if(!isInCamp(g))return inCamp();
 const e=initEconomy(g),p=g.p,v=e.presets[index];
 if(!v)return failure('この枠にプリセットがありません。');
 const weaponIndex=p.bag.findIndex(it=>it.storyId===v.weapon);
 if(weaponIndex<0||!canEquipStory(g,p.bag[weaponIndex]))return failure('保存した武器が手元にないか、装備できるレベルではありません。');
 const allArmor=[...p.armory,...Object.values(p.gear)], equipping={};
 for(const [part,id] of Object.entries(v.armor)){
  if(!id)continue;
  const it=allArmor.find(x=>x.storyId===id);
  if(!it||!canEquipStory(g,it))return failure('保存した防具が手元にないか、装備できるレベルではありません。');
  equipping[part]=it;
 }
 const unequipped=allArmor.filter(it=>!Object.values(equipping).includes(it));
 if(unequipped.length>24)return failure('防具欄に空きを作ってください。');
 const usedStats=v.stats.reduce((sum,n,i)=>sum+Math.max(0,n-RACES[p.race][2][i]),0);
 const savedJob=e.unlockedJobs&&p.lv>=STORY_JOB_LEVEL&&v.job&&Object.hasOwn(JOBS,v.job)?v.job:null;
 const savedSignature=savedJob&&JOBS[savedJob][3][0]===v.storyJobSkill?v.storyJobSkill:null;
 const usedSkills=v.known.filter(id=>!baseSkills(g).includes(id)&&id!==savedSignature).reduce((sum,id)=>sum+storySkillCost(id),0);
 if(usedStats>(p.lv-1)*3||usedSkills>e.skillTotal||v.relics.length>e.crystalTotal||
  !updateCrystalBalance(g,p.relics.length,v.relics.length))return failure('プリセットに必要なポイントか魔力結晶が不足しています。');
 p.points=(p.lv-1)*3-usedStats;e.skillPoints=e.skillTotal-usedSkills;
 p.stats=v.stats.slice();p.known=v.known.slice();p.slots=v.slots.slice();p.relics=v.relics.slice();
 p.equip=weaponIndex;p.gear=equipping;p.armory=unequipped;
 if(Object.hasOwn(v,'job')&&e.unlockedJobs&&p.lv>=STORY_JOB_LEVEL){p.job=savedJob;p.storyJobSkill=savedSignature;p.jobWard=0;}
 else if(p.storyJobSkill&&!p.known.includes(p.storyJobSkill))p.known.push(p.storyJobSkill);
 p.echoStrike=null;p.combo=0;p.hp=Math.min(maxHP(p),p.hp);
 return success(v.name+'に切り替えました。');
}
export function respecStory(g){
 if(!isInCamp(g))return inCamp();
 if(!consumeStoryMaterial(g,'respec',1,{campStash:true}))return failure('星ほどきの薬が必要です。');
 const e=initEconomy(g),p=g.p;
 updateCrystalBalance(g,p.relics.length,0);p.relics=[];
 p.stats=RACES[p.race][2].slice();p.points=(p.lv-1)*3;p.job=null;p.storyJobSkill=null;p.jobWard=0;
 e.skillPoints=e.skillTotal;p.known=baseSkills(g).slice();
 const active=p.known.filter(id=>SKILLS[id]?.[1]===0);
 p.slots=[active[0]??null,active[1]??null,p.known.find(id=>SKILLS[id]?.[1]===1)??null];
 p.hp=Math.min(maxHP(p),p.hp);
 return success('ステータス・スキル・職業をリセットしました。魔力結晶は保管庫に戻りました。');
}
