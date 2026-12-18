// Breakpoints [z, x, half width]. The render mesh and tyre checks share the
// flare, rather than drawing a rectangle that clips the edge of the ramp.
export const departmentAprons=[
 [[912.54,2701.93,3.61],[917.55,2701.93,3.61],[920.57,2701.93,3.61]],
 [[914,2800.05,3.54],[917.55,2800.05,3.54],[920.57,2800.665,3.965]]
];
// The road joins extend a little into E61 on purpose. Contact patches
// must be able to straddle the edge. The covered central arcade is on foot.
export function departmentsDrive(x,z,pad=0){
 if(z>976.1+pad||z<912.54-pad||x<2697||x>2806)return false;
 const lane=departmentAprons[x<2751?0:1],a=lane[1],b=lane[2];
 if(z<lane[0][0]-pad)return false;
 const t=Math.max(0,Math.min(1,(z-a[0])/(b[0]-a[0])));
 return Math.abs(x-(a[1]+(b[1]-a[1])*t))<a[2]+(b[2]-a[2])*t+pad
}
