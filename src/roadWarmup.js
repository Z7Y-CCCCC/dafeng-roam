// First use of a palette can rasterise several million texels. Keep this
// out of a tile iterator: yielding *after* such a step is already too late.
// These are the very same, idempotent paint functions as the live roads.
// No geometry, shader compilation or uploads for out-of-view tiles here.
import {alleyMaterials,gear} from './trafficAlley.js';
import {paints as alleyEast} from './trafficAlleyEast.js';
import {laneMaterials} from './laneMaterials.js';
import {paint as centralSouth} from './centralSouth.js';
import {paint as centralLinks} from './centralLinks.js';
import {paint as centralReturn} from './centralReturn.js';
import {surface as huanghaiReturn} from './huanghaiReturn.js';
import {paint as quay,marketPaint} from './middleQuay.js';
import {riverCornerPaint} from './rainbowReviewSurface.js';
import {paints as westGate} from './westGate2016.js';
import {towerPaint} from './eastFoot.js';
import {paint as nanxiangSouth} from './nanxiangSouth.js';
import {paints as nanxiangNorth} from './nanxiangNorth.js';
import {paint as nanxiangBend} from './nanxiangBend.js';
import {paint as north,billboard} from './northJunction.js';
import {paint as park} from './parkRoadFront.js';
import {paints as fumin} from './fuminShore.js';
import {paint as westFront} from './westFront.js';
import {paint as westBranch} from './westBranch.js';

export function roadPalettes(){
 return [
  ['交通巷沿街',alleyMaterials,gear],['建工巷沿街',alleyEast,laneMaterials],
  ['城中南段',centralSouth,centralReturn],['城中路口',centralLinks],
  ['黄海路沿街',huanghaiReturn,westGate],['沿河街巷',quay,marketPaint,riverCornerPaint],
  ['城东街面',towerPaint,park],['南翔路沿街',nanxiangSouth,nanxiangNorth,nanxiangBend],
  ['城北路口',north,billboard],['城西街面',westFront,westBranch,fumin]
 ]
}
