export const MAX_RANK=5;
export const RELIC_LIMIT=6;
export const RACE={
 human:{cost:0,w:'club',text:'すべての攻撃範囲 +8%。扱いやすい万能型。',area:1.08},
 orc:{cost:40,w:'sword',text:'敵を30体倒すたび攻撃力 +3%（最大 +45%）。',kills:true},
 elf:{cost:65,w:'wand',text:'スキルのクールダウン −35%。攻撃枠は4つ。',cap:4,skillCd:.65},
 kobold:{cost:55,w:'twins',text:'移動速度 +23%、最大HP −18%。',move:1.23,hp:.82},
 ember:{cost:80,w:'emberSword',text:'炎の武器・スキルのダメージ +35%。その他 −12%。',element:'fire'},
 revenant:{cost:100,w:'hexTome',text:'HPが半分以下の間、全攻撃のダメージ +40%。最大HP −22%。',low:true,hp:.78},
 stone:{cost:75,w:'gloves',text:'最大HP +35%、被ダメージ −20%。移動速度 −15%。',hp:1.35,taken:.8,move:.85},
 marsh:{cost:90,w:'sling',text:'攻撃の初撃で敵を減速。攻撃範囲 +18%、武器速度 −10%。',area:1.18,weaponCd:1/.9,mire:true},
 owl:{cost:95,w:'bow',text:'射撃のダメージ +22%、経験値 +12%。近接武器のダメージ −20%。',ranged:1.22,xp:1.12},
 spore:{cost:110,w:'staff',text:'雑魚を7体倒すと足元に胞子罠を残す。自分の武器のダメージ −12%。',spores:true,weapons:.88},
};
export const RELIC={
 force:['赤銅の指輪','◆','攻撃力',.10],
 tempo:['脈打つ羽','≋','武器の発動速度',.09],
 clock:['空蝉の書','◷','スキルのクールダウン',-.07],
 reach:['遠見の骨','↗','攻撃範囲・射程',.09],
 stride:['軽根の靴紐','⇢','移動速度',.065],
 heart:['樹液の琥珀','♥','最大HP',.12],
 bark:['樹皮の護符','⬙','被ダメージ',-.062],
 tithe:['金粉の書','✦','獲得経験値',.10],
 mint:['月刻の銀貨','◎','ラン終了時の銀貨',.12],
 mirror:['双面の小石','◈','一部の射撃武器の追加弾',1],
};
export const RANK_TEXT={
 w:['初回取得','ダメージ +22%','範囲・射程 +20%','発動間隔 −22%','さらにダメージ +30%。近接は後方追撃、射撃は追加弾など'],
 s:['初回取得','ダメージ +24%','範囲・射程 +20%','クールダウン −24%','さらにダメージ +30%、範囲・射程 +10%'],
};
export const SKILL_EXTRA={
 relicWisp:['灯蛾の火粉',0,4.3,'灯蛾が近くの敵に炎の火粉を飛ばす。',290,'✧','追尾'],
 relicThorn:['回り棘',0,8,'2枚の棘が4秒間、自分の周囲を回って敵を削る。',180,'◇','周回'],
 relicFrost:['霜降りの鈴',0,7.1,'鈴を鳴らし、周囲を凍らせて敵を減速。',142,'❄','近距離'],
 relicBloom:['弾け種',0,6.5,'近くの敵に種を付け、撃破すると爆発。',270,'❖','撃破連鎖'],
};
export function attackLimit(p){return RACE[p.race]?.cap??6;}
export function bonus(p,id){return (p.survivor?.relics[id]??0)*(RELIC[id]?.[3]??0);}
export const growth=p=>1+Math.min(80,p.lv-1)*.0018;
export function rank(p,type,id){return p.survivor?.[type]?.[id]??0;}
export const area=(p,type,id)=>(RACE[p.race].area??1)*(1+bonus(p,'reach'))*(rank(p,type,id)>=3?1.20:1)*(type==='s'&&rank(p,type,id)>=5?1.10:1);
export const schoolCd=(p,k)=>(RACE[p.race].skillCd??1)*(1+bonus(p,'clock'))*(rank(p,'s',k)>=4?.76:1);
export const weaponCd=(p,k)=>(RACE[p.race].weaponCd??1)/(growth(p)*(1+bonus(p,'tempo')))*(rank(p,'w',k)>=4?.78:1);
export function power(p,type,k,source=0){
 const t=rank(p,type,k),r=RACE[p.race];
 return growth(p)*(1+bonus(p,'force'))*(t>=2?(type==='w'?1.22:1.24):1)*(t>=5?1.30:1)*(r.kills?1+Math.min(15,Math.floor(p.survivor.kills/30))*.03:1)*(r.low&&p.hp<=p.survivor.hpMax*.5?1.40:1)*(type==='w'?(r.weapons??1)*(r.ranged?(source===1?r.ranged:source===0?.80:1):1):1);
}
export function parseBank(raw){
 const count=(x,max)=>Number.isSafeInteger(x)?Math.max(0,Math.min(max,x)):0;
 const records=Array.isArray(raw?.records)?raw.records.filter(x=>x&&typeof x.id==='string'&&Object.hasOwn(RACE,x.race)&&Number.isFinite(x.kills)).slice(-30):[];
 return {silver:count(raw?.silver,9999999),plus:count(raw?.plus,9),owned:['human',...Object.keys(RACE).filter(k=>k!=='human'&&Array.isArray(raw?.owned)&&raw.owned.includes(k))],records,claimed:Array.isArray(raw?.claimed)?raw.claimed.filter(x=>typeof x==='string').slice(-256):[]};
}
export function purchase(bank,k){
 if(!Object.hasOwn(RACE,k)||bank.owned.includes(k)||bank.silver<RACE[k].cost)return null;
 return {...bank,silver:bank.silver-RACE[k].cost,owned:[...bank.owned,k]};
}
export function bankRun(bank,result){
 if(bank.claimed.includes(result.id))return {bank,award:0};
 const award=Math.max(0,Math.floor(result.coins*(1+result.plus*.15)*(1+result.mint))+(result.won?(result.mode==='short'?12:35):0));
 return {bank:{...bank,silver:Math.min(9999999,bank.silver+award),plus:Math.min(9,bank.plus+Number(result.won&&result.plus===bank.plus)),claimed:[...bank.claimed,result.id].slice(-256),records:result.won?[result,...bank.records].slice(0,30):bank.records},award};
}
export function chooseOffers(p,weapons,skills,random){
 const s=p.survivor,count=Object.keys(s.w).length+Object.keys(s.s).length;
 const canAttack=count<attackLimit(p);
 const make=(ids,type,newRoom,owned)=>ids.filter(k=>(owned[k]??0)>0?owned[k]<MAX_RANK:newRoom).map(k=>({id:k,type,rank:(owned[k]??0)+1}));
 const raw=[...make(weapons,'w',canAttack,s.w),...make(skills,'s',canAttack,s.s),...make(Object.keys(RELIC),'r',Object.keys(s.relics).length<RELIC_LIMIT,s.relics)];
 const result=[],draw=pool=>{
  if(!pool.length)return;
  const total=pool.reduce((a,o)=>a+(o.rank>1?3:1),0);let v=random()*total;
  const picked=pool.find(o=>(v-=o.rank>1?3:1)<0)??pool.at(-1);
  raw.splice(raw.indexOf(picked),1);result.push(picked);
 };
 // Ensure an arsenal choice in the opening, and give developed builds regular upgrade opportunities.
 if(p.lv<=4&&canAttack)draw(raw.filter(o=>o.type==='w'));
 else if(raw.some(o=>o.rank>1)&&random()<.75)draw(raw.filter(o=>o.rank>1));
 if(p.lv%3===0&&!result.some(o=>o.type==='r'))draw(raw.filter(o=>o.type==='r'));
 while(result.length<3&&raw.length)draw(raw);
 for(let i=result.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}
 if(!result.length)result.push({id:'silver',type:'b',rank:1});
 return result;
}

