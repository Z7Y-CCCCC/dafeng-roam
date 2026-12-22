// Artistic solar ephemeris at the city's latitude. Seasons are representative
// days, not a historical almanac or a live weather feed. In the world frame
// +X is approximately east, +Z south. The map is rotated by ~4.7 degrees.
const rad=Math.PI/180,lat=33.2*rad,sl=Math.sin(lat),cl=Math.cos(lat);
const turn=.08245,axis=Math.sqrt(1-turn*turn);
const days=[6,21,-4,-18].map(deg=>{
 const sn=Math.sin(deg*rad),cs=Math.cos(deg*rad);
 const span=Math.acos(-sl*sn/(cl*cs))*720/Math.PI;
 return {sn,cs,rise:720-span,set:720+span}
});
const weather={
 clear:   {cloud:.00,key:1.00,fill:1.00,air:1.00,veil:.00},
 overcast:{cloud:.77,key:.36,fill:1.42,air:1.26,veil:.28},
 rain:    {cloud:.97,key:.17,fill:1.37,air:1.64,veil:.41},
 mist:    {cloud:.63,key:.46,fill:1.30,air:2.31,veil:.68},
 snow:    {cloud:.86,key:.24,fill:1.57,air:1.92,veil:.37}
};
const smooth=(a,b,x)=>{
 const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)
};
// Pure except for 'out'. The sky, shadows, camera grade, screen reflections
// and the phone light all consume the same continuous sample. Very few UI
// and gameplay switches still require the legacy three discrete phases.
export function sampleSolar(minutes,season,sky,out={}){
 const f=Number(minutes);
 const m=Number.isFinite(f)?(f%1440+1440)%1440:560;
 const {rise,set,sn,cs}=days[season]||days[1],wx=weather[sky]||weather.clear;
 const hour=(m-720)*Math.PI/720,meridian=cs*Math.cos(hour);
 const east=-cs*Math.sin(hour),south=sl*meridian-cl*sn;
 const x=axis*east-turn*south,z=turn*east+axis*south,y=sl*sn+cl*meridian;
 // Keep the shadow projector on the upper hemisphere even after sunset.
 // A rounded minimum altitude avoids unstable, kilometre-long shadows and
 // a hard jump as the cool fill takes over from the sun.
 const h=Math.sqrt(y*y+.155*.155),len=1/Math.sqrt(1+.155*.155);
 const edge=Math.min(m-rise,set-m);
 const night=1-smooth(-58,21,edge),day=smooth(-33,100,edge);
 const gold=(1-smooth(12,125,edge))*(1-night);
 const direct=smooth(-14,39,edge)*wx.key;
 const skyBrightness=smooth(-52,43,edge);
 const intensity=(1.75+1.89*Math.sqrt(Math.max(0,y+.045)))*direct+
    (.60-.17*wx.cloud)*night+.17*(1-smooth(-5,39,edge))*(1-night);
 const fill=(.83+.71*skyBrightness-.22*gold)*(1+(wx.fill-1)*(.27+.73*day));
 out.minutes=m;out.rise=rise;out.set=set;out.edge=edge;
 out.x=x;out.y=y;out.z=z;out.keyX=x*len;out.keyY=h*len;out.keyZ=z*len;
 out.day=day;out.night=night;out.gold=gold;out.direct=direct;
 out.coverage=wx.cloud;out.haze=wx.veil;out.air=wx.air;
 out.lamps=1-smooth(-39,74,edge);
 out.intensity=intensity*(season===3?.85:1);
 out.fill=fill*(season===3?1.095:1);
 out.phase=edge < -52?2:edge<99?1:0;
 return out
}
