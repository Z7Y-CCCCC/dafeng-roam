// Public-transport route catalogue. Stops use stable game destination ids,
// so the route follows the same verified road graph as walking and driving.
export const busLines=[
 {id:'city-ring',name:'1路 · 城区环线',description:'丰中—人民医院—图书馆—吾悦—大润发—恒达—幸福小区',stops:['fz','people_hospital','lib','wy','rt','hd','hs','jf']},
 {id:'east-west',name:'2路 · 城东—老城',description:'城东实验—图书馆—人民桥—丰中—三中—恒达',stops:['dafeng_chengdong_experimental_primary','lib','renmin','fz','jf','hd']},
 {id:'harbour',name:'港区景点线',description:'城区—大丰港—动物园—海洋世界—麋鹿园',stops:['fz','port','port-zoo','port-ocean','milu']}
];
export const busLineById=id=>busLines.find(q=>q.id===id)||busLines[0];
export const nextBusStop=(line,index)=>line.stops[(index+1)%line.stops.length];
