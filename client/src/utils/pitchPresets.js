// Grass stripe colours
const G1 = '#2d8a4e';
const G2 = '#2a7f47';
const LINE = '#ffffff';
const LW = 0.6;

// Build alternating grass stripes (10 stripes)
const stripes = [];
const STRIPE_COUNT = 10;
for (let i = 0; i < STRIPE_COUNT; i++) {
  stripes.push({
    type: 'rect',
    x: 0,
    y: i * (100 / STRIPE_COUNT),
    width: 100,
    height: 100 / STRIPE_COUNT,
    fill: i % 2 === 0 ? G1 : G2,
    stroke: undefined,
  });
}

export const pitchPresets = {
  soccer: {
    backgroundColor: G1,
    elements: [
      // ── Grass stripes
      ...stripes,

      // ── Outer boundary
      { type: 'rect', x: 3, y: 3, width: 94, height: 94, stroke: LINE, strokeWidth: LW, fill: 'transparent' },

      // ── Halfway line
      { type: 'line', points: [50, 3, 50, 97], stroke: LINE, strokeWidth: LW },

      // ── Centre circle + spot
      { type: 'circle', x: 50, y: 50, radius: 10, stroke: LINE, strokeWidth: LW, fill: 'transparent' },
      { type: 'circle', x: 50, y: 50, radius: 0.6, stroke: LINE, strokeWidth: 0.4, fill: LINE },

      // ── Left penalty area
      { type: 'rect', x: 3, y: 22, width: 16, height: 56, stroke: LINE, strokeWidth: LW, fill: 'transparent' },
      // ── Left goal area
      { type: 'rect', x: 3, y: 36, width: 5.5, height: 28, stroke: LINE, strokeWidth: LW, fill: 'transparent' },
      // ── Left penalty spot
      { type: 'circle', x: 14, y: 50, radius: 0.6, fill: LINE, stroke: LINE, strokeWidth: 0.3 },
      // ── Left goal (posts)
      { type: 'rect', x: 0, y: 42, width: 3, height: 16, stroke: LINE, strokeWidth: LW, fill: 'rgba(255,255,255,0.08)' },

      // ── Right penalty area
      { type: 'rect', x: 81, y: 22, width: 16, height: 56, stroke: LINE, strokeWidth: LW, fill: 'transparent' },
      // ── Right goal area
      { type: 'rect', x: 91.5, y: 36, width: 5.5, height: 28, stroke: LINE, strokeWidth: LW, fill: 'transparent' },
      // ── Right penalty spot
      { type: 'circle', x: 86, y: 50, radius: 0.6, fill: LINE, stroke: LINE, strokeWidth: 0.3 },
      // ── Right goal (posts)
      { type: 'rect', x: 97, y: 42, width: 3, height: 16, stroke: LINE, strokeWidth: LW, fill: 'rgba(255,255,255,0.08)' },
    ]
  }
};
