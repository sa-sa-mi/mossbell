import {AUTO_ARTS} from './auto-arts.mjs?v=30';
// Browser-independent progression. Run snapshots freeze eligibility and upgrades.
export const PROFILE_KEY='mossbell-roguelike-progression-v1';
export const MIN_PLUS=-3, MAX_PLUS=9;
export const MODE={standard:{label:'15分',bells:[300,600,900],bonus:35,xp:1},short:{label:'5分',bells:[120,300],bonus:12,xp:1.5}};
export const modeId=mode=>mode==='short'?'short':'standard';
export const runMode=run=>MODE[modeId(run?.loop?.mode)];
export const difficultyLabel=n=>n>0?'+'+n:n<0?'−'+Math.abs(n):'通常';
export const silverRate=plus=>1+.15*difficulty(plus);
export const clearBonus=(plus,mode)=>Math.round(MODE[modeId(mode)].bonus*silverRate(plus));
export const RELEASES=[
 {race:['human'],weapon:['club','gloves','twins','bow','staff','wand','emberSword','tideCross','stormBow'],job:['guard','hunt','hex'],skill:['wander','pulse','surge','fan','cleave','frost','orb','shield','dashcut','iron','finesse','spark']},
 {race:['orc'],weapon:['scatter','flail'],job:['forge'],skill:['charge']},
 {race:['elf'],weapon:['chakram'],job:['shade'],skill:['backshot']},
 {race:['kobold'],weapon:['spear'],job:['pike'],skill:['lance','ward']},
 {race:['ember'],weapon:['sword','sentinel'],job:['lore'],skill:['emberline']},
 {race:['stone'],weapon:['sunGloves'],job:['mend'],skill:['light','mercy','sunward']},
 {race:['marsh'],weapon:['cross'],job:['tide'],skill:['tidewave','salt']},
 {race:['owl'],weapon:['sling'],job:['falcon'],skill:['snare','cadence']},
 {race:['revenant'],weapon:['tome','hexTome'],job:['root'],skill:['drawroot','redoubt']},
 {race:['spore'],weapon:['rimeStaff'],job:['storm'],skill:['arcbolt','still','prism']}
];
Object.keys(AUTO_ARTS).forEach((id,i)=>RELEASES[i<6?0:1+((i-6)%9)].skill.push(id));
const times=Object.fromEntries(['race','weapon','job','skill'].map(type=>[type,Object.fromEntries(RELEASES.flatMap((r,i)=>(r[type]||[]).map(id=>[id,i])))]));
export const opensAt=(type,id)=>times[type]?.[id]??Infinity;
export const allowed=(run,type,id)=>!run?.loop||opensAt(type,id)<=run.loop.clears;
export const TRAINING={STR:['筋力','初期STR +1'],AGI:['敏捷','初期AGI +1'],INT:['知力','初期INT +1'],VIT:['体力','初期VIT +1'],hp:['最大HP','最大HP +8'],def:['防御','防御 +1'],haste:['攻撃速度','通常攻撃速度 +4%']};
export const SKILL_TRAINING={power:['自動スキル火力','すべての自動スキルのダメージ +6%'],cooldown:['自動スキルの再使用短縮','すべての自動スキルのクールダウン −4%']};
export const AUTO_COOLDOWN=.65;
export const autoPower=p=>1+.06*(p?.legacy?.skillTraining?.power??0);
export const autoCooldown=p=>AUTO_COOLDOWN*(1-.04*(p?.legacy?.skillTraining?.cooldown??0));
const range=v=>Number.isInteger(v)?Math.max(0,Math.min(MAX_PLUS,v)):0;
const difficulty=v=>Number.isInteger(v)?Math.max(MIN_PLUS,Math.min(MAX_PLUS,v)):0;
export const maxima=type=>type==='base'||type==='skillTraining'?5:3;
export const upgradePrice=(type,level)=>({base:45,skill:35,relic:35,skillTraining:60}[type]||45)*(level+1);
const int=v=>Number.isSafeInteger(v)&&v>=0?v:0;
const rankMap=(raw,max)=>Object.fromEntries(Object.entries(raw||{}).filter(([k,v])=>/^[A-Za-z][A-Za-z0-9]{0,39}$/.test(k)&&int(v)>0).map(([k,v])=>[k,Math.min(max,v)]));
export function profile(raw,oldClears=0){
 return {version:1,clears:Math.min(999999,int(raw?.clears??oldClears)),plus:range(raw?.plus),silver:Math.min(9999999,int(raw?.silver)),
  base:rankMap(raw?.base,5),skillTraining:rankMap(raw?.skillTraining,5),skill:rankMap(raw?.skill,3),relic:rankMap(raw?.relic,3),
  losses:Object.fromEntries(Object.entries(raw?.losses??{}).filter(([id,n])=>/^run:\d+$/.test(id)&&int(n)>0).slice(-256)),
  claimed:Array.isArray(raw?.claimed)?raw.claimed.filter(x=>typeof x==='string').slice(-256):[]};
}
export function quote(state,type,id){
 if(!['base','skill','relic','skillTraining'].includes(type)||type==='skillTraining'&&!Object.hasOwn(SKILL_TRAINING,id))return null;
 const collection=state[type]??{};const level=Object.hasOwn(collection,id)?collection[id]:0;
 return {level,cap:maxima(type),cost:upgradePrice(type,level)};
}
export function buyUpgrade(state,type,id,valid){
 if(!valid)return null;
 const q=quote(state,type,id);if(!q||q.level>=q.cap||state.silver<q.cost)return null;
 return {...state,silver:state.silver-q.cost,[type]:{...state[type],[id]:q.level+1}};
}
export const modifiers=plus=>{const n=difficulty(plus);return n<0
 ?{hp:1+.15*n,power:1+.16*n,xp:1-.10*n}:{hp:1+.13*n+.005*n*n,power:1+.055*n+.0018*n*n,xp:1-.037*n};};
