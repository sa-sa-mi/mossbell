import * as V from './rules.mjs?v=3';
import * as P from '../progression.mjs?v=31';
import {AUTO_ARTS,AUTO_RANGE,FORMS} from '../auto-arts.mjs?v=30';
export {AUTO_ARTS,FORMS};
export const autoRun=g=>!!(g?.loop||g?.autoRun)&&!g.story&&!g.storyHooks;
export const ART_LIMIT=6;
const phaseLimit=g=>g.phase===0?3:g.phase===1&&g.loop?.mode!=='short'?5:ART_LIMIT;
export const learnedArts=g=>g.p.artsKnown??[];
const hasPassive=(p,k)=>p.artsKnown?p.artsKnown.includes(k):p.slots[2]===k;
import {motionFor,weaponPose,contactWindows} from '../weapon-motion.mjs?v=27';
import {CAMPAIGN_BEASTS,CAMPAIGN_BEAST_BY_ID,campaignWindup,campaignAreaHits} from '../campaign-beasts.mjs?v=23';
export const RACES={
 human:['灰の民','人間',[5,5,5,5],'#debf90','偏りがなく、拾った武器に合わせやすい。'],
 orc:['牙の民','オーク',[8,3,3,6],'#b8bf79','筋力と体力。重い一撃と近接戦向き。'],
 elf:['角の民','エルフ',[3,7,7,3],'#d1a6c6', '敏捷と知力。身軽な武器と術向き。'],
 kobold:['地窟の民','コボルト',[4,8,3,5],'#b39672','敏捷が得意。回避を軸に攻撃範囲の外へ素早く離れる。'],
 ember:['熾火の民','火精',[6,3,7,4],'#e28f6c','筋力と知力。火属性の武器や術と相性がいい。'],
 revenant:['霧還り','霊人',[3,4,8,5],'#a6bcc5','知力が高く、瀕死でも呪いで起死回生を狙う。'],
 stone:['岩塊の民','石人',[6,3,3,8],'#a69c91','体力寄り。踏みとどまる場面で、どんな武器でも粘り強い。'],
 marsh:['沼緒の民','沼人',[4,6,5,5],'#78ad9c','敵に一撃ずつ当てて足並みを崩し、囲まれる前に抜ける。'],
 owl:['暁羽の民','梟人',[4,7,5,4],'#c4a887','回避と帰還で敵との距離を調整する。近接も射撃も忙しく動き回れる。'],
 spore:['傘菌の民','菌人',[5,3,6,6],'#c6a897','倒した敵を足場に、敵が通りたくない場所を作る。']};
export const ANCESTRIES={
 human:{passive:'旅の糧：敵を10体倒すたびHP6回復',active:'旅灯',description:'最大HPの12%を回復し、3秒間移動速度が25%上がる。',cooldown:29,mark:'灯'},
 orc:{passive:'牙の圧：攻撃による押し返しが30%強くなる',active:'牙の蹤',description:'前方に踏み込み、広く打ち払う。盾を崩して敵との距離を取る。',cooldown:23,mark:'牙'},
 elf:{passive:'森駆け：遠距離武器の射撃中も移動速度が落ちない',active:'月矢',description:'大きな貫通矢を一筋放つ。敵が並ぶ位置を狙おう。',cooldown:22,mark:'角'},
 kobold:{passive:'地の身軽さ：回避の再使用が25%早い',active:'地潜り',description:'0.5秒の間に長く滑り抜け、回避を即座に再使用できる。',cooldown:20,mark:'獣'},
 ember:{passive:'火の血：炎属性の攻撃の威力が12%上がる',active:'五火輪',description:'五方向へ爆ぜる火種を放つ。囲まれたときに特に強い。',cooldown:24,mark:'火'},
 revenant:{passive:'死線：HPが半分以下の間、呪いの威力が28%上がる',active:'霧くぐり',description:'周囲を呪いで傷つける。その後4秒間、撃破するたびにHPが戻る。',cooldown:26,mark:'霧'},
 stone:{passive:'重心：0.7秒静止すると受けるダメージが18%減る',active:'石環の陣',description:'周りを押し返し、4秒間、動いていても受けるダメージが35%減る。重心とは重複しない。',cooldown:26,mark:'岩'},
 marsh:{passive:'沼の足取り：敵ごとに初撃で短く減速させる',active:'引き潮',description:'前方の扇形に水を放ち、敵を押し返して減速させる。',cooldown:22,mark:'波'},
 owl:{passive:'羽滑り：回避後しばらく移動速度が16%上がる',active:'風見の標',description:'現在地に印を置き、5秒以内にもう一度押すと印へ帰還。帰還か時間切れで次の再使用が始まる。',cooldown:23,mark:'羽'},
 spore:{passive:'胞子の残り香：雑魚を7体倒すごとに敵が倒れた場所へ小さな胞子罠を残す',active:'菌糸の棚',description:'前方に5秒間の胞子域を作る。4回の波で呪いダメージと短い減速を与える。',cooldown:27,mark:'茸'}
};
export function ancestryDamage(p,element){
 if(p.survivor)return p.race==='ember'?(element==='fire'?1.35:.88):1;
 if(p.race==='ember'&&element==='fire')return 1.12;
 if(p.race==='revenant'&&element==='curse'&&p.hp<=maxHP(p)*.5)return 1.28;
 return 1;
}
export const ancestryPush=(p,k)=>p.race==='orc'?k*1.3:k;

export const STAT=['STR','AGI','INT','VIT'];
export const WEAPONS={
 club:['朽木の棍棒',0,0,24,.54,83,1.02,27,'手堅い一振りで前方を払う。'],
 gloves:['鉄籠手',0,0,19,.27,58,.68,14,'密着して連打。4発ごとに強打。'],
 twins:['月片の双剣',0,1,22,.36,69,.85,19,'二連斬り。AGIで攻撃後の隙が縮む。'],
 spear:['白枝の槍',0,0,31,.59,148,.35,45,'大剣より奥まで届く細い突き。敵を正面に並べると強い。'],
 flail:['引き鎖の鉄球',0,0,36,.72,137,.42,0,'鎖の先で敵1体を捉え、手前へ引いて減速。密着（52未満）では威力35%で引けない。'],
 sword:['石背の大剣',0,0,46,.86,105,1.43,62,'広い範囲を一掃。筋力で敵を押し返す。'],
 bow:['葦弓',1,1,25,.66,418,640,0,'遠くから、速い矢で一体ずつ狙う。'],
 cross:['骨弩',1,0,41,1.04,477,725,-1,'装填は遅いが、重い矢が敵を貫く。'],
 chakram:['帰り刃の環',1,1,19,.91,220,433,0,'飛ばした刃が手元へ戻る。往復それぞれ最大3体を斬り、戻りの威力は7割。'],
 scatter:['葉筒の散弩',1,1,29,.82,195,610,0,'近距離へ扇状に5発。広く当たるが、同じ敵には1射につき1発だけ。'],
 sling:['火打ち紐',1,1,18,.57,300,530,37,'短めの射程。着弾の破片が密集した敵を削る。'],
 staff:['宵灯の杖',2,2,28,.79,329,360,58,'着弾した術火が周囲へ弾ける。'],
 wand:['燐の小枝',2,2,16,.47,283,510,-1,'細い貫通弾を短い間隔で繰り出す。'],
 sentinel:['置灯の杖',2,2,26,2.02,180,375,0,'前方に置灯を設置。最寄りの敵へ最大3射。射程185。設置は1基まで。'],
 tome:['墓標の書',2,2,42,1.12,382,293,83,'発射は遅いが、広く爆ぜる魔弾。'],
 emberSword:['熾鉱の大剣',0,0,44,.89,106,1.38,58,'炎の大剣。正面の集団に強い。','fire','sword'],
 stormBow:['雷鳴の長弓',1,1,24,.69,424,664,0,'雷の矢が素早く敵を穿つ。','thunder','bow'],
 rimeStaff:['霜紋の杖',2,2,26,.82,326,365,62,'氷の術弾が周囲に弾ける。','ice','staff'],
 tideCross:['潮鋼の弩',1,0,39,1.08,470,715,-1,'水の貫通弾。盾持ちも押し返す。','water','cross'],
 sunGloves:['曙光の籠手',0,0,18,.29,59,.71,15,'神聖な拳。4振りに1度、強く打つ。','holy','gloves'],
 hexTome:['夜文字の魔書',2,2,40,1.17,381,304,83,'呪いの術弾が大きく弾ける。','curse','tome']};
// Campaign starter does not enter the run loot table or random starter pool.
Object.defineProperty(WEAPONS,'woodblade',{value:['木刀',0,0,18,.49,76,.89,18,'木を削った練習用の刀。','neutral','sword']});
// Campaign-only affinities use the same well-tested wand and staff mechanics.
Object.defineProperties(WEAPONS,{
 storyStormWand:{value:['鏡鳴りの枝杖',2,2,17,.52,297,492,-1,'細い雷の術弾が奥の敵まで貫く。雷に弱い敵に有効。','thunder','wand']},
 storyStormSpear:{value:['鏡鳴りの槍',0,0,31,.59,146,.38,45,'細く長い雷の突き。雷に弱い敵を少し離れて狙える。','thunder','spear']},
 storyRimeSpear:{value:['晶霜の槍',0,0,24,.67,145,.39,45,'霜をまとう細長い槍。雷を帯びた敵の弱点を突く。','ice','spear']},
 storyRimeBow:{value:['晶霜の弓',1,1,19,.69,398,624,0,'霜をまとった矢を放つ。雷を帯びた敵に有効。','ice','bow']},
 storyTideSpear:{value:['冷脈の水槍',0,0,28,.68,151,.40,45,'冷たい水を帯びた長槍。火口の手前から一突きできる。','water','spear']},
 storyTideBow:{value:['冷脈の水弓',1,1,23,.67,410,643,0,'軽い水の矢を素早く放つ。炎をまとう敵に有効。','water','bow']},
 storyTideStaff:{value:['冷脈の大杖',2,2,28,.89,333,354,56,'着弾した地点で水の術弾が広がる。炎をまとう敵に有効。','water','staff']},
 storySunStaff:{value:['祈灯の大杖',2,2,31,.87,332,360,57,'聖光の術弾が着弾地点で広がる。呪いの敵との戦いに向く。','holy','staff']},
 storySunSpear:{value:['祈灯の白槍',0,0,33,.64,153,.41,46,'聖光を帯びた間合いの長い突き。呪いをまとう敵に有効。','holy','spear']},
 storyDuskSword:{value:['宵影の大剣',0,0,45,.90,122,1.37,58,'届く範囲の広い呪いの刃。光の仮面を遠めから薙ぐ。','curse','sword']},
 storyDuskBow:{value:['宵影の弓',1,1,25,.66,417,635,0,'呪いを帯びた軽い矢。聖光をまとう敵の弱点を狙える。','curse','bow']}
});
export const ELEMENTS={
 neutral:{name:'無属性',color:'#f5f2ed',icon:'◇'},
 fire:{name:'炎',color:'#ff816d',icon:'▲'},
 water:{name:'水',color:'#71c6ff',icon:'≈'},
 ice:{name:'氷',color:'#9be7e9',icon:'❄'},
 thunder:{name:'雷',color:'#f5d270',icon:'ϟ'},
 holy:{name:'神聖',color:'#ffe6ad',icon:'✧'},
 curse:{name:'呪い',color:'#c797fa',icon:'◆'}
};
export const weaponElement=it=>WEAPONS[typeof it==='string'?it:it?.k]?.[9]||'neutral';
export const weaponModel=it=>WEAPONS[typeof it==='string'?it:it?.k]?.[10]||(typeof it==='string'?it:it?.k);
const elementColor=k=>ELEMENTS[k]?.color||ELEMENTS.neutral.color;
function elementFactor(e,k){
 return k!=='neutral'&&e.weak===k?1.35:k!=='neutral'&&e.resist===k?.65:1;
}
export const JOBS={
 guard:['鐘守',0,'薙ぎ払いで包囲を押し戻す。',['cleave','shield','charge','iron']],
 forge:['焔の兵',0,'重い一撃と術火を使う。',['cleave','orb','shield','iron']],
 shade:['影歩き',1,'斬り込んで隙を見せずに抜ける。',['dashcut','fan','charge','finesse']],
 hunt:['葦原の狩人',1,'距離を取り扇状に撃つ。',['fan','frost','dashcut','finesse']],
 hex:['宵術師',2,'術火と結界で集団を崩す。',['orb','frost','fan','spark']],
 lore:['紋の学徒',2,'軽い術を重ね、敵の足を止める。',['frost','orb','light','spark']],
 mend:['灯の祈り手',3,'余った回復を一撃に変える。',['light','shield','orb','mercy']],
 root:['根の番人',3,'敵の足を止めて持久戦をする。',['shield','light','frost','mercy']],
 pike:['渡り槍',0,'刃先で距離を保ち、列を貫く。',['lance','charge','cleave','ward']],
 falcon:['羽狩',1,'回避で敵との距離を変えて狙いを取り直す。',['snare','fan','dashcut','finesse']],
 storm:['雷綴',2,'狙いを替えながら雷を連鎖させる。',['arcbolt','orb','surge','still']],
 tide:['潮番',3,'傷を押さえ、近づく敵を波で押し返す。',['tidewave','light','frost','ward']]};
