// Sockets, switches, air conditioning, water and safety devices: what the electrical and mechanical sheets show,
// checked against still frames of a video of the finished, empty apartment.
// [type, room, x, z, height in metres, way it faces (n s e w, u = up, d = down), seen, note, onPlan]
//   x and z are plan coordinates like in plan.js, on the wall face
//   seen: 1 seen in the video, 2 not filmed but confirmed by the owner, 0 on the plan but not filmed.  onPlan: 0 when no sheet shows it, otherwise left out
(function (root) {
const T = root.ServiceTypes = {
  s1: { n: 'Single socket', g: 'socket', k: '1' }, s2: { n: 'Double socket', g: 'socket', k: '2' },
  ac: { n: 'Wall air conditioner', g: 'mech', k: 'AC' }, cas: { n: 'Ceiling air conditioner', g: 'mech', k: 'AC' }, acs: { n: 'Air conditioner control', g: 'mech', k: 'C' },
  fan: { n: 'Exhaust grille', g: 'mech', k: 'F' }, water: { n: 'Water valves', g: 'mech', k: 'W' }, drain: { n: 'Floor drain', g: 'mech', k: 'D' }, heat: { n: 'Water heater', g: 'mech', k: 'H' },
  sw: { n: 'Light switch', g: 'elec', k: 'L' }, hsw: { n: 'Water heater switch', g: 'elec', k: 'H' }, data: { n: 'Data outlet', g: 'elec', k: 'N' }, tv: { n: 'TV outlet', g: 'elec', k: 'TV' }, wifi: { n: 'Wi-Fi point', g: 'elec', k: 'Wi' },
  db: { n: 'Distribution board', g: 'elec', k: 'DB' }, odf: { n: 'Fibre box', g: 'elec', k: 'FB' }, com: { n: 'Intercom screen', g: 'elec', k: 'I' }, bell: { n: 'Door bell sounder', g: 'elec', k: 'B' },
  smoke: { n: 'Smoke detector', g: 'fire', k: 'S' }, heatd: { n: 'Heat detector', g: 'fire', k: 'T' }, spr: { n: 'Sprinkler', g: 'fire', k: 'X' },
};
root.ServiceGroups = { socket: 'Sockets', mech: 'Mechanical', elec: 'Other electrical', fire: 'Fire safety' };
const bath = 'The door was closed in the video.', guess = 'A black plate beside the light switch. That it controls the air conditioner is a guess.', hidden = 'Above the ceiling, so it cannot be seen.';
root.Services = [
  // sockets
  ['s1','entrance',338,583,1.95,'s',2,'Inside the closed fibre box.'],
  ['s2','majlis',137,583,1.2,'s',1,'TV wall.'], ['s2','majlis',211,708,.45,'w',1], ['s2','majlis',64,709,.45,'e',1,'Beside the window.'],
  ['s1','gbath',216,698,1.2,'e',2,bath],
  ['s1','dining',379,449,.7,'s',1], ['s1','dining',392,549,.7,'w',1], ['s2','dining',315,449,.45,'s',1],
  ['s2','living',241,577,.45,'n',1,'Beside the entrance door.'], ['s2','living',120,577,1.2,'n',1,'TV wall.'], ['s2','living',80,484,.45,'e',1,'Beside the balcony door.'],
  ['s2','kitchen',314,252,1.2,'s',1,'Sink wall.'], ['s1','kitchen',323,358,1.2,'w',1,'Cooker wall.'], ['s1','kitchen',323,435,.7,'w',1], ['s1','kitchen',282,443,.7,'n',1], ['s2','kitchen',272,443,1.2,'n',1],
  ['s2','store',392,370,.45,'w',1],
  ['s2','bed2',126,301,.45,'s',1,'Behind the door.'], ['s1','bed2',177,347,.45,'w',1], ['s1','bed2',98,443,.45,'n',1],
  ['s1','bed1',123,153,.45,'s',1], ['s1','bed1',54,153,.45,'s',1], ['s2','bed1',51,295,.45,'n',1],
  ['s1','bath',234,239,1.2,'e',2,bath],
  ['s1','master',315,45,.45,'s',1], ['s1','master',221,45,.45,'s',1], ['s2','master',280,177,1.2,'n',1,'TV wall.'],
  ['s1','dress',417,115,.45,'n',1], ['s1','mbath',362,154,1.2,'e',2,bath],
  // air conditioning and exhaust
  ['ac','majlis',137.5,583,2.68,'s',1], ['ac','dining',320.5,449,2.68,'s',1,'About 0.6 m further from the living room than drawn. The owner confirmed it, the distance is by eye.'], ['ac','bed2',89.5,301,2.68,'s',1], ['ac','bed1',89.5,295,2.68,'n',1], ['ac','master',270.5,177,2.68,'n',1,'About 1 m closer to the bedroom door than drawn. The owner confirmed it, the distance is by eye.'],
  ['cas','kitchen',267,347,2.82,'d',1], ['acs','kitchen',287,443,1.2,'n',1,'White control panel with a screen.',0],
  ['acs','majlis',256,626.5,1.2,'w',1,guess,0], ['acs','living',249,577,1.2,'n',1,guess,0], ['acs','bed1',177,244.5,1.2,'w',1,guess,0], ['acs','bed2',177,354.5,1.2,'w',1,guess,0], ['acs','master',186,137,1.2,'e',1,guess,0],
  ['fan','kitchen',294,354,2.82,'d',1], ['fan','store',360,347,3,'d',1], ['fan','gbath',276,689,2.82,'d',0,bath], ['fan','bath',274,226,2.82,'d',0,bath], ['fan','mbath',402,161,2.82,'d',0,bath],
  // water
  ['water','kitchen',269,252,.5,'s',1,'Sink wall: valves and one drain outlet.',0], ['water','kitchen',312,443,.5,'n',1,'One hot and one cold valve.',0], ['water','kitchen',290,443,.5,'n',1,'One hot and one cold valve.',0],
  ['drain','kitchen',290,272,0,'u',1,'The cover was off and lying beside it.'],
  ['drain','gbath',257,694,0,'u',0,bath], ['drain','bath',289,230.5,0,'u',0,bath], ['drain','mbath',418,163,0,'u',0,bath], ['drain','balcony',62,465.6,0,'u',0,'The balcony was not walked in the video.'],
  ['heat','gbath',233,671,2.7,'d',0,hidden], ['heat','bath',262,212,2.7,'d',0,hidden], ['heat','mbath',392,137,2.7,'d',0,hidden], ['heat','kitchen',283,273,2.7,'d',0,hidden],
  // switches, data, TV and boxes
  ['sw','entrance',368,583,1.2,'s',0,'Not clear in the video.'], ['sw','majlis',256,631,1.2,'w',1], ['sw','living',258,577,1.2,'n',1,'Bank of switches beside the entrance door.'], ['sw','living',175,577,1.2,'n',1], ['sw','living',80,480,1.2,'e',1,'Balcony light.'],
  ['sw','hall',182,207,1.2,'e',1,'Two-way corridor switch.'], ['sw','kitchen',234,328,1.2,'e',1], ['sw','store',329,378,1.2,'e',1], ['sw','bed1',177,249,1.2,'w',1], ['sw','bed2',177,350,1.2,'w',1], ['sw','master',186,142,1.2,'e',1], ['sw','dress',362,67,1.2,'e',1],
  ['sw','gbath',257,643,1.2,'s',0,bath], ['sw','bath',234,231,1.2,'e',0,bath], ['sw','mbath',408,120,1.2,'s',0,bath],
  ['hsw','kitchen',234,323,1.2,'e',1,'A black plate beside the light switch, where the plan has the 45 A heater switch.'], ['hsw','gbath',267,643,1.2,'s',0,bath], ['hsw','bath',234,235,1.2,'e',0,bath], ['hsw','mbath',412,120,1.2,'s',0,bath],
  ['data','majlis',211,714,.45,'w',1], ['data','living',80,478,.45,'e',1], ['data','bed2',92,443,.45,'n',1], ['data','bed1',129,153,.45,'s',1], ['data','master',215,45,.45,'s',1],
  ['tv','majlis',143,583,1.2,'s',1], ['tv','living',126,577,1.2,'n',1], ['tv','master',274,177,1.2,'n',1],
  ['wifi','hall',205,398,2.95,'d',1,'Only the orange fibre cable is there. The access point is not fitted.'],
  ['db','entrance',356,583,1.6,'s',1], ['odf','entrance',338,583,1.95,'s',1,'White box with slots.'], ['com','kitchen',234,337,1.5,'e',1], ['bell','living',230,577,2.5,'n',1],
  // fire safety
  ...[['entrance',325,608],['majlis',117,649],['dining',309,510],['living',155,510],['hall',205,292],['store',360,384],['bed1',91,223],['bed2',91,371],['master',271,112],['dress',420,79]].map(([r, x, z]) => ['smoke',r,x,z,3,'d',1,'The yellow dust cover is still on.']),
  ['heatd','kitchen',267,325,2.82,'d',1],
  ...[['entrance',309,608],['majlis',209,611],['majlis',135,649],['dining',341,509],['dining',234,509],['living',127,510],['hall',205,238],['hall',205,345],['hall',205,452],['store',360,366],['kitchen',253,324],['kitchen',253,372],['bed1',109,223],['bed2',109,371],['master',303,112],['master',239,112],['dress',395,79]].map(([r, x, z]) => ['spr',r,x,z,r === 'kitchen' ? 2.82 : 3,'d',1]),
].map(([t, room, x, z, y, d, seen, note = '', onPlan = 1], id) => ({ id, t, room, x, z, y, d, seen, note, onPlan, g: T[t].g }));
})(typeof window === 'undefined' ? module.exports : window);
