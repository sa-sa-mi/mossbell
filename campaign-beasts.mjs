// Story-only bestiary, combat telegraphs and hand-drawn silhouettes.
// The base keys carry existing spawn defaults, never run-mode eligibility.
const row=(id,name,base,element,hue,stats,moves,behavior,body,keep=0)=>({
 id,name,base,element,hue,hp:stats[0],d:stats[1],v:stats[2],xp:stats[3],r:stats[4],mat:stats[5],moves,behavior,body,keep
});
const mob=(...args)=>({...row(...args),kind:'normal'});
const lord=(...args)=>({...row(...args),kind:'boss'});
const affinities={neutral:[undefined,undefined],fire:['water','fire'],water:['thunder','water'],thunder:['ice','thunder'],ice:['fire','ice'],holy:['curse','holy'],curse:['holy','curse']};
export const CAMPAIGN_BEASTS={
 plains:{
  mobs:[
   mob('brassbeetle','穂金の甲虫','ram','neutral','#ad9768',[74,12,100,18,17,'ore'],['gore'],'角を伏せて一直線に突進。横へかわした直後が隙。',[[0,-13,16,13],[14,-12,11,9]]),
   mob('kitefinch','風穂の小鷹','rimebat','thunder','#bba272',[52,10,99,15,15,'fang'],['feathers'],'身をひねって羽根を三方向へ。射線が重ならない隙間へ移動。',[[0,-19,13,12],[15,-21,12,8],[-15,-21,12,8]],157),
   mob('reedrunner','葦脚の追い手','pack','neutral','#9b825e',[65,11,131,17,16,'hide'],['jab'],'距離を詰め、細い一閃で足を止めにくる。',[[0,-15,17,12],[12,-23,9,10]])
  ],
  gate:lord('fieldhart','穂波の石鹿','aureole','neutral','#bca779',[1100,20,104,90,33],['gore','gust','scythe'],'大きな角で二度追う。横に避けて突進の後を狙う。',[[-7,-14,17,14],[11,-29,14,15]]),
  boss:lord('wheatraptor','天穂を折る翼','leviathan','thunder','#b9a073',[2760,29,113,190,42],['crosswind','feathers','gust','longdash'],'広い斜めの風を刻み、身をひるがえして滑空する。斜線のない地面へ。',[[0,-17,14,16],[-18,-22,15,12],[18,-22,15,11]],123)
 },
 cave:{
  mobs:[
   mob('needlemimic','鍾乳針の擬態','guard','neutral','#a495b0',[102,14,72,22,18,'ore'],['shaft'],'身を伸ばして足元へ針を落とす。円の外なら当たらない。',[[0,-18,18,17],[1,-34,10,10]]),
   mob('echobat','反響コウモリ','rimebat','thunder','#987dba',[72,11,107,18,14,'gem'],['echoFan'],'広がる反響弾を撃つ。中央を外し、次の羽ばたきで反撃。',[[0,-18,12,13],[-16,-21,12,7],[16,-21,12,7]],143),
   mob('tarcoil','岩脂の這いもの','spitter','water','#668198',[91,13,80,21,17,'spore'],['doublepool'],'二つの水溜まりを時間差で打つ。最初の印を越えてそのまま走る。',[[-4,-11,19,11],[11,-19,11,11]],100)
  ],
  gate:lord('geodehelmet','鉱脈の兜虫','kiln','thunder','#a58ec0',[1860,24,92,108,36],['shaft','gore','echoFan'],'石突きと反響弾で壁際に追い込む。突進の直後に距離を詰めよう。',[[0,-14,22,15],[13,-25,13,12]]),
  boss:lord('crystalweaver','水晶を編む女王','thorn','thunder','#ad91cd',[3650,35,105,232,44],['crystalRows','dropCluster','spiderweb','crosswind'],'二列の結晶を編む。中央の通路で前後を選び、連続する落晶から離れる。',[[0,-20,17,19],[-19,-15,13,11],[18,-15,13,11]])
 },
 graveyard:{
  mobs:[
   mob('candlebone','燭骨の巡礼','spitter','curse','#ae8e8e',[86,13,91,20,15,'spore'],['seance'],'足元を呪いの灯で照らす。背を向けても同じ位置に落ちるので横へ。',[[1,-16,13,17],[0,-28,8,11]],132),
   mob('rustreaper','鎌欠けの死番','guard','curse','#9a788b',[124,16,88,27,18,'ore'],['scythe'],'長い鎌を正面へ振り抜く。予告線を過ぎるまで近づきすぎない。',[[1,-17,15,18],[2,-30,11,10]]),
   mob('ribdrifter','肋骨の四つ脚','ram','neutral','#b8a48b',[95,14,118,22,17,'hide'],['hookdash'],'予告から短く速い突進。前方に居残らずすれ違う。',[[0,-13,18,13],[12,-17,11,10]])
  ],
  gate:lord('lanternwarden','墓列の灯守','witch','curse','#ab878a',[2480,28,99,132,35],['seance','crosswind','knell'],'墓灯が足元を狙い、周囲に呪い弾。発射前の線と円を見て回り込む。',[[1,-16,16,18],[1,-33,11,13]]),
  boss:lord('bonehierophant','葬鐘の骨司祭','eclipse','curse','#b7a0a2',[4850,41,109,263,44],['reliquary','knell','undertomb','seance'],'葬鐘で危険な輪を広げる。中心の安全域か輪の外へ抜けてから反撃。',[[0,-22,18,17],[1,-38,13,11]])
 },
 mountain:{
  mobs:[
   mob('ridgebuck','崖角の羚羊','ram','neutral','#a49385',[126,16,107,24,17,'hide'],['gore'],'角を伏せた溜めの後、長い突進。斜めに下がらず真横へ。',[[-5,-14,16,13],[13,-21,10,13]]),
   mob('screeowl','岩燕の斥候','rimebat','thunder','#8e919e',[97,14,123,24,16,'fang'],['gust','feathers'],'風の線を引いてから羽根を散らす。線と線の間を抜く。',[[0,-14,17,13],[14,-23,9,11],[-15,-20,11,8]],140),
   mob('loadstone','磁鉄の塊守','brute','thunder','#89939b',[161,17,68,31,20,'ore'],['seance'],'重い胴を持ち上げて落雷を呼ぶ。移動を止めず足元の円を抜ける。',[[0,-15,19,16],[1,-28,12,10]])
  ],
  gate:lord('spanibex','石梁の番羊','stag','neutral','#ada18c',[3100,33,109,151,37],['gore','rockfall','longdash'],'崖角で押し込み、落石で進路を絞る。線と円が重なる側を避ける。',[[-7,-15,20,15],[13,-23,13,14]]),
  boss:lord('galeroost','風切りの大鷲','leviathan','thunder','#a9a6ab',[6020,46,119,315,45],['crosswind','widefan','ridgePass','longdash'],'翼の風で平行に二本の道を潰す。中央の細い通路を渡って次の滑空に備える。',[[0,-18,17,15],[-21,-22,16,12],[17,-25,15,14]])
 },
 snow:{
  mobs:[
   mob('frostfox','薄氷の尾狐','ram','ice','#aac3cd',[119,16,132,30,16,'hide'],['hookdash','iceFan'],'雪を蹴って短く飛び込み、離れた方向へ氷針を撃つ。',[[-8,-11,18,12],[12,-20,12,10]]),
   mob('quillice','氷棘の針鼠','guard','ice','#8bb1d1',[153,18,77,32,19,'ore'],['iceFan'],'頭を伏せた後に氷針を扇状に出す。脇か背中へ。',[[0,-13,20,14],[12,-12,10,9]]),
   mob('snowveil','吹雪の綿霊','wisp','ice','#c2d8dc',[112,16,95,31,16,'gem'],['froststeps'],'離れた場所を狙い、時間差で足元を凍らせる。凍結の円を離れよう。',[[0,-19,15,17]],125)
  ],
  gate:lord('birchfang','白樹の牙獣','glacier','ice','#b4c9d8',[3960,39,109,175,39],['hookdash','iceFan','froststeps'],'冷気を吐いて進路を切り、間を置かず跳ぶ。氷針の合間を横切る。',[[-6,-15,19,14],[14,-19,12,13]]),
  boss:lord('aurorapike','極光の氷魚','leviathan','ice','#9bbeca',[7120,52,117,360,45],['iceRing','froststeps','undertomb','iceFan'],'氷の輪と降り残る氷を重ねる。光る輪の中心、または縁の外が安全。',[[0,-15,22,12],[16,-24,13,11]],115)
 },
 volcano:{
  mobs:[
   mob('flamelizard','火脈の蜥蜴','ram','fire','#bf7864',[146,20,121,36,18,'fang'],['hookdash','widefan'],'地面を走る短い突進と炎弾。赤い喉の向きを見る。',[[-4,-11,18,11],[14,-14,12,10]]),
   mob('slagback','黒滓の甲羅','guard','fire','#aa8076',[179,20,70,40,20,'ore'],['cindertrail'],'殻を閉じてから火礫を落とす。足元の連なる円を抜ける。',[[0,-15,20,16],[12,-9,11,8]]),
   mob('ashhanger','灰脚の炉虫','embercap','fire','#b5877d',[145,20,81,40,19,'gem'],['rockfall'],'跳ねる火石を足元に予告する。外へ移動してから接近。',[[0,-18,17,16],[1,-30,9,9]],110)
  ],
  gate:lord('slagkeeper','溶岩渠の炉番','kiln','fire','#a88272',[4740,45,98,201,42],['cindertrail','scythe','widefan'],'熱い水路を三つの火口で封じ、逃げ道へ炎弾。線のない地面を温存する。',[[0,-19,20,17],[0,-33,13,12]]),
  boss:lord('furnacedrake','赤晶の竜炉','kiln','fire','#c4866d',[8910,58,125,431,48],['kilnWheel','longdash','crystalRows','widefan'],'炉を開き、火口の外周を回した後に飛び込む。円環の中心は火口と重ならない。',[[-4,-17,18,16],[17,-22,13,13],[-19,-24,12,9]])
 },
 temple:{
  mobs:[
   mob('sealguard','刻板の歩兵','guard','holy','#b9a276',[193,23,86,43,20,'ore'],['crosswind'],'石板が光ると直線の刻印。光る線の脇へ。',[[0,-16,17,16],[1,-31,11,11]]),
   mob('inkserpent','墨環のしるべ','spitter','curse','#9187a3',[162,21,105,45,16,'spore'],['undertomb'],'墨を浮かべ、中心の周りだけを攻撃する。外か中心を選ぶ。',[[0,-14,15,13],[13,-24,11,11]],142),
   mob('roofbell','軒鐘の侍者','stormroot','holy','#bdad85',[177,21,88,45,18,'gem'],['knell'],'短い鐘で4方向に弾を放つ。正面ではなく斜めから近づく。',[[0,-17,15,15],[0,-27,13,11]])
  ],
  gate:lord('scalejudge','刻印の秤守','aureole','holy','#cab789',[5770,49,105,220,40],['crosswind','reliquary','seance'],'天秤を傾けて十字を刻み、光の輪へ繋ぐ。線が消えた側へ寄る。',[[0,-19,18,17],[0,-36,14,11]]),
  boss:lord('goldenjanus','金環の双面','eclipse','holy','#d0ba87',[10220,64,119,478,48],['scalesWay','knell','holySpokes','undertomb'],'二つの仮面が交互に床を裁く。輪の安地と平行線の抜け道を見分ける。',[[0,-15,20,16],[-15,-30,12,13],[15,-30,12,13]])
 },
 abyss:{
  mobs:[
   mob('starjelly','星脈の傘体','rimebat','curse','#a490c9',[184,23,114,49,17,'gem'],['starFan'],'星屑を五方向へ滑らせる。発射した線と線の間に残る。',[[0,-19,17,12],[2,-9,12,9]],170),
   mob('voidmantis','空裂の蟷螂','ram','curse','#8d9bb8',[226,26,143,50,19,'fang'],['hookdash','scythe'],'折りたたんだ腕から短い突進と薙ぎ。肘の位置に注意。',[[0,-17,15,17],[13,-29,11,11]]),
   mob('seamshade','裂縫いの影','stormroot','curse','#a486a9',[208,24,85,52,18,'spore'],['starfall','spiderweb'],'裂け目を地面に残し、時間差で縫う。線と円がない方へ。',[[0,-16,16,16],[0,-31,13,10]],130)
  ],
  gate:lord('seamtailor','虚縁の縫い手','thorn','curse','#bc98c0',[7050,55,114,252,43],['spiderweb','starFan','starfall','undertomb'],'左右を裂く縫い目と星の落下が合図。二列なら中央、十字なら斜め。',[[0,-18,17,17],[1,-36,12,12],[-18,-25,10,8]]),
  boss:lord('bellsoul','宵鐘の原核','eclipse','curse','#c09abd',[12100,75,122,620,49],['hollowPulse','starfall','scalesWay','worldEcho','longdash'],'宵鐘の大きな輪、落星、縫い目を順に繰り出す。最初の輪を避けても立ち止まらない。',[[0,-17,20,17],[0,-35,16,12],[-19,-22,11,11],[19,-22,11,11]])
 }
};
const all=Object.values(CAMPAIGN_BEASTS).flatMap(({mobs,gate,boss})=>[...mobs,gate,boss]);
for(const o of all)[o.weak,o.resist]=affinities[o.element];
export const CAMPAIGN_BEAST_BY_ID=Object.fromEntries(all.map(o=>[o.id,o]));
export const CAMPAIGN_MOB_KEYS=new Set(all.filter(o=>o.kind==='normal').map(o=>o.id));

