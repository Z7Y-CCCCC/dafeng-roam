// Yinxing Lake’s south edge: preserve the original vertex/edge identifiers.
// The source road graph stopped at both park corners (989 and 984). Three
// independent, aligned ground views and the south gate all agree the narrow
// street continues between them. The road on the east gate is NOT this link.
// Raster transects (21 × 24 probes) are reproducible with
// research/civic/westAudit/fumin.py; imagery is not embedded in the game.
export const fuminLinks=[
 {a:807,b:805,k:56,source:133,
  cover:'ttptttptttptptppplpcplpcpppcpcpcpppcpppcpppcptccttpcttbcttccttbcctbcctbcttbcttccttcc',
  type:'lane',provenance:'银杏湖公园南门 · 富民路 / 三处沿路全景及公开地表栅格，路宽为游戏近似'}
];

// The two unnamed channels meet immediately south of the low-railed bridge.
// All coordinates are in the rotated district frame, not survey coordinates.
// Stop at the last unambiguous section of each bank; no watercourse name inferred.
export const fuminCanals=[
 ['',15.4,[[1339.2,1938],[1333.4,2085.9],[1328.7,2268.3]]],
 ['',7.8,[[1333.4,2085.9],[1645.9,2091.5]]]
];