export const SKILLS={
 cleave:['鐘割り',0,6,'前方を薙ぎ、盾持ちも大きく押し返す。'],
 shield:['灰の盾',0,12,'体力を回復し、4秒間被ダメージを抑える。'],
 charge:['踏み砕き',0,7,'盾を纏って踏み込み、前方を打ち払う。'],
 dashcut:['影抜け',0,7,'無敵で抜け、通り道の敵を斬る。'],
 fan:['三日月弾',0,5,'扇状に弾を飛ばす。'],
 orb:['鬼火',0,7,'大きな術火で着弾地点を焼き払う。'],
 frost:['根縛り',0,9,'周囲を傷つけ敵の動きを鈍らせる。'],
 light:['灯返し',0,12,'体力を癒し、余った回復量を攻撃へ変える。'],
 iron:['岩肌',1,0,'受けるダメージを18%軽減。'],
 finesse:['軽やかな足',1,0,'移動速度上昇。回避を早く再使用できる。'],
 spark:['術の余熱',1,0,'魔法武器のダメージが18%上がる。'],
 mercy:['消えない灯',1,0,'レベルアップ時に体力を11回復する。'],
 wander:['旅人の備え',1,0,'最大HPが12増える。'],
 surge:['残り火',0,8,'前方に術火を放つ。'],
 pulse:['足止めの刻印',0,10,'向いた先に刻印を置き、少し後で根が襲う。'],
 lance:['槍先の牙',0,7,'狭い前方に踏み込み、最大2体を突き抜く。盾を崩す。'],
 snare:['猟網',0,9,'前方へ罠の矢を放つ。着弾点の敵を4秒間遅くする。'],
 arcbolt:['渡り雷',0,7,'向いた先の敵を落雷で撃ち、近くの2体まで連鎖させる。'],
 tidewave:['寄せ波',0,11,'自分の周りを水で押し流し、最大HPの12%を回復する。'],
 ward:['祖霊の小印',1,0,'種族技の再使用が20%早い。'],
 still:['静かな詠唱',1,0,'移動していないとき、アクティブ技の再使用ゲージが25%速く進む。'],
 prism:['霜鏡',0,10,'近くの敵弾を最大5つ消し、氷弾に変えて撃ち返す。'],
 drawroot:['引き根',0,9,'前方の一点に通常敵を引き寄せ、足を遅くする。ボスは引き寄せられない。'],
 backshot:['退き矢',0,8,'狙った方向に貫通する雷矢を放ち、後ろへ飛び退く。'],
 sunward:['陽の護符',0,12,'3秒間被害を抑え、近くの敵を押し返す。回復はしない。'],
 salt:['塩の花',0,10,'近くの敵の足元に水の印を最大3つ置き、少し後で弾けさせる。敵がいなければ前方に1つ置く。'],
 emberline:['火走り',0,9,'前方に三つの火種を置く。手前から順に爆ぜる。'],
 redoubt:['不退の誓い',1,0,'HPが半分以下のとき、受けるダメージを18%軽減。'],
 cadence:['交互の拍子',1,0,'自動スキルが発動すると、ほかの自動枠の残り時間を1秒縮める。'],
 ...AUTO_ARTS,...V.SKILL_EXTRA
};
const cooldownSeconds=(k,p)=>SKILLS[k][2]*P.autoCooldown(p)*(p.survivor?V.schoolCd(p,k)/V.growth(p):1);
const skillRadius=(p,k)=>p.survivor?V.area(p,'s',k):P.skillRange(p,k);
export const skillCooldown=(k,auto=true,p)=>Math.round((SKILLS[k]?(auto?cooldownSeconds(k,p):SKILLS[k][2]):0)*10)/10;
export const skillDescription=(k,auto=true)=>auto?({charge:'影の戦士が前に踏み込み、敵を打ち払う。自分は移動しない。',dashcut:'影の刃が前方を横切り、周囲の敵を斬る。自分は移動しない。',backshot:'近くの敵を狙って貫通する雷矢を放ち、小さく押し返す。自分は移動しない。',shield:'HPが60%を切り、敵が近いと短い盾を張って被ダメージを抑える。',light:'敵が近い時、まばゆい光で敵弾を消し、周囲の敵へ聖属性の一撃。',tidewave:'敵が近い時、周囲を波で押し流す。',mercy:'レベルアップ時、少しの間だけ移動速度が上がる。',prism:'近くに敵弾が来ると、最大5つ消して氷弾に変える。',salt:'近くの敵最大3体の足元に、遅れて弾ける水の印を置く。'}[k]??SKILLS[k]?.[3]):SKILLS[k]?.[3];
const COMMON_SKILLS=['surge','pulse','frost','ward','still','prism','drawroot','backshot','sunward','salt','emberline','redoubt','cadence'];
export const BELL_TIMES=P.MODE.standard.bells;
export const bellTimes=g=>P.runMode(g).bells;
export const BOSSES=[['根門の番犬','stag',1920,BELL_TIMES[0],32,'#e8b67c'],['空洞の鐘守','witch',3520,BELL_TIMES[1],36,'#c5a0d5'],['宵の鐘喰い','king',5370,BELL_TIMES[2],45,'#ed9a75']];
export const ELITE_INTERVAL=60;
export const PLUS_BEASTS=Object.freeze([['brassbeetle',1,95,110],['echobat',3,115,230],['rustreaper',6,155,350]]);
const MOBS={
 mite:['棘腹のダニ',26,14,94,18,'neutral','小柄な近接型。群れに囲まれる前にさばく。'],
 wisp:['迷い灯',24,11,133,14,'holy','素早く近づき、接触で神聖ダメージ。'],
 brute:['苔むした大腕',95,21,64,29,'neutral','鈍足だが頑丈。接触ダメージが高い。'],
 spitter:['呪い吐き',59,15,78,21,'curse','距離を取りながら呪い弾を放つ。'],
 ram:['猪突の獣',99,20,78,24,'neutral','予告した一直線に突進する。横へ避けよう。'],
 guard:['木盾の番兵',117,20,65,24,'neutral','正面からの軽い攻撃を防ぐ。横や背後、重い一撃が有効。'],
 pack:['群れの狩り手',44,14,114,20,'neutral','仲間と並んで進み、側面を取ろうとする。'],
 embercap:['焔傘キノコ',66,15,74,22,'fire','足元に火の胞子を撒く。円の外に出てから反撃。','water','fire'],
 rimebat:['氷針コウモリ',50,14,114,18,'ice','距離を保って3方向に氷針を放つ。射線の間が安全。','fire','ice'],
 stormroot:['雷根の道標',81,17,67,22,'thunder','狙った位置に雷を2回落とす。円が見えたら移動を続けよう。','ice','thunder'],
 bogcrab:['沼刃ガニ',90,17,92,22,'water','身を低くして短い水属性の突進。避けると大きな隙。','thunder','water']
};
export const ELITES={
 elite:{name:'獣鐘の巡礼',hp:380,r:29,v:100,d:32,element:'fire',weak:'water',resist:'fire',behavior:'炎の突進と足元の火柱を交互に使う。横へ抜けて、次の予告まで攻めよう。'},
 eliteWard:{name:'灰盾の看守',hp:480,r:31,v:76,d:35,element:'neutral',behavior:'正面を盾で守る。広い叩きつけや突進の直後は盾が下がる。'},
 eliteMoth:{name:'燐羽の呪蛾',hp:310,r:24,v:106,d:25,element:'curse',weak:'holy',resist:'curse',behavior:'回り込みながら扇状の呪い弾と足元への呪印を使う。'},
 eliteBell:{name:'木霊の電鐘',hp:370,r:28,v:82,d:29,element:'thunder',weak:'ice',resist:'thunder',behavior:'十字の雷弾を鳴らし、雷根の道標を呼ぶ。先に雷根を落とせば逃げ場が増える。'},
 eliteCrab:{name:'深沼の泡殻',hp:450,r:32,v:81,d:33,element:'water',weak:'thunder',resist:'water',behavior:'三方向の水弾と重い水圧の叩きつけを使う。予告円から早めに離れよう。'}
};
const BOSS_ELEMENT={
 stag:['fire','water','fire'],witch:['thunder','ice','thunder'],king:['curse','holy','curse'],
 aureole:['holy','curse','holy'],leviathan:['water','thunder','water'],glacier:['ice','fire','ice'],
 kiln:['fire','water','fire'],thorn:['curse','holy','curse'],eclipse:['holy','curse','holy']
};
const BOSS_VARIANTS=[
 ['暁冠の司祭','aureole',2130,300,33,'#d5bd83'],
 ['瀬鳴りの水竜','leviathan',3820,600,40,'#70b4b8'],
 ['冬睡の番人','glacier',5720,900,47,'#8ebccf']
];
const BOSS_NEW=[
 ['灼窯の甲虫','kiln',2290,300,38,'#c38566'],
 ['黒茨の女王','thorn',4020,600,41,'#ae7fa2'],
 ['蝕陽の執行者','eclipse',6050,900,47,'#ceb790']
];
const BOSS_GUIDE={
 stag:'突進後が攻め時。離れすぎると与えるダメージが落ちる。',
 witch:'雷の狙撃、全方位の弾、突進を使い分ける。足元の円を見よう。',
 king:'呪いの弾幕から追撃の突進につなぐ。広い予告円も巻き込む。',
 aureole:'聖なる扇弾と複数の聖域を置いて退路を絞る。',
 leviathan:'流速の違う水弾と複数の水たまり。弾の間を抜けよう。',
 glacier:'十字型の氷原と氷針の扇弾。左右に逃げる前に円の配置を読む。',
 kiln:'火口を放射状に刻み、火炎弾と長い直線突進で追い詰める。',
 thorn:'少し遅れて弾ける茨の輪と細い呪いの扇弾で進路を塞ぐ。',
 eclipse:'中心から広がる光輪と直線の聖光。間隔の異なる2連弾幕に注意。'
};
export const ENEMY_GUIDE=Object.fromEntries([
 ...PLUS_BEASTS.map(([id,plus])=>[id,{...CAMPAIGN_BEAST_BY_ID[id],plus}]),
 ...Object.entries(MOBS).map(([k,[name,,,,,element,behavior,weak,resist]])=>[k,{name,element,weak,resist,kind:'normal',behavior}]),
 ...Object.entries(ELITES).map(([k,{name,element,weak,resist,behavior}])=>[k,{name,element,weak,resist,kind:'elite',behavior}]),
 ...[...BOSSES,...BOSS_VARIANTS,...BOSS_NEW].map(([name,k,,time,,hue])=>{
  const [element,weak,resist]=BOSS_ELEMENT[k];return [k,{name,element,weak,resist,kind:'boss',hue,bell:BELL_TIMES.indexOf(time)+1,behavior:BOSS_GUIDE[k]+' 戦闘中に眷属を呼ぶ。'}];
 })
]);
function bossFor(g,phase=g.phase){
 const n=Math.imul((g.seed||1)^(phase+1)*2654435761,0x45d9f3b)>>>0;
 if((n>>>7)%3===0)return BOSS_NEW[phase];
 return ((n^(n>>>16))&1)?BOSS_VARIANTS[phase]:BOSSES[phase];
}
export function nextBoss(g){
 const phase=g?.phase||0,time=bellTimes(g)[phase];if(time===undefined)return null;
 const row=bossFor(g||{},phase);
 const [element,weak,resist]=BOSS_ELEMENT[row[1]];
 return {name:row[0],kind:row[1],time,element,weak,resist};
}
export const WORLD={w:3960,h:2904};
export const RELICS={
 wisp:['灯蛾の提灯','近くの敵へ2.7秒ごとに火の粉を飛ばす。','✧'],
 cinder:['三拍の炭','通常攻撃を3回命中させると、次の敵を巻き込む火花。','✷'],
 thorn:['回り棘','自分の周りを回る2枚の棘。近づいた敵を削る。','◇'],
 reach:['遠見の骨','近接・遠距離攻撃の射程が25%伸びる。','↗'],
 tempo:['脈打つ羽','通常攻撃を早く繰り出せる。','≋'],
 tithe:['金粉の書','敵を倒すと経験値を1.35倍獲得する。','✦'],
 frostBell:['霜降りの鈴','近くに敵がいると、5.4秒ごとに鈴が鳴り、周囲を傷つけて足を止める。','❄'],
 bellDust:['眠り根の灰','回避すると元の場所に灰を残す。少し遅れて爆ぜ、追ってきた敵を傷つける。','◌'],
 salve:['苔の小壺','敵を24体倒すたび、体力が12回復する。','✚'],
 anchor:['深根の錘','体力が半分を下回る間、受けるダメージを15%軽減する。','⬙'],
 shutter:['開き羽','通常の回避後1秒以内の初撃に、前方を貫く風の刃が加わる。','➶'],
 thimble:['錫の指抜き','敵からダメージを受けたとき周囲を押し返す。再発動まで7秒。','◉'],
 crossroads:['双面の小石','続けて異なるアクティブ技を使うたび、近くの敵に一発の小石を放つ。','◈'],
 silkmote:['銀糸の繭','ボスかエリートに攻撃を当てると、6秒に一度、その敵の動きが短時間鈍る。','♧'],
 kincoin:['縁を結ぶ古銭','種族の固有スキルが発動すると、通常回避の再使用を1回回復。','◎'],
 swiftroot:['軽根の靴紐','HPが半分以下のとき、通常の移動が12%速くなる。','⇢'],
 dewflask:['朝露の瓶','区間ごとに一度、HPが半分以下になったとき、被ダメージを18吸収するバリアを張る。','♢'],
 bloom:['弾け種','通常敵を倒すとその足元に種を落とす。遅れて小さく爆ぜる。再発動まで5秒。','❖']

};
export const PERKS={
 guard:'近接の振り終わりに一瞬ガード。受けるダメージを軽減する。',
 forge:'近接の3振り目に、刃から炎の衝撃波が飛ぶ。',
 shade:'回避直後の一撃が残像を残し、周囲を斬る。',
 hunt:'物理射撃の3発目に、左右へ追加の矢を放つ。',
 hex:'魔法の3発目に、着弾すると弾ける追撃を放つ。',
 lore:'術を使ったあと、次の通常攻撃がすぐに出せる。',
 mend:'回避で攻撃を抜けると、少し体力が戻る。',
 root:'回避の着地点を根で覆い、追手の足を止める。',
 pike:'近接攻撃の射程の外側3分の1で当てると、威力が30%上がる。',
 falcon:'回避後の最初の物理射撃に狙いを揃えた追撃を放つ。',
 storm:'Q/Eで攻撃するたび、近くの敵へ小さな追雷が走る（3秒に一度）。',
 tide:'回避で敵の攻撃を抜けると、最大HPの8%分の泡の盾を得る（9秒に一度）。'
};
export const JOB_WEAPON={guard:0,forge:0,shade:0,hunt:1,hex:2,lore:2,mend:2,root:0,pike:0,falcon:1,storm:2,tide:2};
export const AFFIX={
 reach:['長柄','射程 +18%'], swift:['早振り','攻撃間隔を12%短縮'], vital:['護命','装備中の最大HP +22'], echo:['余燐','通常攻撃の4回目に術弾を放つ']
};
const relic=(p,k)=>p.relics?.includes(k);
const ATTACK_RELICS=new Set(['wisp','cinder','thorn','frostBell','bellDust','shutter','crossroads','bloom']);
export const RARITY=['普及','上質','希少','遺物'];
export function itemReach(p,it=weapon(p)){return WEAPONS[it.k][5]*(p.survivor?V.area(p,'w',it.k):1)*(relic(p,'reach')?1.25+.03*P.relicRank(p,'reach'):1)*(it.affix==='reach'?1.18:1);}
export function attackInterval(p,it=weapon(p)){return (p.survivor?WEAPONS[it.k][4]*V.weaponCd(p,it.k):recovery(p,WEAPONS[it.k]))*(relic(p,'tempo')?.84-.027*P.relicRank(p,'tempo'):1)*(it.affix==='swift'?.88:1)/(1+armorBonuses(p).haste+.04*(p.legacy?.base?.haste||0));}
export function equip(g,i){if(!Number.isInteger(i)||!g.p.bag[i]||(g.story&&(g.p.bag[i].level??1)>g.p.lv))return false;const p=g.p;p.equip=i;p.combo=0;p.echoStrike=null;p.hp=Math.min(maxHP(p),p.hp);return true;}
export const recycleValue=w=>3+w.t*3+(w.rarity||0)*4;
export const temperCost=w=>22+10*(w.rarity||0)+w.t*2;
export function temper(g,i){const p=g.p,w=weapon(p);if(!g.merchants[i]||dist(p,g.merchants[i])>85||(w.rarity||0)>=3||p.gold<temperCost(w))return false;
 p.gold-=temperCost(w);w.rarity=(w.rarity||0)+1;if(!w.affix)w.affix=pick(g,keys(AFFIX));note(g,'鍛造  ·  '+RARITY[w.rarity]);return true;}

const keys=Object.keys, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), TAU=Math.PI*2;
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const copy=x=>JSON.parse(JSON.stringify(x));
const angle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
// Match the Canvas projection: sprites rise off the floor and shots fly at hand height.
export const FLOOR_Y=.72, SHOT_HEIGHT=16;
const ALL_BODIES={
 mite:[[0,-12,15,11]],wisp:[[.7,-14,14,14]],brute:[[0,-14,18,15],[0,-25,11,7]],
 spitter:[[1,-13,13,13],[4,-25,11,9]],ram:[[-7,-14,16,14],[15,-10,11,8]],
 guard:[[0,-12,14,13],[1,-27,13,11],[12,-14,12,12]],pack:[[-6,-10,17,10],[13,-14,11,10]],
 elite:[[1,-13,17,15],[1,-23,14,10]],eliteWard:[[0,-18,20,17],[0,-34,12,9],[12,-16,11,13]],eliteMoth:[[0,-17,12,16],[-15,-21,10,14],[15,-21,10,14]],aureole:[[0,-17,16,19],[0,-35,11,10]],leviathan:[[-2,-13,20,12],[12,-23,15,11]],glacier:[[0,-16,18,16],[1,-34,15,13]],stag:[[-4,-13,15,13],[13,-14,11,11]],
 embercap:[[0,-20,19,11],[0,-10,8,10]],rimebat:[[0,-17,11,13],[-15,-19,9,8],[15,-19,9,8]],stormroot:[[0,-19,14,18]],bogcrab:[[0,-10,15,10],[15,-9,9,8]],eliteBell:[[0,-26,16,16],[0,-13,17,13]],eliteCrab:[[0,-12,18,14],[18,-14,11,11]],kiln:[[0,-14,24,15],[13,-22,10,11]],thorn:[[0,-16,15,18],[0,-35,13,12]],eclipse:[[0,-16,19,18],[0,-35,14,11]],
 witch:[[2,-17,18,19],[2,-33,14,12]],king:[[0,-14,20,16],[0,-30,16,13]]
};
const bodyShape=e=>CAMPAIGN_BEAST_BY_ID[e.campaignKind]?.body||ALL_BODIES[e.k]||ALL_BODIES.mite;
export const enemyScale=e=>e.r/(e.k==='wisp'?12:16);
export const enemyBeat=e=>Math.sin((e.age||0)*(e.k==='pack'?16:10)+(e.seed||0)*7);
export function enemyBob(e){const step=enemyBeat(e);return (e.k==='wisp'||e.k==='eliteMoth'||e.k==='rimebat')?step*4:e.dash>0?step*.55:-Math.abs(step)*1.25;}
export function bodyAim(e){
 const [x,y]=bodyShape(e)[0];
 return {x:e.x+x*enemyScale(e)*(Math.cos(e.a||0)<0?-1:1),y:e.y+(y*enemyScale(e)+enemyBob(e)+SHOT_HEIGHT)/FLOOR_Y};
}
// Touch targets the nearest living, visibly drawn enemy, regardless of facing.
export function closestTouchTarget(p,entities,visible){
 let target=null,best=Infinity;
 for(const e of entities){
  if(e.dead)continue;
  const dx=e.x-p.x,dy=e.y-p.y,d=dx*dx+dy*dy;
  if(d<best&&visible(e)){target=e;best=d;}
 }
 return target;
}
// Earliest swept intersection in projected sprite coordinates, not nearest foot/shadow.
function ellipseEntry(x,y,dx,dy,cx,cy,rx,ry){
 const nx=(x-cx)/rx,ny=(y-cy)/ry,mx=dx/rx,my=dy/ry;
 const c=nx*nx+ny*ny-1;if(c<=0)return 0;
 const a=mx*mx+my*my,b=nx*mx+ny*my,disc=b*b-a*c;
 if(a<=0||b>=0||disc<0)return Infinity;
 const t=(-b-Math.sqrt(disc))/a;return t<=1?t:Infinity;
}
export function projectileEntry(s,e,x1,y1){
 const dx=x1-s.x,dy=(y1-s.y)*FLOOR_Y,z=s.z??SHOT_HEIGHT;
 const x=s.x-e.x,y=(s.y-e.y)*FLOOR_Y-z,scale=enemyScale(e),pad=s.r*.65;
 // Avoid expensive animation/detailed checks for bodies far from the segment.
 if(Math.abs(x)>Math.abs(dx)+e.r*1.9+pad||y>Math.abs(dy)+e.r*.25+pad||y<-Math.abs(dy)-e.r*3.05-pad)return Infinity;
 const bob=enemyBob(e),flip=Math.cos(e.a||0)<0?-1:1;
 let t=Infinity;
 for(const [cx,cy,rx,ry] of bodyShape(e))t=Math.min(t,ellipseEntry(x,y,dx,dy,cx*scale*flip,cy*scale+bob,rx*scale+pad,ry*scale+pad));
 return t;
}
export function rng(g){let x=g.rng|0;x^=x<<13;x^=x>>>17;x^=x<<5;g.rng=x>>>0;return g.rng/4294967296;}
const pick=(g,l)=>l[Math.floor(rng(g)*l.length)];
export function starters(seed,loop){let g={rng:seed||1};return [0,1,2].map(c=>pick(g,keys(WEAPONS).filter(k=>WEAPONS[k][1]===c&&weaponElement(k)==='neutral'&&P.allowed({loop},'weapon',k))));}
// Permanent points and equipment bonuses stay separate; equipment never grants free healing.
export const ARMOR_SLOTS={head:'頭',body:'胴',hands:'手',legs:'脚',feet:'足',ring:'指輪'};
const PARTS=Object.keys(ARMOR_SLOTS);
export const ARMOR={
 hood:['灯守の頭巾','head',[0,0,2,0],0,.06,0], helm:['獣骨の兜','head',[2,0,0,1],1,0,0],
 coat:['森番の外套','body',[0,1,0,2],1,0,0], plate:['灰鉄の胸当て','body',[0,0,0,3],3,0,0],
 wraps:['猟手の手甲','hands',[0,2,0,0],0,0,.05], grips:['鐘打ちの籠手','hands',[3,0,0,0],1,0,0],
 greaves:['樹皮の脚当て','legs',[0,0,0,2],2,0,0], leggings:['月織の脚衣','legs',[0,2,1,0],0,0,0],
 boots:['獣道の靴','feet',[0,3,0,0],0,0,0], sabatons:['根渡りの長靴','feet',[1,1,0,1],1,0,0],
 study:['学びの環','ring',[0,0,2,0],0,.13,0], pulseRing:['脈打つ指輪','ring',[1,1,0,0],0,0,.09],
 ashMask:['防火の仮面','head',[0,0,1,0],1,0,0,{fire:.24,water:-.08}],
 ironShell:['接地鎧','body',[0,0,0,2],3,0,0,{neutral:.17,thunder:.15,water:-.14,ice:-.08}],
 reedGrips:['水葦の手袋','hands',[0,1,0,0],0,0,.04,{water:.24,thunder:-.10}],
 wardPants:['聖印の袴','legs',[0,0,0,2],0,0,0,{holy:.23,curse:-.10}],
 iceShoes:['霜渡りの靴','feet',[0,2,0,0],0,0,0,{ice:.24,fire:-.10}],
 eclipseRing:['蝕紋の環','ring',[3,0,3,0],0,0,0,{curse:.22,holy:-.15,fire:-.08}]

};
function armorScale(it){
 const base=1+(Math.min(3,Math.max(1,it.t||1))-1)*.5;
 // Story gear beyond the original forest keeps scaling through endgame.
 if(it.level<=10||!it.level)return base;
 return base+Math.max(0,it.level-15)*.022+(it.rarity||0)*.075;
}
export function armorMods(it){
 const a=ARMOR[it?.k];if(!a)return null;
 const m=armorScale(it);
 return {stats:a[2].map(n=>Math.round(n*m)),def:a[3]*m,xp:a[4]*m,haste:a[5]*m,res:Object.fromEntries(Object.entries(a[6]||{}).map(([k,v])=>[k,v*(1+(m-1)*.4)]))};
}
export function armorBonuses(p){
 const b={stats:[0,0,0,0],def:0,xp:0,haste:0};
 for(const k of PARTS){const it=p.gear?.[k];if(ARMOR[it?.k]?.[1]!==k)continue;const a=armorMods(it);
  for(let i=0;i<4;i++)b.stats[i]+=a.stats[i];b.def+=a.def;b.xp+=a.xp;b.haste+=a.haste;}
 return b;
}
export function playerResists(p){
 const res=Object.fromEntries(Object.keys(ELEMENTS).map(k=>[k,0]));
 for(const slot of PARTS){const a=armorMods(p.gear?.[slot]);if(a)for(const [k,v] of Object.entries(a.res))res[k]+=v;}
 for(const k in res)res[k]=clamp(res[k],-.50,.65);
 return res;
}
export function effective(p,i){
 let n=p.stats[i];
 for(const k of PARTS){const it=p.gear?.[k],a=ARMOR[it?.k];if(a?.[1]===k)n+=Math.round(a[2][i]*armorScale(it));}
 return n;
}
export const gearValue=it=>6+(it.t||1)*5;
export function equipArmor(g,index){
 const p=g.p,it=p.armory?.[index],k=ARMOR[it?.k]?.[1];if(!k||!Number.isInteger(index)||(g.story&&(it.level??1)>p.lv))return false;
 p.gear??={};const previous=p.gear[k];p.gear[k]=it;
 if(previous)p.armory[index]=previous;else p.armory.splice(index,1);
 p.hp=Math.min(p.hp,maxHP(p));return true;
}
export function removeArmor(g,k){
 const p=g.p;if(!PARTS.includes(k)||!p.gear?.[k]||(p.armory??=[]).length>=24)return false;
 p.armory.push(p.gear[k]);delete p.gear[k];p.hp=Math.min(p.hp,maxHP(p));return true;
}
export function gearItem(p,id){
 const [pool,key]=String(id).split(':');
 if(pool==='e')return PARTS.includes(key)?p.gear?.[key]:undefined;
 if(!/^(0|[1-9][0-9]*)$/.test(key||''))return;
 return pool==='w'?p.bag[+key]:pool==='a'?p.armory?.[+key]:undefined;
}
export function toggleFavorite(g,id){
 const item=gearItem(g.p,id);if(!item)return false;
 if(item.favorite)delete item.favorite;else item.favorite=true;
 return true;
}
export function canSalvage(p,id){
 const [pool,key]=String(id).split(':'),item=gearItem(p,id);
 return !!item&&!item.favorite&&(pool==='a'||pool==='w'&&p.equip!==+key);
}
export function salvageArmor(g,i){
 const p=g.p;if(!canSalvage(p,'a:'+i)||!ARMOR[p.armory[i].k])return false;
 p.gold+=gearValue(p.armory.splice(i,1)[0]);return true;
}
export function armorMarket(g,i){
 const m=g.merchants[i];if(!m)return [];
 const phase=Math.min(2,g.phase),turn=shopRound(g,i),part=PARTS[(i+phase+turn)%PARTS.length],
 list=keys(ARMOR).filter(k=>ARMOR[k][1]===part);
 const k=list[((g.seed>>>0)+i+phase+Math.floor(turn/PARTS.length))%list.length],id='gear-'+phase+(turn?'-'+turn:'');
 return m.sold[id]?[]:[{k,t:phase+1,c:21+12*phase,id}];
}
export function buyArmor(g,i,id){
 const p=g.p,m=g.merchants[i],w=armorMarket(g,i).find(it=>it.id===id);
 if(!w||dist(p,m)>85||p.gold<w.c||(p.armory??=[]).length>=24)return false;
 p.gold-=w.c;m.sold[w.id]=true;p.armory.push({k:w.k,t:w.t,unseen:true});return true;
}
function awardArmor(g,boss,rare=false){
 const p=g.p,turn=p.armorFinds||0;p.armorFinds=turn+1;
 if(!boss&&!rare&&turn%2!==0)return;
 const part=PARTS[(Math.floor(turn/2)+(g.seed>>>0))%PARTS.length];
 const list=keys(ARMOR).filter(k=>ARMOR[k][1]===part);
 const it={k:list[(Math.floor(g.seed/7)+turn+g.phase)%list.length],t:rare?(g.phase>=2||rng(g)<(.24+g.phase*.28)?3:2):Math.max(1,Math.min(3,boss?g.phase:g.phase+1))};
 p.armory??=[];
 if(p.armory.length>=24){p.gold+=gearValue(it);note(g,'防具袋が満杯。防具を銀貨に交換');}
 else{it.unseen=true;p.armory.push(it);note(g,ARMOR[it.k][0]+' 獲得');}
}
export const xpNeed=n=>20+n*13+Math.floor(n*n*.47);
export const maxHP=p=>p.survivor?115*(V.RACE[p.race].hp??1)*V.growth(p)*(1+V.bonus(p,'heart')):85+effective(p,3)*7+8*(p.legacy?.base?.hp||0)+(hasPassive(p,'wander')?12+4*P.skillRank(p,'wander'):0)+(weapon(p)?.affix==='vital'?22:0);
export const def=p=>p.survivor?3*V.growth(p):1+effective(p,3)*.42+Math.floor(p.lv/5)+armorBonuses(p).def+(p.legacy?.base?.def||0);
export const weapon=p=>p.bag[p.equip];
const impact=n=>Math.min(n,34)*.03+Math.max(0,n-34)*.012;
export const dmg=(p,item=weapon(p))=>{const w=WEAPONS[item.k];if(p.survivor)return w[3]*(w[1]===0?1.22:1)*V.power(p,'w',item.k,w[1]);return w[3]*(w[1]===0?1.27:1)*(1+(item.t-1)*.21+(item.rarity||0)*.09)*(1+impact(effective(p,w[2])))*(w[1]===2&&hasPassive(p,'spark')?1.18+.03*P.skillRank(p,'spark'):1);};
export const recovery=(p,w)=>w[4]/Math.min(1.9,1+(w[2]===1?.027*effective(p,1):w[1]===2?.009*effective(p,2):0));
const startingMerchant=(previous)=>({x:Math.round(WORLD.w*1310/2400),y:Math.round(WORLD.h*900/1760),i:0,kind:'shop',sold:previous?.sold??{},...(previous?.restocks?{restocks:previous.restocks}:{})});
export function newRun(race,item,seed,pace=1,loop=null){
 const g={race,seed:seed||1,rng:seed||1,pace,t:0,sim:0,kills:0,phase:0,state:'play',seq:0,spawnIn:.7,pending:[],entities:[],shots:[],fx:[],hazards:[],drops:[],feed:[],saved:null,saveDue:false,arena:null,traps:[],eliteAt:ELITE_INTERVAL,packAt:45,levelCue:0,waveCue:0};
 g.p={race,x:WORLD.w/2,y:WORLD.h/2,r:15,stats:RACES[race][2].slice(),lv:1,xp:0,points:0,gold:9,hp:0,bag:[{k:item,t:1,rarity:0}],equip:0,gear:{},armory:[],armorFinds:0,known:['wander'],slots:[null,null,'wander'],job:null,face:0,cd:0,roll:0,rollCd:0,iv:0,shield:0,skillCd:[0,0],swing:0,walk:0,rx:0,ry:0,combo:0,relics:[],orbitClock:0,relicCD:0,relicHits:0,thornCD:0,frostBellCd:0,salveCount:0,shift:0,brace:0,raceCd:0,raceSurge:0,raceKills:0,raceStance:0,raceSpores:0,raceAnchor:null,jobCd:0,jobWard:0};
 if(loop){g.loop=copy(loop);g.p.legacy=g.loop;STAT.forEach((key,i)=>{g.p.stats[i]+=loop.base[key]||0;});}
 const opening=WEAPONS[item][1]===1?'fan':WEAPONS[item][1]===2?'surge':'pulse';
 g.p.known.push(opening);g.p.slots[0]=opening;if(autoRun(g)){g.p.artsKnown=[opening,'wander'];g.p.artCds={};}g.p.hp=maxHP(g.p);
 const pos=(x,y)=>({x:Math.round(x*WORLD.w/2400),y:Math.round(y*WORLD.h/1760)});
 g.boxes=[[1050,785],[1380,1060],[1260,535],[1670,827],[1810,495],[1320,1280],[665,1010],[735,560],[420,730],[1960,1100],[765,1395],[1450,1460],[2110,1390],[365,1330],[2070,385],[1120,315],[410,375]].map(([x,y])=>({...pos(x,y),kind:'chest',open:false}));
 g.merchants=[startingMerchant()];
 return g;
}
export function note(g,s){g.feed.unshift({s,life:3.5});g.feed=g.feed.slice(0,4);}
export function addXP(g,n){const p=g.p;if(p.survivor)return addSurvivorXP(g,n);p.xp+=n*P.runMode(g).xp*P.modifiers(g.loop?.plus).xp*(relic(p,'tithe')?1.35+.05*P.relicRank(p,'tithe'):1)*(1+armorBonuses(p).xp);while(p.xp>=xpNeed(p.lv)){p.xp-=xpNeed(p.lv);p.lv++;p.points+=3;p.hp=Math.min(maxHP(p),p.hp+(autoRun(g)?0:hasPassive(p,'mercy')?11+2*P.skillRank(p,'mercy'):g.storyHooks?3:0));if(autoRun(g)&&hasPassive(p,'mercy'))p.levelStride=2+P.skillRank(p,'mercy')*.4;g.levelCue=2.4;fx(g,'ring',p.x,p.y,98,'#f7dea1',.57);note(g,'LV '+p.lv+'  ·  ステータスポイント +3');if(autoRun(g)&&g.phase===0&&p.lv===5)g.pending.push({kind:'skill',opening:true});if(p.job&&(autoRun(g)?false:[17,22,27,32,39,46,53].includes(p.lv)))g.pending.push({kind:'skill'});}}
export function spend(g,i){const p=g.p;if(!Number.isInteger(i)||i<0||i>3||p.points<1)return false;let h=maxHP(p);p.stats[i]++;p.points--;p.hp=Math.max(1,Math.min(maxHP(p),p.hp+(autoRun(g)?0:maxHP(p)-h)));return true;}
export function options(g){const m=g.pending[0];if(!m)return [];if(m.options)return m.options;
 if(m.kind==='form')return keys(FORMS);
 if(m.kind==='job'){const p=g.p,cat=WEAPONS[weapon(p).k][1],rank=[0,1,2,3].sort((a,b)=>effective(p,b)-effective(p,a));
 const eligible=keys(JOBS).filter(k=>P.allowed(g,'job',k));
 const good=eligible.filter(k=>JOB_WEAPON[k]===cat).sort((a,b)=>effective(p,JOBS[b][1])-effective(p,JOBS[a][1]));
 const compatible=m.rerolls?good.filter(k=>!m.previous?.includes(k)):good;const top=(compatible.length?compatible:good).filter(k=>effective(p,JOBS[k][1])===effective(p,JOBS[(compatible.length?compatible:good)[0]][1]));const a=pick(g,top);
 const rest=eligible.filter(k=>k!==a);const preferred=rest.filter(k=>JOBS[k][1]===rank[0]&&!m.previous?.includes(k));
 const b=pick(g,preferred.length?preferred:rest);const third=rest.filter(k=>k!==b&&!m.previous?.includes(k));
 return m.options=[a,b,pick(g,third.length?third:rest.filter(k=>k!==b))];}
 if(m.kind==='relic'){const bag=keys(RELICS).filter(k=>!relic(g.p,k)),out=[];const active=bag.filter(k=>ATTACK_RELICS.has(k));if(active.length){const a=pick(g,active);out.push(a);bag.splice(bag.indexOf(a),1);}while(bag.length&&out.length<3)out.push(bag.splice(Math.floor(rng(g)*bag.length),1)[0]);return m.options=out.length?out:['vigor'];}
 let list=[...new Set([...(JOBS[g.p.job]?.[3]||[]),...COMMON_SKILLS,...(autoRun(g)?keys(AUTO_ARTS):[])])].filter(k=>!g.p.known.includes(k)&&P.allowed(g,'skill',k)),out=[];const take=pool=>{if(!pool.length)return;const a=pick(g,pool);out.push(a);list.splice(list.indexOf(a),1);};
 if(autoRun(g)){
  if(learnedArts(g).length>=phaseLimit(g))return m.options=['vigor'];
  take(list.filter(k=>AUTO_ARTS[k]));
  const native=(JOBS[g.p.job]?.[3]||[]).filter(k=>list.includes(k)&&(!m.opening||!SKILLS[k][1]));
  if(native.length)take(native);
  else if(!m.opening)take(list.filter(k=>SKILLS[k][1]));
 }else take((JOBS[g.p.job]?.[3]||[]).filter(k=>list.includes(k)));while(list.length&&out.length<3)out.push(list.splice(Math.floor(rng(g)*list.length),1)[0]);if(!out.length)out.push('vigor');return m.options=out;}
