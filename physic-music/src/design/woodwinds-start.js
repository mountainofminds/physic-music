// Starting bores. prof: [distance from player, diameter] in mm. holes are placed by design-woodwinds.js.
const mm=a=>a.map(([x,d])=>[x*1e-3,d*1e-3]);
// hd(k): diameter, ht: chimney height of hole k (0 = lowest), vents: [distance, diameter, height]
module.exports={
 floete:{name:"Flute",key:"C",family:"wood",mat:"grenadilla",size:"wood",angle:0,fund:60,K:13,lo:60,hi:91,over:2,prof:mm([[0,17.5],[160,19],[620,19]]),nl:.03,wall:4e-3,
  jet:{W:.0060,W0:.010,h:.0010,H:.012,t:.005,y0:.25,al:.90,noise:.05,st:.20,reach:[.55,.0024]},meas:1,hd:k=>k<4?.0155:k<11?.0145:.0105,ht:.0025,vents:[[250,4,3],[200,4,3],[160,4,3]]},
 blockfloete:{name:"Alto recorder",key:"F",family:"wood",mat:"pear",size:"wood",angle:0,fund:65,K:13,lo:65,hi:89,over:2,prof:mm([[0,18],[100,18],[200,17.7],[480,14.2]]),nl:.02,wall:5e-3,
  jet:{W:.0036,W0:.0040,h:.0007,H:.013,t:.0035,y0:.1,al:.55,noise:.04,st:.2},meas:1,hd:k=>k<3?.0055:.0063,ht:.0055,vents:[[175,2.2,5],[135,2.2,5],[100,2.2,5]]},
 klarinette:{name:"Clarinet",key:"B♭",family:"wood",mat:"grenadilla",size:"wood",angle:0,fund:50,K:18,lo:50,hi:86,over:3,prof:mm([[0,9],[25,13.5],[80,15],[560,15],[600,18],[640,30],[665,60]]),nl:.03,wall:6e-3,vol0:.4e-6,
  reed:{f:2200,Q:.7,h0:.00050,pM:6500,W:.013},meas:1,hd:k=>k<5?.0115:k<12?.0088:.0068,ht:.0080,vents:[[150,3.0,12]]},
 oboe:{name:"Oboe",key:"C",family:"wood",mat:"grenadilla",size:"wood",angle:0,fund:58,K:15,lo:58,hi:87,over:2,prof:mm([[0,2.4],[47,4.6],[200,7.4],[400,11.2],[560,15.5],[600,18],[645,38]]),nl:.05,wall:5e-3,vol0:.42e-6,
  reed:{f:2600,Q:.5,h0:.00030,pM:11000,W:.007},meas:1,hd:k=>k<5?.0100:k<10?.0088:.0078,ht:.0045,vents:[[120,1.3,6],[185,1.3,6]]},
 fagott:{name:"Bassoon",key:"C",family:"wood",mat:"maple",size:"mid",angle:70,fund:34,K:20,lo:34,hi:67,over:2,prof:mm([[0,4.2],[330,9.4],[2560,39.5]]),nl:.05,wall:5e-3,vol0:1.9e-6,
  reed:{f:2000,Q:.5,h0:.00080,pM:7000,W:.0095},meas:1,hd:k=>k<6?.0200:k<12?.0140:.0085,ht:.015,vents:[[360,2.2,6],[620,3,10]]},
 didge:{name:"Didgeridoo",key:"D",family:"didge",mat:"eucalyptus",size:"mid",angle:0,fund:38,lo:38,hi:54,prof:mm([[0,31],[250,32],[500,37],[800,38],[1100,45],[1300,47],[1450,60]]),nl:.02,wall:8e-3,
  lip:{im:.0014,Q:11,W:.020,h:.030,turb:.010},tract:1}
};
