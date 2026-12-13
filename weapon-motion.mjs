// All points are in world units with a vertical offset. Rendering projects these
// same points; a hit test never uses the old cone or its angular boundary.
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
export const MOVE={
 club:{pose:'swing',time:.28,start:.18,end:.70,r:9,sound:'club'},
 sword:{pose:'swing',time:.36,start:.26,end:.75,r:7,sound:'blade'},
 twins:{pose:'dual',time:.28,start:.12,end:.89,r:6,sound:'twins'},
 gloves:{pose:'punch',time:.21,start:.13,end:.65,r:10,sound:'fist'},
 spear:{pose:'thrust',time:.29,start:.22,end:.68,r:5,sound:'spear'},
 flail:{pose:'chain',time:.38,start:.18,end:.67,r:8,sound:'chain'},
 bow:{pose:'release',time:.24,sound:'bow'},
 cross:{pose:'recoil',time:.32,sound:'cross'},
 scatter:{pose:'recoil',time:.30,sound:'scatter'},
 chakram:{pose:'throw',time:.32,sound:'disc'},
 sling:{pose:'throw',time:.28,sound:'sling'},
 wand:{pose:'flick',time:.23,sound:'wand'},
 staff:{pose:'cast',time:.38,sound:'staff'},
 tome:{pose:'read',time:.40,sound:'tome'},
 sentinel:{pose:'plant',time:.46,sound:'sentry'}
};
export const motionFor=model=>MOVE[model]??MOVE.club;
export function activePart(m,t){
 const q=motionFor(m.model);
 if(q.start===undefined||t<q.start-1e-7||t>q.end+1e-7)return -1;
 return q.pose==='dual'?(t<.46?0:t>=.51?1:-1):0;
}
export function contactWindows(m){
 const q=motionFor(m.model);
 return q.pose==='dual'?[[q.start,.455],[.51,q.end]]:q.start===undefined?[]:[[q.start,q.end]];
}
export function weaponPose(m,p,t,part=0){
 const q=motionFor(m.model),{a,range,arc}=m;
 t=clamp(t);
 const [start,end]=contactWindows(m)[part]??[0,1];
 const sy=Math.sin(a),cx=Math.cos(a), handZ=15;
 let az=a,handReach=14,reach=range,z=handZ,width=q.r??4;
 if(q.pose==='swing'||q.pose==='dual'){
  const reverse=q.pose==='dual'?part===1:!!m.reverse,sign=reverse?-1:1;
  const progress=t<start?mix(-.14,0,smooth(t/start)):t>end?mix(1,1.12,smooth((t-end)/(1-end))):smooth((t-start)/(end-start));
  az+=sign*mix(-arc,arc,progress);
  const ready=t<start?smooth(t/start):t>end?1-smooth((t-end)/(1-end)):1;
  handReach=m.model==='club'?7:10;
  reach=mix(range*.49,range,ready);
  z=handZ+(m.model==='sword'?10:5)*Math.abs(progress-.5);
 }else if(q.pose==='punch'||q.pose==='thrust'||q.pose==='chain'){
  const at=q.pose==='chain'?.60:q.pose==='thrust'?.53:.46;
  const reach01=t<start?.24+.12*(1-smooth(t/start)):t<at?mix(.24,1,smooth((t-start)/(at-start))):mix(1,.30,smooth((t-at)/(1-at)));
  az+=(q.pose==='chain'?.27:q.pose==='thrust'?.24:.29)*(1-reach01)*(m.reverse?1:-1);
  if(q.pose==='chain'&&m.contact){
   const distance=Math.hypot(m.contact.x-p.x,m.contact.y-p.y);
   az=Math.atan2(m.contact.y-p.y,m.contact.x-p.x);
   const retraction=smooth((t-m.contact.t)/Math.max(.01,1-m.contact.t));
   reach=mix(distance,range*.24,retraction);z=mix(m.contact.z,handZ,retraction);
  }else reach=mix(q.pose==='punch'?14:10,range,reach01);
  handReach=q.pose==='punch'?Math.max(1,reach-17):q.pose==='thrust'?mix(-8,23,reach01):14;
 }else{
  const kick=Math.sin(Math.PI*Math.min(1,t*1.8))*Math.exp(-2*t);
  az+=q.pose==='throw'?1.25*Math.sin(t*Math.PI)*Math.exp(-t):q.pose==='plant'?-1.45*Math.sin(t*Math.PI):q.pose==='cast'||q.pose==='read'?-.60*Math.sin(t*Math.PI):q.pose==='recoil'?-.45*kick:0;
  handReach=(q.pose==='recoil'?15-12*kick:q.pose==='release'?12+12*kick:12+19*kick);
  reach=handReach+(m.model==='staff'||m.model==='sentinel'?28:17);
  z=handZ+(q.pose==='cast'||q.pose==='plant'?19:7)*Math.sin(t*Math.PI);
 }
 // Preserve a straight cross-hilt or spear shaft when aiming over the shoulder.
 const hand={x:p.x+Math.cos(az)*handReach,y:p.y+Math.sin(az)*handReach,z:handZ};
 const tip={x:p.x+Math.cos(az)*reach,y:p.y+Math.sin(az)*reach,z};
 return {a:az,shoulder:{x:p.x+cx*6,y:p.y+sy*6,z:19},hand,tip,width};
}
