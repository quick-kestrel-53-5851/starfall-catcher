// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  width: 96,
  height: 26,
  speed: 620,
  invulnerable: 1.6,
};

export const LIVES = 3;

/** Falling stars: the points, and how their fall speeds up as waves pass. */
export const STAR = {
  size: 22,
  speed: 210,
  speedPerWave: 26,
  interval: 0.62,
  intervalScale: 0.9,
  minInterval: 0.22,
  points: 10,
};

/** Meteors: a hit costs a life. They fall faster than stars and get more common per wave. */
export const METEOR = {
  size: 34,
  speed: 300,
  speedPerWave: 34,
  interval: 1.5,
  intervalScale: 0.86,
  minInterval: 0.5,
};

/** A golden comet: rare, very fast, worth 50 points and a double combo step. */
export const COMET = {
  size: 26,
  speed: 430,
  interval: 9,
  points: 50,
};

/** Seconds of play per wave; speeds and spawn rates stop growing at the last wave. */
export const WAVE = { seconds: 15, max: 10 };

/** Combo: each star caught in a row raises the multiplier by one, up to this. A star that
 *  hits the ground or a meteor hit resets it to one. */
export const COMBO_MAX = 5;

/** How many falling things can exist at once; the pool is allocated once, at boot. */
export const POOL_SIZE = 72;

export const PALETTE = {
  backdrop: '#0b0e1a',
  sky: '#141a30',
  ground: '#232a45',
  player: '#4fd8f7',
  playerGlow: '#1e6f8e',
  star: '#ffd94d',
  comet: '#ffb347',
  meteor: '#ff5a4e',
  meteorCore: '#ff9a3d',
  panel: '#1a2033',
  text: '#eef1f5',
  muted: '#8b93a3',
  accent: '#7ef0c1',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'starfall-catcher.best';
