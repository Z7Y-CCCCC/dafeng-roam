// The shop levels below have public sources. The shared shaft position,
// doors, cab and horizontal circulation are game design, not life safety data.
export const wyBase=.125,wyRise=5.31,basement=wyBase-wyRise;
export const shaft={x:7.12,z:-32.74,front:-34.57,w:4.11,d:3.81};
export const groceryBox={x:0,z:-74,w:111.2,d:89};
export const decks=[
 {n:-1,tag:'B1',label:'家家悦超市',caption:'生鲜 · 日用 · 烘焙'},
 {n:1,tag:'1F',label:'连心庭',caption:'黄金珠宝 · 南门'},
 {n:2,tag:'2F',label:'繁花似锦',caption:'服饰 · 花间回廊'},
 {n:3,tag:'3F',label:'麋鹿星空',caption:'孩子王 · 童趣街区'},
 {n:4,tag:'4F',label:'餐饮与电影',caption:'星轶影城 · 餐饮'}
];
export const deckY=n=>n<0?basement:wyBase+(n-1)*wyRise;
export const deckAt=h=>h< -1.35?-1:Math.round((h-wyBase)/wyRise)+1;
export const inGrocery=(x,z)=>Math.abs(x-groceryBox.x)<=groceryBox.w*.5&&Math.abs(z-groceryBox.z)<=groceryBox.d*.5;
export function atLift(p,s){
 if(!s||Math.abs(p.x-s.x)>12.26||Math.abs(p.z-s.z+33)>6.44||p.air)return;
 const {x,z}=s.local(p.x,p.z),n=deckAt(p.h);
 if(Math.abs(x-shaft.x)>2.07||z<shaft.front-3.84||z>shaft.z+1.71||Math.abs(p.h-deckY(n))>.334||n>4||n===0)return;
 if(z>shaft.front-.18&&Math.abs(x-shaft.x)>shaft.w*.5-.2)return;
 return n
}
