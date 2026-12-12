// Permanent region IDs are save keys. Keep the original forest coordinates and route intact.
export const CAMPAIGN_FIELDS=[
 {id:'forest',name:'宵鐘の森',element:'neutral',levelMin:1,levelMax:11,subtitle:'灯火のキャンプから東の古根を越える。',stageHint:'木と石を集めて装備を作り、古根の門番を倒す。',camp:'灯火のキャンプ'},
 {id:'plains',name:'風渡りの草原',element:'neutral',levelMin:11,levelMax:17,subtitle:'風の通り道と、駆け回る草原の群れ。',stageHint:'一方向に駆ける敵の攻撃を横に避ける。黄色の風の印にも注意。',camp:'風除けの宿営地',primary:'sunfiber',secondary:'amber',gather:'grass',zone:['穂波の小路','風鳴りの原','草原の関','黄金の丘'],trial:'風車の見張り',gate:['長角の先導者','stag'],boss:['疾風の角王','kiln'],hazards:[[1340,1320,58],[2930,1530,61]],hazardName:'突風'},
 {id:'cave',name:'水鏡の洞窟',element:'water',levelMin:17,levelMax:24,subtitle:'潮の溜まり場を渡る、青い結晶の洞窟。',stageHint:'青い溜まり場は水が噴き上がる。泡の輪から外へ。',camp:'洞口の灯り',primary:'azureore',secondary:'pearl',gather:'ore',zone:['水滴の回廊','鏡淵','青潮の関','水晶湖'],trial:'水晶井戸の番',gate:['鏡淵の堅殻','leviathan'],boss:['水晶湖の潮竜','leviathan'],hazards:[[1240,1540,74],[1840,1380,73],[3150,1525,85]],hazardName:'湧水'},
 {id:'graveyard',name:'忘鐘の墓地',element:'curse',levelMin:24,levelMax:30,subtitle:'墓標の間を巡る亡霊と、呪いを放つ燭台。',stageHint:'呪いの燭台から離れ、墓標の間の巡回を一体ずつ引き寄せる。',camp:'墓守の詰所',primary:'graveglass',secondary:'soulshard',gather:'stone',zone:['納骨路','弔いの庭','哭鐘の関','無銘の霊廟'],trial:'無名墓への献灯',gate:['鎖棺の葬騎士','king'],boss:['忘鐘の葬司','thorn'],hazards:[[1490,1430,63],[2440,1170,68],[3110,1450,83]],hazardName:'呪いの燭台'},
 {id:'mountain',name:'雷鳴の山岳',element:'thunder',levelMin:30,levelMax:37,subtitle:'落雷の稜線と、職業を授ける古い神殿。',stageHint:'雷を呼ぶ岩場を避ける。中腹の神殿はLv30で転職できる。',camp:'雷除けの野営地',primary:'stormore',secondary:'fulgurite',gather:'ore',zone:['石段','祈りの稜線','轟雷の関','雷雲の頂'],trial:'雷石の道標',gate:['峡路の雷甲獣','witch'],boss:['雷雲の翔王','witch'],hazards:[[1020,1410,52],[2000,1290,60],[2960,1450,63]],hazardName:'落雷'},
 {id:'snow',name:'白凪の雪原',element:'ice',levelMin:37,levelMax:44,subtitle:'吹きだまりと氷霧を抜け、白い静寂の底へ。',stageHint:'足元に霜の輪が出たら回避。凍った地面を長く踏まない。',camp:'炉火の山小屋',primary:'frostquartz',secondary:'icecore',gather:'ore',zone:['霜の小道','凍湖','雪嶺の関','白霧の窪地'],trial:'白霧の中の足跡',gate:['氷湖の双牙','glacier'],boss:['白凪の霜王','glacier'],hazards:[[1090,1330,74],[1770,1580,87],[3080,1500,91]],hazardName:'凍てつく霧'},
 {id:'volcano',name:'赫脈の火山',element:'fire',levelMin:44,levelMax:51,subtitle:'流れる溶岩と火口の熱波。止まるほど危険。',stageHint:'噴火口が赤く灯ったら印の外へ。熱波が重なる場所を避ける。',camp:'灰降りの前哨地',primary:'cinderore',secondary:'magmaheart',gather:'ore',zone:['黒砂の坂','熔炉の道','灼岩の関','赫脈の火口'],trial:'熔炉の中の赤光',gate:['熔岩背の巨甲','kiln'],boss:['赫脈の火王','kiln'],hazards:[[1220,1450,77],[2010,1310,76],[3020,1430,95],[3230,1610,76]],hazardName:'火口噴出'},
 {id:'temple',name:'白日の聖廟',element:'holy',levelMin:51,levelMax:59,subtitle:'聖光の回廊を抜け、深淵へ通じる封印へ。',stageHint:'聖光の予告が広がる。二つの光輪の間の隙間を使う。',camp:'石柱の待所',primary:'relicbronze',secondary:'sunstone',gather:'ore',zone:['石柱の廊下','白盤の庭','日輪の関','無影の祭壇'],trial:'封じられた日輪',gate:['白廟の光翼','aureole'],boss:['白日の祭司長','eclipse'],hazards:[[1200,1430,73],[1860,1390,81],[3060,1480,92]],hazardName:'聖光の輪'},
 {id:'abyss',name:'深淵',element:'curse',levelMin:59,levelMax:64,subtitle:'すべての鐘が途絶えた場所。最深部で最後の敵が待つ。',stageHint:'砕けた光と呪いが交互に来る。予告を見て回避を使い分ける。',camp:'最後の灯',primary:'voidglass',secondary:'abysscore',gather:'ore',zone:['空蝉の段','裂け目','深淵の道','鐘のない座'],trial:'虚ろな星痕',boss:['深淵の鐘喰い','king'],hazards:[[1280,1490,85],[2110,1430,87],[3070,1500,99]],hazardName:'虚無の脈動'}
];
export const REGIONS=Object.fromEntries(CAMPAIGN_FIELDS.map((f,index)=>[f.id,{...f,index,next:CAMPAIGN_FIELDS[index+1]?.id??null}]));
export const region=(id)=>REGIONS[id]??REGIONS.forest;

