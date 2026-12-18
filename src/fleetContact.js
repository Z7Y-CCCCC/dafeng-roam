// Vehicle origins are NOT the contact patch. The CC0 converter leaves all
// three treads 15 mm above local zero. Use the same datum for the moving
// body and the projected receiver; neither belongs to the sprung chassis.
export const tyreBase=.015,carRoadY=.0185,receiverY=.0379;

// Four support pads per stationary car, evaluated once when its tile is built.
// Find the plane through the two axle averages and the two side averages.
// Slight tyre compression takes up the residual on a twisted edge. The actual
// source mesh, all three LODs, instance count and draw calls stay unchanged.
export function parkingPlane(model,x,z,a,deck){
 const c=Math.cos(a),s=Math.sin(a),[LF,LR,RF]=model.axles;
 const sample=(u,v)=>typeof deck==='function'?deck(x+u*c+v*s,z-u*s+v*c):deck;
 const h=model.axles.map(([u,,v])=>sample(u,v));
 const [lf,lr,rf,rr]=h;
 const across=(rf+rr-lf-lr)*.5/(RF[0]-LF[0]),along=(lr+rr-lf-rf)*.5/(LR[2]-LF[2]);
 const roll=Math.atan(across),pitch=-Math.atan(along);
 const twist=Math.abs(lf+rr-lr-rf)*.25;
 const height=(lf+lr+rf+rr)*.25-along*(LF[2]+LR[2])*.5;
 const y=height-tyreBase-.00125-Math.min(twist,.0085);
 return {roll,pitch,y,h,sample}
}

