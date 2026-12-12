// A local backup is readable offline and can be moved between devices. No network IO.
export const BACKUP_MAX_BYTES=4_000_000;
export const BACKUP_FORMAT='mossbell-story-save';
export function exportStorySave(g,S){
 const payload=S.packStory(g);
 if(!payload?.state?.story)throw new TypeError('ストーリーのデータがありません。');
 return JSON.stringify({format:BACKUP_FORMAT,revision:1,story:payload});
}
function checkLocalData(value){
 // Save fields contain internal IDs and generated Japanese text, not HTML.
 // Examine decoded values rather than looking for markup in the JSON source.
 const stack=[[value,0]];
 while(stack.length){
  const [v,depth]=stack.pop();
  if(depth>48)return false;
  if(typeof v==='string'){if(/[<>"'`]/.test(v))return false;continue;}
  if(typeof v==='number'&&!Number.isFinite(v))return false;
  if(v&&typeof v==='object')for(const [k,x] of Object.entries(v)){
   if(k==='__proto__'||k==='constructor'||k==='prototype'||/[<>"'`]/.test(k))return false;
   stack.push([x,depth+1]);
  }
 }
 return true;
}
export function parseStorySave(raw,S){
 if(typeof raw!=='string'||raw.length<2||raw.length>BACKUP_MAX_BYTES)return {ok:false,reason:'ファイルが大きすぎるか、空です。'};
 try{
  const data=JSON.parse(raw);
  const payload=data?.format===BACKUP_FORMAT&&data?.revision===1?data.story:data?.version===1&&data?.state?.mode==='story'?data:null;
  if(!payload||!Array.isArray(payload.sets)||payload.state?.mode!=='story'||!checkLocalData(payload))throw new Error('Wrong save');
  const game=S.unpackStory(payload);
  if(!game||!Number.isInteger(game.p.lv)||game.p.lv<1||game.p.lv>99||
     !Array.isArray(game.p.stats)||game.p.stats.length!==4||!game.p.stats.every(x=>Number.isFinite(x)&&x>0)||
     !Array.isArray(game.p.known)||!Array.isArray(game.p.slots)||!Array.isArray(game.p.armory)||
     !Array.isArray(game.p.relics)||!Array.isArray(game.drops)||!Array.isArray(game.story.resources)||
     !game.story.campaign||!Array.isArray(game.story.campaign.visited)||!Array.isArray(game.story.landHazards??[])||
     !Array.isArray(game.shots)||!Array.isArray(game.hazards)||!Array.isArray(game.traps)||
     !['play','dead'].includes(game.state)||!Number.isFinite(game.sim)||!Number.isFinite(game.p.hp))throw new Error('Incomplete save');
  return {ok:true,game};
 }catch{return {ok:false,reason:'対応している「宵鐘の森」のストーリーセーブではありません。今のセーブは変更していません。'};}
}

// Try the latest valid browser copy before falling back to the original Forest save.
// Read-only: failed parsing never replaces a stored copy.
export function browserStoryState(storage,S,keys){
 let hasData=false;
 try{
  for(const [kind,key] of keys){
   const raw=storage.getItem(key);
   if(raw==null)continue;
   hasData=true;
   try{
    const game=S.unpackStory(JSON.parse(raw));
    if(game)return {game,hasData:true,recovery:kind==='current'?null:kind};
   }catch{}
  }
  return {game:null,hasData,problem:hasData};
 }catch{return {game:null,hasData:true,problem:true};}
}
