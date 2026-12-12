const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const mark={
 player:{symbol:'●',label:'現在地',color:'#ffe2a0',shape:'dot'},
 waypoint:{symbol:'◇',label:'ワープ地点',color:'#9bd7cc',shape:'diamond'},
 quest:{symbol:'!',label:'サイドクエスト',color:'#b9a5ed',shape:'tri'},
 boss:{symbol:'⚔',label:'ボス',color:'#ec9c8b',shape:'diamond'},
 chest:{symbol:'■',label:'未開封の宝箱',color:'#e6ba70',shape:'dot'},
 exit:{symbol:'➜',label:'次の地域への出口',color:'#b8df9d',shape:'tri'},
 shrine:{symbol:'✧',label:'転職祭壇',color:'#e3cf91',shape:'diamond'}
};
const statuses={locked:'未解放',open:'解放済み',ready:'未達成',active:'交戦中',clear:'達成済み'};
export const storyPinStyle=(m)=>{const p=mark[m.type]??mark.quest;return m.status==='locked'?{...p,color:'#77848c'}:m.status==='clear'?{...p,color:'#b4cf9f',symbol:'✓'}:p;};
function icon(o,extra=''){
 const i=storyPinStyle(o);
 return '<i aria-hidden="true" class="map-icon '+esc(o.type)+(o.status?' is-'+esc(o.status):'')+'" style="--pin:'+i.color+';" '+extra+'>'+i.symbol+'</i>';
}
function row(o,arena,C){
 const button=o.type==='waypoint'?'<button type="button" class="btn quiet" data-act="storywarp" data-v="'+esc(o.go)+'"'+((o.status!=='open'||arena)?' disabled':'')+'>ワープ</button>':'';
 return '<li class="forest-map-row" data-map-row="'+esc(o.id)+'">'+icon(o)+'<div><b>'+esc(o.label)+'</b><small>'+esc(o.detail)+'</small>'+(o.weak&&o.status!=='locked'?'<small class="map-weak">弱点 '+esc(C.ELEMENTS[o.weak]?.icon)+' '+esc(C.ELEMENTS[o.weak]?.name??o.weak)+'</small>':'')+'</div><span class="map-status is-'+esc(o.status)+'">'+(statuses[o.status]??'確認')+'</span>'+button+'</li>';
}
function list(title,pins,arena,C){
 return '<section><h3>'+esc(title)+'</h3><ul>'+pins.map(p=>row(p,arena,C)).join('')+'</ul></section>';
}
function chart(g,C,pins){
 const x0=250,x1=C.WORLD.w-70,y0=680,y1=2240;
 const frac=(v,min,max)=>Math.min(98,Math.max(2,(v-min)/(max-min)*100));
 const x=o=>frac(o.x,x0,x1),y=o=>frac(o.y,y0,y1);
 const ids=['camp','gate','forest'];
 const route=ids.map(id=>pins.find(p=>p.id===id)).filter(Boolean);
 const road=g.story.route?.length>=2?
  '<path d="'+g.story.route.map(([wx,wy],i)=>(i?'L ':'M ')+x({x:wx}).toFixed(2)+' '+y({y:wy}).toFixed(2)).join(' ')+'"/>':
  route.length===3?'<path d="M '+x(route[0])+' '+y(route[0])+' C 20 40, 37 56, '+x(route[1])+' '+y(route[1])+' S 79 46, '+x(route[2])+' '+y(route[2])+'"/>':'';
 const current=pins.find(p=>p.type==='player');
 return '<div class="forest-map-chart" aria-label="西のキャンプから東の最奥までの地図" role="img"><div class="map-zone-grid">'+
   g.story.zones.map(z=>'<span title="'+esc(z.label)+'" style="width:'+Math.max(0,Math.min(x1,z.x1)-Math.max(x0,z.x0))/(x1-x0)*100+'%"></span>').join('')+
   '</div><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+road+'</svg>'+
   (g.story.flags.gate?'':'<div class="map-wall" style="left:'+x({x:g.story.gateLine??2740})+'%" aria-hidden="true"></div>')+
   pins.map(o=>'<span class="map-point" title="'+esc(o.label)+(o.type==='player'?'':'：'+(statuses[o.status]??'確認'))+'" data-map-point="'+esc(o.id)+'" style="left:'+x(o)+'%;top:'+y(o)+'%">'+icon(o)+'</span>').join('')+
   '<div class="map-east" aria-hidden="true">東 →</div>'+
   '<div class="map-now" aria-hidden="true">'+(current?'現在地 ・ '+esc(g.story.zones.find(z=>current.x<z.x1)?.label??'フィールド'):'')+'</div></div>';
}
function atlas(g,C,S){
 const fields=S.campaignFields?.(g)??[],current=S.campaignInfo?.(g);
 return '<div class="atlas-grid" role="list" aria-label="旅の地域">'+fields.map(f=>{
  const e=C.ELEMENTS[f.element],open=f.visited&&!f.active&&!g.arena,active=f.active||current?.id===f.id;
  const state=active?'現在地':f.cleared?'踏破済み':f.visited?'訪問済み':f.unlocked?'出口から進める':'未解放';
  const hint=active?'この地域を探索中':f.visited?f.stageHint??'拠点へワープできます':f.unlocked?'今いる地域の東の出口を調べよう':'前の地域のフィールドボスを倒すと進めます';
  return '<article class="atlas-tile'+(active?' is-here':'')+(!f.unlocked&&!f.visited?' is-locked':'')+'" role="listitem"><header><span>'+(f.id==='abyss'?'最終章':'第'+(f.index+1)+'章')+'</span><strong>'+esc(state)+'</strong></header><b>'+esc(f.name)+'</b>'+
   '<small>'+esc(e?.icon??'◇')+' '+esc(e?.name??'無属性')+'</small><p>'+esc(hint)+'</p>'+
   (open?'<button type="button" class="btn quiet" data-act="storytravel" data-v="'+esc(f.id)+'">拠点へワープ</button>':'')+'</article>';
 }).join('')+'</div>';
}
export function storyMapView(g,C,S,feedback='',back='play',view='local'){
 const pins=S.storyMapMarkers(g);
 const current=S.campaignInfo?.(g);
 const types=(...args)=>pins.filter(p=>args.includes(p.type));
 const legend='<div class="forest-map-legend" aria-label="記号一覧">'+Object.entries(mark).filter(([type])=>pins.some(p=>p.type===type)).map(([type,i])=>'<span>'+icon({type})+esc(i.label)+'</span>').join('')+'</div>';
 const menus='<nav class="map-tabs" aria-label="地図の種類">'+[['local','現在の地域'],['atlas','旅の地図']].map(([id,label])=>'<button type="button" class="btn quiet" aria-pressed="'+(view===id)+'" data-act="storymapmode" data-v="'+id+'">'+label+'</button>').join('')+'</nav>';
 const local='<div class="forest-map-main">'+chart(g,C,pins)+legend+'</div>'+
  '<div class="forest-map-cards">'+list('ボス・報酬・出口',types('boss','chest','exit'),g.arena,C)+list('サイドクエスト',types('quest','shrine'),g.arena,C)+list('ワープ地点',types('waypoint'),g.arena,C)+'</div>';
 return '<div class="panel story-panel forest-map-panel"><header><div><div class="eyebrow">STORY / MAP</div><h2>'+esc(view==='atlas'?'旅の地図':current?.name?current.name+'の地図':'森の地図')+'</h2></div>'+
   '<div class="story-top-actions"><button type="button" class="btn primary" data-act="storystop" data-v="'+esc(back)+'">閉じる</button></div></header>'+
   menus+'<p class="story-sub">'+(g.arena?'ボス戦中はワープ不可。手帳からセーブはできます。':view==='atlas'?'初めての地域は東の出口へ。訪問済みなら拠点に直接戻れます。':'現在の目的：'+esc(S.storyObjective(g)))+'</p>'+
   '<div class="story-scroll forest-map-scroll" data-scroll="map-'+esc(view)+'">'+(view==='atlas'?atlas(g,C,S):local)+'</div>'+
   '<p class="story-feedback" role="status">'+esc(feedback)+'</p></div>';
}
