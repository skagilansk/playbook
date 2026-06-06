// Converts pixel coordinates to percentage (0-100) based on container size
export const pxToPercent = (val, max) => {
  return (val / max) * 100;
};

// Converts percentage back to pixel coordinates
export const percentToPx = (val, max) => {
  return (val / 100) * max;
};

// Helper for coordinates object
export const normalizeCoords = (xPx, yPx, width, height) => ({
  x: pxToPercent(xPx, width),
  y: pxToPercent(yPx, height)
});

export const denormalizeCoords = (xPct, yPct, width, height) => ({
  x: percentToPx(xPct, width),
  y: percentToPx(yPct, height)
});
