// Historical Renmin Rd. 2016 viewing axis; offsets are game metres from
// the mapped street centre, NOT lane measurements from the panoramas.
// Through carriageway flares towards Jiankang Road. At the crosswalks the
// white/green side fences terminate; the road paint can use the same taper.
export function renminOffset(z){
 if(z<=392||z>=539)return 6.28;
 if(z<424)return 6.28+(z-392)*(1.14/32);
 if(z<=512)return 7.42;
 return 7.42-(z-512)*(1.14/27)
}
