const TAU=Math.PI*2;
const pitch=n=>440*2**((n-69)/12);
const softEnd=(t,len,fade=.014)=>Math.max(0,Math.min(1,(len-t)/fade));
const limits={soft:[.095,.14],loot:[.32,.27],slash:[.13,.19],fire:[.12,.22],bell:[.98,.35],hurt:[.19,.36],level:[.46,.29],impact:[.16,.43],impactArc:[.20,.40],impactShield:[.23,.43],impactHeavy:[.23,.50],clear:[1.72,.56],finale:[2.56,.64],quest:[.62,.31],journey:[.85,.32]};
const attacks={
 club:[.225,.44],blade:[.28,.48],twins:[.23,.38],fist:[.155,.43],spear:[.188,.38],chain:[.42,.49],
 bow:[.24,.46],cross:[.29,.50],scatter:[.235,.49],disc:[.28,.41],sling:[.245,.38],
 wand:[.23,.38],staff:[.37,.48],tome:[.50,.47],sentry:[.46,.44],spell:[.42,.48],ward:[.51,.38],
 hitSteel:[.20,.49],hitWood:[.19,.49],hitShot:[.15,.45],hitSpell:[.30,.48]
};
Object.assign(limits,attacks);
export const CUES=Object.freeze(Object.keys(limits));