// Treasures never occupy a new slot. Elite chests upgrade two distinct
// owned cards when possible, favoring attack + relic if both can improve.
export function treasure(p,rare,random){
 const s=p.survivor;
 const eligible=['w','s','r'].flatMap(type=>Object.entries(type==='r'?s.relics:s[type]).filter(([,rank])=>rank<MAX_RANK).map(([id,rank])=>({id,type,rank:rank+1})));
 const take=pool=>pool[Math.floor(random()*pool.length)];
 const first=take(rare&&eligible.some(o=>o.type!=='r')?eligible.filter(o=>o.type!=='r'):eligible);
 const rest=eligible.filter(o=>o!==first);
 const other=rare&&take(first?.type!=='r'&&rest.some(o=>o.type==='r')?rest.filter(o=>o.type==='r'):rest);
 const upgrades=[first,other].filter(Boolean);
 return {upgrades,coins:(rare?10:4)+(rare?2:1)*4-upgrades.length*4};
}

// Scaling is tied to the bell, not to the player's build.
export function wavePressure(f,plus){
 const ramp=Math.max(0,Math.min(1,(f-.30)/.7))**1.23;
 const help=plus<0?1+.23*plus:1;
 const count=f>=.78&&plus>=0?2:f>=.52?1:0;
 return {ramp:ramp*help,count,cap:Math.round(ramp*help*14),period:1-ramp*help*.24};
}

export function localPoint(x,y,rect,rotated){
 return rotated?[y-rect.top,rect.right-x]:[x-rect.left,y-rect.top];
}

export const ANGLE_TAU=Math.PI*2;
const signedAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const meleeSpoke=(lead,slot,slots)=>lead+ANGLE_TAU*slot/Math.max(1,slots);
export function meleeDirection(p,targets,range,lead,slot,slots){
 const center=meleeSpoke(lead,slot,slots);
 // Reserve the center of each sector. Leave a gap at sector boundaries so
 // neighbors can't both snap to the same enemy.
 const half=slots===1?Math.PI:Math.PI/slots*.53;
 let best=null,score=Infinity;
 for(const e of targets){
  if(e.dead)continue;
  const dx=e.x-p.x,dy=e.y-p.y,d2=dx*dx+dy*dy;
  if(d2>range*range)continue;
  const a=Math.atan2(dy,dx),gap=Math.abs(signedAngle(a-center));
  if(gap>half)continue;
  const q=d2*(1+gap*.22);
  if(q<score){best=a;score=q;}
 }
 return best??center;
}
export function durableEnemy({kind,time,previous,factor,eliteFactor}){
 if(kind==='boss')return Math.round(previous*1.46);
 if(kind==='elite')return Math.round(previous*1.78);
 return Math.max(Math.round(previous*1.32),Math.round(310*(1+time/595)*(eliteFactor??factor)));
}