export const canRerollJob=g=>keys(JOBS).filter(k=>P.allowed(g,'job',k)).length>3;
export function rerollJob(g){if(!canRerollJob(g))return false;const m=g.pending[0];if(m?.kind!=='job'||(m.rerolls||0)>=2)return false;const cost=12+(m.rerolls||0)*8;if(g.p.gold<cost)return false;g.p.gold-=cost;m.previous=options(g).slice();m.rerolls=(m.rerolls||0)+1;m.options=null;options(g);return true;}
export function choose(g,k){const m=g.pending[0];if(!options(g).includes(k))return false;g.pending.shift();const p=g.p;if(m.kind==='form'){p.form=k;p.formHits=0;note(g,'武器の型 · '+FORMS[k][0]);}
 else if(m.kind==='job'){p.job=k;const s=JOBS[k][3][0];if(!p.known.includes(s))p.known.push(s);
 const gained=autoRun(g)&&learnArt(g,s);
 if(!autoRun(g)){if(p.slots[0]!==s)p.slots[1]=p.slots[0];p.slots[0]=s;}
 if(!autoRun(g)||g.loop?.mode==='short')g.pending.unshift({kind:'skill'});if(autoRun(g)&&!gained&&learnedArts(g).length<phaseLimit(g))g.pending.unshift({kind:'skill',opening:true});note(g,JOBS[k][0]+' に転職');}
 else if(k==='vigor'){p.gold+=13;if(g.storyHooks)p.hp=Math.min(maxHP(p),p.hp+32);}
 else if(m.kind==='relic'){p.relics.push(k);note(g,RELICS[k][0]+' を獲得');}
 else if(autoRun(g))learnArt(g,k);
 else{p.known.push(k);if(!SKILLS[k][1]){const i=p.slots.slice(0,2).indexOf(null);if(i>=0)p.slots[i]=k;}}
 if(!g.pending.length&&g.saveDue){g.saveDue=false;snapshot(g);}return true;}
function learnArt(g,k){
 const p=g.p;if(!SKILLS[k]||learnedArts(g).includes(k)||learnedArts(g).length>=phaseLimit(g))return false;
 p.artsKnown.push(k);if(!p.known.includes(k))p.known.push(k);
 if(!SKILLS[k][1])p.artCds[k]=1.2;
 p.hp=Math.min(maxHP(p),p.hp);note(g,SKILLS[k][0]+'を習得');return true;
}
export function slot(g,i,k){const p=g.p;if(autoRun(g)||![0,1,2].includes(i)||(k&&(!p.known.includes(k)||SKILLS[k]?.[1]!==+(i===2))))return false;if(k)for(let j=0;j<3;j++)if(j!==i&&p.slots[j]===k)p.slots[j]=null;p.slots[i]=k||null;p.hp=Math.min(maxHP(p),p.hp);return true;}
export function salvage(g,i){const p=g.p;if(!canSalvage(p,'w:'+i))return false;const w=p.bag.splice(i,1)[0];if(i<p.equip)p.equip--;p.gold+=recycleValue(w);return true;}
const shopRound=(g,i)=>g.merchants[i]?.restocks?.[g.phase]??0;
export const shopRerollCost=(g,i)=>12+g.phase*6+shopRound(g,i)*6;
export function rerollShop(g,i){
 const p=g.p,m=g.merchants[i],cost=shopRerollCost(g,i);
 if(!m||g.state!=='play'||g.arena||dist(p,m)>85||p.gold<cost)return false;
 p.gold-=cost;(m.restocks??={})[g.phase]=shopRound(g,i)+1;
 return true;
}
export function market(g,i){
 const m=g.merchants[i];if(!m)return [];const n=g.phase,turn=shopRound(g,i),suffix=turn?'-r'+turn:'';
 const stock=starters((g.seed^(i+1)*153271^n*332391)>>>0,g.loop).map((first,j)=>{
  const line=keys(WEAPONS).filter(k=>WEAPONS[k][1]===j&&weaponElement(k)==='neutral'&&P.allowed(g,'weapon',k)),k=line[(line.indexOf(first)+turn)%line.length];
  return {k,t:n+2,id:n+'-'+j+suffix,c:27+13*n+3*j};
 });
 const weak=nextBoss(g)?.weak||'holy',variants=keys(WEAPONS).filter(k=>weaponElement(k)!=='neutral'&&P.allowed(g,'weapon',k));
 const favored=variants.find(k=>weaponElement(k)===weak);
 const first=i%2===0&&favored?variants.indexOf(favored):(i+n+(g.seed>>>0))%variants.length;
 const k=variants[(first+turn)%variants.length];
 if(k)stock.push({k,t:n+2,id:n+'-element'+suffix,c:23+11*n,element:weaponElement(k)});
 return stock.filter(w=>!m.sold[w.id]);
}
export function buy(g,i,id){
 const p=g.p,m=g.merchants[i],w=market(g,i).find(q=>q.id===id);
 if(!m||dist(p,m)>85||!w||p.gold<w.c||p.bag.length>=24)return false;
 p.gold-=w.c;m.sold[id]=true;
 p.bag.push({k:w.k,t:w.t,rarity:1,unseen:true,affix:pick(g,keys(AFFIX))});return true;
}
export const HEAL_DROP_RATE=.01;
// The contact latch is run-local and is rearmed only after walking away.
export function touchWorld(g){
 if(!autoRun(g)||g.state!=='play'||g.pending.length)return null;
 const p=g.p;let collected=false,healed=0,opened=0;
 for(const o of g.drops){
  if(o.kind!=='heal'||o.open)continue;
  if(g.sim-o.t>95){o.open=true;continue;}
  if(dist(p,o)>29||p.hp>=maxHP(p))continue;
  o.open=true;const a=p.hp;heal(p,Math.max(19,Math.min(52,maxHP(p)*.19)));healed+=p.hp-a;collected=true;
  fx(g,'art-burst',p.x,p.y,43,'#a9ecd0',.48,{shape:'heal'});fx(g,'text',p.x,p.y-29,0,'#a9ecd0',.64,{n:'+'+Math.ceil(p.hp-a)});
 }
 g.drops=g.drops.filter(o=>o.kind!=='heal'||!o.open);
 if(g.arena)return collected?{opened,healed}:null;
 for(const o of [...g.boxes,...g.drops]){
  if(o.kind==='chest'&&!o.open&&dist(p,o)<=36&&loot(g,o)){opened++;collected=true;if(g.pending.length)return {opened,healed};}
 }
 const shop=g.merchants.find(o=>dist(p,o)<56);
 if(!g.merchants.some(o=>dist(p,o)<74))g.shopTouch=null;
 if(shop&&g.shopTouch!==shop.i){g.shopTouch=shop.i;return {opened,healed,shop:shop.i};}
 return collected?{opened,healed}:null;
}
export function nearest(g){return [...g.boxes,...g.drops,...g.merchants].filter(x=>!x.open&&dist(g.p,x)<85).sort((a,b)=>dist(g.p,a)-dist(g.p,b))[0];}
export function loot(g,o,boss=false){if(!o||o.open||o.kind!=='chest'||(!boss&&dist(g.p,o)>85))return false;
 const p=g.p;o.open=true;
 if(p.survivor)return survivorTreasure(g,o,boss);
 if(o.relic&&!o.rare){g.pending.push({kind:'relic'});return true;}
 const rare=!!o.rare,t=Math.min(6,((boss||rare)?2:1)+Math.max(0,g.phase-(boss?1:0))+(rng(g)<.15?1:0)),
  k=pick(g,keys(WEAPONS).filter(k=>P.allowed(g,'weapon',k)&&(!boss||WEAPONS[k][1]===WEAPONS[weapon(p).k][1])));
 p.gold+=(boss?14:rare?9:4)+g.phase*2;
 if(p.bag.length>=24){p.gold+=5+t*4;note(g,'手荷物が満杯。武器を銀貨に交換');}
 else{const rarity=rare?2+(rng(g)<(.13+g.phase*.08)?1:0):boss?1+(rng(g)<.22?1:0):rng(g)<.23?1:0;p.bag.push({k,t,rarity,unseen:true,...(rarity?{affix:pick(g,keys(AFFIX))}:{})});note(g,WEAPONS[k][0]+' '+t+' 獲得');}
 awardArmor(g,boss,rare);
 if(o.relic)g.pending.push({kind:'relic'});
 return true;}

export function snapshot(g){const o={};if(g.loop)o.loop=copy(g.loop);if(g.autoRun)o.autoRun=true;for(const k of ['race','seed','rng','pace','t','sim','kills','phase','seq','spawnIn','p','boxes','merchants','drops','eliteAt','packAt'])o[k]=copy(g[k]);g.saved=o;}
export function retry(g){if(!g.saved)return null;const n=Object.assign(newRun(g.race,weapon(g.p).k,g.seed,g.pace),copy(g.saved));n.merchants=[startingMerchant(n.merchants?.find(m=>m.i===0))];n.p.gear??={};n.p.armory??=[];n.p.armorFinds??=0;n.p.frostBellCd??=0;n.p.salveCount??=0;n.p.raceCd??=0;n.p.raceSurge??=0;n.p.raceKills??=n.kills;if(n.p.raceAnchor)n.p.raceCd=Math.max(n.p.raceCd,ancestryCooldown(n.p));n.p.raceAnchor=null;n.p.raceStance??=0;n.p.raceSpores??=0;n.p.jobCd??=0;n.p.jobWard??=0;n.p.echoStrike=null;n.p.artWard=0;n.p.artWardHit=false;n.p.rollFrom=null;n.p.formMirror=null;
 if(autoRun(n)){
  n.p.artsKnown??=[...new Set([...n.p.slots,...n.p.known])].filter(k=>SKILLS[k]).slice(0,ART_LIMIT);
  n.p.artCds??=Object.fromEntries(n.p.slots.map((k,i)=>[k,n.p.skillCd[i]||0]).filter(([k])=>k&&SKILLS[k]&&!SKILLS[k][1]));
  for(const k of Object.keys(n.p.artCds))if(SKILLS[k])n.p.artCds[k]=clamp(n.p.artCds[k]||0,0,cooldownSeconds(k,n.p));
 }
 n.saved={...copy(g.saved),merchants:copy(n.merchants)};n.p.iv=1.4;return n;}
function fx(g,k,x,y,r,c,life=.35,extras={}){g.fx.push({k,x,y,r,c,life,max:life,...extras});}
function hit(g,e,d,k=0,x=g.p.x,y=g.p.y,element='neutral',execute=false){if(e.dead||(g.storyHooks&&!g.storyHooks.canHit(g,e)))return;
 const front=Math.abs(angle(Math.atan2(y-e.y,x-e.x),e.a))<.9;
 const blocked=(e.k==='guard'||e.k==='eliteWard')&&front&&!e.warn&&!e.slow&&!e.recover&&k<44;
 if(blocked){d*=e.elite?.49:.27;k*=.3;e.blockFlash=.18;}
 if(e.k==='eliteWard'&&e.recover>0)d*=1.26;
 if(e.k==='stag'&&e.boss){if(e.recover>0)d*=1.32;else if(dist(e,g.p)>176)d*=.66;}
 // Regional boss guard restrains uninterrupted multi-hit bursts without
 // reducing the value of a deliberately timed strike in the recovery window.
 if((e.campaignKind||e.storyHard)&&e.boss){
  const cadence=attackInterval(g.p);
  if(cadence<.62)d*=Math.max(.48,Math.pow(cadence/.62,.65));
  if(e.recover>0)d*=1.26;
  else if(e.warn||e.campaignDash)d*=.60;
 }
 d*=elementFactor(e,element)*ancestryDamage(g.p,element);
 if(execute&&!e.boss&&!e.elite){d=Math.max(d,e.hp);fx(g,'ring',e.x,e.y,Math.max(33,e.r*2),'#cf9de8',.42);}
 e.hp-=d;e.flash=.14;
 if(d>0){
  const cue=g.impactCue??={count:0,rank:0,voice:null};
  if(g.attackVoice)cue.voice=g.attackVoice;
  cue.count=Math.min(16,cue.count+1);
  cue.rank=Math.max(cue.rank,blocked?2:e.boss||e.elite||execute?3:element!=='neutral'?1:0);
 }
 if((e.boss||e.elite)&&relic(g.p,'silkmote')&&!(g.p.silkCD>0)){g.p.silkCD=6;e.slow=Math.max(e.slow||0,(e.boss?.65:1.35)*(1+.17*P.relicRank(g.p,'silkmote')));fx(g,'ring',e.x,e.y,e.r+14,'#d1d3ef',.42);}
 if(g.p.race==='marsh'&&!e.mireMarked){e.mireMarked=true;e.slow=Math.max(e.slow||0,e.boss?.32:.90);}
 if(e.boss&&!e.fury&&e.hp>0&&e.hp/e.max<=.5){
  e.fury=true;e.cd=Math.min(e.cd,.15);
  note(g,e.name+'が猛り出した');fx(g,'ring',e.x,e.y,e.r*3,'#f2aa7e',.55);
 }
 k=ancestryPush(g.p,k);const a=Math.atan2(e.y-y,e.x-x);e.x+=Math.cos(a)*k*(e.boss?.18:1);e.y+=Math.sin(a)*k*(e.boss?.18:1);fx(g,'text',e.x,e.y-17,0,elementColor(element),.6,{n:Math.round(d),element});
 if(e.hp<=0){
  e.dead=true;
  if(e.summoned){fx(g,'ring',e.x,e.y,e.r*2,elementColor(e.element),.33);return;}
  g.kills++;
  if(g.p.survivor)g.p.survivor.kills=g.kills;
  if(!e.boss&&!e.elite&&relic(g.p,'bloom')&&!(g.p.bloomCD>0)){
   g.p.bloomCD=5;g.traps.push({x:e.x,y:e.y,r:63,t:.5,d:(8+g.p.lv*.9)*P.relicPower(g.p,'bloom'),slow:0,element:'water'});
   fx(g,'ring',e.x,e.y,63,'#a9e5da',.5);
  }
  if(g.p.race==='spore'&&!e.boss&&!e.elite){
   g.p.raceSpores=(g.p.raceSpores||0)+1;
   if(g.p.raceSpores%7===0)sporePulse(g,e.x,e.y,61,.5,11+g.p.lv*.52);
  }
  if(relic(g.p,'salve')&&++g.p.salveCount%24===0){const p=g.p,n=12+3*P.relicRank(p,'salve');if(autoRun(g))p.jobWard=Math.max(p.jobWard,n);else p.hp=Math.min(maxHP(p),p.hp+n);fx(g,'ring',p.x,p.y,49,'#a7d2a8');}
  if(g.storyHooks){g.storyHooks.defeat(g,e);return;}
  artAfterKill(g,e);
  if(autoRun(g)&&!e.boss&&rng(g)<HEAL_DROP_RATE&&g.drops.filter(o=>o.kind==='heal'&&!o.open).length<16)g.drops.push({kind:'heal',x:e.x,y:e.y,t:g.sim,open:false});
  const worth=e.boss?75+g.phase*55:e.elite?76:e.k==='brute'||e.k==='ram'||e.k==='guard'?19:e.k==='spitter'?16:11;
  addXP(g,g.p.survivor&&!e.boss&&!e.elite?(g.kills===1?37:Math.ceil(worth*1.42)):worth);
  if(e.boss)finish(g,e);
  else if(e.elite){
   g.p.gold+=5;const hasRelic=!g.p.survivor&&rng(g)<1/3;
   g.drops.push({x:e.x,y:e.y,kind:'chest',open:false,rare:true,relic:hasRelic});
   note(g,g.p.survivor?'強敵撃破 · 希少宝箱':hasRelic?'強敵撃破 · 遺物入りの希少宝箱':'強敵撃破 · 希少宝箱');
  }else if(rng(g)<.014&&g.drops.filter(o=>!o.open&&!o.rare).length<12)g.drops.push({x:e.x,y:e.y,kind:'chest',open:false});else if(rng(g)<.085)g.p.gold++;
 }}

