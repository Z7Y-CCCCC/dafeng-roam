// Subdivide broad road ribbons, kerbs and the land under them in XZ. Never
// slice local furniture, interiors or high, level roofs. Endpoints and UVs
// are interpolated together, so painted lane markings retain their scale.
const len=(p,q)=>(p[0]-q[0])**2+(p[2]-q[2])**2;
const mid=(a,b)=>[(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5];
function edge(P){
 let best=0,m=0;
 for(let i=0;i<P.length;i++){
  const d=len(P[i],P[(i+1)%P.length]);
  if(d>m){best=i;m=d}
 }
 return best
}
export function cutTerrain(P,c,cols,n,uv,limit,emit){
 const N=P.length,i=edge(P),j=(i+1)%N,k=(i+2)%N,l=(i+3)%N;
 if(len(P[i],P[j])<=limit){emit(P,c,cols,n,uv);return}
 const four=N===4,M=Array.isArray(n[0]);
 const V=P.concat([mid(P[i],P[j])]),U=Array.from(uv.slice(0,N*2)),NN=M?n.slice(0,N):n,C=cols?cols.slice(0,N):null;
 if(four)V.push(mid(P[k],P[l]));
 function split(a,b){
  U.push((uv[2*a]+uv[2*b])*.5,(uv[2*a+1]+uv[2*b+1])*.5);
  if(M)NN.push(mid(n[a],n[b]));
  if(C)C.push(mid(cols[a],cols[b]))
 }
 split(i,j);if(four)split(k,l);
 function visit(order){
  const u=[];
  for(const ix of order)u.push(U[ix*2],U[ix*2+1]);
  cutTerrain(order.map(ix=>V[ix]),c,C?order.map(ix=>C[ix]):null,M?order.map(ix=>NN[ix]):n,u,limit,emit)
 }
 if(four){visit([i,4,5,l]);visit([4,j,k,5])}
 else{visit([i,3,k]);visit([3,j,k])}
}
export function edgeLimit(P,mat,base){
 // The centre of a broad slab cannot hover above or cut through the road.
 if(base!==null&&P[0][1]>.32&&P[1][1]>.32&&P[2][1]>.32&&(!P[3]||P[3][1]>.32))return 0;
 const cap=mat==='groundMix'?14.1:mat==='water'?13:base!==null?10:P[0][1]>.34?8:4.7;
 const limit=cap*cap;
 if(len(P[0],P[1])>limit||len(P[1],P[2])>limit||
    (P.length===4?len(P[2],P[3])>limit||len(P[3],P[0])>limit:len(P[2],P[0])>limit))return limit;
 return 0
}
