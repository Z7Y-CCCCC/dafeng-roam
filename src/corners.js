import {retailClear} from './renmin.js';
import {keyStreets} from './highstreet.js';
// The old off-street stand-in for Shi Nai'an (including its invisible
// blockers) is retired. Its new site owns all paths, signs, and collisions.
export const oldBlock=(x,z)=>retailClear(x,z)||keyStreets(x,z)
 ||(x>2605&&x<2714&&z>=819&&z<=901)||(x>2652&&x<2698&&z>=913&&z<=933)
 ||(x>2648&&x<2898&&z>635&&z<816)
 ||(x>2660&&x<2888&&z>=809&&z<833);