function aoe(g,x,y,r,d,k=15,slow=0,element='neutral'){for(const e of g.entities)if(!e.dead&&dist(e,{x,y})<r+e.r){e.slow=Math.max(e.slow,slow);hit(g,e,d,k,x,y,element);}}
function shot(g,x,y,a,v,left,d,c,opts={}){g.shots.push({x,y,a,v,left,d,c,r:5,pierce:0,splash:0,hit:[],foe:false,element:'neutral',z:opts.foe?0:SHOT_HEIGHT,...opts});}
function landed(g,x,y){const p=g.p;if(!relic(p,'cinder'))return;if(++p.relicHits%3!==0)return;aoe(g,x,y,72,(15+p.lv*1.8)*P.relicPower(p,'cinder'),13,0,'fire');fx(g,'ring',x,y,72,'#f4aa71',.32);}
const heal=(p,n)=>{p.hp=Math.min(maxHP(p),p.hp+n);};
function sweepLane(g,a,reach,width){
 const p=g.p,ux=Math.cos(a),uy=Math.sin(a),found=[];
 for(const e of g.entities){if(e.dead)continue;const x=e.x-p.x,y=e.y-p.y,d=x*ux+y*uy;
  if(d>=0&&d<=reach+e.r&&Math.abs(x*uy-y*ux)<=width+e.r)found.push([e,d]);}
 found.sort((a,b)=>a[1]-b[1]);return found;
}
function serialZap(g,from,targets,d){
 for(const [i,e] of targets.entries()){
  if(e.dead)continue;
  const x=e.x,y=e.y;fx(g,'ring',x,y,19+i*7,'#f4d787',.30);
  hit(g,e,d*Math.pow(.69,i),i?13:25,from.x,from.y,'thunder');
  from={x,y};
 }
}
const ancestryCooldown=p=>(ANCESTRIES[p.race].cooldown-(relic(p,'kincoin')?P.relicRank(p,'kincoin'):0))*(hasPassive(p,'ward')?.8-.035*P.skillRank(p,'ward'):1);
function sporePulse(g,x,y,r,t,d){
 if(g.traps.length<54)g.traps.push({x,y,r,t,d,element:'curse',slow:.8,spore:true});
}
function updateAncestry(g,dt,moving){
 const p=g.p;
 if(!p.survivor&&p.race==='stone')p.raceStance=moving?0:Math.min(.7,(p.raceStance||0)+dt);
 if(p.raceAnchor){
  const a=p.raceAnchor;a.t-=dt;
  if(a.t<=0||a.phase!==g.phase||a.arena!==!!g.arena){p.raceAnchor=null;p.raceCd=ancestryCooldown(p);}
 }
}
export function ancestral(g,a=g.p.face,projectileA=a,auto=false){
 const p=g.p,n=ANCESTRIES[p.race];
 if(!n||(p.raceCd||0)>0||g.state!=='play'||g.pending.length)return false;
 if(p.race==='owl'){
  if(auto){p.raceCd=ancestryCooldown(p);p.raceSurge=2;const q=artGround(g,p.x+Math.cos(a)*85,p.y+Math.sin(a)*85);artCreate(g,'ghost',q,28,.58,dmg(p)*1.18,'#b8e6f0',{a});return true;}
  const mark=p.raceAnchor;
  if(mark){
   p.raceAnchor=null;p.raceCd=ancestryCooldown(p);
   if(mark.phase!==g.phase||mark.arena!==!!g.arena)return false;
   fx(g,'ring',p.x,p.y,55,'#a7d8e2',.50);
   p.x=mark.x;p.y=mark.y;p.roll=0;limitArena(g,p,p.r);p.iv=Math.max(.15,p.iv||0);
   fx(g,'ring',p.x,p.y,71,'#b2e5ec',.57);return true;
  }
  p.raceAnchor={x:p.x,y:p.y,t:5,phase:g.phase,arena:!!g.arena};
  return true;
 }
 p.raceCd=ancestryCooldown(p);
 const dd=dmg(p),x=p.x,y=p.y;
 switch(p.race){
  case 'human':if(auto)p.jobWard=Math.max(p.jobWard,Math.ceil(maxHP(p)*.10));else heal(p,maxHP(p)*.12);p.raceSurge=3;fx(g,'ring',x,y,76,'#ffdc9c',.65);break;
  case 'orc':
   if(!auto){p.x=clamp(x+Math.cos(a)*57,21,WORLD.w-21);p.y=clamp(y+Math.sin(a)*57,21,WORLD.h-21);limitArena(g,p,p.r);}
   p.brace=.68;for(const e of g.entities)if(!e.dead&&dist(e,p)<147+e.r&&Math.abs(angle(Math.atan2(e.y-p.y,e.x-p.x),a))<1.28)hit(g,e,dd*1.86,63);
   fx(g,'arc',p.x,p.y,147,'#e5c596',.55,{a,arc:1.28});break;
  case 'elf':shot(g,x,y,projectileA,640,540,dd*1.78,'#b7dbcc',{pierce:4,r:7});break;
  case 'kobold':
   if(auto){p.iv=Math.max(p.iv,.28);burstArt(g,'shard',p,80,dd*.87,'#dbb581', 'neutral',0,25);break;}
   p.rx=Math.cos(a);p.ry=Math.sin(a);p.roll=.45;p.iv=Math.max(p.iv,.50);p.rollCd=0;p.shift=0;
   fx(g,'ring',x,y,56,'#dbb581',.6);break;
  case 'ember':
   for(let j=0;j<5;j++)shot(g,x,y,projectileA+j*TAU/5,330,188,dd*1.12,'#fa915e',{splash:62,splashFactor:.64,r:10,element:'fire'});
   fx(g,'ring',x,y,68,'#f7a86c',.54);break;
  case 'revenant':
   p.raceSurge=4;
   aoe(g,x,y,147,dd*1.48,18,.8,'curse');fx(g,'ring',x,y,147,'#c099d0',.65);break;
  case 'stone':
   p.raceSurge=4;aoe(g,x,y,114,dd*.78,54,.35);fx(g,'ring',x,y,114,'#c6b29a',.61);break;
  case 'marsh':
   for(const e of g.entities)if(!e.dead&&dist(e,p)<156+e.r&&Math.abs(angle(Math.atan2(e.y-y,e.x-x),a))<1.27){
    e.slow=Math.max(e.slow||0,e.boss?1:2.9);hit(g,e,dd*1.33,62,x,y,'water');
   }
   fx(g,'arc',x,y,156,'#87d6dd',.55,{a,arc:1.27});break;
  case 'spore':{
   const tx=clamp(x+Math.cos(a)*112,21,WORLD.w-21),ty=clamp(y+Math.sin(a)*112,21,WORLD.h-21);
   // Resolve four separately timed pulses without an unbounded per-frame field tick.
   for(const t of [.65,1.98,3.31,4.64])sporePulse(g,tx,ty,103,t,dd*.47);
   fx(g,'ring',tx,ty,103,'#c6a9d4',.74);break;
  }
 }
 return true;
}
export const ancestryPassiveDescription=(id,auto=true)=>auto?({human:'旅の糧：敵を10体倒すたび最大HPの約4%分のバリアを得る。',revenant:'霧還りの刻印：固有スキル中の撃破でバリアを得る。'}[id]??ANCESTRIES[id]?.passive):ANCESTRIES[id]?.passive;
export const jobDescription=(id,auto=true)=>auto&&id==='mend'?'敵弾を消す灯を放ち、回避でバリアを得る。':JOBS[id]?.[2];
export const perkDescription=(id,auto=true)=>auto&&id==='mend'?'回避で攻撃を抜けると、次に受ける一撃を7軽減する。':PERKS[id];
export const relicDescription=(id,auto=true)=>auto&&id==='salve'?'敵を24体倒すたび、ダメージ12を受け止めるバリアを得る。':RELICS[id]?.[1];
export const ancestryAutoDescription=(id)=>({human:'HPが65%以下で敵が近いと小さなバリアを張り、3秒加速する。',orc:'敵が近いと前方を薙ぎ払い、一瞬ガードする。',kobold:'敵がすぐ近くに来ると、短く攻撃をかわして周囲を切り払う。',owl:'敵へ飛ぶ残像を送り、自分は2秒加速する。'}[id]??ANCESTRIES[id]?.description);
function autoAncestry(g){
 const p=g.p;if(p.raceCd>0||p.roll>0||g.pending.length||g.state!=='play'||p.autoGap>.32)return false;
 if(p.race==='human'&&p.hp>maxHP(p)*.65)return false;
 const e=aliveIn(g,p,({human:235,orc:144,elf:390,kobold:69,ember:175,revenant:145,stone:110,marsh:154,owl:245,spore:205})[p.race]??160)[0];if(!e)return false;
 if(!ancestral(g,heading(p,e),heading(p,bodyAim(e)),true))return false;p.autoGap=.46;return true;
}
function ancestryRecovery(g){
 const p=g.p,kills=g.kills;
 if(!Number.isFinite(p.raceKills))p.raceKills=kills;
 const before=p.raceKills;p.raceKills=kills;
 if(g.state!=='play'||kills<=before)return;
 const reward=(p.race==='human'?6*(Math.floor(kills/10)-Math.floor(before/10)):p.race==='revenant'&&p.raceSurge>0?Math.min(30,(kills-before)*6):0);
 if(reward>0){if(autoRun(g))p.jobWard=Math.max(p.jobWard,Math.min(reward,Math.ceil(maxHP(p)*.04)));else heal(p,reward);}
}
function newSkill(g,k,a,d){
 const p=g.p,rr=skillRadius(p,k);
 if(k==='lance'){
  const xs=sweepLane(g,a,199*rr,25*rr).slice(0,2);
  for(const [e,inReach] of xs)hit(g,e,d*(inReach>110?2.13:1.55),54);
  fx(g,'arc',p.x,p.y,199*rr,'#d6e4c8',.38,{a,arc:.24});return true;
 }
 if(k==='snare'){
  // On impact the projectile pulse damages and snares nearby targets.
  shot(g,p.x,p.y,a,474,325*rr,d*.85,'#d3c492',{r:8,splash:71*rr,splashFactor:.58,slow:4});return true;
 }
 if(k==='arcbolt'){
  const first=sweepLane(g,a,368*rr,82*rr)[0]?.[0];
  if(!first){fx(g,'arc',p.x,p.y,120,'#f4d787',.22,{a,arc:.21});return true;}
  const chain=[first];
  while(chain.length<3){
   const last=chain[chain.length-1],e=g.entities.filter(t=>!t.dead&&!chain.includes(t)&&dist(t,last)<=141*rr).sort((x,y)=>dist(x,last)-dist(y,last))[0];
   if(!e)break;chain.push(e);
  }
  serialZap(g,p,chain,d*1.83);return true;
 }
 if(k==='tidewave'){heal(p,maxHP(p)*.12*P.skillPower(p,k));aoe(g,p.x,p.y,118*rr,d*1.02,57,1.25,'water');fx(g,'ring',p.x,p.y,118*rr,'#8bd8e4',.48);return true;}
 return false;
}
function jobFollowup(g,projectileA){
 const p=g.p,it=weapon(p);
 if(p.job!=='falcon'||WEAPONS[it.k][1]!==1||p.shift<=0)return;
 p.shift=0;
 shot(g,p.x,p.y,projectileA,670,itemReach(p),dmg(p)*.58,'#b9ddc3',{r:5,pierce:1,element:weaponElement(it)});
}
function skillFollowup(g,k){
 const p=g.p;if(p.job!=='storm'||p.jobCd>0||k==='shield')return;
 const target=g.entities.filter(e=>!e.dead&&dist(e,p)<188).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(!target)return;
 p.jobCd=3;serialZap(g,p,[target],dmg(p)*.63);
}
export function weaponGift(it){
 if(!it||(it.rarity||0)<2)return null;
 const top=it.rarity>=3,model=weaponModel(it);
 if(['club','sword','cross','tome'].includes(model)){
  const odds=top?.14:.09;
  return {kind:'execute',name:'終止の刻印',description:'通常攻撃が最初に当たったザコを'+Math.round(odds*100)+'%で一撃で倒す。エリート・ボスには無効。',odds};
 }
 const every=top?4:5;
 return {kind:'echo',name:'双響',description:'通常攻撃'+every+'回ごとに、約0.1秒後に威力65%でもう一撃。',every};
}
// Use the projected body ellipses, just like arrows. The same height and
// endpoints appear in the weapon renderer. Fists and iron balls contact only
// at the head; a spear/sword can contact along the damaging part of its length.
export function weaponContact(pose,e,model){
 const {hand,tip,width}=pose,head=model==='flail'||model==='gloves';
 const fraction=head?1:model==='spear'?.49:.12;
 const x=hand.x+(tip.x-hand.x)*fraction,y=hand.y+(tip.y-hand.y)*fraction;
 const z=hand.z+(tip.z-hand.z)*fraction;
 return projectileEntry({x,y,z,r:width},e,tip.x,tip.y-(tip.z-z)/FLOOR_Y);
}
function strikeFlail(g,m,e,t,pose){
 const p=g.p,{x,y}=e,dist0=dist(e,p),close=dist0<52;
 const block=e.k==='guard'&&!e.warn&&!e.slow;
 m.contact={x:pose.tip.x,y:pose.tip.y,z:pose.tip.z,t};
 hit(g,e,m.d*(close?.35:1),close?0:44,p.x,p.y,m.element);
 if(!e.dead&&!close){
  const back=Math.max(57,dist0-(e.boss?0:e.elite?16:44));
  e.x=clamp(p.x+(x-p.x)*Math.min(1,back/Math.max(1,dist0)),20,WORLD.w-20);
  e.y=clamp(p.y+(y-p.y)*Math.min(1,back/Math.max(1,dist0)),20,WORLD.h-20);
  e.slow=Math.max(e.slow||0,e.boss?.30:block?.75:1.10);
 }
 if(!m.echo){p.brace=close?.22:.46;landed(g,x,y);}
}
export function updateWeaponMotion(g,dt){
 const p=g.p;if(!g.weaponMoves?.length)return;
 const current=weapon(p).k;
 for(const m of g.weaponMoves){
  if((!p.survivor&&(m.key!==current||m.equip!==p.equip))||p.roll>0){m.cancelled=true;continue;}
  const last=m.elapsed/m.time;
  m.elapsed=Math.min(m.time,m.elapsed+dt);
  const next=m.elapsed/m.time;
  if(m.contact||!m.hits)continue;
  for(const [part,[from,to]] of contactWindows(m).entries()){
   const start=Math.max(last,from),end=Math.min(next,to);
   if(start>end||last>=to)continue;
   const count=Math.max(1,Math.ceil((end-start)*56));
   for(let j=0;j<=count;j++){
    if(g.state!=='play'||g.pending.length||m.contact)break;
    const t=start+(end-start)*j/count;
    const pose=weaponPose(m,p,t,part);
    // The weapon follows the current hand as the player moves. Swept substeps
    // keep fast attacks from skipping small enemies at normal tick rates.
    const contacts=[];
    for(const e of g.entities){
     if(e.dead||m.hits[part].has(e)||(e.x-p.x)**2+(e.y-p.y)**2>=(m.range+e.r*2+42)**2||g.storyHooks&&!g.storyHooks.canHit(g,e))continue;
     const entry=weaponContact(pose,e,m.model);
     if(Number.isFinite(entry))contacts.push({e,entry});
    }
    if(!contacts.length)continue;
    contacts.sort((a,b)=>dist(a.e,p)-dist(b.e,p));
    g.attackVoice=m.model;
    for(const {e,entry} of contacts){
     if(g.state!=='play'||g.pending.length)break;
     m.hits[part].add(e);
     const x=e.x,y=e.y;
     if(m.model==='flail'){strikeFlail(g,m,e,t,pose);}
     else{
      const first=!m.struck;
      const finish=first&&m.execute&&!e.elite&&!e.boss&&rng(g)<m.execute;
      const d=m.d*(m.model==='twins'?.54:1)*(m.model==='gloves'&&m.heavy?1.75:1)*(p.job==='pike'&&dist(e,p)>m.range*.67?1.30:1);
      hit(g,e,d,m.model==='twins'?(part?13:8):m.push,p.x,p.y,m.element,finish);
      if(!m.echo&&first){
       p.brace=.55;landed(g,x,y);
       if(p.job==='shade'&&p.shift>0){p.shift=0;aoe(g,x,y,94,m.d*.83,18,0,m.element);fx(g,'ring',x,y,94,'#c3a2e6');}
      }
     }
     m.struck=true;
     const base=m.model==='flail'||m.model==='gloves'?1:m.model==='spear'?.49:.12,u=base+(1-base)*entry;
     fx(g,'weapon-hit',pose.hand.x+(pose.tip.x-pose.hand.x)*u,pose.hand.y+(pose.tip.y-pose.hand.y)*u,0,m.color,.18,
      {a:m.a,z:pose.hand.z+(pose.tip.z-pose.hand.z)*u,heavy:m.heavy||m.model==='sword'||m.model==='flail'});
     if(m.contact)break;
    }
    g.attackVoice=null;
   }
  }
 }
 g.weaponMoves=g.weaponMoves.filter(m=>!m.cancelled&&m.elapsed<m.time);
}
// Paused Story mode keeps its original harvesting and encounter timing.
function campaignMelee(g,a,range,d,element,echo,execute,model,w){
 const p=g.p;
 if(model==='flail'){campaignChain(g,a,range,d,element,echo);return;}
  let struck=null;const arc=w[6];
  fx(g,'arc',p.x,p.y,range,echo?'#c79aed':element==='neutral'?'#ffde9a':elementColor(element),.25,{a,arc});
  for(const e of g.entities){
   if(e.dead||dist(e,p)>=range+e.r||Math.abs(angle(Math.atan2(e.y-p.y,e.x-p.x),a))>=arc)continue;
   if(!struck||dist(e,p)<dist(struck,p))struck=e;
  }
  // Execution is rolled for the nearest thing the swing actually contacts.
  const instant=struck&&execute&&!struck.elite&&!struck.boss&&rng(g)<execute?struck:null;
  for(const e of g.entities){
   if(e.dead||dist(e,p)>=range+e.r||Math.abs(angle(Math.atan2(e.y-p.y,e.x-p.x),a))>=arc)continue;
   const closeD=d*(p.job==='pike'&&dist(e,p)>range*.67?1.30:1);
   if(model==='twins'){hit(g,e,closeD*.54,8,p.x,p.y,element);hit(g,e,closeD*.54,13,p.x,p.y,element);}
   else hit(g,e,closeD*(model==='gloves'&&!echo&&p.combo%4===0?1.75:1),w[7]+(w[2]===0?Math.min(26,effective(p,0)*.8):0),p.x,p.y,element,e===instant);
   if(g.state!=='play')break;
  }
  if(struck&&!echo){
   p.brace=.55;landed(g,struck.x,struck.y);
   if(p.job==='shade'&&p.shift>0){p.shift=0;aoe(g,struck.x,struck.y,94,d*.83,18,0,element);fx(g,'ring',struck.x,struck.y,94,'#c3a2e6');}
  }
}
function campaignChain(g,a,range,d,element,echo){
 const p=g.p,ux=Math.cos(a),uy=Math.sin(a);let nearest=null,travel=Infinity;
 for(const e of g.entities){
  if(e.dead)continue;
  const dx=e.x-p.x,dy=e.y-p.y,along=dx*ux+dy*uy,side=Math.abs(dx*uy-dy*ux);
  if(along<0||along>range+e.r||side>e.r+9||along>=travel)continue;nearest=e;travel=along;
 }
 const x=nearest?.x??p.x+ux*range,y=nearest?.y??p.y+uy*range;
 fx(g,'chain',p.x,p.y,7,echo?'#c79aed':'#c7bcad',.27,{tx:x,ty:y});
 if(!nearest)return;
 const close=dist(p,nearest)<52;
 const block=nearest.k==='guard'&&!nearest.warn&&!nearest.slow;
 const elite=nearest.elite,boss=nearest.boss;
 hit(g,nearest,d*(close?.35:1),close?0:44,p.x,p.y,element);
 if(!nearest.dead&&!close){
  // Undo the temporary outward momentum from breaking a guard, then pull toward the cast point.
  const dist0=Math.hypot(x-p.x,y-p.y),back=Math.max(57,dist0-(boss?0:elite?16:44));
  nearest.x=clamp(p.x+(x-p.x)*Math.min(1,back/Math.max(1,dist0)),20,WORLD.w-20);
  nearest.y=clamp(p.y+(y-p.y)*Math.min(1,back/Math.max(1,dist0)),20,WORLD.h-20);
  nearest.slow=Math.max(nearest.slow||0,boss?.30:block?.75:1.10);
 }
 if(!echo){p.brace=close?.22:.46;landed(g,x,y);}
}
function sentryBolt(g,s,power=1,target=null){
 const t=target??g.entities.reduce((best,e)=>!e.dead&&dist(e,s)<=185&&(!best||dist(e,s)<dist(best,s))?e:best,null);
 if(!t)return false;
 const aim=bodyAim(t),a=Math.atan2(aim.y-s.y,aim.x-s.x);
 shot(g,s.x,s.y,a,375,225,s.d*power,power>.67?'#b9e2d5':'#c79aed',{r:6,element:s.element,model:'sentinel'});
 fx(g,'ring',s.x,s.y,25,power>.67?'#b9e2d5':'#c79aed',.26);
 return true;
}
function tickSentry(g,dt){
 const s=g.sentry;if(!s)return;
 s.life-=dt;s.timer-=dt;
 if(s.life<=0||(!g.p.survivor&&(weapon(g.p).k!==s.key||g.p.equip!==s.equip))){g.sentry=null;return;}
 if(s.timer<=0&&s.left>0){
  if(sentryBolt(g,s,.72)){s.left--;s.timer=.55;}
  else s.timer=.12;
 }
}
export function attack(g,a,echo=false){
 const p=g.p,item=weapon(p),w=WEAPONS[item.k];
 if((!echo&&p.cd>0)||p.roll>0||g.state!=='play'||(echo&&g.pending.length))return false;
 const d=dmg(p)*(echo?.65:1)*(autoRun(g)&&w[1]===1?.92:1),range=itemReach(p),element=weaponElement(item),model=weaponModel(item);
 const motion=motionFor(model),color=echo?'#c79aed':element==='neutral'?(w[1]===2?'#bfc9ff':w[1]===1?'#f5ce93':'#d6e6ed'):elementColor(element);
 const moves=g.weaponMoves??=[];
 // A rare-weapon echo may overlap its original swing without interrupting contact.
 if(!w[1]&&!echo&&moves.some(m=>m.key===item.k&&!m.echo&&m.elapsed/m.time<contactWindows(m).at(-1)?.[1]))return false;
 g.weaponSounds??=[];if(!p.survivor||!p.autoQuiet)g.weaponSounds.push({key:motion.sound,echo});
 if(g.weaponSounds.length>8)g.weaponSounds.shift();
 if(!echo){p.cd=attackInterval(p);p.combo++;if(w[1])fx(g,'release',p.x,p.y,0,element==='neutral'?'#f7e4af':elementColor(element),.17,{a});}
 p.swing=Math.max(p.swing,echo?.15:.23);p.face=a;
 if(!echo&&!w[1])g.storyHooks?.harvest(g,a,range,w[6],model);
 if(!echo&&p.shutterReady>0&&relic(p,'shutter')){p.shutterReady=0;shot(g,p.x,p.y,a,480,224,d*.55*P.relicPower(p,'shutter'),'#c1e8e4',{pierce:2,r:4});}
 const gift=echo?null:weaponGift(item);
 const execute=gift?.kind==='execute'?gift.odds:0;
 const m={key:item.k,equip:p.equip,model,a,range,arc:w[1]?0:w[6],color,element,d,echo,execute,reverse:p.combo%2===0,heavy:!echo&&p.combo%4===0,time:echo?motion.time*.84:w[1]?motion.time:Math.min(motion.time,p.cd*.98),elapsed:0,
  push:w[7]+(w[2]===0?Math.min(26,effective(p,0)*.8):0),hits:w[1]||g.storyHooks?null:[new Set(),new Set()]};
 if(w[1]&&!echo&&!p.survivor)g.weaponMoves=moves.filter(m=>m.hits);
 if(!g.storyHooks)g.weaponMoves.push(m);
 if(gift?.kind==='echo'&&p.combo%gift.every===0)p.echoStrike={a,t:.108,k:item.k,equip:p.equip};
 if(model==='sentinel'){
  if(echo){if(g.sentry)sentryBolt(g,g.sentry,.65);}
  else{
   const s={x:clamp(p.x+Math.cos(a)*range,20,WORLD.w-20),y:clamp(p.y+Math.sin(a)*range,20,WORLD.h-20),life:2.58,timer:.16,left:p.survivor&&V.rank(p,'w',item.k)>=5?4:3,key:item.k,equip:p.equip,d,element};
   limitArena(g,s,9);g.sentry=s;fx(g,'ring',s.x,s.y,28,'#b9e2d5',.32);
  }
 }else if(!w[1]){
  if(g.storyHooks)campaignMelee(g,a,range,d,element,echo,execute,model,w);
  if(p.survivor&&V.rank(p,'w',item.k)>=5&&p.combo%2===0){
   const back={...m,a:a+Math.PI,range:range*.83,d:d*.50,echo:true,hits:[new Set(),new Set()]};
   g.weaponMoves.push(back);
  }
  if(!echo&&p.job==='forge'&&p.combo%3===0)shot(g,p.x,p.y,a,400,215,d*.63,'#f5ab70',{element:'fire',splash:47,r:7});
 }else{
  const pose=weaponPose(m,p,0),muzzle=g.storyHooks?17:Math.min(30,Math.hypot(pose.tip.x-p.x,pose.tip.y-p.y));
  const x=p.x+Math.cos(a)*muzzle,y=p.y+Math.sin(a)*muzzle;
  if(model==='scatter'){
   const volley=new Set();
   for(const spread of [-.50,-.25,0,.25,.50])shot(g,x,y,a+spread,w[6],range+17-muzzle,d,color,{element,r:3,main:!echo,volley,model});
  }else if(model==='chakram')shot(g,x,y,a,w[6],range+17-muzzle,d,color,{element,pierce:2,r:8,main:!echo,recall:1,model});
  else shot(g,x,y,a,w[6],range+17-muzzle,d,color,{element,pierce:+(w[7]<0),splash:Math.max(0,w[7]),splashFactor:model==='sling'?.55:w[1]===2?.70:1,r:w[1]===2?8:4,main:!echo,heavy:model==='cross',execute,model});
  if(!echo&&p.job==='hunt'&&w[1]===1&&p.combo%3===0)for(const j of [-.25,.25])shot(g,p.x,p.y,a+j,580,315,d*.55,element==='neutral'?'#f7cf83':elementColor(element),{element});
  if(!echo&&p.job==='hex'&&w[1]===2&&p.combo%3===0)shot(g,p.x,p.y,a,380,range,d*.54,element==='neutral'?'#d6aaff':elementColor(element),{element,splash:64,r:7});
 }
 if(p.survivor&&w[1]&&model!=='sentinel'){
  const extra=(['bow','cross','wand','sling','staff','tome'].includes(model)?V.bonus(p,'mirror'):0)+(V.rank(p,'w',item.k)>=5?1:0);
  for(let i=0;i<extra;i++){const ang=a+(i%2?-1:1)*(.19+.09*Math.floor(i/2));shot(g,p.x,p.y,ang,w[6],range,d*.62,color,{element,pierce:+(w[7]<0),splash:Math.max(0,w[7]),splashFactor:.60,r:w[1]===2?7:4,model});}
 }
 if(!echo&&autoRun(g))forgeForm(g,p,a,d);
 if(!echo&&item.affix==='echo'&&p.combo%4===0)shot(g,p.x,p.y,a,420,250,d*.48,element==='neutral'?'#ddaafa':elementColor(element),{element,pierce:1,r:5});
 return true;
}
function incoming(g,d,element='neutral'){const p=g.p;if(g.state!=='play'||g.storyHooks?.protected(g))return;if(p.iv>0){if(p.job==='mend'&&p.roll>0&&p.shift>.3){if(autoRun(g))p.jobWard=Math.max(p.jobWard,7);else p.hp=Math.min(maxHP(p),p.hp+7);p.shift=0;}if(p.job==='tide'&&p.roll>0&&(p.jobCd||0)<=0){p.jobCd=9;p.jobWard=maxHP(p)*.08;}return;}p.iv=p.survivor?.76:.49;const resistance=playerResists(p)[element]||0;
 const stance=!p.survivor&&p.race==='stone'?(p.raceSurge>0?.65:p.raceStance>=.7?.82:1):1;
 const paid=Math.max(3,(d-def(p))*(1-resistance)*stance*(p.shield?.49:1)*(hasPassive(p,'iron')?.82-.03*P.skillRank(p,'iron'):1)*(p.survivor?(1+V.bonus(p,'bark'))*(V.RACE[p.race].taken??1):WEAPONS[weapon(p).k][1]===0?(p.brace>0?.60:.76):1)*(p.job==='guard'&&p.swing>0?.72:1)*(relic(p,'anchor')&&p.hp<maxHP(p)*.5?.85-.03*P.relicRank(p,'anchor'):1)*(hasPassive(p,'redoubt')&&p.hp<=maxHP(p)*.5?.82-.03*P.skillRank(p,'redoubt'):1));
 const artAbsorb=Math.min(p.artWard||0,paid);if(artAbsorb){p.artWard-=artAbsorb;p.artWardHit=true;}
 const jobAbsorb=Math.min(p.jobWard||0,paid-artAbsorb),dewAbsorb=Math.min(p.dewWard||0,paid-jobAbsorb-artAbsorb),absorb=jobAbsorb+dewAbsorb+artAbsorb;
 p.jobWard=(p.jobWard||0)-jobAbsorb;p.dewWard=(p.dewWard||0)-dewAbsorb;p.hp-=paid-absorb;fx(g,'ring',p.x,p.y,45,element==='neutral'?'#ff6961':elementColor(element));
 fx(g,'text',p.x,p.y-26,0,elementColor(element),.58,{n:'−'+Math.round(paid-absorb),element});
 if(p.hp<=0){p.hp=0;g.state='dead';return;}
 if(!g.storyHooks&&paid>absorb&&p.hp<=maxHP(p)*.5&&relic(p,'dewflask')&&!p.dewUsed){
  p.dewUsed=true;p.dewWard=18+4*P.relicRank(p,'dewflask');
  fx(g,'ring',p.x,p.y,57,'#b2e0e1',.42);
 }
 if(paid>absorb&&relic(p,'thimble')&&!(p.thimbleCD>0)){
  p.thimbleCD=7;
  for(const e of g.entities){const distance=dist(e,p);if(e.dead||e.boss||distance>93+e.r)continue;
   const a=Math.atan2(e.y-p.y,e.x-p.x);const push=28+5*P.relicRank(p,'thimble');e.x+=push*Math.cos(a);e.y+=push*Math.sin(a);e.slow=Math.max(e.slow||0,.55);limitArena(g,e,e.r);
  }
  fx(g,'ring',p.x,p.y,93,'#d8d3bc',.5);
 }
}
const heading=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const aliveIn=(g,at,r)=>g.entities.filter(e=>!e.dead&&dist(e,at)<=r+e.r).sort((a,b)=>dist(at,a)-dist(at,b));
const artTone={blade:'#d8e8d1',ember:'#efa971',lunar:'#d3c0fe',light:'#fff0ae',root:'#abe3c2'};
function artGround(g,x,y,r=9){
 const q={x:clamp(x,18,WORLD.w-18),y:clamp(y,18,WORLD.h-18)};limitArena(g,q,r);return q;
}
function artLine(g,a,b,c,life=.36){fx(g,'art-line',a.x,a.y,0,c,life,{tx:b.x,ty:b.y});}
function artCreate(g,kind,at,r,life,d,c,extras={}){
 const list=g.arts??=[];if(list.length>=42)return null;
 const actor={...at,kind,r,life,max:life,d,c,timer:0,age:0,...extras};list.push(actor);return actor;
}
function artBolt(g,at,e,d,c,extra={}){
 const aim=bodyAim(e);
 shot(g,at.x,at.y,heading(at,aim),490,Math.min(560,dist(at,aim)+120),d,c,{r:5,...extra});
}
function artBeam(g,from,to,width,d,color,element='neutral',push=5,slow=0){
 if(dist(from,to)<1)return;
 const dx=to.x-from.x,dy=to.y-from.y,len=dx*dx+dy*dy;
 for(const e of g.entities){if(e.dead)continue;
  const f=clamp(((e.x-from.x)*dx+(e.y-from.y)*dy)/len,0,1);
  if(Math.hypot(e.x-from.x-dx*f,e.y-from.y-dy*f)<=width+e.r){e.slow=Math.max(e.slow,slow);hit(g,e,d,push,from.x,from.y,element);}
 }
 artLine(g,from,to,color);
}
function burstArt(g,kind,at,r,d,c,element='neutral',slow=0,push=15){
 fx(g,'art-burst',at.x,at.y,r,c,.48,{shape:kind});
 aoe(g,at.x,at.y,r,d,push,slow,element);
}
function castArt(g,k,target,a,d,rr){
 const p=g.p,t=target||p,{blade,ember,lunar,light,root}=artTone;
 const near=aliveIn(g,p,440),point=(a,b)=>artGround(g,p.x+Math.cos(a)*b,p.y+Math.sin(a)*b);
 const targetPos=artGround(g,t.x,t.y);
 const field=(kind,at,r,life,power,color,more)=>artCreate(g,kind,at,r*rr,life,d*power,color,more);
 const delay=(at,r,wait,power,color,element,shape)=>field('delay',at,r,wait,power,color,{element,shape});
 switch(k){
  case 'lanternPost':field('turret',targetPos,255,5.5,.56,light,{left:6});break;
  case 'sawHalo':field('orbit',p,94,4.2,.52,blade,{spin:a});break;
  case 'boomer':shot(g,p.x,p.y,a,490,370*rr,d*1.32,lunar,{pierce:3,r:10,recall:1,model:'chakram'});break;
  case 'meteor':{const e=near.find(e=>e.boss)??near.slice().sort((x,y)=>y.max-x.max)[0]??t;delay(artGround(g,e.x,e.y),132,1.05,2.45,ember,'fire','meteor');break;}
  case 'guillotine':{const e=aliveIn(g,p,255*rr).sort((x,y)=>x.hp/x.max-y.hp/y.max)[0]??t;
   artLine(g,{x:e.x-20,y:e.y-97},{x:e.x+6,y:e.y},lunar,.46);
   hit(g,e,!e.boss&&!e.elite&&e.hp/e.max<=.26?e.hp:d*1.75,12,e.x,e.y,'curse');break;}
  case 'crossfire':for(const side of [-1,1]){const q=artGround(g,t.x+Math.cos(a+side*Math.PI/2)*152,t.y+Math.sin(a+side*Math.PI/2)*152);fx(g,'art-burst',q.x,q.y,33,root,.64,{shape:'gate'});artBolt(g,q,t,d*.95,root,{pierce:2});}break;
  case 'ashRoad':field('trail',p,45,4.2,.47,ember,{lastX:p.x,lastY:p.y});break;
  case 'stonefall':field('waves',p,187,1.35,.62,blade,{stage:0,seen:new Set()});break;
  case 'threadsaw':field('triangle',targetPos,112,4.15,.66,lunar,{spin:a});break;
  case 'glassMine':field('mine',p,46,6.4,1.30,blade);break;
  case 'bellHound':field('hound',p,20,5.0,1.18,light,{left:4,seen:new Set(),target:t.id});break;
  case 'windFunnel':field('vortex',point(a,43),74,3.2,.50,root,{a});break;
  case 'skyNails':for(let i=1;i<=3;i++)for(const side of [-1,0,1]){const q=point(a,i*87);delay(artGround(g,q.x-Math.sin(a)*side*65,q.y+Math.cos(a)*side*65),35,.38+i*.23,.89,light,'neutral','rain');}break;
  case 'emberSeed':field('seed',targetPos,68,5.0,1.07,ember,{target:t,left:3});break;
  case 'mirrorBell':field('mirror',p,109,3,.62,light,{left:6});break;
  case 'bastion':p.artWard=Math.min(maxHP(p)*.18,24+maxHP(p)*.055);field('ward',p,107,3.4,1.2,lunar);break;
  case 'moonLens':{const end=point(a,455*rr);field('beam',p,27,.42,2.24,light,{to:end});break;}
  case 'plagueWeb':field('web',targetPos,21,4.2,.58,root,{target:t,other:aliveIn(g,t,160).find(e=>e!==t)});break;
  case 'funeral':field('funeral',p,310,5.1,1.2,lunar,{left:5});break;
  case 'ricochet':{let q={x:p.x,y:p.y};for(let i=1;i<=4;i++){const b=a+(i%2===0?-.32:.32);q=artGround(g,q.x+Math.cos(b)*83,q.y+Math.sin(b)*83);delay(q,51,.17+i*.23,.84,blade,'neutral','shard');}break;}
  case 'afterGuard':{const q=p.rollFrom??p;field('ghost',q,42,.72,1.6,lunar,{a:heading(q,t),target:t});break;}
  default:return false;
 }
 return true;
}
function tickArts(g,dt){
 const p=g.p;if(!g.arts?.length)return;const active=g.arts;
 for(const o of g.arts.slice()){
  if(g.state!=='play'||g.arts!==active)break;
  o.life-=dt;o.age+=dt;o.timer-=dt;
  const follows=['orbit','trail','mirror','ward','funeral'].includes(o.kind);
  if(follows){o.x=p.x;o.y=p.y;}
  if(o.kind==='delay'&&o.life<=0){burstArt(g,o.shape,o,o.r,o.d,o.c,o.element);continue;}
  if(o.kind==='ward'){if(o.life<=0)p.artWard=0;else if(p.artWardHit){p.artWardHit=false;burstArt(g,'ward',o,o.r,o.d,o.c,'holy',.8,36);}continue;}
  if(o.kind==='ghost'&&o.life<=0){const a=o.target&&!o.target.dead?heading(o,o.target):o.a,b=artGround(g,o.x+Math.cos(a)*245,o.y+Math.sin(a)*245);artBeam(g,o,b,o.r,o.d,o.c,'curse');continue;}
  if(o.kind==='beam'&&o.life<=0){artBeam(g,o,o.to,o.r,o.d,o.c,'holy');continue;}
  if(o.life<=0)continue;
  if(o.kind==='mine'&&o.age>.28&&aliveIn(g,o,o.r).length){
   burstArt(g,'shard',o,88,o.d,o.c);
   for(let j=0;j<8;j++)shot(g,o.x,o.y,j*TAU/8,395,167,o.d*.43,o.c,{r:4});o.life=0;
  }else if(o.kind==='turret'&&o.timer<=0){
   const e=aliveIn(g,o,o.r)[0];if(e){o.timer=.83;artBolt(g,o,e,o.d,o.c,{element:'holy'});if(--o.left<=0)o.life=0;}
  }else if(o.kind==='orbit'){
   const blades=o.blades??3;o.points=Array.from({length:blades},(_,j)=>({x:o.x+Math.cos(o.spin+o.age*4.2+j*TAU/blades)*o.r,y:o.y+Math.sin(o.spin+o.age*4.2+j*TAU/blades)*o.r}));
   if(o.timer<=0){o.timer=.35;const seen=new Set();for(const q of o.points)for(const e of aliveIn(g,q,20))if(!seen.has(e.id)){seen.add(e.id);hit(g,e,o.d,8,q.x,q.y);}}
  }else if(o.kind==='trail'&&Math.hypot(p.x-o.lastX,p.y-o.lastY)>40&&o.timer<=0){
   o.lastX=p.x;o.lastY=p.y;o.timer=.19;artCreate(g,'delay',{x:p.x,y:p.y},o.r,.64,o.d,o.c,{element:'fire',shape:'ember'});
  }else if(o.kind==='waves'&&o.timer<=0&&o.stage<3){
   o.timer=.36;const wave=++o.stage,r=o.r*wave/3;
   fx(g,'art-burst',o.x,o.y,r,o.c,.42,{shape:'wave'});
   for(const e of aliveIn(g,o,r))if(!o.seen.has(e.id)){o.seen.add(e.id);hit(g,e,o.d*wave,24,o.x,o.y);}
  }else if(o.kind==='triangle'&&o.timer<=0){
   o.timer=.85;const vs=[0,1,2].map(j=>({x:o.x+Math.cos(o.spin+j*TAU/3)*o.r,y:o.y+Math.sin(o.spin+j*TAU/3)*o.r}));
   for(let j=0;j<3;j++)artBeam(g,vs[j],vs[(j+1)%3],7,o.d,o.c,'curse');
  }else if(o.kind==='hound'){
   const e=g.entities.find(e=>!e.dead&&e.id===o.target&&!o.seen.has(e.id))??aliveIn(g,o,390).find(e=>!o.seen.has(e.id));
   if(e){o.target=e.id;const a=heading(o,e);const q=artGround(g,o.x+Math.cos(a)*435*dt,o.y+Math.sin(a)*435*dt);
    o.x=q.x;o.y=q.y;if(dist(e,o)<e.r+19){hit(g,e,o.d,13,o.x,o.y);o.seen.add(e.id);if(--o.left<=0)o.life=0;}}
  }else if(o.kind==='vortex'){
   const q=artGround(g,o.x+Math.cos(o.a)*105*dt,o.y+Math.sin(o.a)*105*dt);
   o.x=q.x;o.y=q.y;
   if(o.timer<=0){o.timer=.44;for(const e of aliveIn(g,o,o.r)){if(!e.boss&&!e.elite){e.x+=(o.x-e.x)*.34;e.y+=(o.y-e.y)*.34;limitArena(g,e,e.r);}hit(g,e,o.d,0,o.x,o.y);}}
  }else if(o.kind==='seed'){
   o.x=o.target.x;o.y=o.target.y;
   if(o.target.dead||!g.entities.includes(o.target)){burstArt(g,'ember',o,o.r,o.d,o.c,'fire');const e=aliveIn(g,o,180)[0];if(--o.left>0&&e){o.target=e;o.life=3.0;}else o.life=0;}
  }else if(o.kind==='mirror'){
   for(const s of g.shots){if(s.dead||!s.foe||dist(s,o)>o.r)continue;s.dead=true;
    if(o.left%2===0)shot(g,s.x,s.y,s.a+Math.PI,435,250,o.d,o.c,{element:'holy'});
    if(--o.left<=0){o.life=0;break;}}
  }else if(o.kind==='web'){
   if(o.target.dead){o.life=0;continue;}
   o.x=o.target.x;o.y=o.target.y;
   if(o.timer<=0){o.timer=.7;const b=o.other&&!o.other.dead?o.other:{x:o.x+(p.x-o.x)*.65,y:o.y+(p.y-o.y)*.65};artBeam(g,o,b,o.r,o.d,o.c,'curse',0,1.3);}
  }
 }
 g.arts=g.arts.filter(o=>o.life>0);
}
function artAfterKill(g,e){
 if(e.boss||!g.arts?.length)return;
 const grave=g.arts.find(o=>o.kind==='funeral'&&o.life>0&&o.left>0&&dist(o,e)<=o.r);
 if(grave){grave.left--;artCreate(g,'delay',{x:e.x,y:e.y},74,.42,grave.d,grave.c,{element:'curse',shape:'grave'});}
}
function autoTarget(g,k){
 const p=g.p,rr=skillRadius(p,k);
 if(k==='bastion')return p.hp<=maxHP(p)*.35&&aliveIn(g,p,180).length?p:null;
 if(k==='shield')return p.hp<=maxHP(p)*.60&&aliveIn(g,p,230).length?p:null;

 if(k==='prism'||k==='mirrorBell')return g.shots.find(s=>!s.dead&&s.foe&&dist(s,p)<(k==='prism'?142:124)*rr)?p:null;
 if(k==='moonLens'&&(p.stillFor||0)<.5)return null;
 if(k==='afterGuard'&&!(p.rollFrom?.left>0))return null;
 return aliveIn(g,p,(SKILLS[k]?.[4]??AUTO_RANGE[k]??160)*rr)[0]??null;
}
export function tryAutoSkill(g){
 const p=g.p;if(!autoRun(g)||p.roll>0||p.autoGap>0||g.pending.length||g.state!=='play')return false;
 for(const k of learnedArts(g)){if(SKILLS[k][1]||(p.artCds[k]||0)>0)continue;
  const t=autoTarget(g,k);if(!t)continue;
  const a=t===p?p.face:heading(p,t);
  if(skill(g,k,a,t===p?a:heading(p,bodyAim(t)),t)){p.autoGap=p.survivor?.13:.50;skillFollowup(g,k);return true;}
 }
 return false;
}
function forgeForm(g,p,a,d){
 const k=p.form;if(!k)return;
 const rr=g.phase>=2?1.20:1,c=artTone.lunar;
 if(k==='veil'){
  if(!p.formMirror||p.formMirror.left<=0)return;
  const q={x:p.formMirror.x,y:p.formMirror.y};p.formMirror=null;
  const target=aliveIn(g,q,280*rr)[0];const b=target?heading(q,target):a;
  const end=artGround(g,q.x+Math.cos(b)*252*rr,q.y+Math.sin(b)*252*rr);
  artCreate(g,'beam',q,23,.23,d*.80,c,{to:end});return;
 }
 if((p.formHits=(p.formHits||0)+1)%4!==0)return;
 if(k==='orbit'){const actor=artCreate(g,'orbit',{x:p.x,y:p.y},72*rr,1.10,d*.62,artTone.blade,{spin:a});if(actor)actor.timer=.06;}
 if(k==='anchor'){const q=artGround(g,p.x+Math.cos(a)*65,p.y+Math.sin(a)*65);artCreate(g,'mine',q,42*rr,3.4,d*.70,artTone.ember);}
}
export function skill(g,i,a,projectileAim=a,target=null){
 const p=g.p,auto=target!==null,k=auto?i:p.slots[i];
 if(!k||!SKILLS[k]||SKILLS[k][1]||g.state!=='play')return false;
 if(auto){if((p.artCds[k]||0)>0)return false;p.artCds[k]=cooldownSeconds(k,p);}
 else{if(![0,1].includes(i)||p.skillCd[i]>0)return false;p.skillCd[i]=SKILLS[k][2];}
 const d=p.survivor?(38+Math.min(60,p.lv)*.58)*V.power(p,'s',k):dmg(p)*P.skillPower(p,k)*(auto?.59*P.autoPower(p)*Math.sqrt(.55/clamp(attackInterval(p),.29,1.10)):1),rr=skillRadius(p,k),rk=P.skillRank(p,k),element=p.survivor?'neutral':weaponElement(weapon(p));
 if(p.survivor&&V.SKILL_EXTRA[k]){
  const q=target??p;
  if(k==='relicWisp')artBolt(g,p,q,d*1.12,elementColor('fire'),{element:'fire',r:7,splash:23*rr,splashFactor:.45});
  if(k==='relicThorn')artCreate(g,'orbit',p,74*rr,4,d*.42,artTone.blade,{spin:a,blades:2});
  if(k==='relicFrost')burstArt(g,'frost',p,145*rr,d*1.25,elementColor('ice'),'ice',1.7);
  if(k==='relicBloom')castArt(g,'emberSeed',q,a,d,rr);
  g.skillSound=k==='relicThorn'?'blade':'spell';return true;
 }
 if(p.job==='lore'&&!auto)p.cd=0;
 g.skillSound=['light','shield','tidewave','sunward','mirrorBell','bastion'].includes(k)?'ward':['cleave','charge','dashcut','guillotine','sawHalo','afterGuard'].includes(k)?'blade':'spell';
 if(hasPassive(p,'cadence')){
  if(auto)for(const j of learnedArts(g)){if(j!==k&&p.artCds[j]>0)p.artCds[j]=Math.max(0,p.artCds[j]-1-.2*P.skillRank(p,'cadence'));}
  else p.skillCd[1-i]=Math.max(0,p.skillCd[1-i]-1-.2*P.skillRank(p,'cadence'));
 }
 if(relic(p,'crossroads')){
  const target=p.crossSkill&&p.crossSkill!==k&&g.entities.find(e=>!e.dead&&dist(p,e)<245);
  if(target){const aim=bodyAim(target);shot(g,p.x,p.y,Math.atan2(aim.y-p.y,aim.x-p.x),465,285,d*.53*P.relicPower(p,'crossroads'),'#c8dcca',{r:4});}
  p.crossSkill=k;
 }
 if(AUTO_ARTS[k]){const t=target??aliveIn(g,p,400)[0];if(!t)return false;return castArt(g,k,t,a,d,rr);}
 if(auto&&['charge','dashcut','backshot'].includes(k)){
  if(k==='backshot')shot(g,p.x,p.y,projectileAim,605,355*rr,d*1.42,elementColor('thunder'),{pierce:2,r:6,element:'thunder'});
  else{const end=artGround(g,p.x+Math.cos(a)*175*rr,p.y+Math.sin(a)*175*rr);artBeam(g,p,end,30,d*(k==='charge'?1.75:1.58),k==='charge'?artTone.light:artTone.lunar,element,k==='charge'?52:17);}
  return true;
 }
 if(auto&&k==='tidewave'){burstArt(g,'wave',p,118*rr,d*1.18,elementColor('water'),'water',.75,47);return true;}
 if(expandedSkill(g,k,a,d,projectileAim))return true;
 if(newSkill(g,k,a,d))return true;
 if(k==='cleave'){for(const e of g.entities)if(dist(e,p)<166*rr+e.r&&Math.abs(angle(Math.atan2(e.y-p.y,e.x-p.x),a))<1.60)hit(g,e,d*2.05,68,p.x,p.y,element);fx(g,'arc',p.x,p.y,166*rr,'#ffd27a',.46,{a,arc:1.60});}
 if(k==='shield'){p.shield=(auto?2.1:4)+.4*rk;if(!auto)p.hp=Math.min(maxHP(p),p.hp+24+4*rk);fx(g,'ring',p.x,p.y,81,'#ffdf99',.52);}
 if(k==='dashcut'||k==='charge'){const x0=p.x,y0=p.y,l=k==='charge'?92:154;p.x=clamp(p.x+Math.cos(a)*l,21,WORLD.w-21);p.y=clamp(p.y+Math.sin(a)*l,21,WORLD.h-21);limitArena(g,p,p.r);
 if(k==='charge'){p.iv=.25;p.shield=Math.max(p.shield,1.35);for(const e of g.entities)if(dist(e,p)<105*rr+e.r&&Math.abs(angle(Math.atan2(e.y-p.y,e.x-p.x),a))<1.25)hit(g,e,d*1.69,65,p.x,p.y,element);fx(g,'arc',p.x,p.y,105*rr,'#ffe4b4',.36,{a,arc:1.25});}
 else{p.iv=.6;const dx=p.x-x0,dy=p.y-y0,s=Math.max(1,dx*dx+dy*dy);for(const e of g.entities){const f=clamp(((e.x-x0)*dx+(e.y-y0)*dy)/s,0,1);if(Math.hypot(e.x-x0-dx*f,e.y-y0-dy*f)<31*rr+e.r)hit(g,e,d*1.53,22,x0,y0,element);}for(const f of [0,.35,.7,1])fx(g,'ring',x0+dx*f,y0+dy*f,34,'#ceb0f2',.33);}}

 if(k==='fan')for(const off of [-.29,-.145,0,.145,.29])shot(g,p.x,p.y,projectileAim+off,580,400*rr,d*.80,element==='neutral'?'#ffe4a0':elementColor(element),{element});
 if(k==='orb'||k==='surge')shot(g,p.x,p.y,projectileAim,390,420*rr,d*1.8,elementColor('fire'),{element:'fire',splash:(k==='orb'?110:73)*rr,r:13});
 if(k==='frost'){aoe(g,p.x,p.y,145*rr,d*.9,21,3.4,'ice');fx(g,'ring',p.x,p.y,145*rr,'#9dd9cf',.6);}
 if(k==='pulse'){const x=clamp(p.x+Math.cos(a)*132,21,WORLD.w-21),y=clamp(p.y+Math.sin(a)*132,21,WORLD.h-21);g.traps.push({x,y,r:87*rr,t:1.05,d:d*1.36,element:'neutral'});fx(g,'ring',x,y,87*rr,'#9ed6cb',1.05);}
 if(auto&&k==='light'){
  for(const bolt of g.shots)if(bolt.foe&&dist(bolt,p)<104*rr)bolt.dead=true;
  burstArt(g,'ward',p,142*rr,d*1.34,artTone.light,'holy',0,19);return true;
 }
 if(k==='light'){const h=(auto?12+effective(p,2)*.33:30+effective(p,2)*1.4)*P.skillPower(p,k),extra=Math.max(0,p.hp+h-maxHP(p));p.hp=Math.min(maxHP(p),p.hp+h);aoe(g,p.x,p.y,146*rr,d*1.15+extra*(auto?1:2.6),19,0,'holy');fx(g,'ring',p.x,p.y,146*rr,'#fff4a5',.6);}return true;}
