// The cursed instruments: the same bodies, strings, tubes and skins, but played the way every teacher forbids.
// One line each: key, instrument, technique that every note uses unless it asks for another one, name. New curses go here.
const CURSED=[
  ["kratzgeige","violine","press","Violin, strangled with the bow"],["hauchgeige","violine","air","Violin that only hisses"],["glasgeige","violine","pont","Violin on the bridge, glass splinters"],["holzgeige","violine","leg","Violin hit with the wood"],
  ["kratzcello","cello","press","Cello, strangled with the bow"],["hauchcello","cello","air","Cello that only hisses"],
  ["hauchfloete","floete","air","Flute without a tone"],["hauchoboe","oboe","air","Oboe without a tone"],
  ["heulpauke","pauken","bow","Timpani, bowed until they howl"],["reibpauke","pauken","rub","Timpani, rubbed"],
  ["heulzeug","schlagwerk","bow","Cymbals and drums, bowed"],["reibzeug","schlagwerk","rub","Cymbals and drums, brushed and scraped"]];
for(const [k,b,tech,name]of CURSED){const B=INSTRUMENTS[b];INSTRUMENTS[k]={...B,name,base:b,tech,group:"cursed",mats:B.mats||FAMILIES[famOf(B)].mats};}
