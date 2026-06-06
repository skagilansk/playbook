// Formations: array of 11 {x, y} percentage positions
// Index order: GK, DEF (L→R), MID (L→R), FWD (L→R)
// Pitch: goals top & bottom, attacking upward. GK at bottom (high y), FWD at top (low y).

const formations = {
  '4-3-3': [
    { x: 50, y: 90 },   // GK
    { x: 18, y: 72 },   // LB
    { x: 38, y: 76 },   // CB
    { x: 62, y: 76 },   // CB
    { x: 82, y: 72 },   // RB
    { x: 30, y: 52 },   // CM
    { x: 50, y: 48 },   // CM
    { x: 70, y: 52 },   // CM
    { x: 18, y: 25 },   // LW
    { x: 82, y: 25 },   // RW
    { x: 50, y: 18 },   // ST
  ],
  '4-4-2': [
    { x: 50, y: 90 },
    { x: 18, y: 72 },
    { x: 38, y: 76 },
    { x: 62, y: 76 },
    { x: 82, y: 72 },
    { x: 18, y: 48 },
    { x: 38, y: 52 },
    { x: 62, y: 52 },
    { x: 82, y: 48 },
    { x: 38, y: 22 },
    { x: 62, y: 22 },
  ],
  '3-5-2': [
    { x: 50, y: 90 },
    { x: 28, y: 76 },
    { x: 50, y: 78 },
    { x: 72, y: 76 },
    { x: 12, y: 52 },
    { x: 35, y: 55 },
    { x: 50, y: 50 },
    { x: 65, y: 55 },
    { x: 88, y: 52 },
    { x: 38, y: 22 },
    { x: 62, y: 22 },
  ],
  '4-2-3-1': [
    { x: 50, y: 90 },
    { x: 18, y: 72 },
    { x: 38, y: 76 },
    { x: 62, y: 76 },
    { x: 82, y: 72 },
    { x: 38, y: 58 },
    { x: 62, y: 58 },
    { x: 22, y: 38 },
    { x: 50, y: 35 },
    { x: 78, y: 38 },
    { x: 50, y: 18 },
  ],
  '5-3-2': [
    { x: 50, y: 90 },
    { x: 12, y: 68 },
    { x: 30, y: 76 },
    { x: 50, y: 78 },
    { x: 70, y: 76 },
    { x: 88, y: 68 },
    { x: 30, y: 50 },
    { x: 50, y: 48 },
    { x: 70, y: 50 },
    { x: 38, y: 22 },
    { x: 62, y: 22 },
  ],
};

export default formations;
