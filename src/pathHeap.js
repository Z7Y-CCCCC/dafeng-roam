// Binary heap, duplicate entries allowed; closed flags eliminate stale entries.
export function push(heap,id,prio){
 let k=heap.length;const e=[id,prio];
 while(k){let j=(k-1)>>1;if(heap[j][1]<=prio)break;heap[k]=heap[j];k=j}
 heap[k]=e
}
export function pop(heap){
 const result=heap[0][0],tail=heap.pop(),n=heap.length;
 if(n){let k=0;
  while(k*2+1<n){let l=k*2+1;if(l+1<n&&heap[l+1][1]<heap[l][1])l++;
   if(heap[l][1]>=tail[1])break;
   heap[k]=heap[l];k=l
  }
  heap[k]=tail
 }
 return result
}
