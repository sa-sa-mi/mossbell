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
export function storyIntro(hasSave,replace=false,details='',hasData=hasSave){
 if(replace)return shell('NEW JOURNEY','新しいストーリーを始める？','今のストーリーのセーブだけが置き換わります。15分ランの記録は残ります。','',button('やめる','storyintro')+button('新しく始める','storynew','',true));
 return shell('STORY MODE','宵鐘の森の旅','時間制限なし。木刀一本で森を発ち、各地で鳴る鐘の源を追う。',section('森では何をする？',[
  row('キャンプを拠点にする','敵を狩り、木や石を攻撃して素材を集める。金床で装備を作り、森の東へ進む。'),
  row('見つけた寄り道を楽しむ','商人を救出したり、青く光る強敵を探したり。森の奥にはスキルにつながる本もある。'),
  row('好きなところで中断','手帳の退出ボタンから、今いる場所ごとセーブ。15分ランとは別のデータです。')
 ].join(''))+(details?'<p class="story-sub">'+s(details)+'</p>':''),button('タイトルへ','home')+(hasData?button('新しく始める','storyreplace')+(hasSave?button('続きから','storycontinue','',true):''):button('旅を始める','storynew','',true))+button('旅の手引き','storyhelp')+button('セーブ管理','storysaveoptions'));
}
function materialName(E,k){const m=E.MATERIALS[k];return typeof m==='string'?m:m?.name||m?.label||m?.[0]||k;}
const materialPalette={wood:'#dcb180',stone:'#bcc8cf',hide:'#d69878',fang:'#f1dbb2',spore:'#abd699',ore:'#99b5c2',gem:'#94bce8',crystal:'#99e2ec',respec:'#edbad8',gateSeal:'#e0c583',forestSeal:'#baaddd'};
function materialIcon(E,k){const m=E.MATERIALS[k]??{};return '<i class="story-item-icon" aria-hidden="true" style="--slot-ink:'+(materialPalette[k]||m.color||'#c6cbc7')+'">'+s(m.icon||'◇')+'</i>';}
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
 return cells('story-material-grid',icons+(cap?'<span class="story-tile-empty" aria-hidden="true"></span>'.repeat(Math.max(0,cap-n)):n?'':'<p class="story-empty">預けた素材はありません。</p>'),'data-scroll="material-'+side+'"');
}
function materialDetail(E,eco,selection,withActions=false){
 const [side,k]=selection.split(':'),m=Object.hasOwn(E.MATERIALS,k)?E.MATERIALS[k]:null;
 const n=(side==='stash'?eco.stash:eco.pack)[k]??0;
 if(!m||!n)return '<aside class="story-inspector story-material-detail"><span class="story-empty">素材を選ぶと、説明と所持数を確認できます。</span></aside>';
 const actions=withActions&&side==='stash'?'<div class="story-inspector-actions">'+button('1個取る','storywithdraw',k)+button('最大'+Math.min(n,E.STACK_SIZE)+'個取る','storywithdrawstack',k,true)+'</div>':'';
 return '<aside class="story-inspector story-material-detail"><div>'+materialIcon(E,k)+'<b>'+s(m.name)+' ×'+n+'</b><p>'+s(m.description)+'</p></div>'+actions+'</aside>';
}
export function storyPouch(g,E,selected=''){
 const e=E.initEconomy(g),cap=E.materialCapacity?.(g)??E.MATERIAL_CAP;
 return '<div class="story-pouch"><div class="story-pouch-heading"><b>素材ポーチ '+E.materialSlots(e.pack)+' / '+cap+'枠</b><small>同じ素材は'+E.STACK_SIZE+'個まで1枠</small>'+(E.isInCamp(g)?button('キャンプの設備','storytab','camp'):'')+'</div>'+materialTiles(E,e.pack,'pack',selected,cap)+materialDetail(E,e,selected)+'</div>';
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
 if(r.kind==='weapon')return '適正 '+C.STAT[C.WEAPONS[r.key][2]]+' ・ '+(C.ELEMENTS[C.weaponElement(r.key)]?.name??'無属性')+' ・ '+r.description;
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
 return shell('STORY MODE','旅の手引き','時間制限なし。拠点で装備を整え、フィールドの奥へ進むモードです。',[
  section('操作',row('移動・通常攻撃・回避','PCはWASD、マウスで狙って左クリック、Spaceで回避。スマホは横持ちで左側をドラッグして移動。右側の剣で近い敵を狙い、回避ボタンでかわします。攻撃を長押しすると連続で攻撃します。')+
   row('スキルと「調べる」','覚えて装備した技はQ/E（スマホはⅠ/Ⅱ）、種族固有はR（固有）。対象のそばに立ってF（調べる）。木や岩は通常攻撃で採取できます。')),
  section('はじめての装備',row('素材を集める','敵を倒して牙や皮、木や岩を攻撃して木材や石材。フィールド右上の「素材」は使っているポーチ枠です。')+
   row('金床とステータス','拠点の金床で武器・防具を作り、手帳の「装備・ステータス」で装着します。レベルが上がったら＋1／＋3で能力を振り、武器の適正かVITを伸ばしましょう。')+
   row('弱点で装備を選ぶ','地図のボス欄に弱点を表示。属性武器のほか、敵の属性に耐性のある防具も役立ちます。武器ごとの得意能力は手帳ですぐ確認できます。')),
  section('次の地域へ',row('フィールドボスと出口','門番を倒すと関門、フィールドボスを倒すと次の地域への出口が開きます。倒したらその場の宝箱を調べましょう。')+
   row('戻る・中断する','Mか地図から拠点へワープ。ボス戦中はワープできませんが、手帳からセーブしてタイトルへ戻れます。訪問済みの地域へは「旅の地図」から。')+
   row('倒されても大丈夫','装備・素材・経験値はそのまま。ワープ地点に戻り、戦う準備を見直せます。')),
  section('寄り道とビルド',row('遺物とスキル','各地の青く光る強敵から魔力結晶を手に入れ、金床で遺物を選んで作れます。森で魔導書を見つけたら、書見台でスキルポイントを使って技を覚えましょう。')+
   row('別の装備を試す','キャンプでは装備・能力・技をビルドプリセットに保存できます。新しく振り直したいときは金床で星ほどきの薬を調合。ボスとの再戦には、対応する呼び鈴を手荷物に入れて跡地へ。'))
 ].join(''),button('戻る','storyhelpback','',true));
}
export function storyView(g,which,E,C,S,feedback='',returnTo='play',rematch='',ui={}){
 const econ=E.initEconomy(g),back=button('閉じる','storystop',returnTo,true),flags=g.story.flags;
 const field=S.campaignInfo?.(g),hard=g.story.campaign?.mode==='hard';
 if(which==='temple'){
  const jobs=E.storyJobs?.(g)??[];
  const body=jobs.map(j=>{const id=j.id??j.key,job=C.JOBS[id];return row(j.name??job?.[0]??id,j.description??C.PERKS[id],button(j.chosen?'転職済み':'この職を選ぶ','storyjob',id,false,!j.available));}).join('');
  return shell('SHRINE','風見の転職祭壇',g.p.lv<30?'Lv30で転職できます。あと '+(30-g.p.lv)+' レベル。':g.p.job?'現在の職業は変更できません。星ほどきの薬で振り直すと再選択できます。':'職業を選ぶと固有効果が働きます。スキルは手帳で付け替えられます。',section('職業',body||row('ここにまた来よう','条件を満たすと転職の候補が表示されます。')),back,feedback);
 }

 if(which==='camp'){
  return shell(labels.camp[0],field?.id&&field.id!=='forest'?(field.campName??field.camp??field.name+'の拠点'):labels.camp[1],'ここはセーフゾーン。装備を作ったり、素材を預けたりできます。',
   section('キャンプの設備',row('金床','素材から装備やアイテムを作る。',button('金床を使う','storytab','forge'))+row('スタッシュ','持ち帰った素材をまとめて預ける。',button('スタッシュを開く','storytab','stash'))+
    row('行商人',(econ.unlocks.caravan||flags.caravan)?'銀貨で装備を買う。':'森の中腹でキャラバンを助けると開店。',(econ.unlocks.caravan||flags.caravan)?button('店を開く','storytab','shop'):'')+
    row('書見台',(econ.unlocks.book||flags.book)?'スキルポイントを使って技を覚える。':'森の魔導書を手に入れると解放。',(econ.unlocks.book||flags.book)?button('本を読む','storytab','lectern'):'')+
    row('ビルドプリセット','装備・ステータス・スキル・遺物をまとめて保存。',button('プリセット','storytab','builds')))+
   ((hard||S.canStartStoryHard?.(g))?section('クリア後の旅',hard?row('ノーマルに戻る','ハードの進行はそのまま残ります。',button('ノーマルへ','storyhardask','normal')):row('ハードモード','成長・装備は引き継ぎ、強くなった敵が待つ別の森へ。',button('ハードへ','storyhardask','hard'))):''),back,feedback);
 }
 if(which==='stash'){
  const picked=ui.material||'',carry=E.materialSlots(econ.pack),cap=E.materialCapacity?.(g)??E.MATERIAL_CAP;
  const stored=econ.reserveGear??[],gearTab=!!ui.stashGear;
  const tabs='<div class="stash-modes" role="group" aria-label="スタッシュの種類">'+[['mat','素材'],['gear','預かり装備 '+stored.length]].map(([id,label])=>'<button type="button" class="btn quiet" aria-pressed="'+(gearTab===(id==='gear'))+'" data-act="storystashmode" data-v="'+id+'">'+label+'</button>').join('')+'</div>';
  const materials='<div class="story-stash-grids"><section><div class="story-stash-heading"><h3>手荷物 '+carry+' / '+cap+'</h3>'+button('全部預ける','storydeposit','',true,carry===0)+'</div>'+materialTiles(E,econ.pack,'pack',picked,cap)+'</section>'+
   '<section><div class="story-stash-heading"><h3>スタッシュ</h3></div>'+materialTiles(E,econ.stash,'stash',picked)+'</section></div>'+materialDetail(E,econ,picked,true);
  const gear=section('預かり装備',stored.map((o,i)=>row(o.item.name??C.WEAPONS[o.item.k]?.[0]??C.ARMOR[o.item.k]?.[0],
   (o.kind==='weapon'?'武器':'防具')+' ・ 装備Lv '+(o.item.level??1)+(o.item.favorite?' ・ ★':''),button('受け取る','storytakegear',i))).join('')||row('空き','手帳の装備画面から、使っていない装備を預けられます。'));
  return shell(...labels.stash,'金床はスタッシュの中の素材も使えます。',tabs+(gearTab?gear:materials),returnToCamp(g,E)+back,feedback);
 }
 if(which==='forge'){
  const group=categories.some(c=>c[0]===ui.forgeGroup)?ui.forgeGroup:'weapon';
  const catalog=(E.storyRecipeEntries?.(g)??Object.entries(E.RECIPES)).filter(([,r])=>recipeGroup(r)===group);
  const local=field?.id&&field.id!=='forest'?catalog.filter(([,r])=>r.field===field.id):[];
  const match=ui.forgeAll||!local.length?catalog:local;
  const recipes=ui.forgeAll?match:match.slice().sort((a,b)=>Number(!!b[1].hard)-Number(!!a[1].hard));
  const [id,r]=recipes.find(([k])=>k===ui.recipe)??recipes[0]??[];
  const filter=local.length?button(ui.forgeAll?'全地域のレシピ ▾':'この地域のレシピ ▾','storyrecipefilter','',false):'';
  const tags=categories.map(([key,name])=>'<button type="button" class="btn story-category" data-act="storyforgegroup" data-v="'+key+'" aria-pressed="'+(group===key)+'">'+name+'</button>').join('');
  const grid=recipes.map(([key,recipe])=>{
   const state=E.recipeStatus(g,key);
   return tile({label:recipe.name,meta:state.ok?'作成可':recipe.level?'装備Lv '+recipe.level:'',icon:recipeIcon(recipe,E,C,ui.iconFor),act:'storyrecipe',value:key,pressed:key===id,locked:!state.ok});
  }).join('');
  if(!r)return shell(...labels.forge,'手荷物とスタッシュの素材を使います。','<div class="story-category-bar">'+tags+'</div><p class="story-empty">この分類のレシピはまだありません。</p>',returnToCamp(g,E)+back,feedback);
  const info=E.recipeStatus(g,id);
  const ingredients=Object.entries(r.ingredients).map(([k,need])=>{
   const owned=E.materialCount(g,k);
   return '<span class="story-need'+(owned<need?' missing':'')+'">'+materialIcon(E,k)+'<span>'+s(materialName(E,k))+' <b>'+owned+' / '+need+'</b></span></span>';
  }).join('');
  return shell(...labels.forge,'手荷物とスタッシュの素材を使います。',
   '<div class="story-forge-filters"><div class="story-category-bar" role="group" aria-label="レシピの種類">'+tags+'</div>'+filter+'</div>'+
   '<div class="story-forge-layout">'+cells('story-recipe-grid',grid,'data-scroll="forge-'+group+'" aria-label="レシピ一覧"')+
   '<aside class="story-inspector story-recipe-detail" aria-label="選択中のレシピ"><div class="story-recipe-copy" tabindex="0" role="region" aria-label="レシピの詳細" data-scroll="recipe-'+s(id)+'"><div class="story-recipe-title">'+recipeIcon(r,E,C,ui.iconFor)+'<div><b>'+s(r.name)+'</b>'+(r.level?'<small>装備Lv '+r.level+'</small>':'')+'</div></div><div class="story-ingredients" aria-label="所持数 / 必要数">'+ingredients+'</div><p>'+s(recipeEffect(r,C))+'</p></div><div class="story-recipe-action">'+button('クラフト','storycraft',id,true,!info.ok)+'<small>'+s(info.message)+'</small></div></aside></div>',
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
  const item=E.forCampaignSeal?.(field?.id??'forest',rematch)??(rematch==='gate'?'gateSeal':'forestSeal'),n=econ.pack[item]??0;
  return shell('REMATCH','ボスに再挑戦','金床で作った召喚アイテムを1個使います。スタッシュにある分は持ち出してから。',section('必要アイテム',row(materialName(E,item),'手荷物 '+n+'個',button('召喚する','storyresummon',rematch,true,n<1))),back,feedback);
 }
 if(which==='builds'){
  const presetRows=Array.from({length:E.PRESET_CAP},(_,i)=>i).map(i=>{const p=econ.presets?.[i];return row(p?.name||'プリセット '+(i+1),p?'登録済み':'未登録',button(p?'上書き':'登録','storypresetsave',i)+ (p?button('切り替える','storypresetload',i,true):''));}).join('');
  return shell(...labels.builds,'登録済みのビルドはキャンプでいつでも切り替えられます。',section('ビルド',presetRows)+section('振り直し',row('リセットポーション','手持ちの装備は失わず、ステータスなどを組み直せます。',button('振り直す','storyrespecask'))),back,feedback);
 }
 return shell('STORY MODE','探索',S.storyObjective(g),'',back,feedback);
}
export function storySavePanel(current,candidate,feedback=''){
 const info=x=>x?x.field+' ・ Lv '+x.level+(x.hard?' ・ ハード':''):'保存なし';
 const input='<label class="story-save-file">ストーリーのファイルを選ぶ<input id="storySaveFile" type="file" accept=".json,application/json"></label>';
 const body=section('このブラウザのストーリー',row(info(current),'15分ランと殿堂には影響しません。',button('セーブを書き出す','storyexport','',false,!current)))+
  section('別の端末や控えから復元',row(candidate?info(candidate):'ファイルから復元',candidate?'確認すると、このブラウザのストーリーを置き換えます。':'ファイルを選ぶだけでは、今のセーブは変わりません。',
   candidate?button('このセーブに置き換える','storyrestore','',true)+button('取り消す','storyrestorecancel'):''))+
  (candidate?'':input);
 return shell('STORY / SAVE','ストーリーのセーブ管理','データはこの端末とファイルだけに保存されます。',body,button('戻る','storyintro','',true),feedback);
}
export function storyDifficultyPanel(to,back='play',error='',visitedHard=false){
 const hard=to==='hard';
 return shell('STORY / DIFFICULTY',hard?'ハードモードへ':'ノーマルへ戻る',
  hard?(visitedHard?'ハードで最後にいた地域の拠点に戻ります。':'敵はLv65相当から。今の装備とキャラクターで、もう一度森から旅を始めます。'):'ノーマルで最後にいた地域の拠点に戻ります。',
  section('セーブについて',row('キャラクターは共通','レベル・装備・素材・所持金を引き継ぎます。')+
   row('探索の進行は別','訪れた地域やボスの進行は難易度ごとに保存。拠点に戻ると切り替えられます。')),
  button('やめる','storytab','camp')+button(hard?(visitedHard?'ハードの続きへ':'ハードで出発'):'ノーマルに戻る','storydifficulty',to,true),error);
}
export function forestEnd(g,S,clear={}){
 const field=S.campaignInfo?.(g)??{id:'forest',name:'宵鐘の森',index:0},final=!!clear.campaignFinal||!!g.story.campaign?.completed&&field.id==='abyss';
 const fields=S.campaignFields?.(g)??[],next=fields[field.index+1];
 const route=next?'東の出口から「'+next.name+'」へ進めます。':'気になる場所には旅の地図から戻れます。';
 if(final){
  return shell('STORY CLEAR','最後の鐘が止んだ','深淵に朝が差す。旅人は木刀一本で出たキャンプへ、ともに鳴り止んだ鐘の報せを持ち帰った。',
   section('旅の記録',row('深淵の主を撃破','Lv '+g.p.lv+' ・ '+g.kills+'体撃破')+row('旅は続けられます','足元の宝箱を開け、見逃した寄り道や再戦へ。'+(g.story.campaign?.mode!=='hard'&&typeof S.setStoryDifficulty==='function'?'拠点ではハードモードに挑戦できます。':''))),
   button('探索を続ける','resume','',true)+button('セーブしてタイトル','storysavequit'));
 }
 return shell('CHAPTER '+(field.index+1)+' CLEAR',field.id==='forest'?'森の奥に光が戻った':field.name+'を踏破',
  'フィールドボスを倒しました。まず足元の宝箱を調べましょう。',
  section('旅の続き',row(next?'次の目的地：'+next.name:'旅の記録',route)+row('旅人 Lv '+g.p.lv,'拠点に戻って装備を整え、訪れた地域も再探索できます。')),
  button('フィールドに戻る','resume','',true)+button('セーブしてタイトル','storysavequit'));
}
const roadLetters={
 plains:['鐘は風上から聞こえる','森の木々が切れ、草の海に風が走る。立ち止まる獣より、群れの足音に気をつけよう。'],
 cave:['水音の向こうに鐘がある','足音が石の壁に返る。暗がりでは、床に走る波紋が先に敵の技を知らせてくれる。'],
 graveyard:['祈りの灯がひとつ残る','墓守の灯はまだ消えていない。呪いを連れた影を払い、夜明けをここまで運ぼう。'],
 mountain:['風が途切れたら雷に注意','雷の合間に古い祭壇が見える。強くなった旅人には、新しい職業の道が開く。'],
 snow:['白い道には足跡だけが残る','吹雪で景色が消えても、隠れ家の灯は見える。氷を操る相手には炎の武器が頼りになる。'],
 volcano:['赤い地面はすぐに離れる','火山が深く息を吐く。火をかいくぐり、鐘の熱を鎮めよう。'],
 temple:['鐘を築いた者たちの遺跡','壊れた柱に各地の紋章が残る。ここを越えれば、その響きを生む深淵まであと少し。'],
 abyss:['響きの始まりへ','ここまでに集めた技も装備も、すべて持っていける。最後の鐘が鳴った場所を探そう。'],
};
export function storyArrival(g,S,C){
 const f=S.campaignInfo(g),e=C.ELEMENTS[f.element],copy=roadLetters[f.id]??['新しい道','次の鐘がある場所を地図で確かめよう。'];
 return shell(f.id==='abyss'?'FINALE':'CHAPTER '+(f.index+1),f.name,copy[0],
  section('この地域について',row('旅の目印',f.stageHint??f.hint??copy[1])+row('主な属性',e?.name??'無属性')+row('旅人の記録',copy[1])),
  button('探索を始める','resume','',true));
}