const TAU=Math.PI*2,HALF=Math.PI/2;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const offsets=(n,step)=>Array.from({length:n},(_,i)=>(i-(n-1)*.5)*step);
const radial=(n,tilt=0)=>Array.from({length:n},(_,i)=>i*TAU/n+tilt);
const dash=(len,speed,wind=.72,cd=3)=>({shape:'dash',length:len,speed,wind,cd,reach:len+126});
const fan=(arcs,speed,range,wind=.68,cd=3.1,damage=.98)=>({shape:'fan',arcs,speed,range,wind,cd,reach:range,damage});
const circles=(layout,r,wind=.72,cd=3.35,damage=1)=>({shape:'circles',layout,r,wind,cd,reach:345,damage});
const lanes=(layout,width,wind=.88,cd=3.35,damage=1)=>({shape:'lanes',layout,width,wind,cd,reach:310,damage});
const donut=(where,inner,outer,wind=.96,cd=3.5,damage=1.06)=>({shape:'donut',where,inner,outer,wind,cd,reach:285,damage});
export const CAMPAIGN_ATTACKS={
 gore:dash(165,347,.71,2.95),hookdash:dash(140,384,.64,3.05),longdash:dash(225,408,.78,2.88),
 feathers:fan(offsets(3,.36),228,228),echoFan:fan(offsets(3,.22),182,208,.63,2.9),
 iceFan:fan(offsets(5,.244),212,226,.72,3.12,.89),widefan:fan(offsets(5,.37),221,230,.76,3.2),
 knell:fan(radial(8,TAU/16),185,226,.75,3.25,.91),starFan:fan(offsets(5,.18),199,213,.75,3.35,.91),
 holySpokes:fan(radial(12,TAU/24),207,240,.86,3.22,.94),worldEcho:fan(radial(13),255,239,.79,3.16,1.03),
 jab:lanes('short',19,.66,2.8,.94),scythe:lanes('wide',33,.74,3.02,1.10),gust:lanes('beam',22,.72,3),
 crosswind:lanes('cross',24,.86,3.2),ridgePass:lanes('corridor',33,.96,3.42),scalesWay:lanes('outside',43,.98,3.65,1.14),
 crystalRows:lanes('corridor',27,.95,3.3,1.12),spiderweb:lanes('star',21,.92,3.45,1.07),
 shaft:circles('single',53,.66,3.2),seance:circles('single',64,.74,3.4,1.06),
 doublepool:circles('trail2',52,.7,3.5),cindertrail:circles('trail3',52,.82,3.32,1.05),
 rockfall:circles('fork',49,.78,3.38),froststeps:circles('splay',48,.78,3.35),
 dropCluster:circles('cross5',49,.83,3.52,1.1),starfall:circles('star',50,.89,3.65,1.16),
 kilnWheel:circles('wheel',47,.91,3.65,1.12),
 undertomb:donut('advance',41,92,.81,3.45),reliquary:donut('self',94,163,.85,3.45),
 iceRing:donut('self',83,171,.9,3.58,1.14),hollowPulse:donut('arena',91,191,1.03,3.68,1.22)
};
function spotPattern(layout,px,py,a,r){
 const points=[],spot=(x,y,delay=.055)=>points.push({x,y,r,delay});
 const push=(rad,b,wait)=>spot(px+Math.cos(b)*rad,py+Math.sin(b)*rad,wait);
 if(layout==='single')spot(px,py);
 if(layout==='trail2'||layout==='trail3'){
  spot(px,py);push(85,a,.33);if(layout==='trail3')push(85,a+Math.PI,.57);
 }
 if(layout==='fork'){spot(px,py);push(95,a+1.40,.26);push(95,a-1.40,.47);}
 if(layout==='splay'){spot(px,py);for(const [i,b] of [a+Math.PI/3,a-Math.PI/3,a+Math.PI].entries())push(106,b,.21+i*.14);}
 if(layout==='cross5'){spot(px,py);for(const [i,b] of radial(4,a).entries())push(111,b,.20+i*.1);}
 if(layout==='star'){spot(px,py);for(const [i,b] of radial(5,a+.22).entries())push(128,b,.19+i*.1);}
 if(layout==='wheel'){for(const [i,b] of radial(7,a+.16).entries())push(119,b,.06+i*.10);}
 return points;
}
function lanePattern(layout,e,p,a,r){
 const lines=[],ang=HALF+a;
 const push=(x,y,b,back,forward,half=r)=>lines.push({x1:x-Math.cos(b)*back,y1:y-Math.sin(b)*back,x2:x+Math.cos(b)*forward,y2:y+Math.sin(b)*forward,w:half});
 if(layout==='short'||layout==='wide'||layout==='beam')push(e.x,e.y,a,8,layout==='short'?106:layout==='wide'?150:234);
 if(layout==='cross'){push(p.x,p.y,a,190,190);push(p.x,p.y,ang,146,146);}
 if(layout==='star'){for(const b of radial(3,a))push(p.x,p.y,b,180,180);}
 if(layout==='corridor'||layout==='outside'){
  const gap=layout==='outside'?102:78,shift=layout==='outside'?74:55;
  for(const f of [-1,1])push(p.x+Math.cos(ang)*(shift+gap*f),p.y+Math.sin(ang)*(shift+gap*f),a,240,240);
 }
 return lines;
}
/** Pure geometry for an attack; preview and resolution consume the same shape. */
export function campaignWindup(e,p,arena,WORLD){
 const b=CAMPAIGN_BEAST_BY_ID[e.campaignKind];
 if(!b)return null;
 const i=e.campaignCycle||0, move=b.moves[i%b.moves.length],m=CAMPAIGN_ATTACKS[move],dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy);
 if(!m||!e.boss&&d>m.reach)return null;
 const a=(!dx&&!dy?e.a:Math.atan2(dy,dx))||0,t=Math.max(.59,m.wind-(e.fury?.07:0)),cd=m.cd-(e.boss?.45:0)-(e.fury?.21:0);
 const w={k:m.shape==='dash'?'rush':'regional-'+m.shape,move,campaign:true,a,t,max:t,cd,damage:m.damage||1};
 if(m.shape==='dash'){w.len=m.length;w.width=e.r+13;w.speed=m.speed;w.recover=e.boss?.56:.34;}
 if(m.shape==='fan'){
  w.arcs=m.arcs.slice();
  w.rayLen=m.range;w.range=m.range;w.speed=m.speed;
 }
 if(m.shape==='circles'){
  w.spots=spotPattern(m.layout,p.x,p.y,a,m.r).map(s=>({...s,x:clamp(s.x,22,WORLD.w-22),y:clamp(s.y,22,WORLD.h-22)}));
 }
 if(m.shape==='lanes')w.lanes=lanePattern(m.layout,e,p,a,m.width);
 if(m.shape==='donut'){
  const o=m.where==='self'?e:m.where==='arena'?(arena||e):{x:p.x-Math.cos(a)*61,y:p.y-Math.sin(a)*61};
  w.donut={x:clamp(o.x,22,WORLD.w-22),y:clamp(o.y,22,WORLD.h-22),r:m.outer,inner:m.inner};
 }
 return w;
}
export function campaignAreaHits(p,w){
 if(w.donut){const q=w.donut,d=Math.hypot(p.x-q.x,p.y-q.y);return d>q.inner&&d<q.r;}
 if(w.lanes)return w.lanes.some(q=>{
  const dx=q.x2-q.x1,dy=q.y2-q.y1,l2=dx*dx+dy*dy,along=((p.x-q.x1)*dx+(p.y-q.y1)*dy)/l2;
  return along>0&&along<1&&Math.abs((p.x-q.x1)*dy-(p.y-q.y1)*dx)<q.w*Math.sqrt(l2);
 });
 return false;
}
export function drawCampaignCast(ctx,e,warning,{at,screenRing,zoom,tone}){
 if(warning.donut){
  const d=warning.donut, [x,y]=at(d.x,d.y),[edge]=at(d.x+d.r,d.y),[,up]=at(d.x,d.y+d.r),outer=edge-x,inner=outer*d.inner/d.r,yr=up-y;
  ctx.beginPath();ctx.ellipse(x,y,outer,yr,0,0,TAU);ctx.ellipse(x,y,inner,yr*d.inner/d.r,0,0,TAU);
  ctx.fillStyle=tone+'51';ctx.fill('evenodd');
  screenRing(d.x,d.y,d.r,null,tone,2);
  screenRing(d.x,d.y,d.inner,null,tone,1.9);
  screenRing(d.x,d.y,(d.r+d.inner)/2,null,tone+'7f',1.35);
 }
 for(const line of warning.lanes??[]){
  const {x1,y1,x2,y2,w}=line,len=Math.hypot(x2-x1,y2-y1),ux=(y2-y1)/len*w,uy=(x1-x2)/len*w;
  const corners=[at(x1+ux,y1+uy),at(x2+ux,y2+uy),at(x2-ux,y2-uy),at(x1-ux,y1-uy)];
  ctx.beginPath();ctx.moveTo(...corners[0]);for(const p of corners.slice(1))ctx.lineTo(...p);ctx.closePath();
  ctx.fillStyle=tone+'49';ctx.fill();ctx.strokeStyle=tone;ctx.lineWidth=1.65*zoom;ctx.stroke();
  ctx.setLineDash([5*zoom,7*zoom]);ctx.beginPath();ctx.moveTo(...at(x1,y1));ctx.lineTo(...at(x2,y2));ctx.stroke();ctx.setLineDash([]);
 }
}