function expandedSkill(g,k,a,d,projectileAim){
 const p=g.p,rr=skillRadius(p,k),ux=Math.cos(a),uy=Math.sin(a);
 const point=(distance)=>{const q={x:clamp(p.x+ux*distance,21,WORLD.w-21),y:clamp(p.y+uy*distance,21,WORLD.h-21)};limitArena(g,q,distance<0?p.r:9);return q;};
 const ring=(q,r,c,t=.38)=>fx(g,'ring',q.x,q.y,r,c,t);
 const trap=(q,r,t,power,element)=>{
  g.traps.push({...q,r:r*rr,t,d:d*power,slow:0,element});
  ring(q,r*rr,elementColor(element),t);
 };
 if(k==='prism'){
  const targets=g.shots.filter(s=>!s.dead&&s.foe&&dist(s,p)<135*rr).sort((x,y)=>dist(p,x)-dist(p,y)).slice(0,5);
  if(!targets.length){aoe(g,p.x,p.y,94*rr,d*.52,12,1,'ice');}
  for(const s of targets){s.dead=true;shot(g,s.x,s.y,s.a+Math.PI,435,290*rr,d*.61,elementColor('ice'),{element:'ice',r:5,slow:.6});}
  ring(p,135*rr,'#c7eff9');
 }else if(k==='drawroot'){
  const q=point(115);
  for(const e of g.entities)if(!e.dead&&dist(e,q)<128*rr&&!e.boss&&!e.elite){
   e.x+=(q.x-e.x)*.58;e.y+=(q.y-e.y)*.58;limitArena(g,e,e.r);
  }
  aoe(g,q.x,q.y,128*rr,d*.65,0,1.55,'neutral');ring(q,128*rr,'#a4d8ae');
 }else if(k==='backshot'){
  shot(g,p.x,p.y,projectileAim,605,420*rr,d*1.38,elementColor('thunder'),{element:'thunder',pierce:2,r:6});
  const q=point(-78);p.x=q.x;p.y=q.y;p.iv=Math.max(p.iv,.28);ring(p,35,'#ecd69b');
 }else if(k==='sunward'){
  p.shield=Math.max(p.shield,3);aoe(g,p.x,p.y,92*rr,d*.45,55,.35,'holy');ring(p,92*rr,'#ffe6ae',.56);
 }else if(k==='salt'){
  const targets=g.entities.filter(e=>!e.dead&&dist(p,e)<265*rr).sort((a,b)=>dist(a,p)-dist(b,p)).slice(0,3);
  if(!targets.length)targets.push(point(130));
  for(const e of targets)trap({x:e.x,y:e.y},56,.55,.7,'water');
 }else if(k==='emberline'){
  for(let j=1;j<=3;j++)trap(point(j*67),47,.2+j*.16,.83,'fire');
 }else return false;
 return true;
}
// The second half of a short run ramps on its own timeline, not the 15-minute clock.
export function enemyPressure(g,kind='normal'){
 const end=bellTimes(g).at(-1),progress=clamp(g.t/end,0,1),late=progress**1.28;
 const assist=g.loop?.plus??0,ease=assist<0?1+.23*assist:1;
 const [base,scaling,hit,hitScaling]=kind==='boss'?[.18,.38,.09,.26]:kind==='elite'?[.21,.44,.11,.23]:[.12,.39,.06,.23];
 return {hp:1+ease*(base+scaling*late),power:1+ease*(hit+hitScaling*late)};
}
export function spawn(g,boss=null,forced=null,point=null,group=0){const p=g.p,a=rng(g)*TAU,d=boss?218:365+rng(g)*125;let x=clamp(p.x+Math.cos(a)*d,25,WORLD.w-25),y=clamp(p.y+Math.sin(a)*d,25,WORLD.h-25);if(dist(p,{x,y})<220){x=clamp(p.x-Math.cos(a)*d,25,WORLD.w-25);y=clamp(p.y-Math.sin(a)*d,25,WORLD.h-25);}
 if(point){x=clamp(point.x,25,WORLD.w-25);y=clamp(point.y,25,WORLD.h-25);}
 const r=rng(g),base=r<.10&&g.t>170?'guard':r<.23&&g.t>100?'ram':r<.36&&g.t>62?'spitter':r<.49&&g.t>33?'brute':r<.68?'wisp':'mite';
 const k=boss?boss[1]:forced||(g.t>76&&r<.075?'embercap':g.t>128&&r>.69&&r<.76?'rimebat':g.t>224&&r>.76&&r<.84?'bogcrab':g.t>346&&r>.84&&r<.93?'stormroot':base);
 const plus=g.loop?.plus||0,difficulty=P.modifiers(plus);
 const visitor=!forced&&!boss&&r<.13&&PLUS_BEASTS.findLast(([id,level,hp,time],i)=>plus>=level&&g.t>=time*(g.loop?.mode==="short"?.5:1)&&r<.13-i*.039);
 const beast=visitor&&CAMPAIGN_BEAST_BY_ID[visitor[0]];
 const elite=ELITES[k];
 const [hp,rad,v,dmg]=boss?[0,boss[4],117,31]:elite?[elite.hp,elite.r,elite.v,elite.d]:MOBS[k].slice(1,5);
 const {name,element,weak,resist}=ENEMY_GUIDE[k];
 const shortBoss=boss&&g.loop?.mode==='short', h=boss?Math.round(boss[2]*(1.47+g.phase*.09)*(shortBoss?(g.phase===0?.54:.72):autoRun(g)&&g.phase>0?(g.phase===2?1.17:1.09):1)):Math.round(hp*(1+g.t/(elite?595:490))),e={id:++g.seq,x,y,r:rad,k,boss:!!boss,hp:h,max:h,v:v*(1+g.t/7650),d:Math.round(dmg*(!boss&&g.t<105?.91:1+(!boss?g.phase*.08:0)))+Math.floor(g.t/82)+(boss?8+g.phase*6:0),a:0,age:0,phase:g.phase,cd:.8+rng(g),flash:0,slow:0,seed:rng(g),name,hue:boss?.[5],elite:!!elite,element,weak,resist,group};if(beast)Object.assign(e,{k:beast.base,campaignKind:beast.id,plusMob:true,name:beast.name,element:beast.element,weak:beast.weak,resist:beast.resist,hue:beast.hue,r:beast.r,hp:Math.round(visitor[2]*(1+g.t/610)),v:beast.v,d:e.d+2});
 const pressure=autoRun(g)?enemyPressure(g,boss?'boss':elite?'elite':'normal'):{hp:1,power:1};
 const threat=p.survivor?V.wavePressure(g.t/bellTimes(g).at(-1),plus):null;
 const progress=g.t/bellTimes(g).at(-1),scale=!p.survivor?1:(boss?(g.phase===0?.74:g.phase===1?1.10:1.42):elite?.88+progress*.43:.80+progress*.65)*(boss?1+threat.ramp*.13:elite?1+threat.ramp*.26:1+threat.ramp*.30);
 const oldHP=e.hp*difficulty.hp*pressure.hp*scale;
 const eliteScale=!p.survivor?0:enemyPressure(g,'elite').hp*difficulty.hp*(.88+progress*.43)*(1+threat.ramp*.26);
 e.hp=e.max=p.survivor?V.durableEnemy({kind:boss?'boss':elite?'elite':'normal',time:g.t,previous:oldHP,factor:difficulty.hp,eliteFactor:eliteScale}):Math.round(oldHP);
 e.d=Math.round(e.d*difficulty.power*pressure.power*(shortBoss?.89:1)*(p.survivor?(boss?.91:elite?.79:.60)*(plus===-3?.83:1):1));
 if(p.survivor&&g.t<=20&&!boss&&!elite&&!point){e.x=clamp(p.x+(e.x-p.x)*.76,22,WORLD.w-22);e.y=clamp(p.y+(e.y-p.y)*.76,22,WORLD.h-22);}
 g.entities.push(e);return e;}