// Routes remain walkable in both directions. Their bends and optional shortcuts
// are static; the initial forest field remains untouched.
export const REGION_LAYOUTS={
 plains:{turns:[[800,1450],[1220,1310],[1730,1290],[2070,1490]],gate:[2470,1480],boss:[3370,1220],exit:[3740,1180]},
 cave:{turns:[[790,1510],[1250,1660],[1750,1810],[2160,1610]],gate:[2440,1580],boss:[3470,1750],exit:[3760,1730]},
 graveyard:{turns:[[790,1250],[1130,1130],[1690,1240],[2090,1150]],gate:[2470,1160],boss:[3370,1490],exit:[3740,1500]},
 mountain:{turns:[[790,1510],[1340,1435],[1730,1250],[2050,1030]],gate:[2470,1005],boss:[3440,1150],exit:[3750,1270]},
 snow:{turns:[[790,1650],[1100,1860],[1500,1850],[2070,1935]],gate:[2475,1930],boss:[3440,1650],exit:[3760,1720]},
 volcano:{turns:[[790,1570],[1250,1690],[1690,1490],[2080,1680]],gate:[2460,1700],boss:[3480,1440],exit:[3740,1585]},
 temple:{turns:[[800,1440],[1260,1410],[1720,1500],[2110,1370]],gate:[2440,1390],boss:[3470,1300],exit:[3750,1320]},
 abyss:{turns:[[770,1260],[1240,1210],[1680,1570],[2110,1600]],gate:[2470,1570],boss:[3390,1520]}
};
export const REGION_TASKS={
 plains:{title:'風車までの道案内',kind:'escort',position:[1440,1270],path:[[1630,1235],[1800,1310],[1960,1425]],ready:'草原の案内役と合流し、東の石標まで護衛する。'},
 cave:{title:'洞窟の避難所',kind:'survey',ready:'二つの水門を開いて、地下に安全な休憩所を作る。',
  nodes:[['西の水門',1180,1690],['石室の水門',1780,1810]],shelter:[1910,1690],quench:[0,1]},
 graveyard:{title:'無名墓への献灯',kind:'survey',ready:'三つの墓標に灯を戻して、眠る記憶を慰める。',
  nodes:[['最初の墓灯',1050,1190],['名を失った墓灯',1640,1230],['弔いの墓灯',2080,1200]],quench:[0,1]},
 snow:{title:'白霧の中の足跡',kind:'survey',ready:'残された足跡をたどり、雪に埋もれた荷箱を見つける。',
  nodes:[['新しい足跡',1090,1820],['雪に埋もれた荷箱',1920,1880]],ordered:true,bonusPrimary:5},
 volcano:{title:'熔炉の圧力を逃がす',kind:'survey',ready:'二つの弁を操作し、道をふさぐ火口噴出を止める。',
  nodes:[['西の排熱弁',1330,1550],['奥の排熱弁',2990,1530]],quench:[0,1,2]},
 temple:{title:'封じられた日輪',kind:'survey',ready:'二つの反射鏡を合わせ、聖廟の封印の文を読む。',
  nodes:[['朝日の鏡',1410,1320],['夕日の鏡',2250,1450]],quench:[0,1],lore:'白日の祭司は呪いに弱い。光の輪が消えた直後を狙う。'},
 abyss:{title:'消えた鐘を聴く',kind:'survey',ready:'二つの残響を調べ、原核の最後の攻撃の手掛かりを読む。',
  nodes:[['静かな残響',1450,1440],['砕ける残響',3040,1480]],quench:[0,1],lore:'原核は衰えるほど鐘を強く打つ。光る輪が重なる場所から離れる。'}
};
