import {REGIONS,REGION_TASKS} from './campaign-world.mjs?v=23';
// In-world scenery for campaign chapters. Canvas primitives share the ink and
// straight-on footpoint lighting of the forest. Only the current chapter's
// inexpensive ground plate is retained, to fit mobile canvas memory limits.
export const REGIONAL_PALETTES = {
 // floor, mottling, roads, local silhouette, accent, weather
 plains:    ['#4e5447','#62664a','#918463','#566054','#ddbd77','seeds'],
 cave:      ['#303843','#404657','#526674','#495773','#93d5d1','drips'],
 graveyard: ['#42404f','#555061','#70657b','#676176','#bea6d2','mist'],
 snow:      ['#6d8190','#879da6','#8394a4','#4c677d','#e9edf0','snow'],
 mountain:  ['#414655','#585e68','#686e77','#596278','#d5d3a0','gust'],
 volcano:   ['#443b43','#583f43','#735349','#5e4653','#ee9d68','embers'],
 temple:    ['#4f4e52','#696456','#9d8b6e','#817f73','#ead7a1','motes'],
 abyss:     ['#262738','#384059','#485370','#45435f','#c7b2e5','rift']
};
const TAU=Math.PI*2, INK='#1b1721';
function seeded(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
export const regionalPalette=field=>REGIONAL_PALETTES[field]??null;

export function campaignScenery(world,projection){
 const cache=new Map();
 let last=null;
 function fieldMap(id){
  if(cache.has(id))return cache.get(id);
  const rnd=seeded(id.split('').reduce((a,b)=>Math.imul(a,37)+b.charCodeAt(0),811)),props=[];
  // Pairs of chapter-specific props sit on either side of the travel lane,
  // with smaller props scattered between. Names/loot stay easy to see.
  for(let i=0;i<122;i++){
   const x=130+rnd()*(world.w-260),y=600+rnd()*(world.h-1200),s=.6+rnd()*.65,v=rnd();
   props.push({x,y,s,v,k:i%5});
  }
  props.sort((a,b)=>a.y-b.y);cache.set(id,props);return props;
 }
 function groundPlate(id){
  if(last?.id===id)return last.canvas;
  if(last)last.canvas.width=last.canvas.height=1;
  const p=regionalPalette(id),rnd=seeded(71829+id.charCodeAt(0)*51),canvas=document.createElement('canvas');
  canvas.width=1640;canvas.height=Math.round(1640*world.h*projection/world.w);
  const c=canvas.getContext('2d',{alpha:false});
  const sx=canvas.width/world.w,sy=canvas.height/world.h;
  c.scale(sx,sy);c.fillStyle=p[0];c.fillRect(0,0,world.w,world.h);
  for(let i=0;i<53;i++){
   const x=rnd()*world.w,y=rnd()*world.h,rx=115+rnd()*390,ry=120+rnd()*370;
   c.save();c.translate(x,y);c.scale(rx,ry);
   const a=c.createRadialGradient(0,0,0,0,0,1);a.addColorStop(0,p[1]+'88');a.addColorStop(1,p[1]+'00');c.fillStyle=a;c.fillRect(-1,-1,2,2);c.restore();
  }
  for(let i=0;i<2400;i++){
   const x=rnd()*world.w,y=rnd()*world.h,r=2+rnd()*24;
   c.beginPath();c.ellipse(x,y,r,r*.46+.8,(rnd()-.55)*.9,0,TAU);
   c.fillStyle=i%3===0?p[4]+'22':i%3===1?INK+'20':p[1]+'b8';c.fill();
  }
  if(id==='cave'||id==='snow')for(let i=0;i<12;i++){
   const x=520+i*247+rnd()*88,y=world.h*.5+(i%2?1:-1)*(180+rnd()*600);
   const rx=60+rnd()*92,ry=35+rnd()*30;
   c.beginPath();c.ellipse(x,y,rx,ry,.1,0,TAU);c.fillStyle=id==='cave'?'#557b852a':'#b7d4df47';c.fill();
   c.strokeStyle=p[4]+'29';c.lineWidth=2.8;c.stroke();
   for(let j=0;j<3;j++){
    const u=x+(j-1)*rx*.36,v=y+(j-1)*ry*.34;
    c.beginPath();c.moveTo(u-rx*.26,v);c.lineTo(u+rx*.22,v-2);c.stroke();
   }
  }
  if(id==='cave'||id==='volcano')for(let i=0;i<38;i++){
   const x=rnd()*world.w,y=rnd()*world.h,len=35+rnd()*65,thick=id==='cave'?3:2;
   c.beginPath();c.moveTo(x-len,y);c.lineTo(x-len*.3,y+len*.47);c.lineTo(x+len*.15,y+len*.19);c.lineTo(x+len*.58,y+len*.52);
   c.strokeStyle=INK+'55';c.lineWidth=thick+6;c.stroke();c.strokeStyle=p[4]+'62';c.lineWidth=thick;c.stroke();
  }
  if(id==='temple'||id==='abyss')for(let i=0;i<33;i++){
   const x=rnd()*world.w,y=rnd()*world.h,l=38+rnd()*110,r=l*.51;
   c.beginPath();c.moveTo(x-l,y);c.lineTo(x,y-r);c.lineTo(x+l,y);c.lineTo(x,y+r);c.closePath();
   c.strokeStyle=p[4]+'35';c.lineWidth=2.8;c.stroke();
  }
  last={id,canvas};return canvas;
 }
 function drawSprite(a,o,id,time){
  const {c,shape,line,path,ellipse,glint}=a,p=regionalPalette(id);
  const s=o.s,v=o.v,c2=p[3],c3=p[4],shad='#17182485';
  a.setLocal(o);c.scale(s,s);
  c.lineCap=c.lineJoin='round';
  if(id==='plains'){
   if(o.k===0){
    ellipse(0,5,42,11,shad);
    path('M -10 2 L -6 -41 L -11 -54 L 1 -56 L 7 -42 L 11 0 Z','#896a57',INK,3);
    path('M -44 -37 Q -53 -52 -33 -64 Q -32 -85 -1 -83 Q 15 -96 29 -71 Q 51 -69 46 -50 Q 44 -33 31 -32 Z',v<.5?'#74744f':'#74654e',INK,3.4);
    line([[-31,-62],[-20,-68],[-10,-68]],'#a1935e',2.2);line([[0,-59],[16,-63],[29,-57]],'#a1935e',2.2);
   }else{
    for(let j=0;j<4;j++){const x=j*8-12,k=14+((j*67+Math.floor(v*35))%18),sway=Math.sin(time*2+v*6+j*.3)*3;
     line([[x,0],[x+sway*.33,-k*.52],[x+4+sway,-k]],'#787a4c',2.7);
     ellipse(x+4+sway,-k,2.6,4,c3,INK,1.2);
    }
   }
  }else if(id==='cave'){
   if(o.k===0||o.k===4){
    ellipse(0,3,35,10,shad);
    shape([[-34,0],[-35,-38],[-23,-72],[25,-76],[36,-56],[40,0],[16,0],[18,-42],[-12,-45],[-15,0]],'#55576c',INK,3.7);
    line([[-28,-11],[-26,-40],[-17,-63],[17,-67]],'#74778e',3);
    shape([[-27,-40],[-9,-46],[-4,-34],[-14,-16]],c2,INK,1.8);
    ellipse(28,-49+Math.sin(time*3+v)*6,1.65,2.9,c3);
   }else{
    ellipse(0,5,31,10,shad);
    for(let i=-1;i<2;i++){
     const x=i*15,y=i?19:38,r=i?8:10,k=-7;
     shape([[x-r,k],[x-r-4,k-y*.69],[x-2,k-y],[x+r,k-y*.69],[x+r,k]],v>.45?'#568587':'#607486',INK,2.5);
     line([[x,k-y+4],[x+r*.43,k-y*.64],[x+r*.5,k-4]],c3,1.35);
    }
    if(v>.5)glint(4,-48+Math.sin(time*2)*2,3,c3);
   }
  }else if(id==='graveyard'){
   if(o.k===0){
    ellipse(0,2,29,11,shad);
    path('M -21 2 L -22 -52 L -30 -62 L -11 -70 L 3 -57 L 13 -59 L 29 -44 L 23 1 Z','#625a70',INK,3.6);
    line([[-12,-56],[-12,-21],[-5,-12]],'#9791a1',2.2);
    line([[-22,-29],[-12,-32],[-4,-24],[-11,-15]],INK,1.9);
    glint(12,-37,4,c3);
   }else if(o.k<4){
    ellipse(0,4,25,9,shad);
    shape([[-19,0],[-20,-27],[-13,-35],[-4,-36],[1,-28],[10,-31],[18,-23],[18,0]],'#777288',INK,2.6);
    line([[-11,-25],[5,-25]],'#a8a0ab',1.3);line([[-12,-19],[5,-19]],'#a8a0ab',1.3);
    line([[11,-13],[7,-9],[11,-6],[5,0]],'#3b3649',1.4);
   }else{
    path('M -24 0 Q -13 -15 -23 -19 M -12 1 Q 6 -8 0 -22 M 3 1 Q 15 -10 22 -9',null,'#8b7b91',2.3);
    for(let i=-1;i<2;i++)glint(i*11,-15-(i===0?8:0),4,c3);
   }
  }else if(id==='snow'){
   if(o.k<2){
    ellipse(0,3,43,12,shad);shape([[-5,1],[-7,-32],[9,-32],[10,0]],'#74616a',INK,2.8);
    shape([[-38,-18],[-24,-37],[-31,-37],[-18,-59],[-22,-59],[0,-91],[22,-59],[17,-59],[33,-39],[27,-38],[40,-18],[10,-23],[-7,-17],[-25,-24]],c2,INK,3.5);
    shape([[-22,-61],[0,-91],[20,-62],[10,-66],[3,-58],[-10,-64]],'#b8ccd6',null);
    shape([[-35,-20],[-22,-38],[-7,-35],[3,-39],[22,-34],[27,-37],[36,-20],[14,-25],[1,-20],[-18,-26]],'#b8ccd6',null);
   }else{
    ellipse(0,4,29,10,shad);
    shape([[-27,1],[-24,-13],[-6,-31],[14,-24],[27,-15],[31,0]],'#7997a9',INK,2.4);
    shape([[-24,-12],[-7,-30],[8,-26],[14,-21],[2,-22],[-9,-16]],'#d2e1e5',null);
    line([[-18,-11],[-10,-7],[-1,-10]],'#abc2cd',1.3);
   }
  }else if(id==='mountain'){
   if(o.k===0){
    ellipse(0,0,35,9,shad);
    shape([[-26,1],[-23,-28],[-14,-45],[-6,-75],[17,-69],[23,-37],[38,-9],[30,0]],'#626879',INK,3.4);
    line([[-15,-42],[-4,-66],[7,-62]],'#a2a0a0',2.5);
    line([[21,-47],[17,-26],[29,-15]],'#48495c',2.2);
   }else if(o.k===3){
    ellipse(0,2,20,8,shad);shape([[-9,1],[-11,-29],[-5,-48],[6,-47],[13,-26],[10,1]],'#747385',INK,3);
    line([[-11,-53],[9,-55],[15,-48]],'#c4b69c',2.2);
    glint(0,-57+Math.sin(time*3)*3,4,c3);
   }else{
    ellipse(0,5,32,8,shad);
    for(let i=-1;i<2;i++)shape([[i*16-11,1],[i*16-9,-7],[i*16+8,-12],[i*16+15,-3],[i*16+9,1]],'#747888',INK,2);
   }
  }else if(id==='volcano'){
   if(o.k<2){
    ellipse(0,4,42,12,shad);
    shape([[-37,0],[-30,-29],[-17,-37],[-14,-57],[0,-69],[17,-61],[28,-36],[38,-9],[32,0]],v>.5?'#624b56':'#553e50',INK,4);
    line([[-21,-22],[-17,-35],[-5,-44],[2,-59]],'#b36e55',2.8);
    line([[3,-15],[3,-27],[13,-36],[15,-45]],'#d38658',2.1);
   }else{
    ellipse(0,4,30,10,shad);
    shape([[-27,0],[-26,-13],[-13,-21],[8,-23],[26,-9],[28,0]],'#5d4550',INK,2.4);
    line([[-20,-10],[-10,-7],[1,-14],[7,-10],[16,-9]],'#c68159',2);
    if(o.k===4)glint(7,-22+Math.sin(time*3+v)*3,3,c3);
   }
  }else if(id==='temple'){
   if(o.k<2){
    ellipse(0,2,29,10,shad);
    shape([[-21,0],[-22,-9],[-16,-13],[-16,-76],[-23,-78],[-23,-87],[22,-87],[22,-76],[16,-74],[16,-10],[21,-8],[22,0]],v>.6?'#7a807d':'#8c8274',INK,3.5);
    line([[-10,-75],[-10,-13]],'#beb09a',2.4);line([[4,-71],[4,-20]],'#a9a093',1.25);
    line([[-19,-7],[17,-7]],'#bab298',2.4);
   }else{
    ellipse(0,4,23,9,shad);
    shape([[-19,1],[-20,-11],[-9,-15],[10,-15],[20,-10],[20,1]],'#8a8577',INK,2.7);
    shape([[-9,-13],[-9,-32],[7,-35],[11,-14]],'#665e60',INK,2.6);
    ellipse(1,-29,4,4,'#d4af75',INK,1.3);glint(0,-42+Math.sin(time*3+v)*2.5,3,c3);
   }
  }else{
   if(o.k<2){
    ellipse(0,3,42,12,shad);
    shape([[-38,-3],[-21,-22],[-12,-33],[-9,-57],[12,-84],[27,-59],[36,-22],[30,-1],[-10,2]],'#524b6b',INK,3.6);
    shape([[-2,-53],[12,-83],[22,-65],[20,-37],[9,-27],[-2,-15]],'#686183',INK,2.4);
    line([[2,-48],[9,-59],[9,-47],[17,-42],[10,-34]],c3,2);
   }else{
    const b=Math.sin(time*2+o.v*11)*3;
    ellipse(0,3,24,9,shad);
    shape([[-17,-10+b],[-16,-23+b],[-1,-35+b],[17,-25+b],[17,-10+b],[0,-2+b]],'#595074',INK,2.6);
    shape([[-7,-21+b],[2,-27+b],[11,-21+b],[2,-14+b]],'#767196',c3,1.25);
    if(o.k===4)glint(-10,-37+b,2.8,c3);
   }
  }
  c.restore();
 }
 function route(a,story,id,time){
  const {c,at,line,ellipse,glint,z}=a,p=regionalPalette(id);
  const waypoints=story.places??[],camp=story.camp;
  const m=waypoints.find(x=>x.id==='gate'),boss=waypoints.find(x=>x.kind==='boss'&&x.id!=='gate');
  const start=camp??{x:420,y:world.h/2},end=m??{x:2550,y:start.y};
  const road=story.route?.length>1?story.route.map(([x,y])=>at(x,y)):[at(start.x,start.y),at(830,start.y-62),at(1340,start.y+100),at(1930,(end.y+start.y)*.5-79),at(end.x,end.y),at(boss?.x??3490,boss?.y??end.y)];
  const span=id==='mountain'?44:id==='temple'?68:51;
  line(road,p[1]+'77',(span+26)*z);line(road,p[2]+'70',span*z);
  if(id==='plains'&&story.side?.escort&&!story.flags?.trial){
   const guide=waypoints.find(o=>o.kind==='guide-quest');
   const next=REGION_TASKS.plains.path[story.side.escort.step];
   if(guide&&next){
    c.save();c.setLineDash([4*z,9*z]);line([at(guide.x,guide.y),at(...next)],p[4]+'b0',2.4*z);c.restore();
   }
  }
  if(id==='temple'||id==='abyss'){
   c.save();c.setLineDash([10*z,15*z]);line(road,p[4]+'86',1.9*z);c.restore();
  }
  // Dormant machinery reveals where the timed telegraphs can appear.
  // Active danger is still rendered by the engine's standard hazard ring.
  const hazards=story.landHazards??(REGIONS[id]?.hazards??[]).map(([x,y,r])=>({x,y,r}));
  for(const {x:hx,y:hy,r,quenched} of hazards){
   if(quenched)continue;
   const [x,y]=at(hx,hy),size=r*z;
   if(x+size<0||x-size>a.w||y+size*projection<0||y-size*projection>a.h)continue;
   ellipse(x,y,size,size*projection,p[4]+'0a',p[4]+'39',1.5*z);
   ellipse(x,y,size*.69,size*.69*projection,null,p[4]+'25',1*z);
   for(let i=0;i<4;i++){
    const angle=(i+.5)*TAU/4;
    glint(x+Math.cos(angle)*size*.89,y+Math.sin(angle)*size*.89*projection,2.1*z,p[4]+'70');
   }
   const jitter=Math.sin(time*1.75+hx)*1.8*z;
   if(id==='volcano'||id==='mountain'||id==='abyss'){
    line([[x-16*z,y+4*z],[x-6*z,y-3*z],[x+2*z,y+2*z],[x+13*z,y-6*z]],p[4]+'61',1.8*z);
   }else if(id==='cave'||id==='snow'){
    ellipse(x-jitter,y-4*z,4.2*z,2.9*z,null,p[4]+'60',1.3*z);
    ellipse(x+7*z,y+2*z,2.1*z,1.5*z,null,p[4]+'60',1*z);
   }else if(id==='plains'){
    line([[x-12*z,y+3*z],[x-5*z+jitter,y-1*z],[x+9*z,y-1*z]],p[4]+'62',1.8*z);
   }else glint(x,y-3*z,4.3*z,p[4]+'72');
  }
  // Low-opacity movement remains behind creatures and phase indicators.
  for(let i=0;i<24;i++){
   const x=((i*65.27+time*(id==='snow'?44:12)+a.w*200)%a.w),y=((i*77.31-time*9+a.h*200)%a.h);
   if(id==='graveyard'||id==='mountain'){if(i<8)ellipse(x,y,(30+i*7)*z,(2+i*.35)*z,p[4]+'14');}
   else if(id==='cave')line([[x,y],[x,y+4*z]],p[4]+'28',1*z);
   else if(id==='abyss'||id==='temple'){if(i<13)glint(x,y,1.7*z,p[4]+'42');}
   else ellipse(x,y,1.3*z,1.1*z,p[4]+(i%3===0?'75':'45'));
  }
 }
 return {groundPlate,fieldMap,drawSprite,route};
}

export function regionalExit(a,o,id,time,open=true){
 const p=regionalPalette(id),{c,shape,line,ellipse,glint}=a;
 a.setLocal(o);
 ellipse(0,3,44,12,'#15152291');
 shape([[-35,0],[-35,-47],[-20,-56],[-9,-56],[-10,-43],[-20,-39],[-21,0]],p[3],INK,3.7);
 shape([[20,0],[20,-39],[10,-43],[9,-56],[21,-56],[36,-47],[36,0]],p[3],INK,3.7);
 line([[-32,-5],[-32,-43],[-20,-49]],p[4]+'9c',2);
 line([[32,-5],[31,-43],[21,-49]],p[4]+'9c',2);
 const b=Math.sin(time*3)*2;
 if(open){
  ellipse(0,-17,22,29,p[4]+'26');ellipse(0,-17,14,23,null,p[4]+'83',2);
  glint(0,-30+b,8,p[4]);glint(0,-30+b,3,'#fff5de');
 }else{
  shape([[-18,0],[-18,-38],[-7,-44],[7,-44],[18,-38],[18,0]],p[0],INK,3.1);
  line([[-13,-37],[0,-30],[13,-36]],p[3],2.3);
  line([[-13,-16],[0,-22],[13,-16]],p[3],2.3);
 }
 c.restore();
}

// Optional encounters each have a physical object that explains the action,
// not a shared reskinned quest icon. Completion changes the object in-place.
export function regionalQuest(a,o,story,time){
 const id=story.field,p=regionalPalette(id);
 if(!p)return;
 const {c,shape,line,path,ellipse,glint}=a,accent=p[4],done=!!o.done;
 const bob=Math.sin(time*3+o.x*.12),pulse=done?'#9cb5ab':accent;
 let marker=-48;
 a.setLocal(o);ellipse(0,2,28,9,'#1b182379');
 if(o.kind==='guide-quest'){
  // A warm straw cloak and tall wind-pennant keep the escort separate from mobs.
  path('M -19 0 Q -22 -12 -12 -22 L 9 -23 Q 19 -16 20 -2 L 12 1 L -7 -2 Z','#967855',INK,2.9);
  ellipse(-1,-30+bob*.65,13,10,'#c49f78',INK,2.35);
  path('M -23 -30 L -14 -34 L -9 -43 L 5 -43 L 12 -35 L 23 -31 L 12 -25 L -15 -25 Z','#bfa773',INK,2.8);
  line([[-13,-32],[-3,-34],[11,-33]],'#e7c88a',1.45);
  line([[-16,-9],[-5,-16],[1,-11],[10,-17]],'#dbc18a',1.6);
  line([[18,-1],[22,-48]],'#7f6650',2.7);
  shape([[22,-47],[34,-44],[25,-37],[21,-38]],'#d9ad63',INK,1.55);
  marker=-53;
 }else if(id==='cave'){
  // Waist-high watergate. Lowered solid panel before activating; raised when open.
  shape([[-26,0],[-26,-24],[-16,-35],[-6,-35],[-6,-24],[-14,-19],[-14,0]],'#6b7c8b',INK,3);
  shape([[14,0],[14,-19],[6,-24],[6,-35],[17,-35],[26,-24],[26,0]],'#6b7c8b',INK,3);
  const rise=done?13:0;shape([[-15,-2-rise],[-15,-24-rise],[15,-24-rise],[15,-2-rise]],'#435a70',INK,2.4);
  line([[-11,-13-rise],[1,-10-rise],[10,-14-rise]],accent,2.1);
  line([[26,-7],[31,-30]],'#a8b0a2',3.3);ellipse(31,-31,3.7,3.7,done?pulse:'#c89478',INK,1.5);
  marker=-43;
 }else if(id==='graveyard'){
  path('M -23 2 L -22 -31 Q -13 -48 0 -48 Q 16 -47 23 -33 L 23 2 Z','#746981',INK,3.4);
  path('M -18 -12 Q -10 -22 1 -20 Q 12 -20 18 -12',null,'#9686a5',2.2);
  ellipse(0,-1,14,7,'#665879',INK,2.05);
  if(done){ellipse(0,-21,11,15,accent+'24');path('M -6 -13 Q -10 -18 -3 -22 Q 2 -31 4 -24 Q 9 -20 6 -14 Q 2 -10 -6 -13 Z','#efd5ab',INK,1.4);}
  else {ellipse(0,-13,3,3,'#5e526a');line([[-4,-11],[4,-11]],'#ae92bb',1.5);}
  marker=-51;
 }else if(id==='snow'&&o.step===0){
  const trail=[[-28,-2],[-19,-13],[-8,-2],[6,-17],[17,-4],[26,-16]];
  if(!done)ellipse(-1,-6,38,17,'#a5c0cf2a','#355268',1.6);
  for(const [x,y] of trail){
   ellipse(x,y,done?3:5,3.3,done?'#91a9b667':'#345266',done?null:'#d7e6e9',1.25);
   if(!done)ellipse(x+3,y-3,3,2,'#4c6a7d');
  }
  marker=-31;
 }else if(id==='snow'){
  shape([[-26,0],[-25,-17],[-15,-22],[16,-23],[25,-17],[25,0]],'#698397',INK,2.8);
  shape([[-27,-13],[-23,-27],[-11,-32],[16,-31],[26,-24],[25,-13]],done?'#88808a':'#b4cbd8',INK,2.7);
  if(!done)path('M -22 -16 Q -4 -23 4 -16 Q 13 -19 20 -15',null,'#e2edf1',2.5);
  else line([[-21,-12],[22,-12]],accent,1.6);
  ellipse(0,-13,3.5,4.5,'#d6b188',INK,1.5);marker=-37;
 }else if(id==='volcano'){
  path('M -27 -3 L -27 -12 L -18 -17 L -12 -15 L -12 -43 L 11 -43 L 11 -13 L 25 -13 L 26 -3 Z','#80554f',INK,3.3);
  ellipse(0,-30,16,16,'#443843',INK,2.6);
  const ang=done?Math.PI/6:0;
  for(let i=0;i<4;i++){const j=ang+i*TAU/4;line([[0,-30],[Math.cos(j)*12,-30+Math.sin(j)*12]],done?'#93b6a2':'#d39467',2.6);}
  ellipse(0,-30,3,3,'#e0ad7c',INK,1.2);marker=-51;
 }else if(id==='temple'){
  shape([[-20,1],[-18,-9],[-7,-15],[-3,-43],[6,-43],[8,-12],[17,-7],[18,1]],'#988971',INK,2.7);
  const points=done?[[-12,-18],[-16,-49],[-4,-60],[16,-52],[19,-26],[4,-14]]:[[-6,-18],[-16,-44],[-8,-58],[7,-55],[18,-35],[13,-21]];
  shape(points,done?'#acc5c4':'#777d86',INK,3.2);
  line([[3,-23],[-5,-38],[2,-48]],done?'#e7efe0':'#a8a5a1',2.1);
  if(done){line([[6,-42],[39,-56]],accent+'7a',3.5);glint(10,-46,4,'#f4eabd');}
  marker=-62;
 }else if(id==='abyss'){
  ellipse(0,-8,26,13,'#36324b');
  shape([[-25,-1],[-20,-16],[-11,-23],[10,-24],[20,-14],[24,-1]],'#605470',INK,3);
  c.save();c.translate(0,-8+bob*2);
  if(done){glint(-4,-24,8,'#9c8faa');glint(12,-22,3,'#a49cbb');}
  else{
   path('M -18 -12 Q -17 -45 0 -45 Q 16 -45 18 -12 L 10 -6 L -11 -8 Z','#756588',INK,2.8);
   line([[-11,-13],[5,-26],[-1,-33],[6,-41]],'#cdb6e0',1.9);
   glint(0,-45,5,'#e2cdeb');
  }
  c.restore();marker=-57;
 }else{
  shape([[-22,1],[-16,-17],[14,-17],[22,1]],p[3],INK,2.4);
  glint(0,-23,10,accent);marker=-37;
 }
 if(!done){glint(0,marker+bob*2.4,7,INK);glint(0,marker+bob*2.4,4.9,pulse);}
 else if(o.kind==='guide-quest')glint(-2,-53,3,pulse);
 c.restore();
}