// First minutes stay readable; groups and faster reinforcement build through the three bells.
export function waveProfile(t){
 const surge=t>=115&&t%120>=84&&t%120<108;
 const count=1+(t>=180)+(t>=590)+(surge&&t>=310);
 const period=Math.max(.82,1.62-Math.max(0,t-40)*.00081)*(surge?.82:t%120>=108?1.12:1);
 return {count,period,cap:Math.min(54,12+Math.floor(t/18))};
}
function director(g){if(g.arena)return;
 if(g.t+1e-6>=g.eliteAt){
  const ordinal=Math.max(0,Math.round(g.eliteAt/ELITE_INTERVAL)-1),k=keys(ELITES)[((g.seed>>>0)+ordinal)%keys(ELITES).length];
  const alive=g.entities.filter(e=>!e.dead);
  if(alive.length>=56){let tail=null,far=-1;for(const e of alive)if(!e.elite&&!e.boss){const d=dist(e,g.p);if(d>far){tail=e;far=d;}}if(tail)tail.dead=true;}
  g.eliteAt+=ELITE_INTERVAL;spawn(g,null,k);g.waveCue=4;note(g,'強敵  ·  '+ELITES[k].name+'が現れた');
 }
 if(g.entities.filter(e=>!e.dead).length<=55&&g.t>=g.packAt){g.packAt+=(g.phase?58:73);const leader=spawn(g,null,'pack');leader.group=leader.id;const a=Math.atan2(g.p.y-leader.y,g.p.x-leader.x);for(const sign of [-1,1])spawn(g,null,'pack',{x:leader.x-Math.cos(a)*36+Math.sin(a)*sign*45,y:leader.y-Math.sin(a)*36-Math.cos(a)*sign*45},leader.id);g.waveCue=4;note(g,'群れ  ·  狩り手が連携する');}
}
function limitArena(g,p,r=0){if(!g.arena)return;const d=dist(p,g.arena),m=g.arena.r-r;if(d>m){p.x=g.arena.x+(p.x-g.arena.x)*m/d;p.y=g.arena.y+(p.y-g.arena.y)*m/d;}}
export function encounter(g){if(g.phase>=bellTimes(g).length||g.entities.some(e=>e.boss&&!e.dead)||g.t+1e-6<bellTimes(g)[g.phase])return null;const p=g.p,r=g.phase===0?320:345;g.arena={x:clamp(p.x,r+22,WORLD.w-r-22),y:clamp(p.y,r+22,WORLD.h-r-22),r};limitArena(g,p,p.r);const e=spawn(g,bossFor(g));limitArena(g,e,e.r);for(const x of g.entities)if(!x.boss)x.dead=true;g.shots=[];g.hazards=[];g.sentry=null;g.arts=[];p.artWard=0;p.artWardHit=false;note(g,'鐘が鳴った  ·  '+e.name);if(e.k==='stag')note(g,'番犬は遠くからの攻撃に強い。突進の直後が隙。');fx(g,'ring',g.p.x,g.p.y,223,'#efa369',.75);return e;}
function finish(g,e){g.bossCleared={name:e.name,bell:e.phase+1};g.p.echoStrike=null;g.sentry=null;g.phase=e.phase+1;g.arena=null;g.traps=[];g.arts=[];g.p.artWard=0;g.p.artWardHit=false;for(const other of g.entities)if(other!==e)other.dead=true;for(const s of g.shots)s.dead=true;g.hazards=[];if(g.phase<bellTimes(g).length){g.p.hp=maxHP(g.p);g.p.dewUsed=false;g.p.dewWard=0;}g.p.gold+=9+4*g.phase;fx(g,'ring',e.x,e.y,183,'#ffd79a',.7);loot(g,{x:e.x,y:e.y,kind:'chest'},true);
 if(g.phase>=bellTimes(g).length){g.pending=[];g.state='won';return;}if(g.p.survivor)return;if(g.phase===1){g.pending.unshift({kind:'job'});if(autoRun(g))g.pending.push({kind:'form'});}
 else if(!autoRun(g)||learnedArts(g).length<ART_LIMIT)g.pending.push({kind:'skill',opening:autoRun(g)});
 if(g.pending.length)g.saveDue=true;else snapshot(g);}
