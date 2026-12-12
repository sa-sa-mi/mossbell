const s=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const button=(label,act,value='',primary=false,disabled=false)=>'<button type="button" class="btn '+(primary?'primary':'quiet')+'" data-act="'+act+'" data-v="'+s(value)+'"'+(disabled?' disabled':'')+'>'+s(label)+'</button>';
const row=(title,detail='',actions='')=>'<div class="listrow"><div class="story-info"><b>'+s(title)+'</b>'+(detail?'<small>'+s(detail)+'</small>':'')+'</div>'+(actions?'<div class="story-row-actions">'+actions+'</div>':'')+'</div>';
const section=(title,rows)=>'<section><h3>'+s(title)+'</h3><div class="rows">'+rows+'</div></section>';
function shell(code,title,sub,content,actions='',message=''){
 return '<div class="panel story-panel"><header><div><div class="eyebrow">'+s(code)+'</div><h2>'+s(title)+'</h2></div><div class="story-top-actions">'+actions+'</div></header>'+(sub?'<p class="story-sub">'+s(sub)+'</p>':'')+(message?'<p class="story-feedback" role="status">'+s(message)+'</p>':'')+'<div class="story-scroll" data-scroll="story-pane">'+content+'</div></div>';
}
const labels={
 camp:['CAMP','森のキャンプ'],forge:['ANVIL','金床'],stash:['STASH','スタッシュ'],shop:['CARAVAN','行商人'],lectern:['LECTERN','書見台'],
 builds:['BUILDS','ビルドプリセット'],map:['WAYPOINTS','森の地図']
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
function materials(E,items){return Object.entries(items??{}).filter(([,n])=>n>0).map(([k,n])=>materialName(E,k)+' ×'+n).join(' ・ ');}
export function storyHelp(){
 return shell('STORY MODE','森の歩き方','時計ではなく、キャンプから東に進むほど敵が強くなる。',[
  section('操作',row('移動と戦闘','PCはWASD・左クリック・Space。スマホは横持ちで左スティック・攻撃・回避をタップ。Q/E/Rのスキル操作は15分ランと同じ。')+row('フィールドを調べる','PCはF。スマホは右下の「調べる」。木や石に通常攻撃を当てると採取できる。')),
  section('成長',row('装備を作る','キャンプへ持ち帰った素材を金床でクラフト。スタッシュに入れた素材も使える。装備レベルが自分より高い品は、必要レベルまで保管。')+row('危なくなったら戻る','Mか小地図を開いてキャンプへワープ。ボス戦を離れると再戦になる。倒れても持ち物や経験値は失わない。')+row('途中でセーブ','手帳の退出ボタンはセーブしてタイトルに戻る。途中まで削ったボスのHPも保存する。'))
 ].join(''),button('戻る','storyhelpback','',true));
}
export function storyView(g,which,E,C,S,feedback='',returnTo='play',rematch=''){
 const econ=E.initEconomy(g),back=button('閉じる','storystop',returnTo,true),flags=g.story.flags;
 if(which==='camp'){
  return shell(...labels.camp,'ここはセーフゾーン。装備を作ったり、素材を預けたりできます。',
   section('キャンプの設備',row('金床','素材から装備やアイテムを作る。',button('金床を使う','storytab','forge'))+row('スタッシュ','持ち帰った素材をまとめて預ける。',button('スタッシュを開く','storytab','stash'))+
    row('行商人',flags.caravan?'銀貨で装備を買う。':'森の中腹で襲われているキャラバンを助けると開店。',flags.caravan?button('店を開く','storytab','shop'):'')+
    row('書見台',flags.book?'スキルポイントを使って技を覚える。':'本を見つけ、守っている敵を倒せば利用できる。',flags.book?button('本を読む','storytab','lectern'):'')+
    row('ビルドプリセット','装備・ステータス・スキル・遺物をまとめて保存。',button('プリセット','storytab','builds'))),back,feedback);
 }
 if(which==='map'){
  const way=(g.story.places??[]).filter(p=>p.kind==='waypoint'&&g.story.unlocked?.[({gateWarp:'gate',forestWarp:'forest'})[p.id]??p.id]);
  const node=(p,color)=>'<i class="story-map-dot" style="--dot:'+color+';left:'+Math.min(98,p.x/C.WORLD.w*100)+'%;top:'+Math.min(95,p.y/C.WORLD.h*100)+'%"></i>';
  const chart='<div class="story-map-chart" role="img" aria-label="森。キャンプから東へ進み、最奥のボスを目指す">'+(g.story.zones??[]).map(z=>'<span style="left:'+(z.x0??0)/C.WORLD.w*100+'%;width:'+((z.x1??C.WORLD.w)-(z.x0??0))/C.WORLD.w*100+'%">'+s(z.label)+'</span>').join('')+way.map(p=>node(p,'#9bd7cc')).join('')+node(g.p,'#ffd184')+'</div>';
  const entries=[['camp','キャンプ'],['gate','門番の跡'],['forest','森の最奥']].map(([id,name])=>row(name,g.story.unlocked?.[id]?'解放済み':'未解放',button('ワープ','storywarp',id,false,!g.story.unlocked?.[id]||!!g.arena))).join('');
  return shell(...labels.map,'現在の目的：'+S.storyObjective(g),chart+section('ワープ地点',entries)+(g.arena?'<p class="story-sub">ボス戦中はワープできません。手帳からセーブして中断できます。</p>':''),back,feedback);
 }
 if(which==='stash'){
  return shell(...labels.stash,'素材だけを預ける。金床はスタッシュの在庫も使えます。',
   section('手荷物 '+E.materialSlots(econ.pack)+'/'+E.MATERIAL_CAP+'枠',row(materials(E,econ.pack)||'素材なし','同じ素材は'+E.STACK_SIZE+'個まで1枠。',button('まとめて預ける','storydeposit','',true)))+
   section('スタッシュ',Object.entries(econ.stash??{}).filter(([,n])=>n>0).map(([k,n])=>row(materialName(E,k)+' ×'+n,'',button('1個取り出す','storywithdraw',k))).join('')||row('素材なし'))+
    (econ.reserveGear?.length?section('預かり装備',econ.reserveGear.map((o,i)=>row(o.item.name??C.WEAPONS[o.item.k]?.[0]??C.ARMOR[o.item.k]?.[0],'ボス報酬',button('受け取る','storytakegear',i))).join('')):''),back,feedback);
 }
 if(which==='forge'){
  const make=(id,r)=>{
   const needs=r.cost||r.requires||r.materials||r.ingredients||{};
   const name=r.name||r.label||id;
   const result=(r.level?'装備Lv '+r.level+' ・ ':'')+(r.description||'');
   const cost=materials(E,needs);
   const can=E.recipeStatus(g,id);
   return row(name,[result,cost,can.message].filter(Boolean).join('｜'),button('クラフト','storycraft',id,false,!can.ok));
  };
  return shell(...labels.forge,'手荷物・スタッシュの両方から素材を使います。',
   [['武器','weapon'],['防具','armor'],['遺物','relic'],['ポーション・再戦用アイテム','potion']].map(([label,kind])=>section(label,Object.entries(E.RECIPES).filter(([,r])=>r.kind===kind||(kind==='potion'&&r.kind==='summon')).map(([id,r])=>make(id,r)).join(''))).join(''),back,feedback);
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
