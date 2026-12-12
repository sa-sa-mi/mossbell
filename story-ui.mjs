const s=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const button=(label,act,value='',primary=false,disabled=false)=>'<button type="button" class="btn '+(primary?'primary':'quiet')+'" data-act="'+act+'" data-v="'+s(value)+'"'+(disabled?' disabled':'')+'>'+s(label)+'</button>';
const row=(title,detail='',actions='')=>'<div class="listrow"><div class="story-info"><b>'+s(title)+'</b>'+(detail?'<small>'+s(detail)+'</small>':'')+'</div>'+(actions?'<div class="story-row-actions">'+actions+'</div>':'')+'</div>';
const section=(title,rows)=>'<section><h3>'+s(title)+'</h3><div class="rows story-card-grid">'+rows+'</div></section>';
function shell(code,title,sub,content,actions='',message=''){
 return '<div class="panel story-panel"><header><div><div class="eyebrow">'+s(code)+'</div><h2>'+s(title)+'</h2></div><div class="story-top-actions">'+actions+'</div></header>'+(sub?'<p class="story-sub">'+s(sub)+'</p>':'')+'<div class="story-scroll" data-scroll="story-pane">'+content+'</div><p class="story-feedback" role="status">'+s(message)+'</p></div>';
}
const labels={
 camp:['CAMP','森のキャンプ'],forge:['ANVIL','金床'],stash:['STASH','スタッシュ'],shop:['CARAVAN','行商人'],lectern:['LECTERN','書見台'],
 builds:['BUILDS','ビルドプリセット']
};
export function storyIntro(hasSave,replace=false,details=''){
 if(replace)return shell('NEW JOURNEY','新しいストーリーを始める？','今のストーリーのセーブだけが置き換わります。15分ランの記録は残ります。','',button('やめる','storyintro')+button('新しく始める','storynew','',true));
 return shell('STORY MODE','第一章　宵鐘の森','時間制限なし。木刀一本から始め、森の奥にいるフィールドボスを目指す。',section('森では何をする？',[
  row('キャンプを拠点にする','敵を狩り、木や石を攻撃して素材を集める。金床で装備を作り、森の東へ進む。'),
  row('見つけた寄り道を楽しむ','商人を救出したり、青く光る強敵を探したり。森の奥にはスキルにつながる本もある。'),
  row('好きなところで中断','手帳の退出ボタンから、今いる場所ごとセーブ。15分ランとは別のデータです。')
 ].join(''))+(details?'<p class="story-sub">'+s(details)+'</p>':''),button('タイトルへ','home')+(hasSave?button('新しく始める','storyreplace')+button('続きから','storycontinue','',true):button('旅を始める','storynew','',true)));
}
function materialName(E,k){const m=E.MATERIALS[k];return typeof m==='string'?m:m?.name||m?.label||m?.[0]||k;}
const materialPalette={wood:'#dcb180',stone:'#bcc8cf',hide:'#d69878',fang:'#f1dbb2',spore:'#abd699',ore:'#99b5c2',gem:'#94bce8',crystal:'#99e2ec',respec:'#edbad8',gateSeal:'#e0c583',forestSeal:'#baaddd'};
function materialIcon(E,k){const m=E.MATERIALS[k];return '<i class="story-item-icon" aria-hidden="true" style="--slot-ink:'+materialPalette[k]+'">'+s(m.icon)+'</i>';}
function tile({label,meta='',icon='',act='',value='',pressed=false,locked=false,count=null}){
 const detail=(count!==null?' ×'+count:'')+(meta?' ・ '+meta:'');
 const body=icon+'<b>'+s(label)+'</b>'+(count!==null?'<span class="story-tile-count">'+count+'</span>':'')+(meta?'<small>'+s(meta)+'</small>':'');
 return '<button type="button" class="story-tile'+(locked?' is-locked':'')+'" aria-label="'+s(label+detail)+'" title="'+s(label+detail)+'" aria-pressed="'+pressed+'" data-act="'+act+'" data-v="'+s(value)+'">'+body+'</button>';
}
function cells(cls,html,extra=''){return '<div class="story-tiles '+cls+'" '+extra+'>'+html+'</div>';}
function materialTiles(E,items,side,selected='',cap=0){
 let n=0;
 const icons=Object.keys(E.MATERIALS).flatMap(k=>{
  const total=items[k]??0;if(!total)return [];
  const stacks=cap?Array.from({length:Math.ceil(total/E.STACK_SIZE)},(_,i)=>Math.min(E.STACK_SIZE,total-i*E.STACK_SIZE)):[total];
  n+=stacks.length;
  return stacks.map((count,i)=>{const value=side+':'+k+(cap?':'+i:'');return tile({label:materialName(E,k),count,icon:materialIcon(E,k),act:'storymatinspect',value,pressed:selected===value});});
 }).join('');
 return cells('story-material-grid',icons+(cap?'<span class="story-tile-empty" aria-hidden="true"></span>'.repeat(Math.max(0,cap-n)):n?'':'<p class="story-empty">預けた素材はありません。</p>'));
}
function materialDetail(E,eco,selection,withActions=false){
 const [side,k]=selection.split(':'),m=Object.hasOwn(E.MATERIALS,k)?E.MATERIALS[k]:null;
 const n=(side==='stash'?eco.stash:eco.pack)[k]??0;
 if(!m||!n)return '<aside class="story-inspector story-material-detail"><span class="story-empty">素材を選ぶと、説明と所持数を確認できます。</span></aside>';
 const actions=withActions&&side==='stash'?'<div class="story-inspector-actions">'+button('1個取る','storywithdraw',k)+button('最大'+Math.min(n,E.STACK_SIZE)+'個取る','storywithdrawstack',k,true)+'</div>':'';
 return '<aside class="story-inspector story-material-detail"><div>'+materialIcon(E,k)+'<b>'+s(m.name)+' ×'+n+'</b><p>'+s(m.description)+'</p></div>'+actions+'</aside>';
}
export function storyPouch(g,E,selected=''){
 const e=E.initEconomy(g);
 return '<div class="story-pouch"><div class="story-pouch-heading"><b>素材ポーチ '+E.materialSlots(e.pack)+' / '+E.MATERIAL_CAP+'枠</b><small>同じ素材は'+E.STACK_SIZE+'個まで1枠</small>'+(E.isInCamp(g)?button('キャンプの設備','storytab','camp'):'')+'</div>'+materialTiles(E,e.pack,'pack',selected,E.MATERIAL_CAP)+materialDetail(E,e,selected)+'</div>';
}
const categories=[['weapon','武器'],['armor','防具'],['relic','遺物'],['supply','消耗品・再戦']];
function recipeGroup(r){return ['weapon','armor','relic'].includes(r.kind)?r.kind:'supply';}
function recipeIcon(r,E,C,iconFor){
 const key=r.kind==='armor'?C.ARMOR[r.key]?.[1]:r.key;
 if((r.kind==='weapon'||r.kind==='armor')&&iconFor)return iconFor(key);
 if(r.kind==='relic')return '<i class="story-item-icon" aria-hidden="true" style="--slot-ink:#dbbfef">'+s(C.RELICS[r.key]?.[2]||'✧')+'</i>';
 return materialIcon(E,key);
}
function recipeEffect(r,C){
 if(r.kind==='weapon')return '適正 '+C.STAT[C.WEAPONS[r.key][2]]+' ・ '+r.description;
 if(r.kind!=='armor')return r.description;
 const armor=C.ARMOR[r.key],m=C.armorMods({k:r.key,t:Math.max(1,Math.ceil(r.level/5))});
 const percent=n=>Math.round(n*100)+'%';
 const stats=m.stats.flatMap((n,i)=>n?[C.STAT[i]+' +'+n]:[]);
 if(m.def)stats.push('防御 +'+m.def);
 if(m.xp)stats.push('経験値 +'+percent(m.xp));
 if(m.haste)stats.push('攻撃速度 +'+percent(m.haste));
 for(const [element,n] of Object.entries(m.res))if(n)stats.push((C.ELEMENTS[element]?.label||C.ELEMENTS[element]?.name||element)+'耐性 '+(n>0?'+':'')+percent(n));
 return [C.ARMOR_SLOTS[armor[1]],...stats].join(' ・ ');
}
function returnToCamp(g,E){
 return E.isInCamp(g)?button('設備一覧','storytab','camp'):'';
}
export function storyHelp(){
 return shell('STORY MODE','森の歩き方','時計ではなく、キャンプから東に進むほど敵が強くなる。',[
  section('操作',row('移動と戦闘','PCはWASD・左クリック・Space。スマホは横持ちで左スティック・攻撃・回避をタップ。Q/E/Rのスキル操作は15分ランと同じ。')+row('フィールドを調べる','PCはF。スマホは右下の「調べる」。木や石に通常攻撃を当てると採取できる。')),
  section('成長',row('装備を作る','キャンプへ持ち帰った素材を金床でクラフト。スタッシュに入れた素材も使える。装備レベルが自分より高い品は、必要レベルまで保管。')+row('危なくなったら戻る','Mか小地図を開いてキャンプへワープ。ボス戦を離れると再戦になる。倒れても持ち物や経験値は失わない。')+row('途中でセーブ','手帳の退出ボタンはセーブしてタイトルに戻る。途中まで削ったボスのHPも保存する。'))
 ].join(''),button('戻る','storyhelpback','',true));
}
export function storyView(g,which,E,C,S,feedback='',returnTo='play',rematch='',ui={}){
 const econ=E.initEconomy(g),back=button('閉じる','storystop',returnTo,true),flags=g.story.flags;
 if(which==='camp'){
  return shell(...labels.camp,'ここはセーフゾーン。装備を作ったり、素材を預けたりできます。',
   section('キャンプの設備',row('金床','素材から装備やアイテムを作る。',button('金床を使う','storytab','forge'))+row('スタッシュ','持ち帰った素材をまとめて預ける。',button('スタッシュを開く','storytab','stash'))+
    row('行商人',flags.caravan?'銀貨で装備を買う。':'森の中腹で襲われているキャラバンを助けると開店。',flags.caravan?button('店を開く','storytab','shop'):'')+
    row('書見台',flags.book?'スキルポイントを使って技を覚える。':'本を見つけ、守っている敵を倒せば利用できる。',flags.book?button('本を読む','storytab','lectern'):'')+
    row('ビルドプリセット','装備・ステータス・スキル・遺物をまとめて保存。',button('プリセット','storytab','builds'))),back,feedback);
 }
 if(which==='stash'){
  const picked=ui.material||'',carry=E.materialSlots(econ.pack);
  return shell(...labels.stash,'金床はスタッシュの中の素材も使えます。',
   '<div class="story-stash-grids"><section><div class="story-stash-heading"><h3>手荷物 '+carry+' / '+E.MATERIAL_CAP+'</h3>'+button('全部預ける','storydeposit','',true,carry===0)+'</div>'+materialTiles(E,econ.pack,'pack',picked,E.MATERIAL_CAP)+'</section>'+
   '<section><div class="story-stash-heading"><h3>スタッシュ</h3></div>'+materialTiles(E,econ.stash,'stash',picked)+'</section></div>'+
   materialDetail(E,econ,picked,true)+
   (econ.reserveGear?.length?section('預かり装備',econ.reserveGear.map((o,i)=>row(o.item.name??C.WEAPONS[o.item.k]?.[0]??C.ARMOR[o.item.k]?.[0],'ボス報酬',button('受け取る','storytakegear',i))).join('')):''),returnToCamp(g,E)+back,feedback);
 }
 if(which==='forge'){
  const group=categories.some(c=>c[0]===ui.forgeGroup)?ui.forgeGroup:'weapon';
  const recipes=Object.entries(E.RECIPES).filter(([,r])=>recipeGroup(r)===group);
  const [id,r]=recipes.find(([k])=>k===ui.recipe)??recipes[0];
  const tags=categories.map(([key,name])=>'<button type="button" class="btn story-category" data-act="storyforgegroup" data-v="'+key+'" aria-pressed="'+(group===key)+'">'+name+'</button>').join('');
  const grid=recipes.map(([key,recipe])=>{
   const state=E.recipeStatus(g,key);
   return tile({label:recipe.name,meta:state.ok?'作成可':recipe.level?'装備Lv '+recipe.level:'',icon:recipeIcon(recipe,E,C,ui.iconFor),act:'storyrecipe',value:key,pressed:key===id,locked:!state.ok});
  }).join('');
  const info=E.recipeStatus(g,id);
  const ingredients=Object.entries(r.ingredients).map(([k,need])=>{
   const owned=E.materialCount(g,k);
   return '<span class="story-need'+(owned<need?' missing':'')+'">'+materialIcon(E,k)+'<span>'+s(materialName(E,k))+' <b>'+owned+' / '+need+'</b></span></span>';
  }).join('');
  return shell(...labels.forge,'手荷物とスタッシュの素材を使います。',
   '<div class="story-category-bar" role="group" aria-label="レシピの種類">'+tags+'</div>'+
   '<div class="story-forge-layout">'+cells('story-recipe-grid',grid,'data-scroll="forge-'+group+'" aria-label="レシピ一覧"')+
   '<aside class="story-inspector story-recipe-detail" aria-label="選択中のレシピ"><div class="story-recipe-title">'+recipeIcon(r,E,C,ui.iconFor)+'<div><b>'+s(r.name)+'</b>'+(r.level?'<small>装備Lv '+r.level+'</small>':'')+'</div></div><p>'+s(recipeEffect(r,C))+'</p><div class="story-ingredients" aria-label="所持数 / 必要数">'+ingredients+'</div><div class="story-recipe-action">'+button('クラフト','storycraft',id,true,!info.ok)+'<small>'+s(info.message)+'</small></div></aside></div>',
   returnToCamp(g,E)+back,feedback);
 }
 if(which==='shop'){
  const stock=E.storyStock(g);
  const entries=stock.map(q=>{const o=q.item, name=q.name||o&&(C.WEAPONS[o.k]?.[0]||C.ARMOR[o.k]?.[0])||q.id;return row(name,[(q.level?'装備Lv '+q.level:''),q.description].filter(Boolean).join(' ・ '),button(q.sold?'売り切れ':'銀貨 '+q.cost,'storybuy',q.id,false,q.sold||g.p.gold<q.cost));}).join('');
  return shell(...labels.shop,'銀貨 '+g.p.gold+'。フィールドボスを倒すと品揃えが変わる。',section('品揃え',entries||row('今は買える品がありません。')),back,feedback);
 }
 if(which==='lectern'){
  const learned=new Set(g.p.known);
  const offers=E.STORY_SKILLS;
  return shell(...labels.lectern,'スキルポイント '+econ.skillPoints+'。装備・ステータスのSPとは別です。',
   section('スキルを習得',offers.map(o=>row(o.name,o.description,learned.has(o.key)?'<span class="tag">習得済み</span>':button('覚える ・ '+o.cost+'pt','storylearn',o.key,false,econ.skillPoints<o.cost))).join('')),back,feedback);
 }
 if(which==='rematch'){
  const item=rematch==='gate'?'gateSeal':'forestSeal',n=econ.pack[item]??0;
  return shell('REMATCH','ボスに再挑戦','金床で作った召喚アイテムを1個使います。スタッシュにある分は持ち出してから。',section('必要アイテム',row(materialName(E,item),'手荷物 '+n+'個',button('召喚する','storyresummon',rematch,true,n<1))),back,feedback);
 }
 if(which==='builds'){
  const presetRows=Array.from({length:E.PRESET_CAP},(_,i)=>i).map(i=>{const p=econ.presets?.[i];return row(p?.name||'プリセット '+(i+1),p?'登録済み':'未登録',button(p?'上書き':'登録','storypresetsave',i)+ (p?button('切り替える','storypresetload',i,true):''));}).join('');
  return shell(...labels.builds,'登録済みのビルドはキャンプでいつでも切り替えられます。',section('ビルド',presetRows)+section('振り直し',row('リセットポーション','手持ちの装備は失わず、ステータスなどを組み直せます。',button('振り直す','storyrespecask'))),back,feedback);
 }
 return shell('STORY MODE','森の探索',S.storyObjective(g),'',back,feedback);
}
export function forestEnd(g){
 return shell('CHAPTER I CLEAR','森の奥に光が戻った','第一章「宵鐘の森」クリア。今回のストーリー試遊はここまで。',section('旅の記録',row('フィールドボス撃破','Lv '+g.p.lv+' ・ '+g.kills+'体撃破。続きのフィールドはまだ実装していません。')+row('引き続き探索できます','見逃したキャラバンや青い強敵、書見台を探したり、装備を整えて再戦できます。')),button('森に戻る','resume','',true)+button('セーブしてタイトル','storysavequit'));
}
