// Public-transport route catalogue. Stops use stable game destination ids,
// so the route follows the same verified road graph as walking and driving.
export const busLines=[
 {id:'city-ring',short:'1路',color:'#0E7C7B',name:'1路 · 城区环线',description:'丰中—中医院—图书馆—吾悦—大润发—恒达—恒生—三中',timetable:{first:'06:30',last:'21:30',headway:'15 分钟'},stops:['fz','chinese_medicine_hospital','lib','wy','rt','hd','hs','jf']},
 {id:'east-west',short:'2路',color:'#E06D1F',name:'2路 · 城东老城',description:'图书馆—博物馆—卯酉书局—二小—人民桥—百货大楼—丰中—三中',timetable:{first:'06:40',last:'20:50',headway:'20 分钟'},stops:['lib','museum','maoyou','xf','renmin','baihuo','fz','jf']},
 {id:'park-flower',short:'3路',color:'#6D4AFF',name:'3路 · 公园花海',description:'丰中—施耐庵公园—东方湿地—银杏湖—美庐城—吾悦—荷兰花海',timetable:{first:'07:00',last:'19:30',headway:'30 分钟'},stops:['fz','sa','sd','yx','ml','wy','hh']},
 {id:'harbour',short:'4路',color:'#D6336C',name:'4路 · 港区海洋',description:'丰中—知青馆—动物园—日月湖—大丰港—海洋世界',timetable:{first:'07:10',last:'18:40',headway:'40 分钟'},stops:['fz','zhiqing','port-zoo','daymoon','port','port-ocean']},
 {id:'grand-tour',short:'5路',color:'#1D6FD6',name:'5路 · 全域湿地',description:'丰中—恒北梨园—希望田野—麋鹿小镇—中华麋鹿园—野鹿荡—梦幻迷宫—水浒园',timetable:{first:'07:20',last:'18:20',headway:'45 分钟'},stops:['fz','hengbei','hope','milu-town','milu','wild','dream','water-margin']}
];
// Timetable hours drive live in-game bus scheduling; an extra vehicle can still be requested after regular hours.
const minute = value => {const [h,m]=value.split(':').map(Number);return h*60+m};
const pad = n => String(n).padStart(2,'0');
export function serviceClock(line,minutes=560) {
  const m=Number.isFinite(minutes)?((Math.floor(minutes)%1440)+1440)%1440:560;
  const t=line.timetable, inService=m>=minute(t.first)&&m<=minute(t.last);
  const time=pad(Math.floor(m/60))+':'+pad(m%60);
  return {minutes:m,time,inService,extra:!inService,
    label:'当前班次 '+time+(inService?' · 正常运营':' · 可叫加班车')};
}
export const busLineById=id=>busLines.find(q=>q.id===id);
export const nextBusStop=(line,index)=>line.stops[(index+1)%line.stops.length];
