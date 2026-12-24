// initial bores: catalogue bore/bell sizes, plausible taper in between (mm -> m)
const mm=a=>a.map(x=>x*1e-3);
function bell(y,D){return {y:mm(y),lr:D.map(d=>Math.log(d*.5e-3))};}
const I={
 fluegel:{name:"Flügelhorn",key:"B♭",fund:46,valves:3,bore:.0114,lead:.14,cylA:.12,slide:0,bellL:.95,Leff:1.42,size:"high",angle:20,
  mp:{cup:.0165,cupL:.0165,cupK:1.3,throat:.0042,thL:.003,bbL:.05,back:.0085},
  bell:bell([0,8,25,60,120,220,380,620,950],[150,122,92,66,49,37,27,18.5,11.4]),lip:{im:.0008,Q:10,W:.009,h:.07},lo:54,hi:82},
 trompete:{name:"Rotary trumpet",key:"B♭",fund:46,valves:3,bore:.0112,lead:.24,cylA:.30,slide:0,bellL:.70,Leff:1.42,size:"high",angle:12,
  mp:{cup:.0168,cupL:.0105,cupK:2.2,throat:.0038,thL:.004,bbL:.06,back:.0086},
  bell:bell([0,8,25,60,120,220,340,500,700],[135,104,73,48,33,23,17,12.6,11.2]),lip:{im:.0008,Q:10,W:.009,h:.07},lo:54,hi:82},
 tenorhorn:{name:"Tenorhorn",key:"B♭",fund:34,valves:3,bore:.0130,lead:.25,cylA:.25,slide:0,bellL:2.0,Leff:2.85,size:"mid",angle:65,
  mp:{cup:.0245,cupL:.027,cupK:1.6,throat:.0062,thL:.005,bbL:.055,back:.0105},
  bell:bell([0,14,45,110,220,420,750,1250,2000],[250,200,150,108,80,58,40,24,13.0]),lip:{im:.0009,Q:11,W:.011,h:.055},lo:40,hi:70},
 bariton:{name:"Bariton",key:"B♭",fund:34,valves:4,bore:.0147,lead:.25,cylA:.25,slide:0,bellL:2.0,Leff:2.85,size:"mid",angle:65,
  mp:{cup:.0255,cupL:.030,cupK:1.6,throat:.0068,thL:.005,bbL:.06,back:.0115},
  bell:bell([0,14,45,110,220,420,750,1250,2000],[290,235,180,135,102,75,51,29,14.7]),lip:{im:.0009,Q:11,W:.012,h:.055},lo:36,hi:70},
 ftuba:{name:"F tuba",key:"F",fund:29,valves:4,bore:.0196,lead:.35,cylA:.35,slide:0,bellL:2.75,Leff:3.8,size:"low",angle:75,
  mp:{cup:.032,cupL:.036,cupK:1.6,throat:.0080,thL:.006,bbL:.07,back:.0135},
  bell:bell([0,20,60,150,300,570,1020,1700,2750],[420,345,265,198,150,110,75,42,19.6]),lip:{im:.0009,Q:12,W:.014,h:.055},lo:30,hi:60},
 btuba:{name:"B♭ tuba",key:"B♭",fund:22,valves:4,bore:.0196,lead:.45,cylA:.45,slide:0,bellL:4.2,Leff:5.7,size:"low",angle:75,
  mp:{cup:.033,cupL:.038,cupK:1.6,throat:.0082,thL:.006,bbL:.07,back:.0140},
  bell:bell([0,20,60,150,320,650,1300,2400,4200],[450,370,285,212,160,117,78,43,19.6]),lip:{im:.0009,Q:12,W:.015,h:.055},lo:26,hi:55}
};
module.exports=I;
module.exports.waldhorn={"name":"French horn","key":"B♭","fund":34,"valves":3,"bore":0.0119,"lead":0.45,"cylA":0.25,"slide":0,"bellL":2,"Leff":2.85,"size":"mid","angle":70,"mp":{"cup":0.0178,"cupL":0.03,"cupK":1.05,"throat":0.0047,"thL":0.003,"bbL":0.045,"back":0.0081},"bell":{"y":[0,0.014,0.045,0.11,0.22,0.42,0.75,1.25,2],"lr":[-2.2072749131897207,-2.407945608651872,-2.659260036932778,-2.9565115604007097,-3.270169119255751,-3.649658740960655,-4.017383521085972,-4.443902038391969,-5.1243640594245985]},"lip":{"im":0.00085,"Q":11,"W":0.0095,"h":0.06},"lo":41,"hi":74};