// All tones here are original synth patches, with no audio files or network fetches.
export function cueSamples(kind,hz=24000,variant=0){
 const [len,peak]=limits[kind]||limits.soft,data=new Float32Array(Math.round(hz*len));
 let seed=(23971+variant*81349)>>>0;
 const wobble=[1,.94,1.06][variant%3]||1;
 const put=(start,span,fn)=>{
  const a=Math.round(start*hz),n=Math.min(data.length-a,Math.round(span*hz));
  for(let j=0;j<n;j++){const t=j/hz;data[a+j]+=fn(t,j)*Math.min(1,t*750)*softEnd(t,span);}
 };
 const tone=(at,span,n,vol,voice='chime')=>{
  const f=pitch(n);
  put(at,span,t=>{
   const p=t*f*TAU;
   if(voice==='horn')return vol*Math.min(1,t/.029)*Math.exp(-2.75*t)*(Math.sin(p)+.28*Math.sin(2*p)+.14*Math.sin(3*p)+.07*Math.sin(5*p));
   if(voice==='bell')return vol*(Math.sin(p)*Math.exp(-2.8*t)+.38*Math.sin(2.74*p)*Math.exp(-6.7*t)+.21*Math.sin(4.12*p)*Math.exp(-10*t));
   return vol*(Math.sin(p)+.29*Math.sin(2.01*p)*Math.exp(-9*t))*Math.exp(-7*t);
  });
 };
 const shhh=(at,span,vol,co=.36,color=1)=>{
  let high=0,low=0;
  put(at,span,t=>{
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const u=seed/2147483648-1;high+=(u-high)*co;low+=(high-low)*.085;
   return (high-low*color)*vol*Math.exp(-t*46)*Math.min(1,t/.004);
  });
 };
 const knock=(at,span,f,vol,decay=31)=>{
  put(at,span,t=>{
   const p=TAU*f*wobble*(t*.59+.41*(1-Math.exp(-30*t))/30);
   return vol*(Math.sin(p)+.24*Math.sin(p*2.1)*Math.exp(-30*t))*Math.exp(-decay*t);
  });
 };
 // Filtered noise sweeps supply a broadband, non-tonal blade/air sound;
 // damped inharmonic modes make metal, wood and strings decay differently.
 const sweep=(at,len,vol,freq0,freq1)=>{
  let low=0,band=0;
  put(at,len,t=>{
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const u=seed/2147483648-1,progress=t/len;
   const coef=Math.min(.62,2*Math.sin(Math.PI*(freq0+(freq1-freq0)*progress)*wobble/hz));
   low+=coef*band;band+=coef*(u-low-.85*band);
   return band*vol*Math.sin(Math.PI*progress)**.66;
  });
 };
 const metal=(at,span,f,vol,decay=18,partials=[1,1.47,2.83,4.11])=>{
  put(at,span,t=>vol*partials.reduce((sum,k,i)=>sum+Math.sin(TAU*f*k*wobble*t)*Math.exp(-(decay+i*11)*t)/(1+i),0));
 };
 const string=(at,span,f,vol)=>{
  put(at,span,t=>vol*[1,2,3,5,7].reduce((acc,k)=>acc+Math.sin(TAU*f*k*wobble*t)*Math.exp(-(10+k*4)*t)/Math.sqrt(k),0)*(1-Math.exp(-t*460)));
 };
 const magic=(at,span,f,vol,fall=1)=>{
  put(at,span,t=>{
   const u=t/span,curve=f*wobble*(t+fall*3*t*t/span)/(1+fall),p=TAU*curve;
   return vol*Math.sin(p+Math.sin(p*1.43)*2*Math.exp(-t*10))*Math.sin(Math.PI*u)**.68*Math.exp(-t*2.6);
  });
 };
 if(kind==='club'){sweep(.02,.163,1.25,410,1700);knock(.073,.15,108,.51,22);shhh(.077,.092,.48,.19);}
 else if(kind==='blade'){sweep(.014,.188,1.55,900,2900);metal(.061,.21,591,.40,22);shhh(.083,.12,.71,.43);}
 else if(kind==='twins'){for(const t of [.005,.088]){sweep(t,.110,1.38,1450,3270);metal(t+.03,.08,875+t*1800,.34,36);}}
 else if(kind==='fist'){sweep(0,.095,1,350,1170);shhh(.028,.09,.82,.22,.4);knock(.038,.117,135,.48,30);}
 else if(kind==='spear'){sweep(.017,.132,1.47,2350,900);metal(.072,.105,717,.29,43);shhh(.056,.076,.43,.46);}
 else if(kind==='chain'){sweep(.027,.21,1,600,1850);for(let i=0;i<6;i++)metal(.025+i*.044,.12,667+i*66,.23+i*.046,34);knock(.184,.195,105,.67,19);}
 else if(kind==='bow'){string(.012,.21,187,.76);sweep(.005,.151,.95,1450,3280);shhh(.015,.09,.43,.30);}
 else if(kind==='cross'){knock(.005,.18,184,.75,28);shhh(.007,.10,.95,.40);string(.025,.20,127,.58);metal(.054,.15,668,.23,39);}
 else if(kind==='scatter'){for(const t of [0,.026,.061]){shhh(t,.09,.8,.42);knock(t+.004,.125,133,.54,32);}sweep(.024,.13,.76,980,2450);}
 else if(kind==='disc'){sweep(.008,.20,1.13,2990,940);metal(.038,.231,835,.60,15);metal(.106,.15,1090,.19,27);}
 else if(kind==='sling'){sweep(.005,.178,1.30,770,2840);shhh(.075,.123,.81,.48);knock(.096,.14,185,.37,37);}
 else if(kind==='wand'){sweep(.006,.13,.5,1810,2700);magic(.002,.166,458,.7,1.4);tone(.048,.17,91,.19);}
 else if(kind==='staff'){sweep(.01,.29,.81,440,2070);magic(.017,.33,155,.67,.43);knock(.10,.24,98,.81,13);tone(.095,.25,73,.25,'bell');}
 else if(kind==='tome'){for(const t of [0,.051,.097])shhh(t,.12,.46,.23);magic(.062,.385,106,.92,.34);metal(.118,.33,311,.25,14);knock(.15,.30,83,.52,12);}
 else if(kind==='sentry'){knock(.018,.21,94,.68,19);tone(.11,.27,69,.41,'bell');tone(.198,.24,77,.51,'bell');}
 else if(kind==='spell'){sweep(.008,.29,.86,1200,2480);magic(.01,.33,221,.85,.93);tone(.12,.29,86,.30,'bell');}
 else if(kind==='ward'){tone(.005,.34,55,.52,'horn');tone(.082,.36,64,.45,'bell');tone(.18,.31,71,.38,'bell');sweep(.007,.33,.56,330,1740);}
 else if(kind==='hitSteel'){knock(0,.168,163,1,29);metal(.006,.175,678,.54,32);shhh(.009,.104,.68,.54);}
 else if(kind==='hitWood'){knock(0,.181,112,1,23);knock(.014,.16,243,.53,32);shhh(.006,.106,.73,.21);}
 else if(kind==='hitShot'){shhh(.001,.088,1,.6);knock(.004,.143,238,.67,44);string(.015,.122,263,.23);}
 else if(kind==='hitSpell'){knock(.018,.192,119,.70,22);magic(.005,.24,369,.76,-.27);sweep(.012,.26,.53,2200,430);}
 else if(kind==='impact'||kind==='impactHeavy'){
  const heavy=kind==='impactHeavy';knock(0,len,heavy?146:181,1,heavy?24:35);shhh(.002,.1,.8,.54);
  tone(.008,.15,heavy?67:74,.16);
 }else if(kind==='impactArc'){
  knock(0,.12,164,.66);shhh(0,.082,.63,.22);tone(.008,.17,77+variant,.29);tone(.025,.16,84+variant,.18);
 }else if(kind==='impactShield'){
  knock(0,.12,222,.49);shhh(.001,.11,.7,.48);tone(.003,.20,78+variant,.47,'bell');tone(.018,.20,66,.17,'bell');
 }else if(kind==='hurt'){
  knock(0,len,133,1,25);shhh(0,.10,.42,.20);knock(.042,.115,103,.31,31);
 }else if(kind==='slash'){
  shhh(0,len,1,.23,.7);knock(.02,.092,148,.24,35);
 }else if(kind==='fire'){
  shhh(0,.09,.41,.56);tone(0,len,72,.47);knock(0,.11,285,.31);
 }else if(kind==='soft'){tone(0,len,69,.42);}
 else if(kind==='loot'){tone(0,.19,72,.56);tone(.092,.22,79,.47);}
 else if(kind==='level'){tone(0,.21,72,.61);tone(.085,.25,76,.53);tone(.17,.28,81,.62);}
 else if(kind==='bell'){tone(0,len,43,.70,'bell');tone(.05,.87,55,.36,'bell');tone(.21,.73,62,.12,'bell');}
 else if(kind==='quest'){
  tone(0,.23,69,.41);tone(.11,.28,72,.36);tone(.23,.38,77,.46,'bell');tone(.235,.37,65,.16);
 }else if(kind==='journey'){
  tone(0,.54,50,.38,'bell');tone(.12,.55,57,.32,'horn');tone(.29,.54,62,.32,'bell');tone(.34,.48,65,.14);
 }

 else if(kind==='clear'||kind==='finale'){
  const final=kind==='finale';
  // A rising minor-mode bell motif, then an open chord. The last bell adds
  // a fuller bass, a second phrase, and a longer resolution.
  knock(0,.29,99,.61,16);shhh(0,.19,.28,.18);tone(0,final?1.75:1.40,38,.32,'bell');
  const notes=final?[[.06,57],[.225,62],[.39,65],[.59,69],[.82,72],[1.10,74]]:[[.055,57],[.24,62],[.43,65],[.66,69]];
  for(const [time,n] of notes){
   tone(time,.45,n,.36,'horn');tone(time+.011,.51,n+12,.15,'bell');
   tone(time+.105,.36,n,.065,'horn');
  }
  const end=final?1.10:.66;
  for(const n of [38,50,57,62,65,69])tone(end,final?1.42:.99,n,n<55?.21:.115,n<55?'bell':'horn');
  if(final){tone(1.29,.91,86,.21,'bell');tone(1.47,.98,81,.12,'bell');}
 }else tone(0,.085,69,.4);
 let max=0;
 for(let i=0;i<data.length;i++)max=Math.max(max,Math.abs(data[i]));
 for(let i=0;i<data.length;i++)data[i]*=peak/Math.max(.001,max);
 return data;
}

