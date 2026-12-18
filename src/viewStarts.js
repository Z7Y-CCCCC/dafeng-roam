import entries from './album.json';
import {sites,norm} from './town.js';
import {roadStops} from './postcards.js';
import {streetStart} from './civicStops.js';
import {exteriorStart} from './frontages.js';

// No user coordinates or private stops. Every street key refers to a specific
// road already selectable via J, and all frontage keys refer to outdoor views.
const roadKeys=new Map(roadStops.map(p=>['#street-'+String(p.street).padStart(2,'0'),p]));
export function mapStart(hash){return streetStart(hash)||exteriorStart(hash)||roadKeys.get(hash)}

// Only named, photographed public views can be requested. The URL is never
// interpreted as a position, level, time or vehicle supplied by a third party.
export function albumStart(hash){
 const id=/^#view-([0-9]{2})$/.exec(hash)?.[1];
 if(!id)return;
 const row=entries.find(a=>a[1]===id);if(!row)return;
 const [name,,x,z,yaw,pitch,level,savedPhase,site,ride,,heading]=row;
 const frame=sites[site],rot=frame?.rot||0;
 const point=frame?frame.world(x,z):{x,z};
 return {name,jump:{...point,yaw:norm(yaw-rot),pitch,level,savedPhase,ride,heading:norm(heading-rot)}}
}
