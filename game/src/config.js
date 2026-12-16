// Layout and rule constants shared by every module: the 1280x720 stage, the two panels
// and the numbers that tune a hunt (penalties, hints, combo window, scoring).

export const STAGE = { w: 1280, h: 720 };

export const SCENE_W = 616;
export const SCENE_H = 462;

/** The two picture panels, in stage pixels. A difference may be drawn on either side. */
export const PANELS = [
  { side: 'L', x: 16, y: 116, w: SCENE_W, h: SCENE_H, label: 'DUSK SIDE' },
  { side: 'R', x: 648, y: 116, w: SCENE_W, h: SCENE_H, label: 'TWIN SIDE' },
];

export const RULES = {
  missPenaltySec: 5,
  hintsPerChapter: 3,
  hintSeconds: 3.6,
  hitSlop: 9,
  comboWindowSec: 7,
  findPoints: 100,
  comboBonus: 40,
  timeBonusPerSec: 6,
  lowTimeSec: 15,
  loupeRadius: 74,
  loupeZoom: 2.2,
};

export const COLORS = {
  ink: '#05060d',
  gold: '#ffd36b',
  goldDeep: '#c98a2b',
  cream: '#fff4dc',
  miss: '#ff5a5a',
  hint: '#7ff0ff',
  panelEdge: '#3a2d1a',
};

export const FONTS = {
  display: '"Palatino Linotype", "Book Antiqua", Palatino, Georgia, "DejaVu Serif", serif',
  ui: '"Segoe UI", "Trebuchet MS", Ubuntu, "DejaVu Sans", system-ui, sans-serif',
};
