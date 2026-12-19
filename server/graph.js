// Illustrative campus graph. Distances are metres; comfort attributes are 0–10.
const nodes = [
  { id:'library', name:'Library Entrance', x:9, y:52 },
  { id:'quad', name:'Central Quad', x:31, y:32 },
  { id:'garden', name:'Shaded Garden', x:34, y:77 },
  { id:'canteen', name:'Canteen Junction', x:57, y:20 },
  { id:'ramp', name:'Ramp Crossing', x:60, y:66 },
  { id:'parking', name:'North Parking', x:81, y:36 },
  { id:'blockc', name:'Block C Lecture Hall', x:91, y:72 },
  { id:'auditorium', name:'Auditorium Walk', x:76, y:88 }
];
const edges = [
  {id:'e1',from:'library',to:'quad',distance:210,stairs:0,crowd:7,noise:5,shade:3,heat:7,blocked:false},
  {id:'e2',from:'quad',to:'canteen',distance:190,stairs:1,crowd:8,noise:8,shade:2,heat:8,blocked:false},
  {id:'e3',from:'canteen',to:'parking',distance:180,stairs:0,crowd:6,noise:7,shade:3,heat:7,blocked:false},
  {id:'e4',from:'parking',to:'blockc',distance:210,stairs:1,crowd:5,noise:4,shade:4,heat:6,blocked:false},
  {id:'e5',from:'library',to:'garden',distance:260,stairs:0,crowd:2,noise:2,shade:9,heat:2,blocked:false},
  {id:'e6',from:'garden',to:'ramp',distance:190,stairs:0,crowd:2,noise:2,shade:8,heat:3,blocked:false},
  {id:'e7',from:'ramp',to:'blockc',distance:260,stairs:0,crowd:3,noise:3,shade:7,heat:3,blocked:false},
  {id:'e8',from:'quad',to:'ramp',distance:240,stairs:0,crowd:4,noise:4,shade:5,heat:5,blocked:false},
  {id:'e9',from:'garden',to:'auditorium',distance:240,stairs:0,crowd:2,noise:2,shade:8,heat:3,blocked:false},
  {id:'e10',from:'auditorium',to:'blockc',distance:170,stairs:0,crowd:3,noise:3,shade:6,heat:4,blocked:false},
  {id:'e11',from:'canteen',to:'ramp',distance:220,stairs:0,crowd:6,noise:6,shade:4,heat:6,blocked:false},
  {id:'e12',from:'quad',to:'garden',distance:230,stairs:0,crowd:3,noise:3,shade:7,heat:4,blocked:false}
];
module.exports = { nodes, edges };
