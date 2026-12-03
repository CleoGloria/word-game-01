// Every tuning number and colour in one place. The game is a fixed 1280x720
// logical stage; the page scales it to the window, so no rule below depends on
// the screen size.

export const STAGE = { width: 1280, height: 720 };

export const ROUNDS = 3;
export const HAND_SIZE = 8;
export const FORGES_PER_ROUND = 5;
export const SPARKS_PER_ROUND = 3;
export const MAX_COMBO = 5;

/** Points for a forged word: length x 10, plus a tier bonus, times the combo. */
export function forgePoints(word, tier, combo) {
  return (word.length * 10 + tier * 25) * Math.min(combo, MAX_COMBO);
}

export const PALETTE = {
  backdrop: '#171019',
  panel: '#241627',
  panelEdge: '#4a2c50',
  cauldron: '#2e1a33',
  tile: '#f6ead2',
  tileInk: '#2b1a2e',
  tilePicked: '#ffb347',
  tileHint: '#7ee081',
  text: '#f7efe2',
  muted: '#c9a8c4',
  gold: '#f2c94c',
  good: '#7ee081',
  bad: '#ff6b6b',
  spark: '#ff9f43',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'word-alchemy.best';
