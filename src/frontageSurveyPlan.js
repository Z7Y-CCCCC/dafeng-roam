// Supplemental 3D-GloBFP roof rings (Che et al. 2024, CC BY 4.0).
// Reuse the same winding and streaming / collision / map semantics as infill.
// Keep this stable range separate from the old satBlocks style identifiers.
import {footprint} from './infillPlan.js';
import data from './frontageSurveyRoofs.json';
export const surveyRemovals=new Set(data.replaced);
export const surveyBlocks=data.roofs.map((row,i)=>({
 ...footprint(row,60000+i),survey:true
}));
