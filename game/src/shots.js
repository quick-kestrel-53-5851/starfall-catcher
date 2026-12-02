// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward
// from a fresh world for a fixed number of steps, steered by a simple autopilot (chase the
// lowest star, keep clear of meteors), so the frame is what a short game really looks like
// and the same seed always gives the same frame.
import { FIELD, PLAYER, STEP } from './config.js';
import { KIND_METEOR } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 4;
const PLAY_SECONDS = 24;
const END_LIMIT_SECONDS = 600;
/**
 * How far ahead, in seconds, the autopilot checks each way it could move: the play scene's
 * pilot looks well ahead and keeps all its lives; the end scene's looks only a moment ahead,
 * so it is caught out once the meteors speed up, as a hurried player is.
 */
const HORIZON_PLAY = 0.7;
const HORIZON_END = 0.08;
const SAMPLE = 1 / 30;
const DIRECTIONS = [0, -1, 1];
/** Extra room, each side, it keeps between the catcher and a meteor. */
const MARGIN = 12;

/** Seconds until moving in `direction` (-1, 0, 1) runs the catcher into a meteor; Infinity when it never does. */
function timeToHit(state, direction, horizon) {
  const player = state.player;
  for (let t = SAMPLE; t <= horizon; t += SAMPLE) {
    const x = Math.min(FIELD.width - player.width, Math.max(0, player.x + direction * PLAYER.speed * t));
    for (let index = 0; index < state.items.length; index += 1) {
      const item = state.items[index];
      if (!item.active || item.kind !== KIND_METEOR) continue;
      const y = item.y + item.speed * t;
      if (y + item.size > player.y && y < player.y + player.height && item.x < x + player.width + MARGIN && item.x + item.size > x - MARGIN) return t;
    }
  }
  return Infinity;
}

/** Of the safe ways to move, the one toward the lowest star (or the centre); else the one that is hit last. */
function autopilot(state, horizon) {
  const player = state.player;
  let star = null;
  for (let index = 0; index < state.items.length; index += 1) {
    const item = state.items[index];
    if (item.active && item.kind !== KIND_METEOR && (star === null || item.y > star.y)) star = item;
  }
  const target = star === null ? FIELD.width / 2 : star.x + star.size / 2;
  const centre = player.x + player.width / 2;
  const wanted = target > centre + 8 ? 1 : target < centre - 8 ? -1 : 0;
  let best = wanted;
  let bestTime = timeToHit(state, wanted, horizon);
  for (let index = 0; index < DIRECTIONS.length && bestTime !== Infinity; index += 1) {
    const time = timeToHit(state, DIRECTIONS[index], horizon);
    if (time > bestTime) {
      bestTime = time;
      best = DIRECTIONS[index];
    }
  }
  return best;
}

function runFor(state, world, seconds, horizon, attract) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const events = world.step(STEP, attract ? 0 : autopilot(state, horizon), null, attract);
    if (events & 4) break;
  }
}

export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  if (name === 'start') {
    runFor(state, world, START_SECONDS, HORIZON_PLAY, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    runFor(state, world, PLAY_SECONDS, HORIZON_PLAY, false);
    return { screen: SCREEN_PLAY, best: state.score };
  }
  runFor(state, world, END_LIMIT_SECONDS, HORIZON_END, false);
  return { screen: SCREEN_OVER, best: state.score };
}
