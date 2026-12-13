import * as C from './core.mjs?v=30';
import {CAMPAIGN_FIELDS} from './campaign-world.mjs?v=23';
import {CAMPAIGN_BEASTS} from './campaign-beasts.mjs?v=23';

const campaignRegions=CAMPAIGN_FIELDS.filter(r=>CAMPAIGN_BEASTS[r.id]);
export const CODEX_REGIONS=campaignRegions.map(r=>r.id);
const shortRegions={plains:'草原',cave:'洞窟',graveyard:'墓地',mountain:'山岳',snow:'雪原',volcano:'火山',temple:'聖廟',abyss:'深淵'};

const sections={
 relics:{label:'遺物',note:'持っているだけで働く。エリートの宝箱から、ときどき見つかる。'},
 weapons:{label:'武器',note:'同じ武器でも装備Lv・レア度・装備効果によって性能は変わる。'},
 skills:{label:'スキル',note:'習得した技はセット不要。自動スキルは対象や発動条件を満たしたときに発動します。'},
 armor:{label:'防具',note:'表示は装備Lv 1の性能。耐性がマイナスの属性からは、受けるダメージが増える。'},
 mobs:{label:'雑魚敵',note:'敵の攻撃と対処の手がかり。色だけでなく、動きと予兆にも注目。'},
 elites:{label:'エリート',note:'毎分現れる強敵。倒すとレア宝箱、ときどき遺物が手に入る。'},
 bosses:{label:'ボス',note:'5分・10分・15分に鐘が鳴る。小地図の下で次のボスの弱点を確認できる。'},
 campaign:{label:'地域の敵',note:'ストーリーに登場する敵。行き先を選んで予習しよう。'}
};
const weaponTypes=['近接','物理遠距離','魔法遠距離'];
const esc=x=>String(x??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const badge=(s,color)=>'<span class="codex-chip"'+(color?' style="--chip:'+esc(color)+'"':'')+'>'+esc(s)+'</span>';
const elementBadge=(k,prefix='',suffix='')=>{const el=C.ELEMENTS[k];return el?badge(prefix+el.icon+' '+el.name+suffix,el.color):'';};
const glyph=(s,el)=>'<span aria-hidden="true" class="codex-glyph"'+(el?' style="--chip:'+esc(C.ELEMENTS[el]?.color||'')+'"':'')+'>'+esc(s)+'</span>';
const item=(name,icon,badges,body='',enemy=false)=>'<article class="codex-entry'+(enemy?' codex-enemy':'')+'"><div class="codex-emblem" aria-hidden="true">'+icon+'</div><div class="codex-data"><h4>'+esc(name)+'</h4><div class="codex-chips">'+badges.join('')+'</div>'+(body?'<p>'+esc(body)+'</p>':'')+'</div></article>';
const group=(title,cards)=>'<section class="codex-group"><h3>'+esc(title)+' <small>'+cards.length+'</small></h3><div class="codex-grid">'+cards.join('')+'</div></section>';
const pct=x=>(x>=0?'+':'−')+Math.round(Math.abs(x)*100)+'%';
const bellNames=['第一の鐘','第二の鐘','第三の鐘'];
const enemyGroups={
 mobs:['normal','森の群れ'],elites:['elite','精鋭の影'],bosses:['boss','鐘を守る者']
};

const portrait=k=>'<canvas class="enemy-portrait" width="144" height="120" data-enemy-portrait="'+esc(k)+'"></canvas>';
const enemyEntry=(k,e,tags=[])=>item(e.name,portrait(k),[
 ...tags,elementBadge(e.element||'neutral','攻撃 '),elementBadge(e.weak,'弱点 '),elementBadge(e.resist,'耐性 ')
],e.behavior,true);

function campaignIndex(id){
 const area=campaignRegions.find(r=>r.id===id)??campaignRegions[0];
 const nav='<nav class="codex-regions" aria-label="ストーリーの地域">'+campaignRegions.map(r=>
  '<button type="button" class="btn quiet" data-act="codexregion" data-v="'+esc(r.id)+'" aria-label="'+esc(r.name)+'" aria-pressed="'+(r.id===area.id)+'">'+esc(shortRegions[r.id]??r.name)+'</button>'
 ).join('')+'</nav>';
 const {mobs,gate,boss}=CAMPAIGN_BEASTS[area.id];
 const leaders=[gate&&enemyEntry(gate.id,gate,[badge('門番')]),boss&&enemyEntry(boss.id,boss,[badge('地域ボス')])].filter(Boolean);
 return {nav,list:'<div class="codex-area"><h3>'+esc(area.name)+'</h3><p>'+esc(area.subtitle)+'</p></div>'+
  group('雑魚敵',mobs.map(e=>enemyEntry(e.id,e)))+group('門番・ボス',leaders)};
}

function entries(kind,slotIcon){
 if(kind==='relics')return group('森の遺物',Object.entries(C.RELICS).map(([id,[name,,icon]])=>item(name,glyph(icon),[],C.relicDescription(id))));
 if(kind==='weapons')return weaponTypes.map((title,i)=>group(title,Object.entries(C.WEAPONS).filter(([,w])=>w[1]===i).map(([k,w])=>
  item(w[0],slotIcon(k),[badge('武器'),elementBadge(C.weaponElement(k)),badge('適正 '+C.STAT[w[2]]+'（'+['筋力','敏捷','知力','体力'][w[2]]+'）')],w[8])))).join('');
 if(kind==='skills')return [0,1].map(passive=>group(passive?'パッシブ':'自動スキル',Object.entries(C.SKILLS).filter(([,q])=>q[1]===passive).map(([k,q])=>item(q[0],glyph(q[5]??(passive?'◇':'✦')),[badge(passive?'常時':q[6]??'自動'),...(passive?[]:[badge(C.skillCooldown(k)+'秒')])],C.skillDescription(k))))).join('');
 if(kind==='armor')return Object.entries(C.ARMOR_SLOTS).map(([part,title])=>group(title,Object.entries(C.ARMOR).filter(([,a])=>a[1]===part).map(([k,a])=>{
  const m=C.armorMods({k,t:1}),tags=[badge('防具 ・ '+title),...m.stats.flatMap((v,i)=>v?[badge(C.STAT[i]+' +'+v)]:[])];
  if(m.def)tags.push(badge('防御 +'+m.def));
  if(m.xp)tags.push(badge('経験値 '+pct(m.xp)));
  if(m.haste)tags.push(badge('攻撃速度 '+pct(m.haste)));
  for(const [el,v] of Object.entries(m.res))if(v)tags.push(elementBadge(el,'耐性 ', ' '+pct(v)));
  return item(a[0],slotIcon(part),tags);
 }))).join('');
 const [rank,title]=enemyGroups[kind];
 const bestiary=Object.entries(C.ENEMY_GUIDE).filter(([,e])=>e.kind===rank);
 const enemy=([k,e])=>enemyEntry(k,e,e.plus?[badge('難易度 +'+e.plus+' から')]:[]);
 if(kind==='bosses'&&bestiary.every(([,e])=>e.bell>=1&&e.bell<=3))return bellNames.map((n,i)=>group(n,bestiary.filter(([,e])=>e.bell===i+1).map(enemy))).join('');
 return group(title,bestiary.map(enemy));
}

export function codexPanel(kind='relics',slotIcon=k=>glyph('◇'),campaignRegion='plains',showCampaign=true){
 if(!Object.hasOwn(sections,kind)||(!showCampaign&&kind==='campaign'))kind='relics';
 const campaign=kind==='campaign'?campaignIndex(campaignRegion):null;
 const tabs=Object.entries(sections).filter(([id])=>showCampaign||id!=='campaign').map(([id,{label}])=>'<button type="button" class="tab" data-act="codextab" data-v="'+id+'" aria-pressed="'+(kind===id)+'">'+label+'</button>').join('');
 return '<div class="panel codex-panel"><header class="codex-head"><div><div class="eyebrow">FOREST ARCHIVE</div><h2>森の図鑑</h2></div><button type="button" class="btn quiet codex-home" data-act="home">タイトルへ</button></header>'+
  '<nav class="tabrow codex-tabs" aria-label="図鑑の分類">'+tabs+'</nav>'+(campaign?.nav??'')+
  '<p class="codex-intro">'+sections[kind].note+'</p><div class="codex-scroll" role="region" tabindex="0" aria-label="'+sections[kind].label+'の一覧">'+(campaign?.list??entries(kind,slotIcon))+'</div></div>';
}