function summoning(g,e,count){
 const alive=g.entities.filter(x=>x.summoned===e.id&&!x.dead).length;
 const room=Math.min(count,Math.max(0,(e.boss?5:2)-alive),Math.max(0,56-g.entities.length));
 const portals=[],base=e.a;
 for(let i=0;i<room;i++){
  const flank=e.boss&&e.phase>0&&i>=2,anchor=flank?g.p:e;
  const a=flank?base+(i%2?-.94:.94):base+(i-(room-1)/2)*1.20;
  const d=flank?155:113,at={x:anchor.x+Math.cos(a)*d,y:anchor.y+Math.sin(a)*d};
  limitArena(g,at,40);
  if(dist(at,g.p)<88){at.x=anchor.x-Math.cos(a)*d;at.y=anchor.y-Math.sin(a)*d;limitArena(g,at,40);}
  if(dist(at,g.p)<75){const z=g.arena?Math.atan2(g.p.y-g.arena.y,g.p.x-g.arena.x):base;at.x=g.p.x-Math.cos(z)*130;at.y=g.p.y-Math.sin(z)*130;}
  at.x=clamp(at.x,28,WORLD.w-28);at.y=clamp(at.y,28,WORLD.h-28);limitArena(g,at,40);
  portals.push(at);
 }
 return {k:'summon',x:e.x,y:e.y,r:105,t:.77,max:.77,a:base,portals};
}
function callAdds(g,e,w,kinds){
 const room=Math.max(0,56-g.entities.length);
 for(const [i,at] of w.portals.slice(0,room).entries()){
  const add=spawn(g,null,kinds[i%kinds.length],at);
  if(g.arena)limitArena(g,add,add.r);
  add.summoned=e.id;add.recover=.85;add.cd=1.25+i*.48;add.d=Math.ceil(add.d*.81);
  fx(g,'ring',add.x,add.y,add.r*2.1,elementColor(add.element),.81);
 }
 if(w.portals.length&&room)note(g,e.name+'が眷属を呼んだ');
}
const BOSS_ADDS={stag:['ram','embercap'],aureole:['wisp','guard'],kiln:['embercap','ram'],
 witch:['stormroot','pack'],leviathan:['bogcrab','rimebat'],thorn:['spitter','guard'],
 king:['spitter','ram'],glacier:['rimebat','guard'],eclipse:['wisp','stormroot']};
function foeShot(g,e,a,v){const element=e.element||'neutral';shot(g,e.x,e.y,a,v,665,e.d,element==='neutral'?'#df9ab3':elementColor(element),{foe:true,element,r:e.boss?7:6});}
function eliteTactics(g,e,dt,d){
 const p=g.p,kind=e.k;
 if(e.warn){const w=e.warn;w.t-=dt;if(w.t>0)return true;e.warn=null;
  if(w.k==='rush'){
   e.dash=.47;e.da=w.a;
  }else if(w.k==='slam'){
   if(dist(e,p)<=172+p.r)incoming(g,e.d+10,e.element||ELITES[kind].element);
   fx(g,'ring',e.x,e.y,172,'#e9ad82',.45);e.recover=.46;
  }else if(w.k==='ring'){
   g.hazards.push({x:w.x,y:w.y,r:w.r,t:.17,max:.17,d:e.d+5,element:e.element||ELITES[kind].element});e.recover=.24;
  }else if(w.k==='summon'){
   callAdds(g,e,w,['stormroot']);e.recover=.32;
  }else if(w.arcs){
   for(const q of w.arcs)foeShot(g,e,w.a+q,245);
   e.recover=.26;
  }else if(w.k==='mothfan'){
   for(let i=-2;i<=2;i++)foeShot(g,e,w.a+i*.175,223+e.phase*16);
   e.recover=.20;
  }
  return true;
 }
 if(e.dash>0){e.dash-=dt;const speed=391;
  e.x=clamp(e.x+Math.cos(e.da)*speed*dt,24,WORLD.w-24);e.y=clamp(e.y+Math.sin(e.da)*speed*dt,24,WORLD.h-24);
  if(dist(e,p)<e.r+p.r+3)incoming(g,e.d+11,e.element||ELITES[kind].element);
  if(e.dash<=0)e.recover=e.k==='eliteWard'?.57:.35;
  return true;
 }
 if(e.cd<=0){
  const i=e.cycle||0;let warn=null;
  if(kind==='elite'&&d<390)warn=i%3===2?{k:'ring',x:p.x,y:p.y,r:85,t:.66,max:.66}:{k:'rush',a:e.a,len:184,t:.57,max:.57};
  if(kind==='eliteWard'&&d<335)warn=d<178?{k:'slam',x:e.x,y:e.y,r:172,t:.74,max:.74}:{k:'rush',a:e.a,len:184,t:.65,max:.65};
  if(kind==='eliteBell'&&d<430)warn=i%3===1?summoning(g,e,2):{k:'static',a:e.a+i*.4,arcs:[0,TAU*.25,TAU*.5,TAU*.75],rayLen:230,t:.60,max:.60};
  if(kind==='eliteCrab'&&d<330)warn=d>150||i%2===0?{k:'tide',a:e.a,arcs:[-.36,0,.36],rayLen:310,t:.65,max:.65}:{k:'slam',x:e.x,y:e.y,r:172,t:.78,max:.78};
  if(kind==='eliteMoth'&&d<400)warn=i%2?{k:'ring',x:p.x,y:p.y,r:74,t:.81,max:.81}:{k:'mothfan',a:e.a,len:360,width:16,t:.64,max:.64};
  if(warn){e.warn=warn;e.cd=(kind==='eliteWard'?2.72:2.45)-e.phase*.17;e.cycle=i+1;return true;}
 }
 if(kind==='eliteMoth'&&d<295){
  const skew=d<135?1.91:1.38,side=(e.id%2?1:-1),a=e.a+side*skew,v=e.v*(e.slow?.45:1)*.81;
  e.x=clamp(e.x+Math.cos(a)*v*dt,24,WORLD.w-24);e.y=clamp(e.y+Math.sin(a)*v*dt,24,WORLD.h-24);
  return true;
 }
 return false;
}
const VARIANT_MOVES={
 aureole:['choir','rush','sanctuary'],
 leviathan:['undertow','delta','rush'],
 glacier:['crossfrost','shatter','rush'],
 kiln:['craters','rush','cinders'],
 thorn:['thorns','needles','rush'],
 eclipse:['halo','crosslight','rush']
};
function variantWarn(g,e,p){
 const seq=VARIANT_MOVES[e.k];if(!seq)return false;
 const k=seq[(e.cycle-1)%seq.length],a=e.a,fa=e.fury;
 const t=fa?.56:.73,w={k,a,x:p.x,y:p.y,t,max:t};
 if(k==='rush')w.len=(fa?444:401)*.56;
 const spots=(n,len,origin)=>{
  const out=[];for(let i=0;i<n;i++)out.push({x:clamp(origin.x+Math.cos(a+(i-(n-1)/2)*.54)*len,23,WORLD.w-23),y:clamp(origin.y+Math.sin(a+(i-(n-1)/2)*.54)*len,23,WORLD.h-23)});
  return out;
 };
 if(k==='sanctuary')w.spots=[{x:p.x,y:p.y,r:105},{x:e.x,y:e.y,r:73}];
 if(k==='delta')w.spots=spots(fa?4:3,Math.min(240,dist(e,p)),e).map(q=>({...q,r:56}));
 if(k==='craters')w.spots=[{x:p.x,y:p.y,r:57},...Array.from({length:4},(_,i)=>({x:p.x+Math.cos(a+i*TAU/4)*110,y:p.y+Math.sin(a+i*TAU/4)*110,r:45}))];
 if(k==='thorns')w.spots=Array.from({length:6},(_,i)=>({x:p.x+Math.cos(a+i*TAU/6)*91,y:p.y+Math.sin(a+i*TAU/6)*91,r:46}));
 if(k==='halo'){w.arcs=Array.from({length:12},(_,i)=>i*TAU/12);w.rayLen=200;}
 if(k==='crosslight'){w.arcs=[0,TAU*.25,TAU*.50,TAU*.75];w.rayLen=260;}
 if(k==='needles'){w.arcs=[-.31,-.16,0,.16,.31];w.rayLen=278;}
 if(k==='cinders'){w.arcs=[-.90,-.58,-.29,0,.29,.58,.90];w.rayLen=155;}
 if(k==='crossfrost'){
  w.spots=[{x:p.x,y:p.y,r:52}];
  for(let i=0;i<4;i++){const q=i*TAU/4+a;w.spots.push({x:clamp(p.x+Math.cos(q)*97,23,WORLD.w-23),y:clamp(p.y+Math.sin(q)*97,23,WORLD.h-23),r:50});}
 }
 if(k==='choir'||k==='undertow'||k==='shatter'){w.arcs=k==='choir'?[-.60,-.30,0,.30,.60]:k==='undertow'?[-.92,-.46,0,.46,.92]:[-1.16,-.77,-.39,0,.39,.77,1.16];w.rayLen=k==='choir'?175:154;}
 e.warn=w;e.cd=(e.k==='glacier'?2.49:2.58)-(fa?.40:0);
 return true;
}
function variantFire(g,e,w){
 if(w.spots){
  for(const q of w.spots){const t=w.k==='storm'?(q.delay||.07):w.k==='thorns'?.30:.17;g.hazards.push({...q,t,max:t,d:e.d+(e.boss||e.elite?5:0),element:e.element});}
  if(e.k==='leviathan'){for(const q of [-.31,.31])foeShot(g,e,w.a+q,190);}
  if(e.k==='glacier'){e.recover=.40;}
  return true;
 }
 if(w.arcs){
  for(const q of w.arcs)foeShot(g,e,w.a+q,w.k==='undertow'?186-Math.abs(q)*42:w.k==='shatter'?216+Math.abs(q)*35:219);
  if(w.k==='halo')for(const q of w.arcs)foeShot(g,e,w.a+q+TAU/24,145);
  if(w.k==='shatter'&&e.fury)for(const q of [-1.7,1.7])foeShot(g,e,w.a+q,180);
  return true;
 }
 return false;
}
// Regional moves never run for the fifteen-minute field or the original forest.
function regionalFoe(g,e,p,dt,d,beast){
 if(e.campaignDash&&!(e.dash>0))e.campaignDash=null;
 if(e.campaignDash){
  const q=e.campaignDash,move=Math.min(dt,q.left)*q.speed;q.left-=dt;e.dash=Math.max(.001,q.left);
  e.x=clamp(e.x+Math.cos(q.a)*move,24,WORLD.w-24);e.y=clamp(e.y+Math.sin(q.a)*move,24,WORLD.h-24);
  if(g.arena)limitArena(g,e,e.r);
  if(!q.hit&&dist(e,p)<e.r+p.r+4){q.hit=true;incoming(g,e.d+(e.boss?8:4),e.element);}
  if(q.left<=0){e.campaignDash=null;e.dash=0;e.recover=q.recover;}
  return;
 }
 if(e.warn){
  const w=e.warn;w.t-=dt;if(w.t>0)return;
  e.warn=null;
  const elem=e.element||'neutral',tone=elem==='neutral'?'#e6a39c':elementColor(elem);
  if(w.k==='summon'){
   const local=CAMPAIGN_BEASTS[g.story?.field]?.mobs??[];
   for(const [i,at] of w.portals.entries()){
    if(g.entities.length>=60)break;
    const b=local[(e.id+i)%local.length];if(!b)break;
    const add=spawn(g,null,b.base,at);if(g.arena)limitArena(g,add,b.r);
    Object.assign(add,{campaignKind:b.id,hp:b.hp,max:b.hp,d:Math.ceil(b.d*.83),v:b.v,r:b.r,
      element:b.element,weak:b.weak,resist:b.resist,hue:b.hue,summoned:e.id,recover:.85,cd:1.38+i*.30});
    fx(g,'ring',add.x,add.y,add.r*2,tone,.81);
   }
   if(w.portals.length)note(g,e.name+'が眷属を呼んだ');
  }else if(w.k==='rush'){
   e.campaignDash={a:w.a,left:w.len/w.speed,speed:w.speed,recover:w.recover};
   e.dash=e.campaignDash.left;e.da=w.a;
  }else if(w.arcs){
   for(const [i,q] of w.arcs.entries())shot(g,e.x,e.y,w.a+q,w.speed*(i%2===0?1:.9),w.range,e.d*w.damage,tone,{foe:true,element:elem,r:e.boss?7:5});
   e.recover=e.boss?.28:.18;
  }else if(w.spots){
   for(const s of w.spots){const t=s.delay;g.hazards.push({...s,t,max:t,d:e.d*w.damage,element:elem});}
   e.recover=e.boss?.38:.31;
  }else if(w.lanes||w.donut){
   if(campaignAreaHits(p,w))incoming(g,e.d*w.damage,elem);
   fx(g,'campaign-cut',w.donut?.x??e.x,w.donut?.y??e.y,w.donut?.r??0,tone,.29,{lanes:w.lanes,donut:w.donut});
   e.recover=e.boss?.47:.32;
  }
  return;
 }
 if(e.cd<=0){
  const isLord=e.boss&&e.campaignKind===CAMPAIGN_BEASTS[g.story?.field]?.boss?.id;
  if(isLord&&!e.campaignCalled&&e.hp/e.max<.55){
   // A regional lord calls nearby inhabitants once; they yield no loot.
   const w=summoning(g,e,2);e.campaignCalled=true;
   if(w.portals.length){e.warn=w;e.cd=1.6;return;}
  }
  const w=campaignWindup(e,p,g.arena,WORLD);
  if(w){
   if(e.storyEase){
    w.t+=.16;w.max=w.t;w.cd+=.26;
    if(w.spots)for(const spot of w.spots)spot.delay+=.15;
   }
   e.warn=w;e.cd=w.cd;e.campaignCycle=(e.campaignCycle||0)+1;return;
  }
 }
 const keep=beast.keep;
 const move=keep&&d<keep?d<keep-35?-.32:0:d>e.r+p.r+3?1:0,v=e.v*(e.slow?.43:1)*move;
 e.x=clamp(e.x+Math.cos(e.a)*v*dt,19,WORLD.w-19);e.y=clamp(e.y+Math.sin(e.a)*v*dt,19,WORLD.h-19);
 if(d<e.r+p.r+2){
  const core=e.campaignKind==='bellsoul',janus=e.campaignKind==='goldenjanus';
  if((core||janus)&&!e.storyHard){
   // Body contact stays dangerous, but cannot tick at the global damage
   // gap. Deliberate attacks elsewhere in this routine don't use this guard.
   if(g.sim>=(e.bossContactAt||0)&&p.iv<=0){
    e.bossContactAt=g.sim+(core?.94:.78);incoming(g,e.d*(core?.72:.85),e.element);
   }
  }else incoming(g,e.d,e.element);
 }
}
function foe(g,e,dt){const p=g.p;e.age+=dt;e.cd-=dt;e.flash=Math.max(0,e.flash-dt);e.slow=Math.max(0,e.slow-dt);e.recover=Math.max(0,(e.recover||0)-dt);e.blockFlash=Math.max(0,(e.blockFlash||0)-dt);e.a=Math.atan2(p.y-e.y,p.x-e.x);const d=dist(e,p);
 if(e.recover>0)return;
 const regional=(g.storyHooks||e.plusMob)&&CAMPAIGN_BEAST_BY_ID[e.campaignKind];
 if(regional){regionalFoe(g,e,p,dt,d,regional);return;}
 if(e.elite&&eliteTactics(g,e,dt,d))return;
 if(e.warn){const w=e.warn;w.t-=dt;if(w.t<=0){if(w.k==='summon'){callAdds(g,e,w,BOSS_ADDS[e.k]);e.warn=null;return;}if(variantFire(g,e,w)){e.warn=null;return;}if(w.k==='rush'){e.dash=e.boss?.56:.45;e.da=w.a;}if(w.k==='burst'){const rays=e.fury?14:12;for(let i=0;i<rays;i++)foeShot(g,e,w.a+i*TAU/rays,172+e.phase*18+(e.fury?10:0));}if(w.k==='ring'){g.hazards.push({x:w.x,y:w.y,r:99+12*e.phase,t:.65,max:.65,d:e.d+6,element:e.element});for(let i=-1;i<2;i++)foeShot(g,e,w.a+i*.22,236);}if(w.k==='spit')foeShot(g,e,w.a,181);e.warn=null;}return;}
 if(e.dash>0){e.dash-=dt;const speed=e.fury?444:e.boss||e.k==='elite'?401:e.k==='ram'?332:280;e.x=clamp(e.x+Math.cos(e.da)*speed*dt,24,WORLD.w-24);e.y=clamp(e.y+Math.sin(e.da)*speed*dt,24,WORLD.h-24);if(dist(e,p)<e.r+p.r+4)incoming(g,e.d+13,e.element);if(e.dash<=0&&(e.boss||e.k==='bogcrab'))e.recover=e.boss?.59:.45;return;}
 if(e.boss&&e.cd<=0&&e.hp>0&&e.hp/e.max<=[.76,.43,.18][e.addPhase||0]&&(e.phase>0||(e.addPhase||0)<2)){
  e.addPhase=(e.addPhase||0)+1;e.warn=summoning(g,e,2+e.phase+(e.fury?1:0));e.cd=1.48;return;
 }
 if(e.boss&&e.cd<=0){e.cycle=(e.cycle||0)+1;if(e.boss&&variantWarn(g,e,p))return;const k=d>230&&e.cycle%2?'rush':e.phase===0?['rush','burst','rush','ring'][e.cycle%4]:e.phase===1?['ring','burst','rush'][e.cycle%3]:['rush','ring','burst'][e.cycle%3];e.warn={k,a:e.a,x:p.x,y:p.y,t:.74,max:.74};e.cd=2.39-e.phase*.19-(e.fury?.30:0);return;}
 if(e.cd<=0&&d<340){
  const a=e.a,t=e.k==='embercap'?.65:.58;
  if(e.k==='embercap'||e.k==='stormroot'){
   const spots=[{x:p.x,y:p.y,r:e.k==='embercap'?63:48}];
   if(e.k==='stormroot')spots.push({x:p.x+Math.cos(a)*72,y:p.y+Math.sin(a)*72,r:46,delay:.30});
   e.warn={k:e.k==='stormroot'?'storm':'ember',t,max:t,a,spots};e.cd=3.8;return;
  }
  if(e.k==='rimebat'){e.warn={k:'icefan',a,arcs:[-.29,0,.29],rayLen:185,t,max:t};e.cd=3.2;return;}
  if(e.k==='bogcrab'&&d<215){e.warn={k:'rush',a,len:126,t,max:t};e.cd=3.4;return;}
 }
 if((e.k==='ram'||e.k==='guard')&&e.cd<=0&&d<(e.k==='ram'?275:112)){e.warn={k:'rush',a:e.a,x:p.x,y:p.y,t:.80,max:.80};e.cd=e.k==='ram'?3.4:3.0;return;}
 if(e.k==='spitter'&&e.cd<=0&&d<342){e.warn={k:'spit',a:e.a,t:.49,max:.49};e.cd=3.25;return;}
 let go=d>e.r+p.r+3?1:0;if(e.k==='leviathan'&&d<200)go=d<142?-.45:.17;if((e.k==='spitter'||e.k==='rimebat')&&d<245)go=d<155?-.45:0;if(e.k==='pack'&&e.group){const leader=g.entities.find(a=>a.id===e.group&&!a.dead);if(leader&&leader!==e&&d>110){const flank=(e.id%2?1:-1),a=Math.atan2(p.y-leader.y,p.x-leader.x),x=leader.x-Math.cos(a)*20+Math.sin(a)*flank*55,y=leader.y-Math.sin(a)*20-Math.cos(a)*flank*55;e.a=Math.atan2(y-e.y,x-e.x);go=Math.hypot(y-e.y,x-e.x)>14?1.09:.64;}}
 const v=e.v*(e.slow?.43:1)*go;e.x=clamp(e.x+Math.cos(e.a)*v*dt,19,WORLD.w-19);e.y=clamp(e.y+Math.sin(e.a)*v*dt,19,WORLD.h-19);if(d<e.r+p.r+2)incoming(g,e.d,e.element);}