// Each profile has its own silhouette and plate/face. Coordinates are local to
// the creature's feet and share the old game's dark strokes and soft palette.
const FIGURES={
 brassbeetle:['shell','M-23 -6 Q-25 -17 -17 -22 Q-15 -32 -3 -33 Q12 -33 16 -24L21 -19L25 -20L27 -29L31 -27L31 -15L24 -8L18 -8L13 -2L6 -4L-5 1L-15 -2Z','M-20 -13Q-12 -34 5 -28Q17 -24 15 -15L6 -8L-9 -9L-13 -5Z','M-14 -16Q-4 -24 7 -19M-12 -12L-9 -17M4 -16L8 -13',[18,-17]],
 kitefinch:['wings','M-15 -10L-23 -14L-19 -17L-30 -25L-19 -27L-13 -23L-20 -35Q-3 -33 0 -24L6 -33L17 -35L18 -24L24 -23L31 -17L22 -14L17 -13L10 -5L3 -9L-10 -7Z','M-12 -22L-20 -25L-17 -16L-7 -13L3 -21L15 -28L12 -18L17 -14L10 -8L0 -10Z','M-17 -22L-11 -18L-4 -18M14 -25L9 -19L4 -19',[19,-19]],
 reedrunner:['feet','M-21 -13L-11 -17L-4 -25L-9 -31L-2 -32L6 -25Q11 -32 15 -33L26 -27L29 -21L26 -17L16 -17L8 -10L10 -1L4 1L1 -7L-6 -8L-13 -4L-17 -4L-14 -11Z','M-11 -13L-4 -21L7 -23L14 -19L7 -12L-3 -9Z','M-6 -18L-1 -16L4 -19M3 -13L8 -16',[22,-24]],
 fieldhart:['feet','M-23 -5L-22 -18Q-16 -27 -3 -24L8 -29L7 -39L3 -46L7 -47L12 -42L13 -36L16 -32L17 -43L22 -47L24 -45L20 -37L22 -31L27 -26L31 -18L27 -13L17 -14L11 -10L11 3L4 3L1 -8L-11 -7L-14 1L-20 1L-18 -7Z','M-20 -16L-13 -23L-6 -20L2 -24L12 -29L17 -27L14 -21L4 -17L-5 -12L-16 -10Z','M-15 -17L-10 -19L-5 -16M3 -20L9 -23L12 -21',[21,-23]],
 wheatraptor:['wings','M-34 -23L-29 -37L-18 -38L-5 -31L2 -26L16 -36L28 -39L36 -33L30 -24L31 -20L23 -17L26 -13L15 -12L10 -4L2 -5L-4 0L-8 -9L-16 -7L-13 -13L-24 -12L-23 -19Z','M-27 -31L-19 -34L-10 -29L-3 -19L4 -18L13 -26L26 -34L28 -28L18 -21L15 -14L9 -13L2 -8L-4 -10L-11 -16Z','M-25 -30L-18 -26L-10 -24M22 -31L17 -25L13 -22M11 -10L7 -7',[8,-22]],
 needlemimic:['stone','M-22 -2L-18 -10L-14 -15L-15 -26L-9 -31L-4 -29L1 -44L7 -41L11 -25L17 -28L19 -16L25 -3L15 1L5 -1L0 3L-7 -1L-14 2Z','M-13 -17L-10 -26L-4 -24L3 -38L7 -24L5 -15L-2 -8L-11 -8Z','M-4 -19L2 -23L2 -16L6 -14',[9,-14]],
 echobat:['wings','M-29 -24L-27 -35L-17 -42L-9 -29L-8 -33L-5 -37L-2 -31L6 -34L12 -29L21 -39L30 -35L34 -26L29 -20L31 -15L21 -15L17 -10L11 -13L9 -7L0 -5L-6 -10L-15 -11L-17 -17L-25 -18Z','M-22 -29L-17 -36L-13 -25L-7 -21L-9 -14L-17 -18L-16 -23L-24 -23Z M24 -32L28 -28L23 -23L24 -19L14 -16L12 -22L18 -24Z','M-17 -31L-17 -23L-12 -21M23 -28L21 -22L17 -21',[4,-23]],
 tarcoil:['coil','M-25 -5Q-29 -10 -25 -16Q-21 -20 -16 -16L-13 -12Q-9 -11 -5 -17Q-4 -25 4 -27Q11 -29 13 -33L18 -31L17 -26Q24 -27 28 -20Q30 -12 23 -9Q20 -7 14 -7L5 -2L-5 -2L-11 2L-19 1Z','M-20 -14Q-18 -17 -14 -12Q-9 -8 -4 -16L0 -23L7 -24L3 -18L-1 -8L-13 -6L-20 -10Z','M-6 -13L2 -15L5 -20M-14 -4L-8 -5',[20,-20]],
 geodehelmet:['shell','M-28 -4L-30 -16L-25 -26L-13 -31L-11 -40L-3 -43L4 -36L11 -41L17 -35L15 -29L29 -25L34 -17L31 -5L21 -4L13 1L4 -2L-6 1L-16 -3L-23 0Z','M-25 -16L-20 -27L-12 -26L-4 -36L3 -30L12 -32L14 -21L5 -13L-7 -23L-13 -16Z','M-23 -17L-13 -18L-10 -11L-1 -10L3 -15M19 -25L26 -21L21 -18',[28,-14]],
 crystalweaver:['many','M-31 1L-27 -14L-20 -17L-24 -27L-17 -36L-9 -32L-6 -20L-4 -41L5 -47L16 -42L15 -29L24 -32L28 -23L29 -12L35 -5L31 -1L25 -5L20 -11L15 -4L9 1L-3 -3L-11 1L-18 -5L-25 -1Z','M-7 -23L-5 -33L0 -42L8 -43L13 -39L11 -27L7 -24L13 -9L7 -1L0 -6L-4 -16Z M-22 -27L-16 -31L-12 -25L-16 -20Z','M-24 -4L-19 -15L-11 -19M19 -22L24 -18L23 -12M-3 -27L4 -36L8 -32',[5,-18]],
 candlebone:['flame','M-17 2L-13 -11L-8 -18L-13 -26L-11 -33L-6 -35L-9 -40L-1 -41L4 -44L8 -38L5 -34L13 -28L12 -19L8 -16L15 -8L16 2L10 0L5 2L-1 -2L-9 2Z','M-6 -30L0 -34L7 -29L8 -24L3 -22L-2 -22L-7 -25Z','M-11 -11L-4 -9L2 -11L8 -8M2 -17L2 -11',[4,-27]],
 rustreaper:['cloth','M-18 -2L-16 -16L-13 -22L-17 -29L-14 -36L-8 -40L1 -37L9 -39L15 -31L11 -19L14 -15L22 -20L22 -30L25 -40L31 -41L33 -38L28 -35L26 -12L25 2L21 3L20 -12L14 -9L16 1L10 2L4 -2L-4 2L-11 -1Z','M-11 -31L-8 -36L0 -33L7 -35L11 -29L8 -22L2 -19L-7 -23Z','M-12 -15L-8 -9L-11 -5M1 -17L1 -8L5 -4',[4,-27]],
 ribdrifter:['feet','M-24 -7L-11 -14L-11 -21L-7 -23L-4 -18L0 -22L4 -17L7 -21L10 -17L12 -24L20 -27L29 -23L30 -15L24 -13L20 -15L15 -7L17 1L12 2L9 -5L-4 -6L-9 2L-14 1L-13 -6L-20 -4Z','M-12 -14L-7 -18L10 -15L16 -13L12 -7L2 -8L-1 -11L-5 -9Z','M-6 -16L-7 -11M1 -17L1 -11M7 -15L6 -8',[25,-20]],
 lanternwarden:['flame','M-18 2L-18 -12L-13 -24L-16 -32L-7 -42L7 -44L16 -38L20 -33L16 -25L15 -19L20 -16L24 -22L29 -22L32 -16L31 -8L24 -6L22 -13L18 -9L21 1L13 0L7 3L-2 -3L-9 1Z','M-11 -31L-6 -38L6 -40L13 -33L11 -26L7 -20L-3 -22L-10 -24Z M24 -19L29 -20L30 -14L27 -9L24 -12Z','M-11 -14L-4 -10L-7 -4M6 -19L10 -13L5 -8',[4,-32]],
 bonehierophant:['cloth','M-30 0L-25 -11L-29 -20L-21 -28L-17 -27L-14 -36L-18 -44L-12 -48L-5 -41L3 -47L10 -44L15 -42L22 -47L26 -43L18 -32L18 -24L28 -19L33 0L19 -3L13 1L5 -3L-5 2L-12 -3L-21 1Z','M-10 -36L-4 -39L1 -34L9 -42L15 -35L13 -23L8 -17L1 -19L-7 -18L-12 -26Z','M-20 -14L-14 -17L-14 -10L-8 -8M4 -15L4 -7M20 -15L15 -11L21 -7',[6,-30]],
 ridgebuck:['feet','M-26 -4L-23 -16L-16 -23L-5 -20L4 -23L8 -29L4 -37L8 -42L15 -42L20 -36L17 -32L13 -34L14 -28L23 -27L28 -20L26 -15L18 -15L13 -10L14 2L8 2L4 -8L-7 -8L-13 1L-18 1L-16 -7Z','M-18 -15L-11 -20L-4 -16L2 -19L13 -24L17 -22L13 -17L6 -12L-4 -10L-13 -10Z','M-14 -17L-10 -14L-6 -16M0 -15L4 -14L9 -17',[21,-23]],
 screeowl:['wings','M-25 -26L-29 -18L-26 -12L-19 -13L-23 -6L-13 -7L-11 -10L-4 -5L1 0L6 -5L11 -6L16 -11L24 -12L26 -22L20 -26L17 -32L13 -31L8 -36L2 -31L-7 -32L-11 -37L-14 -30Z','M-21 -23L-16 -25L-10 -23L-5 -16L-2 -9L-10 -13L-14 -17Z M2 -26L7 -30L13 -27L14 -21L7 -17L2 -21Z','M-20 -18L-13 -17L-8 -14M3 -18L5 -15L10 -16',[14,-24]],
 loadstone:['stone','M-24 -3L-26 -11L-22 -25L-14 -31L-7 -27L-6 -36L3 -40L12 -37L15 -29L22 -27L26 -20L24 -9L19 -2L11 -3L7 1L-4 0L-10 -2L-16 2Z','M-19 -19L-13 -26L-5 -24L1 -33L10 -34L14 -27L8 -17L1 -18L-5 -11L-13 -12Z','M-14 -21L-8 -19L-6 -21L1 -17L6 -20L10 -18',[11,-27]],
 spanibex:['feet','M-31 -4L-28 -18Q-19 -28 -9 -27L3 -23L11 -29L8 -33L1 -35L-1 -42L5 -47L18 -47L24 -42L25 -36L27 -29L31 -26L34 -21L32 -15L21 -14L16 -9L15 2L8 2L7 -7L-6 -6L-13 2L-20 2L-18 -6Z','M7 -37L4 -41L9 -44L18 -43L21 -37L17 -32L13 -34L16 -38L13 -41L8 -41Z M-22 -17L-13 -24L-5 -21L1 -17L-11 -10L-21 -11Z','M-13 -19L-9 -16L-6 -18M22 -29L23 -25L26 -26',[28,-24]],
 galeroost:['wings','M-36 -29L-30 -41L-16 -42L-8 -37L2 -30L10 -40L17 -46L29 -46L38 -39L37 -31L32 -26L33 -20L25 -19L26 -13L17 -11L12 -7L11 -1L4 -2L-4 0L-9 -6L-19 -6L-14 -11L-24 -12L-22 -17L-32 -18L-30 -23Z','M-30 -35L-23 -38L-16 -36L-7 -30L-3 -23L2 -20L10 -26L16 -36L24 -42L32 -39L31 -32L23 -28L19 -22L11 -14L4 -11L-2 -15L-12 -22Z','M-27 -31L-19 -29L-12 -23M26 -38L22 -33L17 -29M9 -11L13 -14',[12,-26]],
 frostfox:['feet','M-29 -8Q-31 -19 -24 -27L-17 -31L-16 -23L-11 -21L-12 -15L-4 -16L4 -13L10 -20L12 -32L18 -28L21 -23L25 -22L29 -18L26 -14L17 -13L10 -8L9 1L4 1L3 -7L-11 -5L-16 1L-22 0L-20 -6Z','M-28 -15L-23 -25L-18 -26L-15 -20L-18 -13L-13 -10L-20 -9Z M8 -15L13 -21L17 -22L22 -17L17 -13Z','M-21 -20L-22 -15L-17 -12M-5 -13L2 -12',[23,-19]],
 quillice:['shell','M-24 -9L-25 -24L-19 -23L-20 -33L-11 -28L-9 -37L-3 -34L0 -28L6 -34L9 -26L16 -29L16 -21L23 -17L30 -14L29 -8L23 -5L18 -6L14 0L6 -2L0 1L-9 -2L-18 -3Z','M-20 -20L-16 -25L-13 -21L-9 -28L-4 -24L1 -25L5 -21L10 -24L15 -17L11 -10L2 -9L-4 -12L-13 -10L-18 -13Z','M-18 -21L-15 -16L-11 -18M-6 -23L-2 -18L4 -20M4 -13L9 -15',[21,-13]],
 snowveil:['float','M-19 -12Q-24 -24 -16 -29L-11 -31L-15 -38L-8 -40L-2 -33L4 -38L9 -32L17 -33L22 -28L22 -19L17 -15L19 -11L13 -8L7 -5L5 0L-1 -2L-6 -10L-13 -7Z','M-14 -24L-7 -29L0 -26L7 -29L15 -24L13 -18L6 -14L-1 -17L-7 -14L-13 -18Z','M-11 -24L-7 -26M6 -21L10 -23M2 -13L5 -10',[9,-24]],
 birchfang:['feet','M-34 -4L-30 -17L-24 -24L-19 -24L-20 -38L-14 -39L-7 -33L-2 -36L3 -34L8 -27L15 -31L17 -39L23 -37L25 -28L31 -24L36 -19L34 -10L24 -8L20 -4L20 2L13 2L11 -6L0 -7L-5 1L-13 1L-12 -8L-23 -6L-26 1L-32 0Z','M-25 -15L-19 -24L-13 -32L-8 -24L1 -29L10 -24L15 -21L9 -11L-1 -14L-9 -11L-15 -16L-20 -13Z','M-18 -22L-13 -25L-10 -20L-6 -21M3 -23L7 -21L10 -22M26 -11L24 -5L20 -7',[26,-23]],
 aurorapike:['coil','M-37 -9L-32 -18L-37 -26L-30 -30L-17 -21L-9 -23L-7 -35L-2 -37L4 -27L11 -29L15 -41L20 -36L21 -28L34 -27L39 -20L37 -15L29 -12L23 -13L17 -7L7 -5L0 -3L-14 -5L-24 -2Z','M-30 -22L-22 -21L-17 -15L-10 -16L0 -27L7 -21L16 -28L24 -25L28 -20L19 -16L16 -12L9 -13L-1 -9L-12 -10L-24 -10Z','M-18 -14L-11 -12L-7 -15M0 -21L6 -19L12 -21M14 -11L19 -13',[31,-21]],
 flamelizard:['coil','M-27 -7L-24 -15L-16 -18L-10 -14L-4 -18L-4 -24L1 -23L5 -19L12 -24L20 -24L23 -19L31 -15L31 -10L26 -8L17 -9L13 -3L14 1L10 2L6 -5L-5 -6L-11 1L-15 0L-13 -6L-22 -4Z','M-19 -12L-13 -15L-9 -11L-1 -17L6 -15L12 -19L16 -17L13 -11L6 -8L-5 -9L-14 -7Z','M-21 -9L-16 -10M-3 -14L2 -12L6 -14M21 -12L26 -11',[20,-17]],
 slagback:['shell','M-26 -5L-25 -16L-17 -20L-17 -29L-10 -32L-6 -36L2 -31L8 -34L16 -28L18 -21L23 -19L22 -15L29 -13L30 -7L25 -4L18 -6L14 1L7 -1L-1 1L-12 1L-16 -4L-21 -2Z','M-20 -15L-15 -20L-13 -28L-6 -30L2 -26L9 -29L15 -23L16 -17L8 -10L-1 -13L-9 -9L-16 -11Z','M-14 -24L-7 -21L-9 -16L-3 -17L1 -14M1 -26L4 -20L10 -19',[26,-11]],
 ashhanger:['many','M-29 -3L-25 -11L-21 -15L-23 -23L-17 -29L-10 -26L-8 -36L-1 -38L6 -32L14 -29L15 -23L22 -28L26 -23L24 -15L31 -8L30 -3L23 -9L20 -15L14 -10L8 -7L6 1L1 0L-3 -6L-11 -8L-15 -5L-18 2L-23 1L-20 -9Z','M-15 -22L-10 -23L-5 -29L-1 -32L5 -28L11 -23L8 -16L2 -13L-7 -15Z','M-12 -21L-7 -18L-3 -20L2 -16M6 -27L9 -23',[7,-24]],
 slagkeeper:['flame','M-24 1L-28 -12L-22 -22L-23 -34L-18 -39L-9 -39L-3 -44L6 -44L12 -39L20 -42L23 -36L22 -25L23 -21L31 -19L32 -7L28 0L21 -2L16 1L7 -2L0 0L-8 -3L-17 1Z','M-18 -31L-11 -37L-3 -35L4 -38L12 -34L18 -28L12 -20L10 -14L-7 -12L-15 -17Z M19 -17L27 -15L28 -9L23 -7L18 -10Z','M-17 -26L-10 -25L-6 -20L1 -21L5 -18M-7 -11L-6 -4L1 -2',[9,-29]],
 furnacedrake:['wings','M-37 -11L-31 -25L-29 -34L-19 -41L-7 -39L-8 -31L2 -26L13 -31L16 -43L22 -47L28 -44L26 -36L30 -30L37 -28L40 -22L36 -15L30 -13L23 -16L19 -10L20 -2L13 1L8 -3L2 1L-8 -1L-14 -4L-22 -2L-23 -9L-31 -7Z','M-29 -20L-25 -32L-20 -35L-12 -34L-16 -27L-9 -20L0 -17L8 -20L16 -26L22 -24L25 -18L16 -13L13 -7L0 -8L-8 -12L-18 -11L-23 -15Z','M-27 -27L-21 -26L-19 -22M-7 -19L-2 -15L3 -16L7 -12M23 -30L27 -30',[30,-25]],
 sealguard:['stone','M-16 1L-16 -10L-13 -18L-16 -25L-12 -30L-10 -39L-3 -42L9 -41L14 -34L12 -26L16 -21L23 -20L26 -17L25 -5L19 1L10 -1L6 2L-2 -1L-10 2Z','M-10 -33L-5 -38L7 -38L11 -32L9 -26L1 -22L-5 -24Z M11 -18L21 -16L22 -9L19 -3L11 -7Z','M-8 -29L-1 -32L7 -30M15 -14L17 -13L17 -8L21 -8',[8,-31]],
 inkserpent:['coil','M-26 -3Q-30 -10 -23 -18Q-19 -20 -16 -15L-18 -11L-12 -10L-7 -17L-2 -17L1 -25L6 -27L5 -36L10 -36L15 -29L19 -35L25 -35L24 -29L30 -24L32 -17L26 -11L20 -13L13 -8L9 -2L0 -1L-7 -4L-15 1L-22 0Z','M-20 -13L-18 -10L-11 -9L-6 -13L3 -22L9 -26L14 -24L11 -17L6 -11L1 -5L-8 -6L-16 -3L-21 -7Z','M-8 -8L-6 -11L-3 -10L2 -14M20 -23L24 -22',[26,-21]],
 roofbell:['flame','M-17 -2L-17 -15L-11 -22L-11 -26L-20 -24L-21 -30L-11 -34L-6 -41L1 -38L5 -35L15 -35L20 -30L22 -25L17 -25L12 -29L12 -22L17 -16L20 0L14 0L10 2L3 -2L-4 1L-10 -2Z','M-10 -28L-5 -34L5 -34L12 -28L10 -23L-7 -23Z M-8 -18L0 -22L9 -19L13 -11L11 -5L5 -3L-6 -7L-9 -11Z','M-8 -31L-4 -28L8 -28M-7 -14L0 -11L7 -14',[4,-15]],
 scalejudge:['ring','M-24 -2L-21 -17L-16 -20L-15 -28L-10 -33L-7 -44L1 -46L9 -42L13 -35L15 -26L19 -25L22 -28L26 -27L24 -22L32 -18L29 -12L23 -12L20 -18L15 -14L19 1L10 2L2 -1L-6 2L-14 -2Z','M-10 -33L-6 -41L1 -42L8 -38L10 -33L5 -28L-3 -28L-8 -30Z M-13 -17L-6 -22L5 -20L16 -19L13 -7L5 -3L-4 -7L-12 -7Z','M-12 -16L0 -14L13 -17M-3 -34L5 -34M16 -19L21 -16L24 -18',[7,-35]],
 goldenjanus:['ring','M-30 -2L-27 -16L-29 -25L-24 -32L-24 -38L-17 -46L-9 -43L-4 -34L4 -34L9 -43L17 -46L24 -38L24 -32L29 -25L27 -17L33 -1L18 -3L12 1L5 -2L-4 1L-8 -2L-16 2L-23 0Z','M-24 -34L-18 -41L-11 -39L-6 -32L-7 -25L-14 -21L-20 -25Z M6 -32L11 -39L18 -42L24 -36L23 -28L17 -23L10 -24Z','M-13 -17L-6 -13L0 -16L8 -13L15 -16M-5 -9L0 -7L6 -9',[14,-33,-14,-33]],
 starjelly:['float','M-26 -19Q-26 -30 -16 -35L-10 -33L-3 -41L3 -39L7 -35L14 -40L20 -34L27 -29L28 -21L22 -16L20 -11L15 -8L16 -2L10 -1L6 -10L1 -11L0 -2L-5 1L-7 -8L-10 -13L-15 -9L-18 -11L-17 -16Z','M-21 -24L-16 -31L-7 -30L-1 -36L3 -31L9 -29L16 -35L20 -30L23 -25L15 -21L8 -23L4 -18L-4 -21L-11 -18Z','M-12 -26L-7 -25L-4 -29M3 -27L7 -25L12 -29M18 -25L21 -27',[6,-21]],
 voidmantis:['many','M-24 -3L-21 -14L-13 -21L-11 -27L-14 -40L-10 -41L-5 -31L0 -34L5 -30L10 -34L17 -39L21 -38L25 -31L22 -26L17 -25L13 -20L20 -17L29 -25L32 -24L31 -17L24 -11L16 -12L12 -6L12 1L6 2L1 -6L-7 -4L-10 2L-15 0L-12 -8L-19 -7Z','M-10 -20L-6 -26L0 -29L6 -25L10 -23L6 -16L2 -10L-4 -11L-6 -16Z M17 -32L20 -34L23 -31L20 -28Z','M-7 -20L-3 -21L1 -19L3 -16M15 -9L18 -15L24 -14',[15,-28]],
 seamshade:['cloth','M-22 1L-21 -7L-15 -15L-15 -20L-20 -27L-16 -36L-11 -37L-4 -41L0 -36L5 -40L10 -35L17 -32L19 -24L15 -17L18 -14L17 -9L24 -5L24 0L16 -3L11 -1L5 -5L0 1L-5 -3L-11 2L-16 -3Z','M-14 -28L-8 -33L-3 -31L2 -32L8 -35L13 -29L14 -24L8 -20L2 -17L-2 -23L-7 -21L-12 -23Z','M-13 -12L-7 -14L-3 -10L1 -13L5 -8L9 -10M-8 -29L-4 -26L0 -27',[9,-27]],
 seamtailor:['cloth','M-33 0L-27 -9L-24 -23L-30 -27L-29 -32L-23 -36L-17 -29L-12 -26L-9 -34L-13 -40L-7 -47L2 -49L10 -45L16 -37L14 -28L20 -24L24 -33L25 -41L30 -44L34 -42L32 -35L29 -26L26 -17L32 0L24 -3L16 2L9 -2L4 2L-4 -3L-11 2L-18 -2L-23 3Z','M-11 -35L-5 -43L2 -46L9 -42L12 -35L6 -29L3 -25L-5 -28Z M-17 -23L-10 -22L-7 -17L-13 -14L-19 -17Z','M-9 -21L-3 -16L2 -18L7 -14L12 -16M19 -17L23 -21L27 -22M-8 -35L-3 -33',[8,-36]],
 bellsoul:['ring','M-37 -17L-37 -27L-31 -32L-22 -33L-18 -39L-14 -35L-10 -37L-7 -47L2 -51L9 -47L13 -38L17 -36L21 -40L28 -36L31 -31L36 -29L39 -22L34 -16L31 -11L27 -5L19 -4L15 1L6 -1L1 2L-8 -3L-14 0L-19 -5L-28 -3L-30 -10Z','M-26 -19L-25 -28L-15 -30L-7 -28L-3 -35L3 -39L8 -35L13 -28L21 -31L28 -27L30 -19L20 -14L14 -10L6 -13L-1 -8L-7 -11L-15 -9L-22 -14Z','M-24 -22L-18 -25L-13 -21L-9 -23M15 -22L20 -24L24 -21M-3 -18L2 -14L7 -19',[3,-31,-17,-23,21,-23]]
};
const ink='#1b1721';
const hexMix=(a,b,ratio)=>{
 const av=Number.parseInt(a.slice(1),16),bv=Number.parseInt(b.slice(1),16),x=n=>Math.round((av>>n&255)*(1-ratio)+(bv>>n&255)*ratio).toString(16).padStart(2,'0');
 return '#'+x(16)+x(8)+x(0);
};
const HUES=Object.fromEntries(all.map(b=>[b.id,[
 hexMix(b.hue,'#222338',.36),hexMix(b.hue,'#d9c5af',.22),hexMix(b.hue,'#f2e2be',.48)
]]));
const circle=(c,x,y,rx,ry,fill,stroke,width=1.65)=>{
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);
 if(fill){c.fillStyle=fill;c.fill();}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
};
const strokePath=(c,svg,fill,stroke,w=2)=>{
 const p=new Path2D(svg);
 if(fill){c.fillStyle=fill;c.fill(p);}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p);}
};
const PATH_CACHE={};
function profilePaths(kind,values){
 return PATH_CACHE[kind]??=(values.slice(1,4).map(s=>new Path2D(s)));
}
const SPARK='M 0 -4 Q 1.4 -1.2 4 0 Q 1.4 1.1 0 4 Q -1.4 1.1 -4 0 Q -1.4 -1.2 0 -4 Z';
export function drawCampaignBeast(c,e,{flash=!!e.flash,waking=!!e.warn,steps=0}={}){
 const id=e.campaignKind,figure=FIGURES[id],record=CAMPAIGN_BEAST_BY_ID[id];
 if(!figure||!record)return false;
 const [profile,,,,eyes]=figure,[body,mask,detail]=profilePaths(id,figure),[shadow,mid,pale]=HUES[id];
 const aura=waking?'#f7dab0':record.element==='curse'?'#e1b7d5':record.element==='ice'?'#d1edf0':record.element==='fire'?'#ffd4a8':record.element==='thunder'?'#f3dba5':pale;
 const elemental=e.fury?'#fff0c1':aura;
 c.save();c.lineJoin=c.lineCap='round';
 if(profile==='wings'){c.translate(0,steps*.65);c.scale(1+steps*.032,1-steps*.035);}
 if(profile==='float'){c.translate(0,steps*1.65);c.scale(1+steps*.06,1);}
 if(profile==='coil'){c.scale(1+steps*.018,1);c.translate(steps*.54,0);}
 if(profile==='feet'&&e.dash>0)c.rotate(.11);
 if(profile==='ring'){
  c.save();c.translate(-1,-29);c.rotate(steps*.055);
  const h=record.kind==='boss'?18:14,fade=record.kind==='boss'?22:12;
  circle(c,0,-8,h,fade,null,elemental+'a7',record.kind==='boss'?1.8:1.25);
  for(const f of [-1,1]){c.save();c.translate(f*h,-9);strokePath(c,SPARK,elemental+'7a',null);c.restore();}
  c.restore();
 }
 if(e.fury)circle(c,0,-16,record.r*.57,record.r*.61,elemental+'15',elemental+'5f',1.25);
 c.fillStyle=flash?'#f7e8d7':record.hue;c.fill(body);c.strokeStyle=ink;c.lineWidth=e.boss?2.55:2.25;c.stroke(body);
 c.fillStyle=flash?mid:shadow;c.fill(mask);c.strokeStyle=ink;c.lineWidth=1.35;c.stroke(mask);
 c.strokeStyle=waking?elemental:mid;c.lineWidth=waking?1.95:1.48;c.stroke(detail);
 if(profile==='flame'){
  const px=record.kind==='boss'?24:-1,py=record.kind==='boss'?-15:-36;
  c.save();c.translate(px,py+steps*.85);c.scale(waking?1.28:.82,1);
  strokePath(c,'M-2 4Q-6 1 -3 -2Q-4 -5 0 -8Q0 -4 3 -3Q6 2 2 4Z',elemental,ink,1.1);
  circle(c,.5,1,1.3,1.5,'#fff1cf');c.restore();
 }
 for(let i=0;i<eyes.length;i+=2){
  const x=eyes[i],y=eyes[i+1];
  if(profile==='ring'||profile==='stone')circle(c,x,y,waking?2.75:2.0,waking?2.5:1.65,elemental,ink,.85);
  else{circle(c,x,y,waking?2.5:1.9,1.8,elemental,ink,.8);circle(c,x+.4,y-.15,.65,1.0,'#372433');}
 }
 if(waking&&profile==='float'){c.save();c.translate(3,-27+steps);strokePath(c,SPARK,elemental,null);c.restore();}
 c.restore();return true;
}
