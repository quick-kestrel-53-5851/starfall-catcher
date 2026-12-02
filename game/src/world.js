// The game state and its rules: stars fall and are caught for points, meteors cost a life,
// a golden comet pays fifty. A catch streak builds a combo multiplier; a missed star or a
// meteor hit resets it. Every wave makes everything fall faster and spawn sooner.

import {
  COMBO_MAX, COMET, FIELD, LIVES, METEOR, PLAYER, POOL_SIZE, STAR, WAVE,
} from './config.js';

export const KIND_STAR = 0;
export const KIND_METEOR = 1;
export const KIND_COMET = 2;

export const EVENT_HIT = 1;
export const EVENT_CATCH = 2;
export const EVENT_OVER = 4;

function makeItem() {
  return { active: false, kind: KIND_STAR, x: 0, y: 0, size: 0, speed: 0, spin: 0, angle: 0 };
}

export function createWorld(random) {
  const items = [];
  for (let i = 0; i < POOL_SIZE; i += 1) items.push(makeItem());

  const state = {
    score: 0,
    lives: LIVES,
    wave: 1,
    combo: 1,
    bestCombo: 1,
    caught: 0,
    missed: 0,
    time: 0,
    player: { x: (FIELD.width - PLAYER.width) / 2, y: FIELD.groundY - PLAYER.height, width: PLAYER.width, height: PLAYER.height },
    items,
    invulnerable: 0,
    flash: 0,
  };

  let starTimer = 0.4;
  let meteorTimer = 1.2;
  let cometTimer = COMET.interval;

  function spawn(kind) {
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      if (item.active) continue;
      const wave = Math.min(state.wave, WAVE.max);
      if (kind === KIND_STAR) {
        item.size = STAR.size;
        item.speed = STAR.speed + STAR.speedPerWave * (wave - 1) + random() * 60;
      } else if (kind === KIND_METEOR) {
        item.size = METEOR.size;
        item.speed = METEOR.speed + METEOR.speedPerWave * (wave - 1) + random() * 80;
      } else {
        item.size = COMET.size;
        item.speed = COMET.speed + random() * 90;
      }
      item.kind = kind;
      item.x = item.size + random() * (FIELD.width - item.size * 2);
      item.y = -item.size;
      item.spin = (random() - 0.5) * 4;
      item.angle = random() * Math.PI * 2;
      item.active = true;
      return;
    }
  }

  function reset() {
    state.score = 0;
    state.lives = LIVES;
    state.wave = 1;
    state.combo = 1;
    state.bestCombo = 1;
    state.caught = 0;
    state.missed = 0;
    state.time = 0;
    state.invulnerable = 0;
    state.flash = 0;
    state.player.x = (FIELD.width - PLAYER.width) / 2;
    for (const item of items) item.active = false;
    starTimer = 0.4;
    meteorTimer = 1.2;
    cometTimer = COMET.interval;
  }

  function hitPlayer(item) {
    if (state.invulnerable > 0) return 0;
    state.lives -= 1;
    state.combo = 1;
    state.invulnerable = PLAYER.invulnerable;
    state.flash = 0.35;
    item.active = false;
    if (state.lives <= 0) return EVENT_HIT | EVENT_OVER;
    return EVENT_HIT;
  }

  function catchItem(item) {
    item.active = false;
    state.caught += 1;
    if (item.kind === KIND_COMET) {
      state.score += COMET.points * state.combo;
      state.combo = Math.min(COMBO_MAX, state.combo + 2);
    } else {
      state.score += STAR.points * state.combo;
      state.combo = Math.min(COMBO_MAX, state.combo + 1);
    }
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    return EVENT_CATCH;
  }

  /**
   * Advance the world one fixed step. `direction` steers with keys (-1, 0, 1); `pointerX` is
   * the pointer's x in CSS pixels (null when untouched) and steers toward it instead when the
   * keys are idle. `attract` runs the title-screen demo: stars fall and vanish, nothing scores.
   */
  function step(dt, direction, pointerX, attract) {
    const player = state.player;
    if (direction !== 0) {
      player.x += direction * PLAYER.speed * dt;
    } else if (pointerX !== null && pointerX !== undefined) {
      const target = pointerX - player.width / 2;
      const diff = target - player.x;
      const move = Math.max(-PLAYER.speed * dt, Math.min(PLAYER.speed * dt, diff));
      player.x += move;
    }
    player.x = Math.max(0, Math.min(FIELD.width - player.width, player.x));

    state.time += dt;
    state.wave = Math.min(WAVE.max, Math.floor(state.time / WAVE.seconds) + 1);
    if (state.invulnerable > 0) state.invulnerable -= dt;
    if (state.flash > 0) state.flash -= dt;

    const wave = Math.min(state.wave, WAVE.max);
    starTimer -= dt;
    if (starTimer <= 0) {
      spawn(KIND_STAR);
      starTimer = Math.max(STAR.minInterval, STAR.interval * Math.pow(STAR.intervalScale, wave - 1)) * (0.7 + random() * 0.6);
    }
    meteorTimer -= dt;
    if (meteorTimer <= 0) {
      spawn(KIND_METEOR);
      meteorTimer = Math.max(METEOR.minInterval, METEOR.interval * Math.pow(METEOR.intervalScale, wave - 1)) * (0.8 + random() * 0.5);
    }
    cometTimer -= dt;
    if (cometTimer <= 0) {
      spawn(KIND_COMET);
      cometTimer = COMET.interval * (0.8 + random() * 0.5);
    }

    let events = 0;
    for (const item of items) {
      if (!item.active) continue;
      item.y += item.speed * dt;
      item.angle += item.spin * dt;
      const cx = item.x + item.size / 2;
      const overlaps = cx > player.x - 6 && cx < player.x + player.width + 6
        && item.y + item.size > player.y && item.y < player.y + player.height;
      if (overlaps) {
        if (attract) {
          item.active = false;
          continue;
        }
        if (item.kind === KIND_METEOR) events |= hitPlayer(item);
        else events |= catchItem(item);
        continue;
      }
      if (item.y > FIELD.height) {
        item.active = false;
        if (!attract && item.kind === KIND_STAR) {
          state.missed += 1;
          state.combo = 1;
        }
      }
    }
    return events;
  }

  return { state, reset, step };
}