// Reject diagonal misses cheaply before doing exact collision math. Keep
// pair order and the original displacement for deterministic replay.
export function separateCrowd(entities){
 for(let i=0;i<entities.length;i++){
  const a=entities[i];if(a.dead)continue;
  for(let j=i+1;j<entities.length;j++){
   const b=entities[j];if(b.dead)continue;
   const dx=b.x-a.x,dy=b.y-a.y,r=a.r+b.r-3;
   if(Math.abs(dx)>r||Math.abs(dy)>r||dx*dx+dy*dy>r*r+1e-8)continue;
   const d=Math.hypot(dx,dy);
   if(d>0&&d<r){
    const w=(r-d)*.14/d;
    if(!a.boss){a.x-=dx*w;a.y-=dy*w;}
    if(!b.boss){b.x+=dx*w;b.y+=dy*w;}
   }
  }
 }
}
export function step(g,dt,u={}){if(g.state!=='play'||g.pending.length)return;const p=g.p;g.sim+=dt;
 if(!g.storyHooks&&!g.entities.some(e=>e.boss&&!e.dead))g.t=Math.min(bellTimes(g).at(-1),g.t+dt*g.pace);g.levelCue=Math.max(0,g.levelCue-dt);g.waveCue=Math.max(0,g.waveCue-dt);
 if(!g.storyHooks){encounter(g);director(g);}
 if(!p.survivor&&autoRun(g)&&g.phase===1&&!g.arena&&!p.midArt&&g.t>=(g.loop?.mode==='short'?205:420)){p.midArt=true;if(learnedArts(g).length<phaseLimit(g))g.pending.push({kind:'skill'});}
 if(g.pending.length)return;
 for(const k of ['cd','roll','rollCd','iv','shield','swing','shift','relicCD','thornCD','brace','raceCd','raceSurge','levelStride','jobCd','silkCD','shutterReady','thimbleCD','bloomCD'])p[k]=Math.max(0,(p[k]||0)-dt);
 const haste=hasPassive(p,'still')&&!u.x&&!u.y&&!p.roll?1.25+.05*P.skillRank(p,'still'):1;
 if(autoRun(g)){for(const k of Object.keys(p.artCds))p.artCds[k]=Math.max(0,p.artCds[k]-dt*haste);}
 else p.skillCd=p.skillCd.map(x=>Math.max(0,x-dt*haste));
 p.face=u.a??p.face;
 let x=u.x||0,y=u.y||0,m=Math.hypot(x,y);if(m){x/=m;y/=m;}
 updateAncestry(g,dt,!!(m||p.roll||u.roll&&p.rollCd<=0));
 if(!p.survivor&&u.roll&&p.rollCd<=0){if(autoRun(g)){p.rollFrom={x:p.x,y:p.y,left:1.48};if(p.form==='veil')p.formMirror={x:p.x,y:p.y,left:2.8};}if(relic(p,'shutter'))p.shutterReady=1.23;if(relic(p,'bellDust')){g.traps.push({x:p.x,y:p.y,r:73,t:.67,d:(12+p.lv*1.55)*P.relicPower(p,'bellDust')});fx(g,'ring',p.x,p.y,73,'#c7b0cf',.67);}p.rx=m?x:Math.cos(p.face);p.ry=m?y:Math.sin(p.face);p.roll=.235;p.rollCd=(hasPassive(p,'finesse')?.83-.035*P.skillRank(p,'finesse'):1.18)*(p.race==='kobold'?.75:1);p.iv=.37;p.shift=.78;if(p.race==='owl')p.raceSurge=1.35;if(p.job==='root'){g.traps.push({x:p.x+p.rx*108,y:p.y+p.ry*108,r:82,t:.33,d:dmg(p)*.56});fx(g,'ring',p.x+p.rx*108,p.y+p.ry*108,82,'#a9c19c',.35);}fx(g,'ring',p.x,p.y,36,'#deafb1');}
 const v=p.survivor?198*V.growth(p)*(V.RACE[p.race].move??1)*(1+V.bonus(p,'stride')):p.roll?505:(p.levelStride>0?1.20:1)*(relic(p,'swiftroot')&&p.hp<=maxHP(p)*.5?1.12+.03*P.relicRank(p,'swiftroot'):1)*(157+Math.min(66,effective(p,1)*2.2))*(hasPassive(p,'finesse')?1.11+.02*P.skillRank(p,'finesse'):1)*(p.swing?(p.race==='elf'&&WEAPONS[weapon(p).k][1]?1:['twins','gloves'].includes(weaponModel(weapon(p)))?.95:.83):1)*(p.raceSurge>0?(p.race==='human'?1.25:p.race==='owl'?1.16:1):1);
 p.x=clamp(p.x+(p.roll?p.rx:x)*v*dt,21,WORLD.w-21);p.y=clamp(p.y+(p.roll?p.ry:y)*v*dt,21,WORLD.h-21);limitArena(g,p,p.r);g.storyHooks?.bound(g);p.walk=m||p.roll?p.walk+dt*(p.roll?17:11):0;
 updateWeaponMotion(g,dt);
 if(g.state!=='play'||g.pending.length)return;
 if(p.echoStrike){const q=p.echoStrike;q.t-=dt;if(q.t<=0){p.echoStrike=null;if(q.equip===p.equip&&q.k===weapon(p).k&&attack(g,q.a,true))note(g,'武器技 · 双響');}}
 const target=u.touchTarget&&!u.touchTarget.dead?u.touchTarget:null,body=target?bodyAim(target):null;
 const floorAim=target?Math.atan2(target.y-p.y,target.x-p.x):p.face;
 const projectileA=body?Math.atan2(body.y-p.y,body.x-p.x):(u.projectileA??floorAim);
 const spellAim=i=>['fan','orb','surge','snare'].includes(p.slots[i])?projectileA:floorAim;
 if(p.survivor)autoWeapons(g,dt);
 else if(u.fire&&attack(g,WEAPONS[weapon(p).k][1]&&weaponModel(weapon(p))!=='sentinel'?projectileA:(u.meleeA??floorAim)))jobFollowup(g,projectileA);
 if(autoRun(g)){
  p.stillFor=m||p.roll?0:(p.stillFor||0)+dt;p.autoGap=Math.max(0,(p.autoGap||0)-dt);
  for(const k of ['rollFrom','formMirror'])if(p[k]&&(p[k].left-=dt)<=0)p[k]=null;
  tryAutoSkill(g);tickArts(g,dt);
 }else{
  if(u.q&&skill(g,0,spellAim(0),projectileA))skillFollowup(g,p.slots[0]);
  if(u.e&&skill(g,1,spellAim(1),projectileA))skillFollowup(g,p.slots[1]);
 }
 const innate=p.survivor?false:autoRun(g)?autoAncestry(g):u.race&&ancestral(g,p.race==='kobold'&&m?Math.atan2(y,x):floorAim,projectileA);
 if(innate){g.skillSound=['orc','kobold'].includes(p.race)?'spear':['human','stone','owl'].includes(p.race)?'ward':'spell';if(relic(p,'kincoin'))p.rollCd=0;}
 limitArena(g,p,p.r);g.storyHooks?.bound(g);
 if(g.state!=='play'||g.pending.length)return;
 if(relic(p,'wisp')&&p.relicCD<=0){const target=g.entities.filter(e=>!e.dead&&dist(p,e)<278).sort((a,b)=>dist(p,a)-dist(p,b))[0];if(target){p.relicCD=2.7;const aim=bodyAim(target);shot(g,p.x,p.y,Math.atan2(aim.y-p.y,aim.x-p.x),355,315,(12+p.lv*1.7)*P.relicPower(p,'wisp'),elementColor('fire'),{element:'fire',r:7});}}
 if(relic(p,'thorn')){p.orbitClock=(p.orbitClock+dt*3.1)%TAU;if(p.thornCD<=0){p.thornCD=.17;for(const a of [p.orbitClock,p.orbitClock+Math.PI]){const x=p.x+Math.cos(a)*65,y=p.y+Math.sin(a)*65;for(const e of g.entities)if(!e.dead&&dist(e,{x,y})<e.r+9)hit(g,e,(7+p.lv*.65)*P.relicPower(p,'thorn'),6,x,y);}}}
 if(relic(p,'frostBell')){
  p.frostBellCd=Math.max(0,(p.frostBellCd||0)-dt);
  if(!p.frostBellCd&&g.entities.some(e=>!e.dead&&dist(p,e)<143+e.r)){
   p.frostBellCd=5.4;aoe(g,p.x,p.y,143,(12+p.lv*2.1)*P.relicPower(p,'frostBell'),10,1.65,'ice');
   fx(g,'ring',p.x,p.y,143,'#b2dcec',.52);
  }
 }
 for(const t of g.traps){t.t-=dt;if(t.t<=0){aoe(g,t.x,t.y,t.r,t.d,t.spore?8:18,t.slow??4,t.element);fx(g,'ring',t.x,t.y,t.r,t.spore?'#c6a9d4':'#a4e1b5',.42);}}
 g.traps=g.traps.filter(t=>t.t>0);
 if(!g.storyHooks&&(g.spawnIn-=dt)<=0){
  if(g.entities.some(e=>e.boss&&!e.dead))g.spawnIn=4.1;
  else{const wave=waveProfile(p.survivor&&g.loop.mode==='short'?g.t*2.28:g.t);
   if(p.survivor){
    const f=g.t/bellTimes(g).at(-1),pressure=V.wavePressure(f,g.loop.plus);
    wave.count+=pressure.count;wave.cap=Math.min(68,wave.cap+pressure.cap);wave.period*=pressure.period;
    if(g.kills<2&&g.t<26){wave.count=1;wave.period=Math.max(wave.period,2.9);wave.cap=5;}
   }let active=0;for(const e of g.entities)if(!e.dead)active++;
   for(let i=0;i<Math.min(wave.count,wave.cap-active);i++)spawn(g);
   g.spawnIn=wave.period;
  }
 }
 tickSentry(g,dt);
 for(const e of g.entities)if(!e.dead){if(!g.storyHooks||g.storyHooks.engage(g,e,dt))foe(g,e,dt);if(g.arena&&(!g.storyHooks||e.boss||e.summoned))limitArena(g,e,e.r);}
 if(g.state!=='play')return;
 separateCrowd(g.entities);
 if(g.storyHooks)for(const e of g.entities)if(!e.dead)g.storyHooks.boundFoe(g,e);
 for(const s of [...g.shots]){
  if(s.dead)continue;
  let returnGap=Infinity;
  if(s.recall===2){returnGap=dist(s,p);if(returnGap<=17){s.dead=true;continue;}s.a=Math.atan2(p.y-s.y,p.x-s.x);}
  const ll=Math.min(s.left,s.v*dt,Math.max(0,returnGap-15)),x=s.x,y=s.y,dx=Math.cos(s.a)*ll,dy=Math.sin(s.a)*ll;
  const x1=x+dx,y1=y+dy;s.left-=ll;
  if(s.foe){
   if(ellipseEntry(x,y,dx,dy,p.x,p.y,s.r+p.r,s.r+p.r)<=1){incoming(g,s.d,s.element);s.dead=true;}
  }else{
   while(!s.dead&&(!s.recall||s.pierce>=0)){
    let target=null,entry=Infinity;
    for(const e of g.entities){if(e.dead||s.hit.includes(e.id)||(g.storyHooks&&!g.storyHooks.canHit(g,e)))continue;const t=projectileEntry(s,e,x1,y1);if(t<entry){entry=t;target=e;}}
    if(g.storyHooks&&s.main&&g.storyHooks.projectile(g,s,x1,y1,entry)){s.dead=true;break;}
    if(!target)break;
    const ix=x+dx*entry,iy=y+dy*entry,ox=target.x,oy=target.y;
    if(s.volley?.has(target.id)){s.dead=true;break;}
    if(s.main&&s.hit.length===0&&(!s.volley||s.volley.size===0))landed(g,ox,oy);
    s.volley?.add(target.id);
    const execute=!!s.execute&&!s.hit.length&&!target.elite&&!target.boss&&rng(g)<s.execute;s.execute=0;
    g.attackVoice=s.model;
    fx(g,'weapon-hit',ix,iy,0,s.c,.20,{a:s.a,z:s.z,heavy:s.heavy||!!s.splash});
    if(s.element==='ice')target.slow=Math.max(target.slow||0,.85);
    if(s.splash){
     if(s.slow){target.slow=Math.max(target.slow,s.slow);for(const e of g.entities)if(e!==target&&!e.dead&&dist(e,{x:ox,y:oy})<s.splash+e.r)e.slow=Math.max(e.slow,s.slow);}
     // Primary gets the full hit. Neighbors receive only the spillover.
     hit(g,target,s.d,15,ix,iy,s.element,execute);
     for(const e of g.entities)if(e!==target&&!e.dead&&dist(e,{x:ox,y:oy})<s.splash+e.r)hit(g,e,s.d*(s.splashFactor??1),15,ox,oy,s.element);
     fx(g,'ring',ox,oy,s.splash,s.c);s.dead=true;
    }else{
     hit(g,target,s.d,s.heavy?44:9,ix,iy,s.element,execute);s.hit.push(target.id);
     if(s.pierce--<=0&&!s.recall)s.dead=true;
    }
    g.attackVoice=null;
    if(g.state!=='play'||g.pending.length||s.dead)break;
   }
   if(s.left<=0&&!s.dead&&s.splash){aoe(g,x1,y1,s.splash,s.d*.8*(s.splashFactor??1),15,s.slow||0,s.element);fx(g,'ring',x1,y1,s.splash,s.c);}
  }
  s.x=x1;s.y=y1;
  if(s.recall===2&&dist(s,p)<=15.001)s.dead=true;
  if(s.left<=1e-8){
   if(s.recall===1){s.recall=2;s.left=520;s.v=496;s.d*=.70;s.hit=[];s.pierce=2;s.main=false;s.execute=0;}
   else s.dead=true;
  }
 }
 for(const h of g.hazards){h.t-=dt;if(h.t<=0){if(dist(h,p)<h.r)incoming(g,h.d,h.element);fx(g,'ring',h.x,h.y,h.r,h.element&&h.element!=='neutral'?elementColor(h.element):'#e85858');}}
 for(const f of g.fx)f.life-=dt;for(const n of g.feed)n.life-=dt;
 if(!p.survivor)ancestryRecovery(g);g.entities=g.entities.filter(e=>!e.dead);g.shots=g.shots.filter(s=>!s.dead);g.hazards=g.hazards.filter(h=>h.t>0);g.fx=g.fx.filter(f=>f.life>0).slice(-180);g.feed=g.feed.filter(f=>f.life>0);
}
export function record(g,at=Date.now()){const p=g.p;return {id:g.seed+'-'+at,at,...(g.loop?{plus:g.loop.plus,mode:P.modeId(g.loop.mode)}:{}),race:p.race,job:p.job,lv:p.lv,kills:g.kills,seconds:g.sim,stats:p.stats.slice(),item:copy(weapon(p)),slots:(p.artsKnown??p.slots).slice(),...(p.form?{form:p.form}:{}),relics:p.relics.slice(),seed:g.seed};}

export const SURVIVOR_WEAPONS=Object.keys(WEAPONS);
export const SURVIVOR_SKILLS=Object.keys(SKILLS).filter(k=>!SKILLS[k][1]&&!['afterGuard'].includes(k));
export const survivorXP=n=>Math.round(19+n*10+n*n*.30);
export function survivorRun(race,seed,mode='standard',plus=0){
 if(!Object.hasOwn(V.RACE,race))throw new Error('Unknown character');
 const g=newRun(race,V.RACE[race].w,seed,1,{mode,plus,base:{},skillTraining:{},skill:{},relic:{}}),p=g.p;
 p.survivor={w:{[p.bag[0].k]:1},s:{},relics:{},kills:0,hpMax:0};p.artsKnown=[];p.known=[];p.slots=[null,null,null];p.stats=[5,5,5,5];p.artCds={};p.gold=0;p.survivor.hpMax=p.hp=maxHP(p);
 g.merchants=[];g.packAt=34;g.spawnIn=.38;
 // Fewer but more valuable landmarks. Keep the nearest southern and northern chests.
 g.boxes=g.boxes.filter((_,i)=>![3,5,7,9,11,13,16].includes(i));return g;
}
function addSurvivorXP(g,n){
 const p=g.p;
 p.xp+=n*(g.loop.mode==='short'?1.77:.94)*P.modifiers(g.loop.plus).xp*(1+V.bonus(p,'tithe'))*(V.RACE[p.race].xp??1);
 while(p.xp>=survivorXP(p.lv)){
  p.xp-=survivorXP(p.lv);const prev=maxHP(p);p.lv++;
  p.survivor.hpMax=maxHP(p);p.hp=Math.min(p.survivor.hpMax,p.hp+(p.survivor.hpMax-prev));
  g.pending.push({kind:'draft',lv:p.lv});g.levelCue=2.4;
  fx(g,'ring',p.x,p.y,78,'#f7dea1',.57);
 }
}
export function draft(g){
 const q=g.pending[0];
 if(q?.kind!=='draft')return [];
 return q.cards??=V.chooseOffers(g.p,SURVIVOR_WEAPONS,SURVIVOR_SKILLS,()=>rng(g));
}
export function takeDraft(g,index){
 const o=draft(g)[index];if(!o||!Number.isInteger(index))return false;
 g.pending.shift();applyDraft(g,o);return true;
}
function applyDraft(g,o){
 const p=g.p,s=p.survivor;
 if(o.type==='w'){
  if(!s.w[o.id])p.bag.push({k:o.id,t:1,rarity:0,autoCd:0,autoCombo:0});
  s.w[o.id]=o.rank;
 }else if(o.type==='s'){
  s.s[o.id]=o.rank;if(o.rank===1){p.artsKnown.push(o.id);p.artCds[o.id]=0;}
 }else if(o.type==='r'){
  const hp=maxHP(p);s.relics[o.id]=o.rank;
  s.hpMax=maxHP(p);p.hp=Math.min(s.hpMax,p.hp+s.hpMax-hp);
 }else p.gold+=5;
 return true;
}
function survivorTreasure(g,o,boss){
 const p=g.p;
 if(boss){p.gold+=11+g.phase*4;return true;}
 const reward=V.treasure(p,o.rare,()=>rng(g));p.gold+=reward.coins;
 const labels=[];
 for(const a of reward.upgrades){
  applyDraft(g,a);
  labels.push((a.type==='w'?WEAPONS[a.id]:a.type==='s'?SKILLS[a.id]:V.RELIC[a.id])[0]+' Lv '+a.rank);
 }
 g.treasureCue={rare:!!o.rare,labels,coins:reward.coins};
 const col=o.rare?'#c6b4ff':'#f7d58a';
 fx(g,'art-burst',o.x,o.y,o.rare?123:80,col,.78,{shape:'gate'});
 fx(g,'text',o.x,o.y-33,0,col,1,{n:'✦ +'+reward.coins});
 return true;
}
function autoWeapons(g,dt){
 const p=g.p,face=p.face,oldCd=p.cd,oldCombo=p.combo;
 const melees=p.bag.filter(it=>WEAPONS[it.k][1]===0);
 if(melees.length){
  const desired=V.meleeDirection(p,g.entities,itemReach(p,melees[0])+35,face,0,1);
  p.survivor.meleeLead=desired;
 }
 let sector=-1;
 for(let i=0;i<p.bag.length;i++){
  if(g.state!=='play'||g.pending.length)break;
  const it=p.bag[i],w=WEAPONS[it.k],model=weaponModel(it),range=itemReach(p,it);
  if(!w[1])sector++;
  it.autoCd=Math.max(0,(it.autoCd||0)-dt);if(it.autoCd>0)continue;
  // Nearby moving threats are prioritized. Empty swings are still visible.
  let best=null,d2=(range+(w[1]?63:30))**2;
  for(const e of g.entities){
   if(e.dead)continue;const d=(e.x-p.x)**2+(e.y-p.y)**2;
   if(d<d2){d2=d;best=e;}
  }
  const t=best&&w[1]&&model!=='sentinel'?bodyAim(best):best;
  p.equip=i;p.cd=0;p.combo=it.autoCombo||0;
  // Arrows and spells continue to fire in empty space. Avoid a constant soundtrack of dry swings.
  p.autoQuiet=!t;
  const aim=w[1]?(t?heading(p,t):face):V.meleeDirection(p,g.entities,range+34,p.survivor.meleeLead??face,sector,melees.length);
  if(attack(g,aim)){it.autoCd=p.cd;it.autoCombo=p.combo;}
  p.autoQuiet=false;
 }
 p.equip=0;p.cd=oldCd;p.combo=oldCombo;p.face=face;
}
