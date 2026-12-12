const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const mark={
 player:{symbol:'●',label:'現在地',color:'#ffe2a0',shape:'dot'},
 waypoint:{symbol:'◇',label:'ワープ地点',color:'#9bd7cc',shape:'diamond'},
 quest:{symbol:'!',label:'サイドクエスト',color:'#b9a5ed',shape:'tri'},
 boss:{symbol:'⚔',label:'ボス',color:'#ec9c8b',shape:'diamond'},
 chest:{symbol:'■',label:'未開封の宝箱',color:'#e6ba70',shape:'dot'}
};
const statuses={locked:'未解放',open:'解放済み',ready:'未達成',active:'交戦中',clear:'達成済み'};
export const storyPinStyle=(m)=>m.status==='locked'?{...mark[m.type],color:'#77848c'}:m.status==='clear'?{...mark[m.type],color:'#b4cf9f',symbol:'✓'}:mark[m.type];
function icon(o,extra=''){
 const i=storyPinStyle(o);
 return '<i aria-hidden="true" class="map-icon '+esc(o.type)+(o.status?' is-'+esc(o.status):'')+'" style="--pin:'+i.color+';" '+extra+'>'+i.symbol+'</i>';
}
function row(o,arena){
 const button=o.type==='waypoint'?'<button type="button" class="btn quiet" data-act="storywarp" data-v="'+esc(o.go)+'"'+((o.status!=='open'||arena)?' disabled':'')+'>ワープ</button>':'';
 return '<li class="forest-map-row" data-map-row="'+esc(o.id)+'">'+icon(o)+'<div><b>'+esc(o.label)+'</b><small>'+esc(o.detail)+'</small></div><span class="map-status is-'+esc(o.status)+'">'+statuses[o.status]+'</span>'+button+'</li>';
}
function list(title,pins,arena){
 return '<section><h3>'+esc(title)+'</h3><ul>'+pins.map(p=>row(p,arena)).join('')+'</ul></section>';
}
function chart(g,C,pins){
 const x0=250,x1=C.WORLD.w-70,y0=680,y1=2240;
 const frac=(v,min,max)=>Math.min(98,Math.max(2,(v-min)/(max-min)*100));
 const x=o=>frac(o.x,x0,x1),y=o=>frac(o.y,y0,y1);
 const ids=['camp','gate','forest'];
 const route=ids.map(id=>pins.find(p=>p.id===id)).filter(Boolean);
 const road=route.length===3?'<path d="M '+x(route[0])+' '+y(route[0])+' C 20 40, 37 56, '+x(route[1])+' '+y(route[1])+' S 79 46, '+x(route[2])+' '+y(route[2])+'"/>':'';
 const current=pins.find(p=>p.type==='player');
 return '<div class="forest-map-chart" aria-label="西のキャンプから東の森の最奥までの地図" role="img"><div class="map-zone-grid">'+
   g.story.zones.map(z=>'<span title="'+esc(z.label)+'" style="width:'+Math.max(0,Math.min(x1,z.x1)-Math.max(x0,z.x0))/(x1-x0)*100+'%"></span>').join('')+
   '</div><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+road+'</svg>'+
   (g.story.flags.gate?'':'<div class="map-wall" style="left:'+x({x:g.story.gateLine??2740})+'%" aria-hidden="true"></div>')+
   pins.map(o=>'<span class="map-point" title="'+esc(o.label)+(o.type==='player'?'':'：'+statuses[o.status])+'" data-map-point="'+esc(o.id)+'" style="left:'+x(o)+'%;top:'+y(o)+'%">'+icon(o)+'</span>').join('')+
   '<div class="map-east" aria-hidden="true">東 →</div>'+
   '<div class="map-now" aria-hidden="true">'+(current?'現在地 ・ '+esc(g.story.zones.find(z=>current.x<z.x1)?.label??'黒茨の森'):'')+'</div></div>';
}
export function storyMapView(g,C,S,feedback='',back='play'){
 const pins=S.storyMapMarkers(g);
 const types=(...args)=>pins.filter(p=>args.includes(p.type));
 const legend='<div class="forest-map-legend" aria-label="記号一覧">'+Object.entries(mark).map(([type,i])=>'<span>'+icon({type})+esc(i.label)+'</span>').join('')+'</div>';
 return '<div class="panel story-panel forest-map-panel"><header><div><div class="eyebrow">STORY / MAP</div><h2>森の地図</h2></div>'+
   '<div class="story-top-actions"><button type="button" class="btn primary" data-act="storystop" data-v="'+esc(back)+'">閉じる</button></div></header>'+
   '<p class="story-sub">現在の目的：'+esc(S.storyObjective(g))+'</p>'+
   (feedback?'<p class="story-feedback" role="status">'+esc(feedback)+'</p>':'')+
   '<div class="story-scroll forest-map-scroll" data-scroll="story-pane"><div class="forest-map-main">'+chart(g,C,pins)+legend+'</div>'+
   '<div class="forest-map-cards">'+list('ボスと宝箱',types('boss','chest'),g.arena)+list('サイドクエスト',types('quest'),g.arena)+list('ワープ地点',types('waypoint'),g.arena)+'</div>'+
   (g.arena?'<p class="story-sub">ボス戦中はワープ不可。手帳からセーブして中断できます。</p>':'')+'</div></div>';
}
