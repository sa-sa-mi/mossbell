import * as beasts from '../campaign-beasts.mjs?v=23';
import {campaignScenery,regionalPalette,regionalExit,regionalQuest} from '../campaign-art.mjs?v=23';
import {ENEMY_GUIDE,WORLD,RACES,WEAPONS,weapon,dist,FLOOR_Y,enemyScale,enemyBeat,enemyBob,ELEMENTS,weaponModel,weaponElement,bodyAim,SHOT_HEIGHT} from './core.mjs?v=2';
import {activePart,weaponPose,motionFor} from '../weapon-motion.mjs?v=27';
const TAU=Math.PI*2, Y=FLOOR_Y, ink='#1b1721';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
export function art(canvas){
 let c=canvas.getContext('2d',{alpha:false});let w=0,h=0,pr=0,pixelX=1,pixelY=1,layoutDirty=true;
 const center={x:WORLD.w*.5,y:WORLD.h*.5};
 const cam={...center,z:1};
 let previousField=null;
 const landscape=campaignScenery(WORLD,Y);
 const env=()=>({c,at,line,shape,ellipse,glint,path,setLocal,w,h,z:cam.z});
 const mapPoint=([x,y])=>[x*WORLD.w/2400,y*WORLD.h/1760];
 const decor=[], ground=[];let seed=134732;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<Math.round(1700*Math.sqrt(WORLD.w*WORLD.h/(2400*1760)));i++){const x=rand()*WORLD.w,y=rand()*WORLD.h,r=rand();ground.push({x,y,r,a:rand()*TAU,d:1+rand()*4});}
 for(let i=0;i<Math.round(210*Math.sqrt(WORLD.w*WORLD.h/(2400*1760)));i++){const x=45+rand()*(WORLD.w-90),y=42+rand()*(WORLD.h-84);if(Math.hypot(x-center.x,y-center.y)<125)continue;let k=rand();decor.push({x,y,s:.45+rand()*.9,k:k<.28?'tree':k<.59?'mush':k<.86?'stone':'weed',v:rand()});}
 for(let x=25;x<WORLD.w;x+=80)for(const y of [22,WORLD.h-20])decor.push({x,y,s:.75+rand()*.8,k:'tree',v:rand()});
 for(let y=90;y<WORLD.h-55;y+=90)for(const x of [18,WORLD.w-16])decor.push({x,y,s:.8+rand()*.62,k:'tree',v:rand()});
 const shrines=[{x:1200,y:875,s:1,k:'gate'},{x:340,y:410,s:.85,k:'ruin'},{x:1990,y:335,s:1.05,k:'ruin'},{x:405,y:1405,s:.85,k:'ruin'},{x:2140,y:1250,s:.9,k:'ruin'}];decor.push(...shrines.map(o=>{const [x,y]=mapPoint([o.x,o.y]);return {...o,x,y};}));
 const painted=document.createElement('canvas');const gridScale=Math.min(1,3000/WORLD.w,2400/WORLD.h);painted.width=Math.ceil(WORLD.w*gridScale);painted.height=Math.ceil(WORLD.h*gridScale);
 const pctx=painted.getContext('2d');pctx.scale(painted.width/WORLD.w,painted.height/WORLD.h);
 function stain(x,y,rx,ry,col){
  pctx.save();pctx.translate(x,y);pctx.scale(rx,ry);
  const gr=pctx.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,col);gr.addColorStop(1,col.replace(/,[^,]+\)$/,',0)'));pctx.fillStyle=gr;pctx.fillRect(-1,-1,2,2);pctx.restore();
 }
 pctx.fillStyle='#343946';pctx.fillRect(0,0,WORLD.w,WORLD.h);
  for(const [x,y,rx,ry,color] of [[590,350,960,830,'rgba(73,81,79,.88)'],[1950,380,975,830,'rgba(84,67,88,.86)'],[680,1480,1000,660,'rgba(50,76,74,.82)'],[2043,1500,910,740,'rgba(100,75,86,.82)']]){
  const [sx,sy]=mapPoint([x,y]),[srx,sry]=mapPoint([rx,ry]);stain(sx,sy,srx,sry,color);
 }
 for(let i=0;i<2900;i++){const x=rand()*WORLD.w,y=rand()*WORLD.h,k=rand(),r=2+rand()*32;
 pctx.beginPath();pctx.ellipse(x,y,r,r*.3+1,k,0,TAU);pctx.fillStyle=k>.67?'#b0a48d0a':k>.42?'#17142117':'#b9bac318';pctx.fill();}
 for(let i=0;i<95;i++){const x=rand()*WORLD.w,y=rand()*WORLD.h;stain(x,y,32+rand()*92,22+rand()*122,'rgba(115,124,105,.16)');}
 // CSS pixels drive the camera, independently of the raster's DPR. Safari
 // can change the canvas container after its window resize notification.
 function requestResize(){layoutDirty=true;}
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(requestResize).observe(canvas);
 function resize(){
  const dpr=Math.min(2,devicePixelRatio||1),box=canvas.clientWidth&&canvas.clientHeight?{width:canvas.clientWidth,height:canvas.clientHeight}:canvas.getBoundingClientRect();
  if(!box.width||!box.height)return;
  layoutDirty=false;
  if(box.width===w&&box.height===h&&dpr===pr)return;
  w=box.width;h=box.height;pr=dpr;
  const wi=Math.max(1,Math.round(w*pr)),hi=Math.max(1,Math.round(h*pr));
  if(canvas.width!==wi)canvas.width=wi;
  if(canvas.height!==hi)canvas.height=hi;
  pixelX=wi/w;pixelY=hi/h;
  // Wide phones show more horizontal world, not stretched sprites.
  cam.z=clamp(Math.min(w/850,h/585),w>h&&h<=480?.55:.67,1.24);
 }
 function at(x,y){return [(x-cam.x)*cam.z+w*.5,(y-cam.y)*cam.z*Y+h*.52];}
 function world(x,y){return {x:(x-w*.5)/cam.z+cam.x,y:(y-h*.52)/(cam.z*Y)+cam.y};}
 function bodyVisible(e){
  const a=bodyAim(e),[x,y]=at(a.x,a.y-SHOT_HEIGHT/Y);
  return x>=0&&x<=w&&y>=0&&y<=h;
 }
 function ellipse(x,y,rx,ry,f,stroke=null,line=2){c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,TAU);if(f){c.fillStyle=f;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke();}}
 function shape(p,f,s=ink,l=3){c.beginPath();for(let i=0;i<p.length;i++){if(i)c.lineTo(...p[i]);else c.moveTo(...p[i]);}c.closePath();if(f){c.fillStyle=f;c.fill();}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke();}}
 function line(p,s,l=2){c.beginPath();p.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.strokeStyle=s;c.lineWidth=l;c.stroke();}
 function tileFloor(time,story){
  const id=story?.field,p=regionalPalette(id);
  c.fillStyle=p?p[0]:'#252637';c.fillRect(0,0,w,h);
  const [sx,sy]=at(0,0),[ex,ey]=at(WORLD.w,WORLD.h);
  c.save();c.beginPath();c.rect(sx,sy,ex-sx,ey-sy);c.clip();
  const ax=Math.max(0,sx),ay=Math.max(0,sy),bx=Math.min(w,ex),by=Math.min(h,ey);
  const base=p?landscape.groundPlate(id):story?storyFloor:floor;
  if(bx>ax&&by>ay){const rx=base.width/(ex-sx),ry=base.height/(ey-sy);c.drawImage(base,(ax-sx)*rx,(ay-sy)*ry,(bx-ax)*rx,(by-ay)*ry,ax,ay,bx-ax,by-ay);}
  c.restore();
 }
 // Composite the existing floor art once, including paths and static ground details.
 // Y is projected before painting to keep the perspective unchanged.
 const floor=document.createElement('canvas'),storyFloor=document.createElement('canvas');
 floor.width=painted.width;floor.height=Math.ceil(WORLD.h*Y*gridScale);
 {
  const main=c;c=floor.getContext('2d',{alpha:false});
  c.drawImage(painted,0,0,floor.width,floor.height);
  c.scale(floor.width/WORLD.w,floor.height/(WORLD.h*Y));
  const project=(x,y)=>[x,y*Y],z=1;
  // Ochre pathways, drawn in world-space.
  const path=[[125,1480],[515,1160],[810,1025],[1190,895],[1410,829],[1790,637],[2250,230]];
  const branch=[[830,330],[881,610],[1190,895],[1450,1190],[1900,1490],[2295,1510]];
  c.lineJoin='round';c.lineCap='round';line(path.map(q=>project(...mapPoint(q))),'#4e4550',65*z);line(path.map(q=>project(...mapPoint(q))),'#5a4c56',49*z);line(branch.map(q=>project(...mapPoint(q))),'#524753',48*z);line(branch.map(q=>project(...mapPoint(q))),'#5c4d57',37*z);
  for(const q of ground){const [x,y]=project(q.x,q.y);
   if(q.r<.22)line([[x-4*z,y+2*z],[x,y-2*z],[x+3*z,y+2*z]],'#77807170',1.15*z);
   else ellipse(x,y,q.d*z,Math.max(.5,q.d*.37*z),q.r<.68?'#10182732':'#bfa2922c');
  }
  const [gx,gy]=project(center.x,center.y-1);ellipse(gx,gy,103*z,54*z,'#85726b40','#a78b7b80',1.5*z);ellipse(gx,gy,81*z,40*z,null,'#a78b7b7d',1.3*z);
  for(let i=0;i<12;i++){let a=i*TAU/12;ellipse(gx+Math.cos(a)*91*z,gy+Math.sin(a)*47*z,2*z,1.6*z,'#b18a83');}
  c=main;
 }
 // Story has its own travel path and camp, so omit the run's shrine and roads.
 storyFloor.width=Math.ceil(floor.width*.68);storyFloor.height=Math.ceil(floor.height*.68);
 storyFloor.getContext('2d',{alpha:false}).drawImage(painted,0,0,storyFloor.width,storyFloor.height);
 painted.width=painted.height=1;
 function setLocal(o){const [x,y]=at(o.x,o.y);c.save();c.translate(x,y);c.scale(cam.z,cam.z);c.lineCap='round';c.lineJoin='round';}
 function tree(o){c.scale(o.s,o.s);ellipse(5,2,36,11,'#16162171');const v=o.v;const f=v<.35?'#5b586d':v<.68?'#4c6069':'#57636a';shape([[-8,1],[-4,-38],[6,-36],[10,0],[2,3]],'#7c5960');if(v>.75){
  shape([[-8,0],[-7,-29],[-19,-42],[-15,-49],[-4,-42],[-7,-64],[2,-71],[8,-54],[11,-39],[23,-53],[28,-50],[20,-34],[10,-28],[11,0]],'#765864',ink,3.5);
  ellipse(-18,-52,20,17,'#607170',ink,3);ellipse(0,-69,22,20,'#667873',ink,3);ellipse(21,-56,21,18,'#566971',ink,3);ellipse(1,-46,21,15,'#6e8275',ink,3);
  line([[-25,-57],[-17,-62],[-9,-60],[3,-47],[13,-49]],'#bbc0a875',2);return;
 }
 shape([[-38,-22],[-23,-39],[-30,-40],[-13,-58],[-19,-59],[0,-85],[20,-57],[13,-56],[31,-39],[23,-37],[39,-22],[33,-16],[7,-19],[-19,-14]],f,ink,4);line([[-30,-23],[-10,-28],[7,-25],[27,-26]],'#a092a56b',2);line([[-15,-55],[2,-50],[16,-54]],'#aba2bc66',1.8);if(v>.65){ellipse(-17,-32,2,2,'#d8a492');ellipse(8,-40,2,2,'#d8a492');}}
 function item(o,time){setLocal(o);
  if(o.k==='tree')tree(o);
  if(o.k==='mush'){c.scale(o.s,o.s);ellipse(1,2,16,5,'#18172178');shape([[-6,0],[-4,-13],[5,-14],[6,0]],'#e1b1a1',ink,2.2);shape([[-15,-11],[-12,-21],[-3,-26],[7,-25],[16,-17],[16,-11],[7,-8],[-6,-8]],o.v>.48?'#af7487':'#bd8d79',ink,2.5);ellipse(-4,-19,2,1.4,'#f0c2ae');ellipse(5,-15,2,1.4,'#eab5ae');}
  if(o.k==='stone'){c.scale(o.s,o.s);ellipse(2,1,18,5,'#1c18235e');shape([[-15,-1],[-17,-11],[-8,-19],[5,-20],[14,-14],[18,-5],[11,1]],'#8c8290',ink,2.4);line([[-11,-10],[-3,-15],[4,-15],[11,-11]],'#b4a49f',2);}
  if(o.k==='weed'){c.scale(o.s,o.s);line([[-9,1],[-13,-9],[-1,-3],[-2,-15],[4,-8],[11,-13],[8,0]],'#7a8c87',2);}
  if(o.k==='gate'||o.k==='ruin'){c.scale(o.s,o.s);const is=o.k==='gate';ellipse(0,1,51,15,'#19162098');shape([[-43,0],[-42,-54],[-29,-68],[-9,-70],[-8,-57],[-23,-50],[-25,1]],'#706472',ink,4);shape([[22,0],[23,-48],[12,-56],[10,-69],[33,-65],[43,-50],[42,1]],'#766878',ink,4);line([[-33,-15],[-33,-41],[-23,-53]],'#ac9597',2);line([[31,-10],[33,-41],[26,-51]],'#a38c95',2);if(is){line([[-21,-55],[22,-56]],'#a2858d',3);const q=Math.sin(time*2)*2;shape([[-11,-48],[-8,-41],[8,-41],[12,-48],[7,-51],[-6,-51]],'#dba973',ink,2);ellipse(q,-39,2.2,2.2,'#f6c689');}}
  c.restore();
 }
 // Story landmarks share the palette and footpoint projection of the run,
 // but have silhouettes that communicate their use without HUD text.
 function storyGround(story,time){
  const {camp}=story;if(!camp)return;
  const route=story.places??[];
  const gate=route.find(p=>p.id==='gate')??{x:2630,y:camp.y},forest=route.find(p=>p.id==='forest')??{x:3420,y:camp.y};
  const id=story.field;
  const road=[at(camp.x,camp.y),at(830,camp.y-72),at(1330,camp.y+86),at(1950,gate.y-48),at(gate.x,gate.y),at(forest.x,forest.y)];
  const z=cam.z;
  if(regionalPalette(id))landscape.route(env(),story,id,time);
  else {line(road,'#222e3358',76*z);line(road,'#706158ac',57*z);line(road,'#9c7d5628',47*z);}
  screenRing(camp.x,camp.y,camp.r,'#74694966','#26232c',5);
  screenRing(camp.x,camp.y,camp.r-4,null,'#d7b782',1.6);
  const [x,y]=at(camp.x,camp.y),r=camp.r*z;
  if(x+r<0||x-r>w||y+r*Y<0||y-r*Y>h)return;
  c.save();c.setLineDash([7*z,6*z]);c.lineDashOffset=-time*4*z;
  ellipse(x,y,r-9*z,(r-9*z)*Y,null,'#dec09382',1.3*z);c.restore();
  for(let n=0;n<16;n++){
   const a=n*TAU/16;if(n===0||n===8)continue;
   const xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*Y;
   line([[xx,yy+z],[xx,yy-8*z]],'#252330',2.8*z);glint(xx,yy-9*z,2.8*z,'#e9b97d');
  }
 }
 function hedge(o){
  setLocal(o);
  const v=o.i%3,back=(v-1)*5;
  ellipse(0,3,33,15,'#1b1a2766');
  path('M -22 6 Q -20 -24 -6 -25 Q 18 -22 3 -3 Q -5 5 -9 -15 Q -14 -27 5 -42 Q 20 -49 23 -33 Q 25 -22 10 -21 Q 0 -20 12 -34 L 27 -47',null,'#201e26',8);
  path('M -22 6 Q -20 -24 -6 -25 Q 18 -22 3 -3 Q -5 5 -9 -15 Q -14 -27 5 -42 Q 20 -49 23 -33 Q 25 -22 10 -21 Q 0 -20 12 -34 L 27 -47',null,v===1?'#5d545d':'#64605a',3.7);
  shape([[-27,-13],[-19,-27],[-18,-16]],'#8e7b71',ink,1);
  shape([[19,-28],[29+back,-40],[26,-27]],'#8e7b71',ink,1);
  shape([[1,-11],[12,-11],[7,-19]],'#8e7b71',ink,1);
  c.restore();
 }
 function storyResource(o,time,story){
  if(o.hp<=0)return;
  setLocal(o);
  const p=regionalPalette(story.field),visual=o.visual??o.k,wood=visual==='wood',grass=visual==='grass',enriched=!!p&&(visual!=='stone'||o.k!=='stone'),hue=enriched?p[4]:wood?'#c4b382':'#b5b7ce';
  ellipse(0,0,wood?29:23,10,'#10172184',hue+'80',1.2);
  if(wood){
   if(p&&story.field==='snow'){
    shape([[-31,-12],[-20,-28],[-25,-32],[-13,-45],[-18,-49],[1,-74],[20,-48],[15,-45],[27,-28],[21,-26],[33,-13],[14,-17],[-2,-12],[-16,-19]],'#b6c9d3',ink,3.3);
    line([[-17,-32],[3,-28],[22,-35]],'#8ca0b4',2.4);
   }else {c.save();tree({s:.84,v:.81});c.restore();}
   path('M -12 -16 Q -1 -25 11 -20 L 11 -13 Q 0 -18 -10 -10 Z','#b49168',ink,1.7);
   line([[-9,-14],[3,-19],[9,-18]],'#e1bc82',1.4);
  }else if(grass){
   ellipse(0,0,23,8,'#70694a',ink,2);
   for(let i=0;i<5;i++){
    const x=i*8-16,k=23+((i*17)%20),sway=Math.sin(time*2.2+o.x+i*.3)*2;
    line([[x,0],[x+sway,-k*.53],[x+2+sway,-k]],'#9c955b',2.6);
    ellipse(x+2+sway,-k,2.8,5.3,hue,ink,1.2);
   }
  }else{
   shape([[-24,-3],[-27,-11],[-13,-24],[5,-26],[21,-13],[22,-4],[11,1],[-11,3]],'#777686',ink,2.7);
   shape([[-19,-9],[-10,-20],[3,-22],[10,-17],[2,-11],[-9,-9]],'#a4a5ae',null);
   line([[7,-22],[1,-14],[8,-9],[3,-4]],enriched?hue:'#c9c9c2',1.8);
   if(enriched){
    shape([[-6,-15],[-7,-25],[-3,-31],[1,-24],[1,-14]],hue,ink,1.4);
    shape([[8,-12],[12,-23],[19,-22],[17,-17],[14,-11]],hue,ink,1.4);
   }
  }
  glint(wood?24:16,(wood?-42:-29)+Math.sin(time*2.2+o.x)*2.5,3,hue);
  if(o.hp<o.max&&o.max>0){line([[-13,6],[13,6]],ink,3);line([[-13,6],[-13+26*o.hp/o.max,6]],hue,1.3);}
  c.restore();
 }
 function storyPlace(o,story,time){
  const p=regionalPalette(story.field);
  if(o.kind==='exit'){
   regionalExit(env(),o,p?story.field:'plains',time,!!story.flags?.forest);
   return;
  }
  if(o.kind==='quest-node'||o.kind==='guide-quest'){
   regionalQuest(env(),o,story,time);return;
  }
  if(o.kind==='class-shrine'){
   regionalExit(env(),o,'temple',time,true);
   return;
  }
  if(o.kind==='shop'){if(story.flags?.caravan)furniture(o,time);return;}
  if(o.kind==='blue')return;
  if(o.kind==='caravan'&&story.flags?.caravan||o.kind==='book'&&story.flags?.book)return;
  setLocal(o);
  ellipse(0,3,29,8,'#18152094');
  const bob=Math.sin(time*3+o.x*.09);
  if(o.kind==='trial'&&p){
   const done=story.flags?.trial,lum=p[4];
   ellipse(0,2,32,11,done?'#20212773':lum+'31',lum+'87',1.5);
   shape([[-28,1],[-24,-12],[-18,-18],[18,-18],[24,-11],[27,1]],p[3],ink,3);
   shape([[-10,-10],[-14,-27],[0,-44],[12,-31],[10,-11]],p[1],ink,2.5);
   line([[0,-39],[0,-14]],lum+'8e',1.8);
   if(!done){glint(1,-48+bob*3,5,lum);glint(16,-28,2.4,lum);}
  }else if(o.kind==='waypoint'){
   const open=story.unlocked?.[o.id==='gateWarp'?'gate':o.id==='forestWarp'?'forest':o.id==='shelter'?'shelter':'camp'];
   if(!open){c.restore();return;}
   const tone=open?'#92d1c6':'#87828c';
   ellipse(0,0,24,10,open?'#9bddce28':'#544d6964',tone,1.4);
   shape([[-12,-1],[-11,-7],[-5,-10],[8,-9],[13,-4],[11,1]],'#665c71',ink,2);
   ellipse(0,-5,8,3,'#253740',tone,1);
   if(open){glint(0,-15+bob*2,5,'#c2edde');glint(11,-10,2,'#afd2cd');}
  }else if(o.kind==='stash'){
   shape([[-25,0],[-26,-20],[-19,-24],[22,-24],[25,-20],[24,0]],'#805a4c',ink,3);
   shape([[-27,-19],[-24,-31],[-19,-35],[20,-35],[27,-27],[26,-19]],'#bf9170',ink,3);
   line([[-20,-31],[-16,-23],[-16,-1]],'#dbc09b',2.8);
   line([[19,-32],[15,-23],[15,-1]],'#dbc09b',2.8);
   ellipse(0,-18,4,5,'#ecc783',ink,1.7);
  }else if(o.kind==='forge'){
   path('M -28 -23 L 25 -24 Q 24 -14 12 -13 L 7 -5 L 16 -3 L 16 1 L -18 1 L -18 -4 L -8 -7 L -9 -13 Q -20 -14 -28 -23 Z','#8a8f9d',ink,3);
   line([[-20,-22],[4,-20],[21,-22]],'#c6c2bc',2);
   shape([[8,-35],[23,-32],[21,-25],[6,-28]],'#a08d83',ink,2);
   line([[10,-29],[5,-18]],'#a27760',3.5);
  }else if(o.kind==='lectern'||o.kind==='book'){
   const linked=o.kind==='book'||story.flags?.book;
   path('M -12 1 L -12 -5 L -5 -8 L -5 -25 L 5 -25 L 5 -8 L 13 -4 L 13 1 Z','#8a6256',ink,2.6);
   shape([[-21,-25],[-12,-38],[11,-38],[22,-26],[17,-21],[-17,-21]],'#997264',ink,2.5);
   if(linked){
    shape([[-17,-29],[-12,-38],[-2,-37],[0,-34],[5,-37],[13,-38],[18,-29],[2,-25],[-1,-26]],o.kind==='book'?'#bcaccb':'#dfc3a0',ink,1.8);
    line([[0,-34],[0,-27]],'#a68392',1.6);
    if(o.kind==='book')glint(0,-48+bob*3,4,'#cfb8e0');
   }else line([[-12,-29],[11,-29]],'#b38978',1.8);
  }else if(o.kind==='caravan'){
   ellipse(-13,-7,9,10,'#85645e',ink,2.5);ellipse(16,-7,9,10,'#85645e',ink,2.5);
   shape([[-26,-28],[-17,-54],[16,-54],[28,-30],[18,-24],[-22,-24]],'#a08678',ink,3);
   shape([[-26,-28],[-24,-13],[24,-13],[28,-30],[19,-27],[-18,-25]],'#7e5156',ink,2.5);
   line([[-17,-48],[-13,-29],[-15,-25]],'#d8ad85',2.2);line([[14,-49],[10,-31],[15,-25]],'#d8ad85',2.2);
   glint(25,-46+bob*2,3,'#f0b477');
  }else if(o.kind==='boss'){
   const final=o.id==='forest',done=story.flags?.[o.id],lum=p?.[4]??(final?'#afc2a0':'#c5a27a');
   c.scale(final?1.18:1,final?1.18:1);
   ellipse(0,1,48,13,'#17152298');
   shape([[-40,0],[-40,-48],[-25,-64],[-7,-67],[-8,-53],[-23,-44],[-24,0]],p?.[3]??'#716773',ink,4);
   shape([[23,0],[23,-44],[8,-53],[8,-65],[27,-64],[40,-48],[40,0]],p?.[3]??'#747180',ink,4);
   line([[-34,-10],[-34,-44],[-26,-52]],'#ab8d8b',2);
   line([[34,-10],[34,-44],[26,-53]],'#aaa299',2);
   if(!done){
    for(let i=-2;i<=2;i++)line([[i*8,-46],[i*8,0]],'#28272f',3);
    line([[-27,-12],[27,-12]],'#28272f',3);
   }
   if(p){glint(-29,-31,3,p[4]);glint(29,-31,3,p[4]);}
   if(final&&!p){path('M -38 -11 Q -33 -30 -47 -35 M 38 -11 Q 42 -40 47 -45 M -38 -42 Q -15 -51 -19 -62 M 20 -55 Q 31 -47 34 -31',null,'#91a183',2);}
   glint(0,-54+bob*2,5,done?'#a4dec7':lum);
  }
  c.restore();
 }
 function storyCampProp(o,time){
  setLocal(o);const isTent=o.kind==='tent';ellipse(0,4,isTent?32:20,9,'#18151f9c');
  if(isTent){
   shape([[-36,1],[-9,-47],[14,-47],[36,1]],'#987485',ink,3.6);
   shape([[-36,1],[-9,-47],[-6,1]],'#b48c8f',ink,2.4);
   shape([[7,0],[13,-24],[23,0]],'#49394a',ink,2);
   line([[-29,-3],[-42,4]],'#baa086',1.1);line([[31,-4],[41,3]],'#baa086',1.1);
  }else{
   for(let i=0;i<7;i++){const a=i*TAU/7;ellipse(Math.cos(a)*16,Math.sin(a)*6,5,3,'#837785',ink,1.2);}
   line([[-8,2],[7,-4]],'#c09271',2.6);line([[7,2],[-7,-4]],'#6e4f4f',2.6);
   const glow=c.createRadialGradient(0,-8,0,0,-8,25);glow.addColorStop(0,'#efad7870');glow.addColorStop(1,'#efad7800');ellipse(0,-8,25,18,glow);
   path('M 0 -27 Q 9 -15 6 -11 Q 13 -16 10 -5 Q 3 1 -3 -2 Q -14 -4 -6 -19 Q -6 -13 -2 -12 Z','#e89f70',ink,1.7);
   glint(0,-11+Math.sin(time*7)*1.8,4,'#ffe1a0');
  }
  c.restore();
 }
 function artActor(o,time){
  if(['funeral','trail'].includes(o.kind))return;
  const z=cam.z,[x,y]=at(o.x,o.y),f=clamp(o.life/o.max,0,1);
  c.save();
  if(o.kind==='orbit'){
   for(const q of o.points??[]){const [px,py]=at(q.x,q.y);const a=Math.atan2(q.y-o.y,q.x-o.x)+Math.PI*.5;const r=11*z;
    shape([[px+Math.cos(a)*r,py+Math.sin(a)*r],[px-7*z,py-3*z],[px-3*z,py+5*z]],o.c,ink,1.4*z);}
  }else if(o.kind==='delay'){
   c.setLineDash([3*z,5*z]);screenRing(o.x,o.y,o.r,null,o.c+'a8',1.35);c.setLineDash([]);
   glint(x,y-9*z,4*z+(1-f)*3*z,o.c);
   if(o.shape==='meteor')line([[x+28*z,y-55*z],[x+8*z,y-27*z]],o.c,3*z);
  }else if(o.kind==='beam'||o.kind==='ghost'){
   const end=o.to??{x:o.x+Math.cos(o.a)*108,y:o.y+Math.sin(o.a)*108};const [tx,ty]=at(end.x,end.y);
   c.setLineDash([5*z,6*z]);line([[x,y-8*z],[tx,ty-8*z]],o.c+'b0',1.4*z);c.setLineDash([]);glint(x,y-8*z,7*z,o.c);
  }else if(o.kind==='vortex'){
   screenRing(o.x,o.y,o.r,o.c+'20',o.c+'a0',1.8);
   for(let j=0;j<3;j++){const a=time*5+j*TAU/3;glint(x+Math.cos(a)*o.r*z*.66,y+Math.sin(a)*o.r*z*.43,4*z,o.c);}
  }else if(o.kind==='mine'){
   shape([[x-14*z,y],[x,y-8*z],[x+14*z,y],[x,y+7*z]],'#354957',ink,2*z);glint(x,y-3*z,(4+Math.sin(time*6))*z,o.c);
  }else if(o.kind==='turret'||o.kind==='hound'){
   ellipse(x,y,14*z,6*z,'#142133a6');shape([[x-9*z,y-5*z],[x-7*z,y-21*z],[x+7*z,y-23*z],[x+10*z,y-5*z]],'#415669',ink,2.4*z);
   glint(x,y-18*z,7*z,o.c);if(o.kind==='hound'){glint(x-8*z,y-23*z,4*z,o.c);glint(x+9*z,y-22*z,4*z,o.c);}
  }else if(o.kind==='mirror'||o.kind==='ward'){
   screenRing(o.x,o.y,o.r,o.c+'12',o.c+'b2',1.6);for(let j=0;j<4;j++){const a=j*TAU/4+time;glint(x+Math.cos(a)*o.r*z*.8,y+Math.sin(a)*o.r*z*.48,5*z,o.c);}
  }else if(o.kind==='seed'){glint(x,y-38*z,7*z,o.c);}
  c.restore();
 }
 function furniture(o,time){
  setLocal(o);
  if(o.kind==='heal'){
   const up=3*Math.sin(time*3+o.x);
   ellipse(0,1,15,5,'#1b1723a6');ellipse(0,-11+up,22,17,'#9ce6bd28');
   shape([[-7,-24+up],[7,-24+up],[7,-19+up],[11,-14+up],[10,-4+up],[-10,-4+up],[-11,-14+up],[-7,-19+up]],'#8adbb1',ink,2.4);
   line([[-6,-24+up],[6,-24+up]],'#f1d5a1',2.2);
   line([[-4,-12+up],[4,-12+up]],'#eeffe7',2.5);line([[0,-16+up],[0,-8+up]],'#eeffe7',2.5);
   c.restore();return;
  }
  ellipse(0,3,o.kind==='shop'?40:19,o.kind==='shop'?10:7,'#1b1723a6');
  if(o.kind==='shop'){
   shape([[-33,-1],[-35,-33],[-28,-43],[30,-43],[34,-32],[31,-1]],'#6b4b51');
   shape([[-42,-32],[-32,-57],[-13,-64],[14,-62],[36,-55],[45,-32],[28,-29],[-29,-29]],'#ab746f',ink,4);
   shape([[-41,-32],[-31,-57],[-27,-58],[-27,-31],[-34,-28]],'#d29a80',null);shape([[-12,-63],[-4,-63],[3,-31],[-7,-30]],'#dfad8d',null);shape([[13,-62],[22,-59],[28,-30],[19,-31]],'#dfad8d',null);
   shape([[-22,-9],[-24,-26],[25,-25],[22,-9]],'#352c3a',ink,2);
   ellipse(1,-19,8,7,'#a596aa',ink,2);ellipse(0,-20,2,1.6,'#e8bf8c');ellipse(6,-20,1.4,1.5,'#e8bf8c');
   line([[-22,-8],[24,-8]],'#a97572',3);
   const g=c.createRadialGradient(30,-35,1,30,-35,18);g.addColorStop(0,'#f0b66daa');g.addColorStop(1,'#f0b66d00');ellipse(30,-35,18,18,g);ellipse(30,-34,3,5,'#f5c07e',ink,1);
  }else {
   shape([[-17,1],[-18,-11],[-12,-15],[16,-15],[18,-10],[17,1]],o.open?'#614757':o.rare?'#544268':'#946049',ink,2.7);
   if(o.open)shape([[-15,-10],[-18,-20],[-13,-24],[14,-23],[18,-15],[15,-10]],'#4e3b47',ink,2.4);
   else{
    const relic=!!o.relic;
    shape([[-18,-9],[-18,-17],[-12,-23],[13,-23],[19,-17],[18,-9]],relic?'#878ca3':o.rare?'#8c71a6':'#c78c59',ink,2.5);
    if(o.rare){
     line([[-13,-17],[-12,-9],[-11,-1]],'#b7c4cf',1.6);
     line([[13,-17],[12,-9],[11,-1]],'#b7c4cf',1.6);
     if(!relic)glint(0,-27+Math.sin(time*2)*2.5,3.5,'#d9b9ff');
    }
    ellipse(0,-9,4,5,relic?'#eff4d2':'#f3bf76',ink,1.5);ellipse(1,-10,1,1.5,'#38252f');
    if(relic){ellipse(2,-20,28,18,'#b8e5d118');glint(0,-31+Math.sin(time*3)*3,5,'#c8f5df');glint(14,-24+Math.cos(time*2)*4,2.5,'#f7e0ae');}
    else ellipse(16,-26+Math.sin(time*3)*3,2,2,'#e6b185');
    if(o.storyId){ellipse(0,-12,26,13,'#dcc89321');glint(0,-27+Math.sin(time*3)*2,4,'#f2ca85');}
   }
  }
  c.restore();
 }
 const paths=new Map();
 // Portraits use hand-inked curves and simple material highlights, rather than
 // sharing a body with palette swaps. Coordinates are local to the footpoint.
 function path(d,fill,stroke=ink,width=2.6){let a=paths.get(d);if(!a){a=new Path2D(d);if(paths.size<256)paths.set(d,a);}if(fill){c.fillStyle=fill;c.fill(a);}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(a);}}
 function glint(x,y,r,col){shape([[x-r,y],[x,y-r],[x+r,y],[x,y+r]],col,null);}
 const dress={
  guard:['#676b80','#d1bb9d','#a68f67'],forge:['#74474f','#e1ad73','#ab6254'],
  shade:['#51475e','#caa8c6','#84648f'],hunt:['#485d58','#b6c592','#7c9c7f'],
  hex:['#48485d','#b7b4db','#927eac'],lore:['#626174','#d8c2df','#a998c9'],
  mend:['#907a74','#f0d7a6','#a38f70'],root:['#566a58','#bac393','#94a07a'],
  pike:['#54635a','#d6d3ad','#779382'],falcon:['#526065','#d8bb90','#99846b'],
  storm:['#594d69','#dfc890','#a995bd'],tide:['#405f69','#8ee3df','#76a9a6'],
  none:['#844c5b','#e3b398','#bc7f76']
 };
 function player(p,time,movingWeapon=false){
  setLocal(p);
  const rc=RACES[p.race],a=p.face||0,flip=Math.cos(a)<0?-1:1,look=Math.sin(a),back=look<-.66;
  const sprint=!!p.roll,sw=(p.swing||0)>.001,step=Math.sin(p.walk||0),bob=p.walk?Math.abs(step)*-2:Math.sin(time*2)*.7;
  const job=p.job||'none',[cloth,trim,accent]=dress[job]||dress.none;
  ellipse(0,2,19,6,'#10111d93');
  if(p.shield>0){ellipse(0,-14,27,29,'#ebc67b16','#ebc67bb0',1.9);glint(-18,-12,3,'#eecb92');}
  if(p.jobWard>0||p.dewWard>0){ellipse(0,-16,27,28,'#83e2e818','#a6e2de',1.7);ellipse(-15,-29,3.2,2.3,'#c9edf0');}
  if(p.raceSurge>0&&(p.race==='human'||p.race==='revenant')){
   const tint=p.race==='human'?'#f5d99b':'#d1addb';
   for(let i=0;i<3;i++){const q=time*4+i*TAU/3;glint(Math.cos(q)*23,Math.sin(q)*8-7-i*5,2.5,tint);}
  }
  if(p.race==='stone'&&(p.raceStance>=.7||p.raceSurge>0)){
   ellipse(0,0,24,9,p.raceSurge>0?'#d6bb7742':'#9da5aa26',p.raceSurge>0?'#c6ad7d':'#a6adb4',1.4);
  }
  c.scale(flip*.87,.87);c.translate(sprint?3:sw?1.5:0,bob);
  if(sprint)c.rotate(.12);
  if(p.iv>0&&!sprint&&Math.floor(time*19)%2===0)c.globalAlpha=.58;
  const sneaker=(x,y,d)=>{
   path('M-5 -6Q-2 -9 3 -7L6 -1Q10 2 6 4L-5 4Q-8 1 -5 -6Z','#383340',ink,2);
   line([[-4,1],[5,1]],d,1);};
  c.save();c.translate(-7+step*3,bob*.3);sneaker(0,0,'#776368');c.restore();
  c.save();c.translate(8-step*3,bob*-.3);sneaker(0,0,'#776368');c.restore();
  // Cape hangs away from movement, rather than tilting the full silhouette.
  const cape=sprint?'M-10 -24Q-23 -22 -38 -9Q-26 -8 -33 -3Q-17 0 -8 -8Z':'M-11 -25Q-24 -18 -24 -4Q-17 2 -9 -2L-4 -21Z';
  if(['shade','mend','guard','none','lore','tide','falcon'].includes(job))path(cape,accent,ink,2.3);
  path('M-16 -2Q-17 -12 -10 -24L8 -24Q18 -17 18 -5L14 2H5L3 -1H-4L-9 2Z',cloth,ink,3);
  const folds=back?[-8,5]:[-5,8];for(const x of folds)line([[x,-15],[x-1,-8],[x+1,-3]],accent,1.15);
  path('M-12 -13Q-1 -8 15 -12L16 -8Q2 -5 -14 -8Z','#3b303b',ink,1.3);ellipse(back?-9:5,-10,2.9,2.2,trim,ink,1.25);
  if(job==='guard'||job==='forge'){
   path('M-16 -22L-10 -27H1L4 -21L0 -15L-13 -15Z',accent,ink,2);line([[-13,-20],[-7,-23],[-2,-21]],trim,1.4);
   if(job==='guard')path('M0 -22L9 -25L16 -20L12 -13L6 -15Z','#a4a3a5',ink,1.7);
   else for(let j=0;j<3;j++)glint(-11+j*4,-20+j,1.5,'#ecc279');
  }
  if(job==='root'){
   for(let i=0;i<4;i++){c.save();c.translate(-13+i*7,-22);c.rotate((i-1.5)*.45);path('M0 5Q-10 -1 0 -9Q10 -2 0 5Z',i%2?accent:trim,ink,1.6);c.restore();}
  }
  if(job==='hunt'||job==='shade'||job==='lore'){
   path('M-11 -23Q1 -19 13 -24L15 -19Q1 -15 -12 -18Z',trim,ink,1.75);
   path(job==='hunt'?'M-6 -20Q-17 -28 -22 -12Q-13 -14 -6 -15Z':'M-8 -20Q-15 -24 -23 -19L-21 -12Q-12 -14 -8 -16Z',accent,ink,1.6);
  }
  if(job==='mend'){line([[0,-20],[0,-13]],trim,1.4);glint(0,-16,3,'#fae1a7');}
  // Ears and tusks remain visible even under job headgear.
  if(p.race==='elf'){
   path('M-13 -27L-21 -31L-25 -42Q-16 -39 -10 -34ZM12 -33Q18 -37 25 -44L21 -33L16 -27Z',rc[3],ink,2.25);
   line([[17,-33],[21,-39]],'#a56f88',1.25);
  }else if(p.race==='orc'){
   ellipse(-14,-28,6,4.3,rc[3],ink,2.05);
   path('M14 -31Q19 -37 23 -35L20 -28L15 -25Z',rc[3],ink,2.05);
  }else ellipse(-13,-29,4.5,4,rc[3],ink,2);
  const dx=back?-.7:3,dy=look*.9;
  if(back){
   path('M-16 -28Q-19 -38 -12 -46Q-5 -51 5 -48Q16 -45 18 -35L14 -27Q3 -22 -13 -25Z','#443947',ink,3);
   line([[-11,-33],[-9,-42],[-2,-45],[8,-42]],'#776171',1.5);
  }else{
   path('M-14 -30Q-13 -43 -2 -44Q9 -46 16 -38L17 -28Q11 -23 4 -22Q-6 -22 -13 -27Z',rc[3],ink,2.8);
   path('M-16 -30Q-20 -40 -13 -48Q-4 -54 7 -48L15 -44Q19 -41 17 -35Q12 -44 7 -42L1 -37L-2 -42L-10 -35L-14 -28Z','#443748',ink,2.6);
   line([[-12,-39],[-9,-45],[-4,-47]],'#776074',1.35);
   ellipse(3+dx,-32+dy,1.9,3,'#23212b');ellipse(10+dx,-33+dy,1.6,2.7,'#23212b');
   ellipse(14,-27,2.8,1.4,'#a95f70');line([[6,-26],[9,-25],[11,-26]],'#604554',1.15);
   if(p.race==='orc')path('M1 -24L3 -30L6 -24ZM10 -24L14 -30L15 -26Z','#e5d1a1',ink,1);
  }
  if(job==='hex'){
   path('M-18 -38Q-21 -43 -10 -44L-8 -49L-5 -59L6 -65L7 -60L0 -56L8 -49L12 -45Q22 -44 22 -40Q4 -35 -18 -38Z',cloth,ink,2.25);
   line([[-10,-45],[1,-44],[10,-47]],trim,1.5);glint(4,-50,3,'#ddd1ff');
  }else if(job==='guard'||job==='forge'){
   path('M-16 -32L-18 -42L-8 -52L5 -53L15 -47L19 -36L10 -36L10 -42L1 -43L-3 -34L-9 -36L-11 -29Z',accent,ink,2.35);
   line([[-15,-41],[-8,-47],[4,-48],[11,-43]],trim,1.5);if(job==='forge')glint(0,-52,4,'#f2bc76');
  }else if(job==='hunt'){
   path('M-15 -37Q-17 -46 -8 -52Q0 -54 9 -49L19 -47L16 -43L8 -42Q-1 -45 -15 -37Z',cloth,ink,2.3);
   path('M-3 -48Q-10 -60 -1 -64Q3 -57 3 -49Z',trim,ink,1.3);
  }else if(job==='shade'){
   path('M-17 -34L-19 -44Q-10 -55 -1 -55Q17 -52 20 -39L15 -35Q11 -45 2 -45L-5 -37Z',cloth,ink,2.4);
   if(!back)path('M-8 -31Q5 -26 16 -29L15 -24Q1 -19 -10 -24Z',accent,ink,1.5);
  }else if(job==='mend'){
   path('M-16 -28Q-22 -39 -12 -49L0 -56L13 -49Q18 -46 18 -37L12 -39Q7 -48 0 -47Q-8 -46 -11 -37L-11 -27Z',trim,ink,2.1);
   ellipse(1,-54,10,2.75,null,'#ffe2ab',1.55);
  }else if(job==='lore'){
   path('M-17 -40L-16 -49L1 -54L18 -49L17 -39Z',cloth,ink,2.4);line([[-15,-41],[0,-45],[15,-42]],trim,1.4);
  }else if(job==='root'){
   for(const f of [-1,1]){c.save();c.scale(f,1);path('M8 -42Q16 -46 20 -56Q22 -46 16 -42Q25 -48 28 -45Q24 -38 12 -38Z',accent,ink,1.5);c.restore();}
  }else if(job==='pike'){
   path('M-17 -34L-18 -43L-5 -52L8 -53L16 -43L12 -34L4 -44L-4 -44L-8 -35Z',accent,ink,2.35);
   path('M-5 -47L-4 -55L4 -61L8 -57L7 -49Z',trim,ink,1.45);
  }else if(job==='falcon'){
   path('M-18 -39Q-11 -53 0 -53Q10 -52 17 -47L22 -42Q14 -38 7 -43Q-5 -47 -18 -39Z',cloth,ink,2);
   path('M3 -47Q5 -57 18 -61Q16 -54 8 -47Z',trim,ink,1.45);
  }else if(job==='storm'){
   path('M-17 -40L-9 -51L0 -50L5 -58L13 -50L19 -41L13 -37L6 -43L-6 -44Z',cloth,ink,2);
   line([[-1,-54],[-6,-45],[3,-47],[-1,-39]],trim,2);
  }else if(job==='tide'){
   path('M-17 -37Q-19 -47 -9 -53Q2 -56 14 -47L19 -39L13 -35Q3 -45 -4 -45Z',accent,ink,2.25);
   line([[-13,-47],[-5,-48],[0,-45],[7,-48],[13,-44]],trim,1.7);
  }else glint(-5,-45,3,trim);
  if(p.race==='kobold'){
   path('M-12 -30L-24 -33L-28 -45L-20 -42L-10 -37ZM11 -32L20 -42L27 -45L23 -32L15 -28Z',rc[3],ink,2);
   if(!back)path('M8 -29Q14 -32 21 -29Q18 -24 13 -24L8 -25Z','#a8826e',ink,1.4);
  }else if(p.race==='ember'){
   path('M-9 -45Q-19 -46 -18 -58Q-13 -54 -9 -52L-6 -61Q1 -57 1 -47ZM9 -44Q10 -56 17 -60Q15 -51 20 -53Q21 -45 13 -43Z','#db8256',ink,1.8);
   if(!back)line([[5,-29],[9,-31],[13,-28]],'#ffd19c',1.4);
  }else if(p.race==='revenant'){
   path('M-13 -30Q-22 -36 -21 -44Q-17 -39 -12 -38ZM15 -31Q20 -36 23 -40Q23 -32 18 -29Z','#a7c5cf','#3d535d',1.6);
   if(!back){ellipse(6,-32,1.8,2.5,'#dafeeb');ellipse(13,-33,1.55,2.15,'#dafeeb');}
  }else if(p.race==='stone'){
   path('M-19 -35L-21 -43L-15 -50L-7 -49L-4 -55L2 -58L11 -54L19 -43L17 -33L13 -35L9 -45L1 -46L-5 -42L-10 -45L-15 -36Z','#aba395',ink,2.4);
   line([[-15,-48],[-12,-41],[-7,-44]],'#6a6d72',1.5);
   path('M-18 -17L-22 -21L-18 -27L-11 -27L-8 -23L-10 -17Z','#85878a',ink,1.85);
  }else if(p.race==='marsh'){
   path('M-12 -28Q-22 -28 -24 -32L-28 -41L-19 -38L-22 -48L-12 -39ZM14 -30L22 -41L21 -47L27 -37L24 -31L17 -27Z','#82b7a3',ink,1.9);
   if(!back){for(let i=0;i<3;i++)line([[11+i,-29+i*1.3],[16+i,-31+i*1.3]],'#47695e',.85);}
  }else if(p.race==='owl'){
   path('M-17 -35L-19 -49L-13 -56L-8 -46Q0 -53 7 -45L15 -55L20 -49L18 -33L11 -30L5 -36L-3 -34L-11 -30Z','#b99674',ink,2);
   if(!back){
    ellipse(-5,-40,6,6.2,'#e6d4a5',ink,1.3);ellipse(8,-40,6.3,6.2,'#e6d4a5',ink,1.3);
    ellipse(-3,-40,1.65,2.55,'#272239');ellipse(10,-40,1.65,2.55,'#272239');
    path('M0 -37L4 -33L5 -37Z','#d5956a',ink,1.3);
   }
  }else if(p.race==='spore'){
   path('M-23 -40Q-21 -48 -13 -54Q-7 -61 0 -60Q15 -60 21 -49L26 -41Q23 -35 11 -36L0 -38L-12 -36Q-24 -36 -23 -40Z','#a5738f',ink,2.3);
   ellipse(-9,-50,3.9,2.8,'#ead6b5');ellipse(6,-55,2.1,1.85,'#ead6b5');ellipse(12,-44,3.35,2.05,'#ead6b5');
   line([[-17,-42],[-12,-40],[0,-41],[11,-39],[19,-41]],'#cf9dbc',1.28);
  }
  const item=weapon(p),held=weaponModel(item), ww=WEAPONS[item?.k];
  if(ww&&!movingWeapon){
   c.save();c.translate(0,look*3);
   if(sw){c.translate(held==='sword'?3:2,-2);c.rotate(look*.18-.12);}else c.rotate(look*.11);
   const element=weaponElement(item);heldWeapon(held,ww[1],rc[3],sw,back,time,element==='neutral'?null:ELEMENTS[element].color);
   c.restore();
  }
  c.restore();
 }
 const projectWeapon=q=>{const [x,y]=at(q.x,q.y);return [x,y-q.z*cam.z];};
 function motionArt(p,m,time){
  const t=m.elapsed/m.time,kind=m.model,mode=motionFor(kind).pose,part=mode==='dual'&&t>=.49?1:0;
  const pose=weaponPose(m,p,t,part),from=projectWeapon(pose.shoulder),h=projectWeapon(pose.hand),b=projectWeapon(pose.tip),z=cam.z;
  if(m.echo)c.globalAlpha=.63;
  if(activePart(m,t)>=0){
   const ghost=[];
   for(let j=5;j>=0;j--){const u=t-j*.023;if(activePart(m,u)===part)ghost.push(projectWeapon(weaponPose(m,p,u,part).tip));}
   if(ghost.length>=2){
    line(ghost,m.color+'48',(kind==='sword'?9:5)*z);
    line(ghost,m.color+'bb',2*z);
   }
  }
  line([from,h],ink,9*z);
  line([from,h],dress[p.job||'none'][0],5*z);
  c.save();c.translate(h[0],h[1]);c.rotate(Math.atan2(b[1]-h[1],b[0]-h[0]));c.scale(z,z);
  const l=Math.hypot(b[0]-h[0],b[1]-h[1])/z,col=m.color,metal=col==='#d6e6ed'?'#aab9bd':col;
  ellipse(0,0,5,4,RACES[p.race][3],ink,1.65);
  if(kind==='flail'){
   line([[-7,0],[9,0]],ink,6);line([[-7,0],[9,0]],'#a78567',3);
   line([[8,0],[l,0]],ink,4);line([[8,0],[l,0]],'#b2a9a1',1.6);
   for(let i=12;i<l-6;i+=8)ellipse(i,0,2.9,1.65,null,'#dad5bd',1);
   shape([[l-6,-5],[l+1,-8],[l+8,-3],[l+7,5],[l,8],[l-7,4]],'#7c8390',ink,2);
   line([[l-4,-3],[l,-5],[l+4,-2]],'#c1c7c6',1.2);
  }else if(kind==='gloves'){
   line([[0,0],[l,0]],'#6e6b77',10);
   shape([[l-7,-6],[l+4,-7],[l+9,-3],[l+8,5],[l-2,7],[l-8,4]],metal,ink,2);
   for(let i=0;i<3;i++)line([[l+i*2,-4],[l+i*2+1,2]],'#696571',1.1);
  }else if(kind==='club'){
   shape([[-7,-3],[l*.38,-4],[l-7,-8],[l,-5],[l+2,3],[l-5,7],[l*.26,4],[-7,3]],'#987354',ink,2.2);
   line([[l*.35,-1],[l-6,-3],[l-2,-1]],'#dbb486',1.75);
   for(let i=0;i<3;i++)line([[2+i*3,-3],[3+i*3,3]],'#d1b59e',1);
  }else if(kind==='spear'){
   line([[-15,0],[l-18,0]],ink,5.3);line([[-15,0],[l-18,0]],'#a4805e',2.8);
   shape([[l-26,0],[l-17,-5],[l,0],[l-17,5]],metal,ink,1.65);
   line([[l-21,0],[l-3,0]],'#f4e4cd',1);
  }else if(kind==='sword'||kind==='twins'){
   const w=kind==='sword'?7:4;
   if(mode==='dual'){
    // Off hand follows through behind the blade that actually lands.
    line([[-5,4],[-17,11],[-24,26]],ink,6);
    line([[-16,11],[-24,26]],metal,2.5);
   }
   line([[-9,0],[6,0]],ink,6.4);line([[-9,0],[6,0]],'#a98f6b',3.1);
   shape([[6,-w],[l-10,-w*.80],[l,0],[l-11,w*.82],[6,w]],metal,ink,2);
   line([[5,-w-2],[5,w+2]],'#c09c71',3.65);
   line([[10,-w*.57],[l-9,-w*.45],[l-3,0]],'#f0eee1',1.3);
  }else if(kind==='bow'){
   const n=Math.min(17,l*.76);
   line([[n,-17],[3,-10],[0,0],[3,10],[n,17]],ink,5);
   line([[n,-17],[3,-10],[0,0],[3,10],[n,17]],'#ba9674',2.8);
   line([[n,-17],[n-10*Math.sin(Math.PI*t),0],[n,17]],'#f4dcc0',1.2);
   if(t<.28)line([[n,0],[n+10,0]],col,1.8);
  }else if(kind==='cross'||kind==='scatter'){
   shape([[-10,-3],[l-3,-5],[l+2,-2],[l+2,3],[7,5],[-5,6]],'#887665',ink,2.2);
   line([[4,-7],[l,-4]],metal,2);
   if(kind==='cross'){line([[10,-12],[16,-4],[16,4],[10,12]],ink,2.7);line([[10,-12],[9,0],[10,12]],'#edd6ba',1.1);}
   else line([[8,-1],[l,1]],'#aab7ae',1.8);
  }else if(kind==='chakram'){
   if(t>.64){ellipse(l*.61,0,8,8,ink,col,2);ellipse(l*.61,0,4,4,null,col,1);}
   else line([[1,2],[l*.62,0]],RACES[p.race][3],4);
  }else if(kind==='sling'){
   const swing=Math.sin(t*8)*8;
   line([[1,-1],[l*.62,swing*.75],[l,swing]],'#c4a38c',1.75);
   ellipse(l,swing,4.2,2.5,'#94755f',ink,1);
  }else if(kind==='tome'){
   const spread=10+5*Math.sin(t*Math.PI);
   shape([[2,-8],[8,-spread],[l,-9],[l+4,0],[l,8],[9,spread],[2,6]],'#725973',ink,2);
   shape([[5,-7],[l-2,-7],[l+1,0],[l-2,7],[5,7],[9,0]],'#dec9ac',null);
   line([[9,0],[l+1,0]],'#836d74',1);glint(l-3,0,4,col);
  }else{
   line([[-8,0],[l,0]],ink,5);line([[-8,0],[l,0]],'#a98a70',2.4);
   const r=kind==='wand'?3.2:6.7;
   shape([[l-r,0],[l,-r],[l+r,0],[l,r]],col,ink,1.6);
   if(kind==='sentinel')line([[l-9,-8],[l-10,0],[l-9,8]],'#b0dac7',2);
   if(t<.42)glint(l,0,r*(1.45-t),col);
  }
  c.restore();
 }
 function heldWeapon(k,cat,skin,strike,back,time,tone=null){
  const x=back?14:16,y=strike?-15:-10;
  c.translate(x,y);ellipse(0,0,5,4,skin,ink,1.7);
  if(k==='tome'){
   const spread=strike?3:0;
   shape([[-3,-5],[5,-9-spread],[13,-7],[20,-10-spread],[22,5],[13,7],[5,5],[-3,8]],tone||'#73546e',ink,1.85);
   path('M-1 -4L5 -7L13 -4L20 -8L20 2L13 5L6 2L-1 5Z','#e5c9a7',ink,1.2);
   line([[13,-4],[13,5]],'#7f6474',1.2);if(strike)glint(13,-8+Math.sin(time*14),3.5,'#dac1ff');
  }else if(k==='sentinel'){
   line([[-3,7],[7,-22]],ink,5);line([[-3,7],[7,-22]],'#809c91',2.8);
   path('M1 -14L0 -23L8 -29L17 -25L15 -16L9 -11Z','#536e6b',ink,1.7);
   ellipse(9,-21,4,4,'#bfe0c3',ink,1.25);if(strike)glint(11,-21,5.2,'#eaffd3');
  }else if(k==='scatter'){
   path('M-3 3L1 -9L24 -19L30 -12L26 -7L6 1L1 8Z','#69776c',ink,2);
   line([[2,-4],[26,-13]],'#c4bb94',1.55);line([[4,0],[26,-9]],'#94a59a',1.55);
   if(strike)glint(29,-15,4.1,'#ffe7ad');
  }else if(k==='flail'){
   line([[-2,5],[10,-12]],ink,5);line([[-2,5],[10,-12]],'#af8d6f',2);
   if(!strike){line([[10,-12],[15,-5],[16,5]],'#c7bcad',1.9);ellipse(16,7,6,5,'#87909a',ink,1.7);line([[14,5],[18,5]],'#d2c8b8',1.25);}
  }else if(cat===2){
   const t=k==='wand'?-12:-27,dx=k==='wand'?14:4;
   line([[-2,9],[dx,t]],ink,4.6);line([[-2,9],[dx,t]],'#ae866e',2.2);
   path('M'+(dx-5)+' '+t+'l5 -7l6 7l-6 6Z',tone||(strike?'#ede0ff':'#b6b9e0'),ink,1.55);
   if(strike)glint(dx,t,3.2,'#fff0ff');
  }else if(k==='cross'){
   line([[0,5],[20,-9]],ink,5.3);line([[0,5],[20,-9]],'#b18b70',2.3);
   path('M7 -14Q18 -13 25 0M7 -14L25 0',null,tone||'#e2b993',1.5);
   if(strike)line([[11,-4],[24,-15]],'#fff1bb',1.8);
  }else if(k==='chakram'){
   if(!strike){ellipse(13,-5,9,8,'#27253c',ink,2.7);ellipse(13,-5,9,8,null,'#d3c6a3',2.2);ellipse(13,-5,4,3,null,'#a1b4ad',1.4);glint(20,-11,2.7,'#e9dfb3');}
  }else if(k==='sling'){
   path('M0 2L5 -5L10 -15L14 -12L15 -5L5 -3Z','#a57768',ink,1.7);ellipse(14,-11,3,2.3,'#aea7b3',ink,1.2);
  }else if(cat===1){
   path('M2 -16Q25 -5 4 13M2 -16L'+(strike?-5:5)+' -2L4 13',null,ink,3.9);
   path('M2 -16Q25 -5 4 13',null,tone||'#dcad81',2);line([[2,-16],[strike?-5:5,-2],[4,13]],'#f2d0a4',1);
  }else if(k==='gloves'){
   ellipse(-26,4,6.6,4.7,'#9d9aa8',ink,2);ellipse(strike?8:3,0,8,6,tone||'#a8a6b1',ink,2.1);
   line([[4,-3],[9,-3],[12,-1]],'#d8cfbf',1.35);
  }else if(k==='spear'){
   const reach=strike?10:0;
   line([[-8,12],[25+reach,-20]],ink,4.8);line([[-8,12],[25+reach,-20]],'#bb977d',2);
   shape([[21+reach,-17],[24+reach,-27],[36+reach,-34],[30+reach,-22]],tone||'#d0d8cd',ink,1.9);
   line([[25+reach,-22],[33+reach,-30]],'#f8efcc',1.4);
  }else if(k==='club'){
   line([[-1,5],[12,-15]],ink,6);line([[-1,5],[12,-15]],'#926b66',3);
   shape([[6,-10],[8,-19],[17,-22],[22,-16],[18,-9]],'#a88269',ink,2);line([[10,-17],[18,-16]],'#d4ae8f',1.3);
  }else{
   if(k==='twins')path('M-27 5L-31 2L-39 -10L-37 -15L-33 -13L-22 1Z','#cbb6c4',ink,1.9);
   const n=k==='sword'?23:12;
   shape([[0,0],[4,5],[11+n,-15],[11+n,-22],[6+n,-23]],tone||'#bdadbd',ink,2.2);
   line([[6,1],[11+n,-20]],'#f1dac8',1.1);line([[-2,-1],[7,6]],'#c9a575',2.6);
  }
 }
 // Cache ordinary sprite bodies, while keeping bob, facing, shadows and HP live.
 // Elites and bosses retain full vector animation and telegraphs.
 const mobSprites=new Map(),cachedMobs=new Set(['wisp','mite','brute','spitter','ram','guard','pack','embercap','rimebat','stormroot','bogcrab']);
 function enemyBody(e,face,fl,steps){
  const k=e.k,waking=!!e.warn,flash=!!e.flash;
  if(e.campaignKind&&beasts.drawCampaignBeast?.(c,e,{flash,waking,steps}))return;
  if(k==='wisp'){
   const l=steps*1.75;
   path('M-13 -7Q-16 -19 -7 -26Q4 -32 12 -22Q17 -17 14 -9Q10 -6 12 -3Q6 -2 3 -6Q2 2 -5 '+(1+l)+'Q-5 -4 -13 -7Z',flash?'#fff0d4':'#91aaba',ink,2.45);
   path('M-9 -17Q-6 -23 1 -24L5 -22Q-4 -21 -7 -16Z','#b8cad1',null);
   ellipse(3,-14,2,2.6,'#242635');ellipse(9,-16,1.8,2.4,'#242635');glint(-14,-22,2.5,'#dae4e4');
  }else if(k==='mite'){
   for(let i=0;i<3;i++){const y=-4-i*4;for(const f of [-1,1])line([[f*9,y],[f*(13-i*.5),y+2],[f*(17-i*.5),y+2+steps*(i%2?1:-1)]],'#2a202e',2.4);}
   path('M-15 -6Q-17 -17 -10 -22Q-3 -26 4 -21L12 -19Q19 -14 15 -7Q10 -2 0 -2Q-7 -2 -15 -6Z',flash?'#ffeed6':'#b97175',ink,2.5);
   path('M-13 -9Q-15 -17 -7 -20Q0 -22 5 -18L5 -9Z','#844d65',ink,1.4);
   line([[-13,-12],[-8,-15],[-4,-16]],'#d99a8e',1.4);ellipse(10,-13,2.5,2.2,'#f1c982',ink,1.1);ellipse(12,-13,1,1.2,'#342633');
  }else if(k==='brute'){
   path('M-16 -4L-19 -15L-13 -24L-6 -26L-2 -33L5 -29L9 -31L15 -25L20 -16L18 -7L12 -3L9 2L3 1L3 -4L-5 -4L-6 1L-13 1Z',flash?'#f9e5ce':'#8d7777',ink,2.4);
   path('M-15 -12L-13 -22L-4 -26L-4 -19L0 -15L-6 -9Z','#b89f92',ink,1.15);
   line([[-5,-29],[-8,-22],[-4,-19],[-5,-14]],'#6d5c69',1.3);path('M10 -18L19 -15L18 -11L10 -10L6 -13Z','#524451',ink,1.25);ellipse(14,-17,2.1,1.4,'#e9b98a');
  }else if(k==='spitter'){
   path('M-13 0Q-10 -5 -11 -11Q-13 -17 -8 -24Q-8 -31 2 -31Q9 -35 13 -29Q17 -23 12 -18Q10 -14 13 -12Q14 -5 14 0L6 1L0 -3L-5 1Z',flash?'#ffebdb':'#93779d',ink,2.4);
   path('M-5 -26Q1 -31 10 -28Q15 -25 12 -20Q8 -16 1 -18Q-6 -19 -5 -26Z','#3c2c48',ink,1.5);
   ellipse(7,-23,waking?5:2.3,waking?3.5:1.6,waking?'#ffb999':'#ce91b3');
   line([[-8,-15],[-6,-8],[-4,-5]],'#c49cbc',1.2);ellipse(-4,-17,1.7,2,'#e6c6b7');
  }else if(k==='ram'){
   const tuck=waking||e.dash>0?3:0;
   path('M-22 -8Q-24 -21 -16 -26L-11 -30L-7 -26L-2 -29Q-2 -23 8 -23L15 -15L22 -13L24 -7Q19 -3 12 -4L9 2L3 2L3 -5L-6 -5L-9 2L-15 2L-16 -6Z',flash?'#fce3c9':'#8c5c60',ink,2.6);
   path('M-22 -14Q-24 -22 -14 -27Q-6 -30 3 -24L9 -20L5 -15L-3 -15L-9 -10L-17 -11Z','#655365',ink,1.7);line([[-18,-16],[-13,-21],[-5,-23],[2,-20]],'#ba9692',1.7);
   line([[-10,-25],[-7,-20],[-9,-13],[-13,-11]],'#3f3348',1.65);
   c.save();c.translate(tuck,0);
   path('M10 -9Q19 -11 25 -21Q27 -12 23 -7Q19 -3 13 -5Z','#ead5a7',ink,1.8);
   ellipse(13,-16,2.2,1.8,waking?'#ffd39a':'#df9b82');path('M18 -12L23 -12L24 -8L20 -6L17 -8Z','#bf7d78',ink,1.2);c.restore();
  }else if(k==='guard'){
   path('M-14 -1Q-14 -8 -10 -18L6 -22Q16 -16 15 -4L12 1L5 1L1 -3L-4 -3L-6 1Z',flash?'#ffe7d2':'#7e8a8e',ink,2.45);
   path('M-10 -15Q-18 -26 -6 -36Q-2 -39 6 -37Q13 -34 15 -25L12 -18L3 -15Z','#8b83a0',ink,2.25);
   path('M-5 -31L4 -33L13 -27L10 -24L1 -23L-5 -26Z','#313142',ink,1.35);line([[3,-27],[9,-27]],'#e8ba82',1.7);
   const z=Math.cos(face)*fl,x=6+z*8,y=-12+Math.sin(face)*3.5;
   c.save();c.translate(x,y);c.scale(.63+.37*z,1);
   const block=e.blockFlash>0;
   path('M-9 -13L2 -17L13 -13L12 -3Q10 5 2 8Q-8 5 -9 -4Z',block?'#ebcd9e':'#677983',block?'#fff0b3':ink,2.3);
   path('M-5 -10L2 -13L9 -10L8 -2L2 3L-5 -1Z','#9a9ca5',null);
   glint(2,-5,4,block?'#fff4dd':'#d8b78c');c.restore();
  }else if(k==='pack'){
   const flank=Math.floor((e.group||0)%3);
   path('M-23 -8Q-19 -13 -14 -13L-12 -18Q-8 -21 -3 -20L3 -17L6 -23L11 -21L14 -25L17 -18L21 -15L25 -13L22 -9L15 -9L11 -5L9 1L4 0L5 -5L-9 -6L-11 0L-16 0L-15 -6L-22 -4Z',flash?'#fee9d8':'#9c7869',ink,2.5);
   path('M-19 -11Q-20 -16 -25 -16L-25 -13L-21 -8ZM3 -17Q5 -19 8 -20L14 -17L11 -11L5 -12Z','#5b4656',ink,1.2);
   line([[1,-15],[2,-10],[7,-8]],['#c2b5a0','#d7a391','#b3c0b4'][flank],1.5);ellipse(17,-15,1.8,1.4,'#f0d29a');line([[-20,2],[-15,2],[-13,1]],'#17172288',1.1);
  }else if(k==='embercap'){
   path('M-6 0L-7 -18L6 -20L8 -2L4 2L0 1L-3 3Z',flash?'#fff0d4':'#d5a47d',ink,2.1);
   path('M-21 -15Q-19 -27 -10 -29L-4 -35L-1 -32L5 -34L10 -29Q20 -25 22 -17Q10 -11 0 -13Q-12 -11 -21 -15Z',flash?'#ffebdb':'#9b4b4e',ink,2.2);
   line([[-15,-18],[-6,-21],[3,-18],[12,-20],[17,-17]],waking?'#ffdd89':'#e59672',2);
   ellipse(2,-8,1.6,2,'#392835');ellipse(6,-9,1.15,1.6,'#392835');
  }else if(k==='rimebat'){
   for(const f of [-1,1]){c.save();c.scale(f,1);
    path('M4 -16L12 -28L25 -30L22 -20L26 -16L17 -15L18 -9L8 -12Z',flash?'#edfbff':'#617e9e',ink,2.0);
    line([[8,-15],[15,-23],[22,-27]],'#a3d6e5',1.5);c.restore();}
   path('M-10 -14L-8 -24L-6 -29L0 -23L6 -29L9 -23L11 -16L6 -9L-2 -7L-9 -10Z','#a9ccd5',ink,1.85);
   ellipse(0,-19,1.65,2.2,'#394760');ellipse(6,-19,1.65,2.15,'#394760');
   glint(3,-5,3,waking?'#d7ffff':'#8ecadd');
  }else if(k==='stormroot'){
   path('M-15 1L-10 -11L-7 -26L-13 -37L-7 -39L-1 -31L4 -40L10 -40L8 -30L17 -32L21 -28L10 -23L10 -10L16 1L9 -2L6 1L0 -4L-6 2L-7 -3Z',flash?'#fff7d4':'#77746c',ink,2.3);
   path('M-8 -20L0 -29L8 -22L6 -13L-2 -9L-8 -14Z','#61757a',ink,1.45);
   line([[1,-26],[-3,-18],[3,-19],[-2,-11]],waking?'#fffabb':'#d2cf90',1.9);
   ellipse(-4,-6,2,1.2,'#c0aa77');
  }else if(k==='bogcrab'){
   for(const f of [-1,1])for(let i=0;i<2;i++)line([[f*8,-7],[f*(13+i*3),-4-i*3],[f*(16+i*4),1-i]],'#29313d',2.6);
   path('M-16 -5L-17 -11L-8 -20L8 -20L16 -12L17 -5L9 -2L-7 -1Z',flash?'#e4f3d7':'#51807c',ink,2.15);
   path('M12 -8L16 -16L27 -17L23 -11L27 -9L24 -5L16 -4Z','#84ad9d',ink,1.7);
   line([[0,-17],[6,-22],[9,-18]],'#3b4651',1.75);ellipse(10,-13,1.65,1.65,'#e9dd99');
  }else if(k==='eliteBell'){
   path('M-18 2L-15 -16L-6 -25L8 -26L16 -14L22 2L14 -2L8 2L1 -2L-8 2L-11 -2Z',flash?'#ffefcb':'#625e71',ink,2.4);
   path('M-18 -21L-16 -28L-12 -42L-6 -47L6 -47L12 -42L16 -28L21 -22L18 -18L-15 -18Z','#a09167',ink,2.4);
   path('M-17 -22L19 -22L12 -14H-10Z','#363746',ink,1.6);
   glint(Math.sin(steps)*6,-15,6,waking?'#fff8a4':'#e4d394');
   line([[-1,-43],[-5,-34],[3,-36],[-1,-27]],'#f3d799',1.6);
  }else if(k==='eliteCrab'){
   path('M-22 -4L-25 -10L-19 -19L-14 -26L-7 -26L-2 -31L8 -26L16 -24L24 -13L20 -5L9 1L-8 2Z',flash?'#e9fbdf':'#477273',ink,2.6);
   path('M-17 -16L-11 -24L4 -27L13 -22L10 -18L-7 -17Z','#8ab59d',ink,1.4);
   path('M8 -7L12 -17L22 -24L30 -21L32 -14L24 -13L31 -8L30 -3L19 1L11 -2Z','#637fa0',ink,2.1);
   ellipse(6,-22,2,2,'#f1d594');ellipse(13,-18,2,2,'#f1d594');ellipse(20,-6,4,5,null,waking?'#cafffa':'#a4cfd6',1.4);
  }else if(k==='eliteWard'){
   const glow=e.blockFlash?'#fff1c6':waking?'#e9bb88':'#c19568';
   path('M-22 2L-22 -22L-14 -32L-9 -38L11 -38L18 -25L20 0L11 -3L3 3L-5 0L-12 3Z',flash?'#f5e2c9':'#606a74',ink,2.6);
   path('M-11 -31L-12 -40L-7 -46L12 -44L16 -37L11 -31L0 -28Z','#aeb5ac',ink,2.2);
   path('M-7 -38L11 -38L9 -35L-8 -35Z','#302b3c',ink,1.3);ellipse(9,-36,1.6,1.2,glow);
   path('M-22 -20L-11 -24L17 -25L23 -19L23 -5L13 5L-9 5L-23 -3Z','#444b60',ink,2.5);
   path('M-17 -17L17 -20L19 -13L17 -5L10 0L-9 1L-18 -5Z','#7b8b93',ink,1.3);
   line([[-12,-13],[-8,-8],[-3,-12],[1,-7],[8,-13],[12,-9],[16,-14]],glow,1.7);
   glint(1,-10,4,glow);line([[-18,-29],[-15,-20]],'#c6b096',1.5);
  }else if(k==='eliteMoth'){
   const pulse=waking?'#ffd5d8':'#cc9bb9',wing=steps*2;
   for(const f of [-1,1]){c.save();c.scale(f,1);
    path('M2 -18Q10 '+(-36+wing)+' 28 -36Q28 -26 23 -26L28 -20L21 -17L26 -12L14 -9L8 -10L4 -4Z',flash?'#f6dce3':'#986982',ink,2.25);
    path('M9 -15Q14 -27 22 -31L19 -24L22 -20Z','#c397ad',ink,1.35);
    line([[13,-16],[18,-20],[23,-19]],pulse,1.4);glint(19,-24,2.2,pulse);
    line([[3,-29],[6,-37],[11,-39]],'#c4a3bb',1.1);c.restore();}
   path('M-8 -17L-8 -27L-4 -32L4 -32L8 -27L8 -17L5 -7L-2 -3L-6 -12Z','#483447',ink,2);
   ellipse(-3,-25,1.5,2,pulse);ellipse(3,-25,1.5,2,pulse);glint(0,-14,3.1,pulse);
  }else if(k==='elite'){
   const crest=waking?'#ffe4a9':'#cca974';
   path('M-17 1L-18 -12L-10 -26L12 -26L18 -12L20 1L11 -3L7 1L0 -2L-6 2Z',flash?'#f9e8cf':'#6e566b',ink,2.4);
   path('M-13 -16L-11 -26Q0 -35 11 -29L16 -24L12 -16L5 -12L0 -14L-6 -12Z','#beb8a7',ink,2.1);
   for(const f of [-1,1]){c.save();c.scale(f,1);
    path('M11 -25Q11 -33 18 -34L22 -44L25 -41L22 -33L27 -33L29 -37L31 -35L28 -29L21 -28L15 -21Z',crest,ink,1.7);
    ellipse(6,-22,2.1,1.7,'#38253c');c.restore();}
   path('M-5 -1L-5 -10L4 -13L9 -7L9 0Z','#4b4052',ink,1.3);
   path('M20 2L20 -28L22 -28L23 2Z',crest,ink,1.3);
   ellipse(22,-30,4.8,4.8,null,crest,1.65);ellipse(22,-27,1.2,1.2,crest);
  }else{
   const color=flash?'#f9e6d1':e.hue||'#c79a88',fury=e.fury?'#ffc48f':'#aa7368';
   if(e.fury)ellipse(1,-19,22,22,'#ec79691e','#e8a67f63',1.25);
   if(k==='stag'){
    path('M-19 -7Q-19 -17 -12 -23L-8 -29L-5 -24L8 -24L13 -29L15 -22L20 -13L24 -8L20 -4L11 -5L8 1L4 1L3 -5L-7 -4L-10 0H-15L-14 -6Z',color,ink,2.45);
    path('M-7 -26L-12 -33L-19 -37L-16 -39L-12 -37L-12 -44L-9 -45L-7 -35L-3 -29L0 -24ZM9 -24L13 -33L16 -42L19 -41L18 -34L24 -38L25 -34L18 -29L13 -21Z',fury,ink,1.7);
    path('M7 -22L15 -20L20 -12L24 -8L18 -7L11 -9L8 -14Z','#584851',ink,1.6);ellipse(13,-17,2.2,1.4,'#f5d599');
   }else if(k==='witch'){
    path('M-18 2Q-18 -12 -9 -22Q-16 -28 -10 -36Q-5 -43 0 -45Q16 -42 18 -34L13 -22Q17 -13 23 2L14 -1L11 3L4 -2L-4 2L-8 -3Z',color,ink,2.25);
    path('M-11 -30Q0 -39 11 -32L12 -26L5 -20L-6 -22Z','#4d3c54',ink,1.6);ellipse(0,-29,2.2,2.7,'#f6d197');ellipse(7,-28,1.9,2.2,'#f6d197');
    ellipse(19+steps*1.4,-22,6,6,'#b593b2',ink,1.7);ellipse(19+steps*1.4,-22,2.4,2.4,fury);
   }else if(k==='aureole'){
    ellipse(0,-37,13,11,null,e.fury?'#ffdf82':'#d5c18e',2.6);
    path('M-16 1L-18 -13Q-15 -24 -8 -26L-10 -34L-1 -43L8 -34L8 -26Q15 -22 17 -10L20 1L8 -3L3 1L-4 -2L-9 1Z',color,ink,2.5);
    path('M-7 -30L-1 -39L5 -31L2 -26H-4Z','#4b4951',ink,1.7);glint(-2,-33,2.4,'#fff8dc');
    path('M-15 -13L0 -23L16 -12L10 -12L0 -18L-8 -10Z','#746052',ink,1.65);
    path('M15 1L17 -23L19 -23L18 2Z','#b48b67',ink,1.2);ellipse(19,-26,4.8,4.8,null,'#ffe1a1',1.7);
   }else if(k==='leviathan'){
    path('M-23 -1Q-16 -9 -22 -14Q-17 -21 -9 -19Q-3 -16 2 -20L5 -26L8 -23L14 -34L14 -27Q24 -26 27 -19L23 -13L11 -14Q8 -6 17 -3Q12 4 1 0Q-8 -4 -7 -11Q-11 -17 -16 -13Q-14 -6 -23 -1Z',color,ink,2.35);
    path('M-21 -13L-25 -19L-18 -18L-12 -25L-9 -18L-4 -18L-2 -23L3 -23L-1 -15L-9 -12Z','#4c6b76',ink,1.85);
    path('M9 -23L18 -23L24 -19L18 -16L12 -17Z','#3c4f65',ink,1.45);ellipse(17,-21,2.2,1.6,'#c1f0e1');
    line([[-14,-7],[-7,-4],[3,-2]],'#bbdede',1.1);
   }else if(k==='kiln'){
    path('M-29 -6Q-34 -19 -24 -27L-14 -29L-11 -38L-4 -38L-3 -29L8 -29L10 -37L16 -36L14 -27Q26 -24 28 -13L26 -6L22 -1L13 -1L12 -5L-7 -5L-10 1L-18 1L-19 -4Z',color,ink,2.3);
    path('M-25 -15Q-20 -26 -3 -26Q8 -28 10 -18L4 -10L-11 -12L-17 -7Z','#604151',ink,1.6);
    line([[-19,-19],[-10,-21],[-8,-16],[1,-18]],e.fury?'#ffdb87':'#d39c7b',2.2);
    path('M14 -20L23 -17L30 -19L32 -14L29 -10L25 -10L29 -5L24 -1L17 -6L13 -12Z','#a26052',ink,2.05);
    ellipse(18,-15,2.1,1.65,'#ffdc94');
   }else if(k==='thorn'){
    path('M-25 0L-21 -9L-25 -17L-17 -18L-19 -26L-10 -22L-8 -30L4 -34L12 -32L15 -24L23 -27L20 -18L28 -16L21 -11L24 -2L16 0L11 -3L4 2L-3 0L-14 3Z',color,ink,2.3);
    path('M-11 -29L-14 -44L-8 -41L-5 -48L0 -42L5 -49L8 -43L16 -44L12 -32L7 -27Z','#5f4966',ink,1.8);
    path('M-6 -37L-2 -41L5 -40L9 -36L8 -30L2 -27L-4 -30Z','#41374d',ink,1.5);
    line([[-4,-35],[-1,-34]],'#f4c794',1.5);line([[4,-34],[7,-35]],'#f4c794',1.5);
    line([[-19,-13],[-11,-10],[-3,-17],[7,-12],[17,-16]],e.fury?'#fcb0c6':'#d395b3',1.7);
   }else if(k==='eclipse'){
    ellipse(0,-37,17,13,'#292632',e.fury?'#ffe9a3':'#cbb78f',2.7);
    for(let i=0;i<8;i++){const a=i*TAU/8+.13;line([[Math.cos(a)*15,-37+Math.sin(a)*12],[Math.cos(a)*22,-37+Math.sin(a)*18]],'#dabc8c',1.75);}
    path('M-20 0L-20 -11L-29 -25L-16 -24L-9 -30L-3 -23L5 -23L13 -29L20 -22L30 -24L20 -9L20 0L11 2L4 -2L-7 2L-13 -1Z',color,ink,2.55);
    path('M-9 -33L-8 -41L0 -45L7 -41L10 -33L4 -25L-4 -25Z','#524851',ink,1.8);
    glint(0,-35,4,e.fury?'#fff5cd':'#f6d595');line([[-17,-15],[-8,-13],[0,-18],[10,-12],[19,-16]],'#665461',2);
   }else if(k==='glacier'){
    path('M-19 -1L-23 -12L-16 -26L-12 -22L-8 -32L-9 -40L-1 -46L5 -42L9 -30L17 -36L17 -27L22 -20L23 -6L14 0L8 -5L4 1L-5 -3L-11 1Z',color,ink,2.55);
    path('M-19 -1L-18 -14L-8 -19L-5 -12L-10 -2L-15 1Z','#42617a',ink,1.7);
    path('M-8 -31L-2 -29L4 -33L9 -26L5 -19L-2 -16L-8 -22Z','#3a455f',ink,1.7);
    line([[-5,-26],[-1,-27]],'#e3fffc',1.5);line([[2,-27],[6,-27]],'#e3fffc',1.5);
    path('M12 -15L22 -9L22 -3L13 0L8 -7Z','#567a8b',ink,1.6);glint(-3,-13,4.7,e.fury?'#f1fbff':'#95e3ef');
   }else{
    path('M-19 -1L-22 -14L-17 -24L-13 -31L-6 -29L0 -38L10 -32L16 -33L17 -25L22 -16L20 -2L13 1L4 -1L0 1L-8 -1L-15 2Z',color,ink,2.4);
    path('M-10 -25L-15 -41L-6 -35L-3 -45L4 -36L10 -46L13 -36L19 -39L16 -28Z','#d9a779',ink,2);
    path('M-12 -12L-11 -23L3 -28L16 -21L17 -15L10 -8L4 -9L0 -6L-8 -9Z','#534350',ink,1.8);
    ellipse(-3,-19,2.2,1.95,'#f4bb8d');ellipse(9,-20,2.2,1.95,'#f4bb8d');glint(3,-11,2.9,fury);
   }
  }
 }
 function enemyPortrait(k,canvas){
  const alt=beasts.CAMPAIGN_BEAST_BY_ID[k],look=ENEMY_GUIDE[k]??alt;if(!look)return false;
  const previous=c;c=canvas.getContext('2d');if(!c){c=previous;return false;}
  c.save();
  try{
   c.clearRect(0,0,canvas.width,canvas.height);
   const large=look.kind!=='normal',scale=Math.min(canvas.width/(large?85:67),canvas.height/(large?80:61));
   c.setTransform(scale,0,0,scale,canvas.width/2,canvas.height*.9);
   c.lineJoin=c.lineCap='round';
   ellipse(0,1,look.kind==='normal'?15:24,4,'#11151b85');
   enemyBody(alt?{k:alt.base,hue:alt.hue,campaignKind:k}:{k,hue:look.hue},0,1,0);
  }finally{c.restore();c=previous;}
  return true;
 }
 function mobSprite(e,face,fl,steps){
  const k=e.k,b=k==='wisp'||k==='mite'?Math.round(steps*3):0;
  const dir=k==='guard'?Math.round(Math.atan2(Math.sin(face),Math.abs(Math.cos(face)))*5):0;
  const flank=k==='pack'?(e.group||0)%3:0;
  const state=(k==='ram'&&e.dash>0?1:0)+(k==='guard'&&e.blockFlash>0?2:0);
  const key=(e.campaignKind??k)+':'+b+':'+dir+':'+flank+':'+state+':'+(+!!e.warn)+':'+(+!!e.flash);
  let sprite=mobSprites.get(key);if(sprite)return sprite;
  sprite=document.createElement('canvas');sprite.width=144;sprite.height=112;
  const main=c;c=sprite.getContext('2d');
  try{
   c.setTransform(2,0,0,2,72,94);c.lineJoin=c.lineCap='round';
   enemyBody(e,dir/5,1,b/3);
  }finally{c=main;}
  if(mobSprites.size>=160)mobSprites.delete(mobSprites.keys().next().value);
  mobSprites.set(key,sprite);return sprite;
 }
 function enemy(e,time){
  setLocal(e);
  const k=e.k,face=e.a||0,fl=Math.cos(face)<0?-1:1,s=enemyScale(e),steps=enemyBeat(e);
  ellipse(0,2,e.r*(k==='ram'||k==='pack'?1.15:.92),e.r*.32,'#11121e9e');
  const storyHue=e.storyId==='blue'?'#82dbe8':e.storyId==='forest'?'#b2c897':e.storyId==='gate'?'#d4a173':null;
  if(storyHue){
   const r=e.r;
   ellipse(0,1,r*1.34,r*.48,storyHue+'20',storyHue+'ad',1.8);
   if(e.storyId==='blue'){
    const glow=c.createRadialGradient(0,-19,2,0,-19,r*1.7);glow.addColorStop(0,'#a0eaff92');glow.addColorStop(1,'#99e6ff00');ellipse(0,-19,r*1.7,r*1.7,glow);
    for(let i=0;i<3;i++){const a=time*1.5+i*TAU/3;glint(Math.cos(a)*r*1.23,-24+Math.sin(a)*r*.62,2.7,storyHue);}
   }
  }
  c.translate(0,enemyBob(e));c.scale(s*fl,s);
  if(!e.boss&&!e.elite&&(e.campaignKind?beasts.CAMPAIGN_MOB_KEYS.has(e.campaignKind):cachedMobs.has(k)))c.drawImage(mobSprite(e,face,fl,steps),-36,-47,72,56);
  else enemyBody(e,face,fl,steps);
  if(e.storyId==='blue'){
   path('M -5 -34 L 0 -45 L 5 -34 L 0 -29 Z','#d0fbfa','#294958',1.4);
  }else if(e.storyId==='forest'){
   path('M -16 -26 Q -23 -39 -19 -48 M -14 -31 Q -25 -37 -28 -39 M 15 -27 Q 26 -38 22 -48 M 16 -34 Q 27 -37 29 -42',null,'#b3be96',2.5);
   glint(2,-25,5,'#c4ddaa');
  }else if(e.storyId==='gate'){
   shape([[-12,-25],[-10,-36],[10,-36],[13,-26],[8,-20],[-7,-20]],'#645570',ink,1.7);
   line([[-8,-30],[8,-30]],'#eed094',1.5);
  }
  c.restore();
  if(!e.boss&&(e.elite||e.hp<e.max)&&e.max>0){
   const [x,y]=at(e.x,e.y),z=cam.z,n=e.elite?22:15;
   line([[x-n*z,y+5*z],[x+n*z,y+5*z]],'#24202b',3*z);
   line([[x-n*z,y+5*z],[x+(2*Math.max(0,e.hp/e.max)-1)*n*z,y+5*z]],e.elite?'#e8b77f':'#e2969f',1.6*z);
  }
 }
 function screenRing(x,y,r,f,s,l=2){const p=at(x,y);ellipse(p[0],p[1],r*cam.z,r*cam.z*Y,f,s,l*cam.z);}
 function arena(a,time){
  if(!a||!(a.r>0)||!Number.isFinite(a.x)||!Number.isFinite(a.y))return;
  const [x,y]=at(a.x,a.y),z=cam.z,rx=a.r*z,ry=rx*Y,blink=.68+Math.sin(time*2.2)*.14;
  c.save();
  const shadow=new Path2D();shadow.rect(0,0,w,h);shadow.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle='#100f193d';c.fill(shadow,'evenodd');
  c.globalAlpha=blink;
  ellipse(x,y,rx,ry,null,'#191323',8*z);ellipse(x,y,rx,ry,null,'#d39685',2.4*z);
  c.setLineDash([11*z,8*z]);c.lineDashOffset=-time*12*z;ellipse(x,y,rx-7*z,ry-5*z,null,'#ebbe98',1.3*z);c.setLineDash([]);
  if(rx>40)for(let i=0;i<16;i++){const t=i*TAU/16;glint(x+Math.cos(t)*rx,y+Math.sin(t)*ry,4*z,'#e5b392');}
  c.restore();
 }
 function orbit(p,time,front){
  if(!front&&p.relics?.includes('wisp')){
   const [x,y]=at(p.x,p.y),z=cam.z,xx=x-20*z+Math.cos(time*2)*6*z,yy=y-29*z+Math.sin(time*3)*5*z,bright=(p.relicCD||0)<.35;
   ellipse(xx,yy,11*z,11*z,bright?'#f4b78335':'#f4b78316');
   glint(xx,yy,4.5*z,bright?'#ffedc3':'#deb186');
  }
  if(!p.relics?.includes('thorn'))return;
  const a=p.orbitClock||0;
  for(let n=0;n<2;n++){
   const b=a+n*Math.PI, r=65, bx=p.x+Math.cos(b)*r, by=p.y+Math.sin(b)*r;
   if((by>=p.y)!==front)continue;
   const [x,y]=at(bx,by),z=cam.z;
   const tail=[];for(let i=0;i<8;i++){const f=b-i*.066;tail.push(at(p.x+Math.cos(f)*r,p.y+Math.sin(f)*r));}
   line(tail,'#baf0db60',2.8*z);
   c.save();c.translate(x,y-8*z);c.scale(z,z);c.rotate(Math.atan2(Math.cos(b)*Y,-Math.sin(b)));
   path('M-10 1Q-1 -6 12 -3L6 1L0 4Z','#b6e2ca',ink,1.55);
   line([[-5,1],[7,-2]],'#ecf8d8',1.1);c.restore();
   if(Math.sin(time*6+n)>0)glint(x,y-16*z,2.2*z,'#e2f6db');
  }
 }
 function warnings(g){
  for(const e of g.entities){const v=e.warn;if(!v||e.dead)continue;const origin=at(e.x,e.y),a=v.a??e.a??0; c.save();c.globalAlpha=.46+(1-clamp((v.t??v.max??1)/(v.max||1),0,1))*.43;
   if(v.k==='rush'||v.k==='spit'||v.k==='charge'||v.k==='lunge'){
    const isRush=v.k!=='spit',r=v.len??(isRush?(e.boss?(e.fury?250:226):e.k==='elite'?181:e.k==='ram'?150:126):163),sp=v.width??(isRush?e.r+13:14),vx=Math.cos(a),vy=Math.sin(a);
    const p0=at(e.x-vy*sp,e.y+vx*sp),p1=at(e.x+vy*sp,e.y-vx*sp),p2=at(e.x+vx*r+vy*sp,e.y+vy*r-vx*sp),p3=at(e.x+vx*r-vy*sp,e.y+vy*r+vx*sp),tip=at(e.x+vx*r,e.y+vy*r);
    shape([p0,p1,p2,p3],'#d85b6874','#f0a08a',1.65*cam.z);
    const markers=isRush?4:2;for(let n=1;n<=markers;n++){
     const d=r*n/(markers+1),x=e.x+vx*d,y=e.y+vy*d;
     line([at(x-vx*10-vy*sp*.4,y-vy*10+vx*sp*.4),at(x+vx*6,y+vy*6),at(x-vx*10+vy*sp*.4,y-vy*10-vx*sp*.4)],'#ffbd9f',1.55*cam.z);}
    if(!isRush)line([origin,tip],'#efaf8e',1.3);
   }
   if(v.k==='mothfan'){
    for(let i=-2;i<=2;i++){const b=a+i*.175,r=v.len||360;line([origin,at(e.x+Math.cos(b)*r,e.y+Math.sin(b)*r)],'#e7b5d6',1.55*cam.z);}
    screenRing(e.x,e.y,27,'#b5679750','#eac3d7',1.6);
   }
   if(v.spots){const tone=ELEMENTS[e.element]?.color||'#ffc09c';for(const q of v.spots){screenRing(q.x,q.y,q.r,tone+'44',tone,1.8);screenRing(q.x,q.y,q.r*.64,null,tone+'99',1.1);}}
   if(v.arcs){const tone=ELEMENTS[e.element]?.color||'#ffc09c';for(const q of v.arcs){const aa=a+q,tip=at(e.x+Math.cos(aa)*v.rayLen,e.y+Math.sin(aa)*v.rayLen);line([origin,tip],tone,1.85*cam.z);glint(tip[0],tip[1],3.1*cam.z,tone);}}
   if(v.k==='summon'){
    const tone=ELEMENTS[e.element]?.color||'#eac69a',r=v.r||105;
    screenRing(e.x,e.y,r,tone+'19',tone,1.9);screenRing(e.x,e.y,r*.74,null,tone+'9c',1.3);
    for(const portal of v.portals||[]){const p=at(portal.x,portal.y);
     screenRing(portal.x,portal.y,32,tone+'23',tone,1.8);glint(p[0],p[1],7*cam.z,tone);
    }
   }
   if(v.k==='burst'){const r=v.r??106;screenRing(e.x,e.y,r,'#c1687249','#ed988c',2);screenRing(e.x,e.y,r*.76,null,'#ed988c86',1.1);}
   if(v.k==='ring'||v.k==='slam'||v.k==='pounce'){const x=v.x??e.x,y=v.y??e.y,r=v.r??(99+12*(e.phase||0));screenRing(x,y,r,'#dd58655c','#ffc09c',2);screenRing(x,y,r*.8,null,'#f1a489a1',1);}
   if(e.campaignKind)beasts.drawCampaignCast(c,e,v,{at,screenRing,zoom:cam.z,tone:ELEMENTS[e.element]?.color||'#f3b59a'});
   c.restore();
  }
  for(const q of g.hazards??[]){const hue=q.element&&q.element!=='neutral'?ELEMENTS[q.element]?.color:null;
   if(q.terrain&&regionalPalette(g.story?.field)){
    const tone=hue??regionalPalette(g.story.field)[4],z=cam.z,[x,y]=at(q.x,q.y),lead=1-clamp(q.t/(q.max||1),0,1),r=q.r*z;
    screenRing(q.x,q.y,q.r,tone+'30','#211d2c',4.9);
    screenRing(q.x,q.y,q.r,null,tone,2.3);
    screenRing(q.x,q.y,q.r*(.28+.60*lead),null,tone+'a2',1.6);
    for(let i=0;i<8;i++){const a=i*TAU/8;const dx=Math.cos(a),dy=Math.sin(a)*Y;line([[x+dx*(r-6*z),y+dy*(r-6*z)],[x+dx*r,y+dy*r]],tone,2.2);}
   }else screenRing(q.x,q.y,q.r,hue?hue+'47':'#b63c585b','#ff8e9b',2.2);
  }
  if(g.p?.raceAnchor){
   const a=g.p.raceAnchor,[x,y]=at(a.x,a.y);
   screenRing(a.x,a.y,28,'#a9cde12a','#b3d5dc',1.4);
   glint(x,y-6*cam.z,6*cam.z,'#d6e7d9');
  }
  for(const q of g.traps??[]){
   if(q.spore&&(g.traps.some(p=>p!==q&&p.spore&&p.x===q.x&&p.y===q.y&&p.t<q.t)))continue;
   const [x,y]=at(q.x,q.y),z=cam.z,charge=.68+Math.max(0,.98-q.t)*.26;
   c.save();c.globalAlpha=charge;
   screenRing(q.x,q.y,q.r,q.spore?'#cda8da26':'#b0e9c823',q.spore?'#d0aad7':'#aad2b0',1.45);
   screenRing(q.x,q.y,q.r*.72,null,'#93b8a84d',.95);
   glint(x,y,8*z,'#c3ddae');
   line([[x-10*z,y],[x,y-7*z],[x+10*z,y],[x,y+7*z],[x-10*z,y]],'#39574f',1.3*z);
   c.restore();
  }
 }
 function sentry(x,time){
  const s=x,z=cam.z,[px,py]=at(s.x,s.y),lift=(13+Math.sin(time*5)*2.5)*z;
  screenRing(s.x,s.y,185,'#8adab906','#a3d8b144',1.45);
  ellipse(px,py,15*z,5*z,'#142828b0','#92b7a779',1.75);
  shape([[px-8*z,py-2*z],[px-6*z,py-12*z],[px+7*z,py-12*z],[px+9*z,py-2*z]],'#526e66',ink,1.65);
  glint(px,py-lift-8*z,9*z,'#a8d7bd');glint(px,py-lift-8*z,4*z,'#efffe1');
  const ticks=Math.max(0,Math.min(3,s.left));for(let i=0;i<ticks;i++)ellipse(px+(i-(ticks-1)*.5)*6*z,py+8*z,1.7*z,1.7*z,'#d3ebbc');
 }
 // Hostile projectiles are outlined rings; player shots point in the
 // direction of travel with bright tails, even when both use the same element.
 function drawShot(s,time){
  const [x,y]=at(s.x,s.y);
  const z=cam.z,yy=y-(s.z||0)*z;
  if(s.foe){
   const r=Math.max(5,s.r*.92)*z;
   ellipse(x,yy,r+1.5,r+1.5,'#301624','#10101d',2.05);
   ellipse(x,yy,r,r,null,'#ff9da9',2.05);
   ellipse(x,yy,r*.37,r*.37,s.c);
   return;
  }
  const [tx,ty]=at(s.x-Math.cos(s.a)*23,s.y-Math.sin(s.a)*23);
  const dx=x-tx,dy=y-ty,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l;
  const tail=(s.heavy?28:22)*z,tip=(s.r>=7?6:5)*z,half=(s.r>=7?5:2.6)*z;
  line([[x-ux*tail,yy-uy*tail],[x,yy]],s.c,Math.max(1.65,half*.74));
  line([[x-ux*tail*.56,yy-uy*tail*.56],[x,yy]],'#fff2cd',Math.max(1,half*.31));
  if(s.model==='bow'||s.model==='cross'){
   const q=s.model==='cross'?20:17;
   const pt=(d,w)=>[x+(ux*d-uy*w)*z,yy+(uy*d+ux*w)*z];
   line([pt(-q,0),pt(2,0)],'#302834',(s.model==='cross'?4:3)*z);
   line([pt(-q,0),pt(2,0)],s.c,1.7*z);
   shape([pt(5,0),pt(-3,-3),pt(-3,3)],'#fff1cb','#46394a',1.15);
   line([pt(-q,-3),pt(-q+4,0),pt(-q,3)],s.c,1.75*z);
  }else if(s.model==='sling'||s.model==='scatter'){
   const r=(s.model==='sling'?4:2.7)*z;ellipse(x,yy,r,r*.85,s.model==='sling'?'#c2ad9e':s.c,ink,1.15);
  }else if(s.model==='staff'||s.model==='tome'||s.model==='sentinel'){
   const r=s.r*.75*z,a=time*14;
   ellipse(x,yy,r*1.32,r*1.32,s.c+'55');
   if(s.model==='tome'){for(const d of [-1,1])ellipse(x+Math.cos(a+d*1.55)*r,yy+Math.sin(a+d*1.55)*r,2.1*z,2.1*z,'#eee3ff');}
   glint(x,yy,r,s.c);glint(x,yy,r*.58,'#fff5e8');
  }else if(s.recall){
   const r=7*z,rot=time*18;
   ellipse(x,yy,r,r*.83,'#243948',s.c,2.1);
   glint(x+Math.cos(rot)*r*.68,yy+Math.sin(rot)*r*.60,2.9*z,'#fff2cd');
  }else{
   shape([[x+ux*tip,yy+uy*tip],[x-uy*half,yy+ux*half],[x-ux*tip*.75,yy-uy*tip*.75],[x+uy*half,yy-ux*half]],'#fff2cd',s.c,1.35);
  }
 }
 function render(g,dt,time,input,stage){
  if(layoutDirty||pr!==Math.min(2,devicePixelRatio||1))resize();
  c.setTransform(pixelX,0,0,pixelY,0,0);c.lineCap='round';c.lineJoin='round';
  const nowField=g?.story?.field??null;
  if(g){const t=previousField&&nowField&&previousField!==nowField?1:Math.min(1,dt*8);cam.x=mix(cam.x,g.p.x,t);cam.y=mix(cam.y,g.p.y,t);}else{cam.x=center.x+Math.sin(time*.2)*85;cam.y=center.y-50+Math.cos(time*.15)*62;}
  previousField=nowField;
  tileFloor(time,g?.story);
  if(g?.story){
   storyGround(g.story,time);
   if(g.story.unlocked?.shelter){
    const place=g.story.places?.find(o=>o.id==='shelter');
    if(place&&place.r)screenRing(place.x,place.y,place.r,'#79cfc021','#9ee5d8a8',2);
   }
  }
  if(g){arena(g.arena,time);warnings(g);if(g.sentry)sentry(g.sentry,time);}
  const z=cam.z,minX=cam.x-(w*.5+105)/z,maxX=cam.x+(w*.5+105)/z;
  const minY=cam.y-(h*.52+30)/(z*Y),maxY=cam.y+(h*.48+125)/(z*Y);
  const vis=o=>o.x>minX&&o.x<maxX&&o.y>minY&&o.y<maxY;
  const story=g?.story;
  const landmarks=story?.places??[];
  const id=story?.field,regional=!!regionalPalette(id);
  const occupied=o=>landmarks.some(p=>dist(o,p)<61||(o.y>p.y&&o.y-p.y<143&&Math.abs(o.x-p.x)<57*o.s))||(story.resources??[]).some(p=>p.hp>0&&dist(o,p)<45)||(story.landHazards??[]).some(p=>dist(o,p)<55);
  const a=(regional?landscape.fieldMap(id).filter(o=>vis(o)&&(!story.camp||dist(o,story.camp)>story.camp.r+18)&&!occupied(o)).map(o=>({o,type:'region'})):decor.filter(o=>vis(o)&&(!story||(!['ruin','gate'].includes(o.k)&&(!story.camp||dist(o,story.camp)>story.camp.r+14)&&!landmarks.some(p=>dist(o,p)<47)))).map(o=>({o,type:'deco'})));
  if(story){
   for(const o of landmarks)if(vis(o))a.push({o,type:'place'});
   for(const o of story.resources??[])if(vis(o))a.push({o,type:'resource'});
   const threshold=story.gateLine??story.zones?.find(q=>q.id==='deep')?.x0;
   if(threshold>=minX&&threshold<=maxX){
    const gateY=landmarks.find(o=>o.id==='gate')?.y??WORLD.h/2;
    const step=39;
    for(let i=Math.max(0,Math.floor(minY/step));i<=Math.min(Math.ceil(WORLD.h/step),Math.ceil(maxY/step));i++){
     const o={x:threshold+((i*37)%27)-13,y:i*step,i};
     if(!story.flags?.gate||Math.abs(o.y-gateY)>79)a.push({o:regional?{...o,k:0,s:.85,v:(i%10)*.1}:o,type:regional?'region':'hedge'});
    }
   }
   if(story.camp){
    const {x,y}=story.camp;
    for(const o of [{x:x-47,y:y-112,kind:'tent'},{x:x+43,y:y-19,kind:'fire'}])if(vis(o))a.push({o,type:'prop'});
   }
  }
  if(g){for(const o of [...g.boxes,...g.drops,...g.merchants])if(vis(o))a.push({o,type:'f'});for(const o of g.entities)if(!o.dead&&vis(o))a.push({o,type:'e'});a.push({o:g.p,type:'p'});}
  a.sort((v,u)=>v.o.y-u.o.y);
  for(const {o,type} of a){if(type==='deco')item(o,time);else if(type==='f')furniture(o,time);else if(type==='place')storyPlace(o,story,time);else if(type==='resource')storyResource(o,time,story);else if(type==='region'){
   const fade=g?.p&&o.y>g.p.y&&o.y-g.p.y<102&&Math.abs(o.x-g.p.x)<39*o.s;
   if(fade){c.save();c.globalAlpha=.46;}
   landscape.drawSprite(env(),o,id,time);
   if(fade)c.restore();
  }else if(type==='prop')storyCampProp(o,time);else if(type==='hedge')hedge(o);else if(type==='e')enemy(o,time);else{
   const moves=(g.weaponMoves??[]).filter(m=>!m.cancelled&&(o.survivor||m.key===weapon(o).k&&m.equip===o.equip));
   orbit(o,time,false);player(moves.length?{...o,face:moves.at(-1).a}:o,time,moves.length>0);
   for(const m of moves){c.save();motionArt(o,m,time);c.restore();}
   orbit(o,time,true);
  }}
  if(g){
   for(const o of g.arts??[])if(vis(o))artActor(o,time);
   // Keep nearby hazards legible when player fire passes through them.
   for(const hostile of [false,true])for(const s of g.shots)if(!!s.foe===hostile&&!s.dead&&vis(s))drawShot(s,time);
   for(const f of g.fx){if(f.k==='text'&&!vis(f))continue;c.save();const t=clamp(f.life/f.max,0,1);c.globalAlpha=t;const [x,y]=at(f.x,f.y);
    if(f.k==='campaign-cut')beasts.drawCampaignCast(c,null,f,{at,screenRing,zoom:cam.z,tone:f.c});
    else if(f.k==='ring')screenRing(f.x,f.y,f.r*(.60+.4*(1-t)),null,f.c,2.8);
    else if(f.k==='art-line'){
     const [tx,ty]=at(f.tx,f.ty),z=cam.z,pts=[[x,y-10*z],[tx,ty-10*z]];
     line(pts,f.c+'52',(6+9*t)*z);line(pts,f.c,(2+3*t)*z);
     for(const f of [.2,.45,.8])glint(x+(tx-x)*f,y+(ty-y)*f-10*z,4*z,'#fefcdb');
    }else if(f.k==='art-burst'){
     const z=cam.z,rr=f.r*(.45+.55*(1-t));
     screenRing(f.x,f.y,rr,f.c+'17',f.c,(f.shape==='meteor'?3.5:2.2));
     const n=f.shape==='meteor'?12:f.shape==='ward'?6:8;
     for(let j=0;j<n;j++){const a=j*TAU/n+f.x*.01,[ex,ey]=at(f.x+Math.cos(a)*rr,f.y+Math.sin(a)*rr);
      const l=(f.shape==='rain'?24:f.shape==='meteor'?27:13)*z*t,dx=Math.cos(a)*l,dy=Math.sin(a)*l;
      line([[ex-dx,ey-dy-7*z],[ex,ey]],f.c,2.1*z);
      if(j%2===0)glint(ex,ey,3.6*z,f.c);
     }
     if(f.shape==='meteor'&&t>.52)line([[x+22*z,y-52*z],[x,y-7*z]],'#f6d5a0',7*z*t);
    }
    else if(f.k==='release'){
     const zz=cam.z,a=f.a,[mx,my]=at(f.x+Math.cos(a)*22,f.y+Math.sin(a)*22),py=my-SHOT_HEIGHT*zz,r=(5+5*(1-t))*zz;
     glint(mx,py,r,f.c);glint(mx,py,r*.48,'#fffae4');
    }
    else if(f.k==='arc'){
     // Skill shockwaves have no filled cone. Their crescent travels outward.
     const q=[],rr=f.r*(1-t*.31),lift=13*cam.z;
     for(let j=0;j<=16;j++){const an=f.a-f.arc+j*f.arc/8;const [xx,yy]=at(f.x+Math.cos(an)*rr,f.y+Math.sin(an)*rr);q.push([xx,yy-lift]);}
     line(q,f.c+'72',9*cam.z);line(q.slice(2,-2),f.c,2.1*cam.z);
    }
    else if(f.k==='weapon-hit'){
     const zz=cam.z,py=y-(f.z??15)*zz,n=f.heavy?7:4;
     for(let j=0;j<n;j++){
      const a=f.a+.9+j*TAU/n,reach=(f.heavy?27:17)*(1-t*.78)*zz,ox=Math.cos(a),oy=Math.sin(a);
      line([[x+ox*reach*.48,py+oy*reach*.48],[x+ox*reach,py+oy*reach]],j%2?f.c:'#fff4de',(j%2?1.4:2.1)*zz);
     }
     if(t>.64)glint(x,py,6*zz,f.c);
    }
    else if(f.k==='chain'){
     const [tx,ty]=at(f.tx,f.ty),z=cam.z,pts=[[x,y-9*z]],swing=Math.sin((1-t)*Math.PI)*8*z;
     for(let i=1;i<=6;i++){const u=i/6;pts.push([x+(tx-x)*u,y+(ty-y)*u-9*z+Math.sin(u*Math.PI)*swing]);}
     line(pts,ink,4*z);line(pts,f.c,2*z);for(const [px,py] of pts.slice(1,-1))ellipse(px,py,2*z,2*z,null,'#ded4c3',1.1);
     const [bx,by]=pts.at(-1);glint(bx,by,9*z,ink);ellipse(bx,by,6*z,5*z,'#9397a5',ink,1.9);line([[bx-2*z,by-2*z],[bx+2*z,by-2*z]],'#e0d8cd',1.1);
    }
    else if(f.k==='text'){c.font='700 '+Math.round(12*cam.z)+'px system-ui';c.textAlign='center';c.fillStyle=f.c;c.strokeStyle=ink;c.lineWidth=3;c.strokeText(f.n,x,y-(1-t)*22);c.fillText(f.n,x,y-(1-t)*22);}
    c.restore();}
   if(input?.target&&!input.target.dead&&stage==='play'){
    const e=input.target,a=bodyAim(e),[x,y]=at(a.x,a.y-SHOT_HEIGHT/Y);
    if(x>=0&&x<=w&&y>=0&&y<=h){
     const r=Math.max(9,e.r*cam.z),reach=input.inReach,col=reach?'#fff0b3':'#bccad1';
     c.save();c.globalAlpha=reach?.95:.65;
     const yy=y-r-5;
     line([[x-6,yy-3],[x,yy+3],[x+6,yy-3]],'#101722',4.2);
     line([[x-6,yy-3],[x,yy+3],[x+6,yy-3]],col,1.8);
     c.restore();
    }
   }
   if(input?.mouse&&stage==='play'){const [x,y]=input.mouse;ellipse(x,y,6,6,null,'#f2cd9fc6',1.15);line([[x-9,y],[x-4,y]],'#f3c89b',1);line([[x+4,y],[x+9,y]],'#f3c89b',1);}
  }
  if(!regional)for(let i=0;i<30;i++){let x=(i*131.72+Math.sin(time*.36+i*3)*29+w)%w,y=(i*77.41-time*(2+i%3)+h*100)%h;ellipse(x,y,1.1,1.1,i%7?'#ffe8b871':'#ffa28de4');}
 }
 resize();return {resize,requestResize,render,world,at,bodyVisible,enemyPortrait,cam};
}
