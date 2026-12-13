export const OPTIONS_KEY='mossbell-options-v1';
export const UI_SIZES={small:.87,normal:1,large:1.12};
export function options(raw,oldMute=false){
 return {audio:typeof raw?.audio==='boolean'?raw.audio:!oldMute,
  volume:[.30,.65,1].includes(raw?.volume)?raw.volume:1,
  size:Object.hasOwn(UI_SIZES,raw?.size)?raw.size:'normal',
  speed:raw?.speed===2?2:1};
}
export const frameBudget=(seconds,prefs,isStory=false)=>seconds*(isStory?1:prefs.speed);

export function nearbyTap(previous,current){
 return !!previous&&current.ms>=previous.ms&&
  current.ms-previous.ms<=330&&Math.hypot(current.x-previous.x,current.y-previous.y)<=26;
}