export function createSoundEngine(){
 let ctx,mix,muted=false,opening=false,variation=0,lastMusic=null,level=1;
 const buffers=new Map(),voices=new Map();
 function ready(){
  if(muted)return;
  try{
   if(!ctx){
    const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return;
    ctx=new Audio();mix=ctx.createGain();mix.gain.value=.60*level;
    const limiter=ctx.createDynamicsCompressor();
    limiter.threshold.value=-12;limiter.knee.value=11;limiter.ratio.value=4;limiter.attack.value=.004;limiter.release.value=.105;
    mix.connect(limiter);limiter.connect(ctx.destination);
   }
   if(!opening&&(ctx.state==='suspended'||ctx.state==='interrupted')){
    opening=true;
    ctx.resume().catch(()=>{}).finally(()=>{opening=false;});
   }
  }catch{}
 }
 function stop(source){try{source?.stop();}catch{}}
 function mute(value){
  muted=!!value;if(!ctx||!mix)return;
  mix.gain.setValueAtTime(muted?0:.60*level,ctx.currentTime);
  if(muted){for(const v of voices.keys())stop(v);voices.clear();lastMusic=null;}
 }
 function volume(value){
  level=Math.max(0,Math.min(1,Number(value)||0));
  if(ctx&&mix)mix.gain.setValueAtTime(muted?0:.60*level,ctx.currentTime);
 }
 function play(input,weight=1){
  if(muted||!ctx||!mix||ctx.state!=='running')return false;
  const kind=Object.hasOwn(limits,input)?input:'soft',music=kind==='clear'||kind==='finale';
  if(!music&&lastMusic&&(kind==='level'||kind==='bell'||kind==='quest'||kind==='journey'))return false;
  if(voices.size>=10&&!music)return false;
  if(music){
   stop(lastMusic);
   for(const [voice,k] of voices)if(k==='level'||k==='bell'||k==='quest'||k==='journey')stop(voice);
  }
  const v=(kind.startsWith('impact')||Object.hasOwn(attacks,kind))?variation++%3:0,key=kind+':'+v;
  let buffer=buffers.get(key);
  if(!buffer){const pcm=cueSamples(kind,ctx.sampleRate,v);buffer=ctx.createBuffer(1,pcm.length,ctx.sampleRate);buffer.getChannelData(0).set(pcm);buffers.set(key,buffer);}
  const source=ctx.createBufferSource(),gain=ctx.createGain();
  source.buffer=buffer;gain.gain.value=Math.max(.1,Math.min(1.16,weight));
  source.connect(gain);gain.connect(mix);
  voices.set(source,kind);if(music)lastMusic=source;
  source.onended=()=>{voices.delete(source);if(lastMusic===source)lastMusic=null;source.disconnect();gain.disconnect();};
  source.start();return true;
 }
 return {ready,mute,volume,play};
}