export function setup(state,plus,mode){
 plus=Math.min(state.plus,difficulty(plus));
 return {plus,mode:modeId(mode),clears:Math.min(MAX_PLUS,state.clears),base:{...state.base},skillTraining:{...state.skillTraining},skill:{...state.skill},relic:{...state.relic}};
}
const carry=(amount,plus)=>Math.min(9999999,Math.floor(int(Math.floor(amount))*(100+15*difficulty(plus))/100));
export function claimLoss(state,id,leftover,plus=0){
 if(!/^run:\d+$/.test(id)||state.claimed.includes(id))return null;
 const previous=state.losses?.[id]??0,held=carry(leftover,plus);
 const silver=Math.min(9999999-state.silver,Math.max(0,held-previous));
 if(!silver)return {silver:0,previous,state};
 const losses=Object.fromEntries(Object.entries({...state.losses,[id]:held}).slice(-256));
 return {silver,previous,state:{...state,silver:state.silver+silver,losses}};
}
export function claim(state,id,plus,leftover,mode){
 if(typeof id!=='string'||!id||state.claimed.includes(id))return null;
 plus=Math.min(state.plus,difficulty(plus));
 const { [id]:previous=0,...losses}=state.losses??{};
 const carried=Math.max(0,carry(leftover,plus)-previous),bonus=clearBonus(plus,mode);
 const silver=Math.min(9999999-state.silver,carried+bonus),newPlus=plus===state.plus&&state.plus<MAX_PLUS?plus+1:null;
 return {silver,previous,carried,bonus,newPlus,unlocks:RELEASES[state.clears+1]??null,state:{...state,clears:Math.min(999999,state.clears+1),plus:newPlus??state.plus,silver:state.silver+silver,losses,claimed:[...state.claimed,id].slice(-256)}};
}
export const relicRank=(p,k)=>p.legacy?.relic?.[k]??0;
export const skillRank=(p,k)=>p.legacy?.skill?.[k]??0;
export const relicPower=(p,k)=>1+.14*relicRank(p,k);
export const skillPower=(p,k)=>1+.10*skillRank(p,k);
export const skillRange=(p,k)=>1+.045*skillRank(p,k);
export const relicSummary=k=>({
 reach:'射程ボーナス +3ポイント',tempo:'通常攻撃間隔をさらに短縮',tithe:'経験値ボーナス +5ポイント',anchor:'瀕死時の被ダメージ軽減 +3ポイント',salve:'バリア +3',dewflask:'バリアの吸収量 +4',swiftroot:'瀕死時の移動速度 +3ポイント',thimble:'押し返し距離 +5',silkmote:'減速持続時間を延長',kincoin:'固有スキルの再使用待ち −1秒'
}[k]||'遺物ダメージ +14%');
export const skillSummary=k=>({
 shield:'盾の持続 +0.4秒',iron:'被ダメージ軽減 +3ポイント',finesse:'移動速度 +2ポイント、回避の再使用を短縮',spark:'魔法武器のダメージボーナス +3ポイント',mercy:'レベルアップ時の加速が +0.4秒',wander:'最大HP +4',ward:'固有スキルの再使用をさらに短縮',still:'静止時の再使用速度 +5ポイント',redoubt:'瀕死時の被ダメージ軽減 +3ポイント',cadence:'ほかの自動スキルの再使用待ちをさらに0.2秒短縮'
}[k]||'技の攻撃力など +10%・範囲や射程 +4.5%');
