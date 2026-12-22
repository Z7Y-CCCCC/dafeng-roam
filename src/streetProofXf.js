// Reviewed, offline street proof for the named arterial between the memorial
// park and Xingfu Road Primary School.  This is a route ledger, not a source
// of invented POIs: every shop row is copied from civicData's proof rows and
// stays attached to its surveyed frontage coordinates.
import civic from './civicData.json';

const arterial = '幸福东大街';
const segmentIds = [30,31,32,33,34];
const proofRows = civic.filter(q => q.proof && q.road === arterial &&
  q.fx >= 3390 && q.fx <= 3690);
const byAlongStreet = (a,b) => a.fx-b.fx || a.fz-b.fz || a.name.localeCompare(b.name,'zh-CN');

// The two landmarks are existing game sites.  Their names are deliberately
// explicit so this ledger cannot silently drift to another school or park.
export const streetProofXf = Object.freeze({
  id: 'memorial-to-xingfu-primary',
  arterial,
  // Shared entrance at 幸福东大街 21 号 · https://www.jsdsw.org.cn/web/detail/detail.html?id=7167
  from: Object.freeze({id:'sa',requestedName:'烈士陵园',address:'幸福东大街21号',name:'施耐庵公园',x:3221,z:46.4}),
  to: Object.freeze({id:'xf',name:'幸福路小学（二小）',x:3575,z:48}),
  segmentIds: Object.freeze(segmentIds),
  shopSequence: Object.freeze(proofRows.slice().sort(byAlongStreet).map(q => Object.freeze({
    name:q.name, kind:q.kind, x:q.fx, z:q.fz, side:q.side,
    date:q.date || q.photoDate || null, ref:q.ref || null
  }))),
  shopCount: proofRows.length,
  maxSurveyRoadOffset: 23.2,
  source: 'research/civic/yongwei/二小校前复核.md',
  policy: 'proof-only; no inferred shop names or replacement buildings'
});

export function proofShopsBetween(a=3390,b=3690){
  return streetProofXf.shopSequence.filter(q => q.x>=a && q.x<=b);
}
