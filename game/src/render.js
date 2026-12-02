// Everything the player sees: a night sky with drifting stars, the catcher, the falling
// things, and the HUD — score across the top, wave at the top left, lives as hearts at the
// top right — plus the title, paused and game-over screens.

import { FIELD, FONT, PALETTE } from './config.js';
import { KIND_COMET, KIND_METEOR, KIND_STAR } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function drawStar(ctx, x, y, r, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let i = 0; i < 5; i += 1) {
    const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMeteor(ctx, x, y, r, angle, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + t);
  ctx.fillStyle = PALETTE.meteor;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    const rr = i % 2 === 0 ? r : r * 0.55;
    const px = Math.cos(a) * rr;
    const py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.meteorCore;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const bgStars = [];
  for (let i = 0; i < 90; i += 1) {
    bgStars.push({
      x: ((i * 137.5) % FIELD.width),
      y: ((i * 89.3) % FIELD.height),
      r: 1 + (i % 3) * 0.6,
      tw: (i % 5) * 0.7,
    });
  }

  function drawBackground(t) {
    const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    grad.addColorStop(0, PALETTE.backdrop);
    grad.addColorStop(1, PALETTE.sky);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    for (const s of bgStars) {
      ctx.globalAlpha = 0.35 + 0.3 * Math.sin(t * 1.5 + s.tw);
      ctx.fillStyle = '#cdd8ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // A low moon for the night sky.
    ctx.fillStyle = '#f4f1de';
    ctx.beginPath();
    ctx.arc(1120, 90, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.sky;
    ctx.beginPath();
    ctx.arc(1136, 78, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  }

  function drawCatcher(state, t) {
    const p = state.player;
    const blink = state.invulnerable > 0 && Math.floor(t * 10) % 2 === 0;
    if (blink) return;
    ctx.save();
    ctx.shadowColor = PALETTE.player;
    ctx.shadowBlur = 18;
    ctx.fillStyle = PALETTE.player;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y + p.height);
    ctx.lineTo(p.x + p.width, p.y + p.height);
    ctx.lineTo(p.x + p.width - 14, p.y);
    ctx.lineTo(p.x + 14, p.y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = PALETTE.playerGlow;
    ctx.fillRect(p.x + 10, p.y + 4, p.width - 20, 5);
  }

  function drawItems(state, t) {
    for (const item of state.items) {
      if (!item.active) continue;
      const cx = item.x + item.size / 2;
      const cy = item.y + item.size / 2;
      if (item.kind === KIND_STAR) {
        ctx.save();
        ctx.shadowColor = PALETTE.star;
        ctx.shadowBlur = 12;
        drawStar(ctx, cx, cy, item.size / 2, item.angle, PALETTE.star);
        ctx.restore();
      } else if (item.kind === KIND_COMET) {
        ctx.save();
        ctx.shadowColor = PALETTE.comet;
        ctx.shadowBlur = 16;
        drawStar(ctx, cx, cy, item.size / 2, item.angle, PALETTE.comet);
        ctx.restore();
        ctx.strokeStyle = 'rgba(255, 179, 71, 0.6)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx, cy - item.size);
        ctx.lineTo(cx, cy - item.size - 34);
        ctx.stroke();
      } else if (item.kind === KIND_METEOR) {
        drawMeteor(ctx, cx, cy, item.size / 2, item.angle, t);
      }
    }
  }

  function drawHud(state, best) {
    ctx.fillStyle = 'rgba(11, 14, 26, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, 64);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 26px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`WAVE ${state.wave}`, 24, 32);
    ctx.textAlign = 'center';
    ctx.fillText(`SCORE ${state.score}`, FIELD.width / 2, 32);
    ctx.textAlign = 'right';
    let hearts = '';
    for (let i = 0; i < state.lives; i += 1) hearts += '♥ ';
    ctx.fillStyle = '#ff6b81';
    ctx.fillText(hearts.trim(), FIELD.width - 24, 32);
    ctx.fillStyle = PALETTE.accent;
    ctx.font = `700 20px ${FONT}`;
    ctx.textAlign = 'center';
    if (state.combo > 1) ctx.fillText(`COMBO x${state.combo}`, FIELD.width / 2, 56);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `400 16px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(`BEST ${Math.max(best, state.score)}`, FIELD.width - 24, 56);
    ctx.textAlign = 'left';
  }

  function drawOverlay(title, lines, accent) {
    ctx.fillStyle = 'rgba(11, 14, 26, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = accent;
    ctx.font = `800 64px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, FIELD.width / 2, 250);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `400 26px ${FONT}`;
    lines.forEach((line, i) => {
      ctx.fillText(line, FIELD.width / 2, 340 + i * 44);
    });
  }

  function draw(state, screen, best) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width * dpr));
    const h = Math.max(1, Math.floor(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const scale = Math.min(w / FIELD.width, h / FIELD.height);
    const ox = (w - FIELD.width * scale) / 2;
    const oy = (h - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
    const t = state.time;
    drawBackground(t);
    if (screen === SCREEN_TITLE) {
      drawItems(state, t);
      drawCatcher(state, t);
      drawOverlay('STARFALL CATCHER', [
        'Catch the falling stars. Dodge the meteors.',
        'Golden comets are worth 50 — and build your combo.',
        'Move with ← → or the mouse. Press Space or click to play.',
      ], PALETTE.star);
    } else if (screen === SCREEN_PAUSED) {
      drawItems(state, t);
      drawCatcher(state, t);
      drawHud(state, best);
      drawOverlay('PAUSED', ['Press P or Space to keep playing.'], PALETTE.text);
    } else if (screen === SCREEN_OVER) {
      drawItems(state, t);
      drawHud(state, best);
      drawOverlay('GAME OVER', [
        `Final score: ${state.score}`,
        `Best: ${Math.max(best, state.score)}   Stars caught: ${state.caught}   Best combo: x${state.bestCombo}`,
        'Press Space or click to play again.',
      ], PALETTE.meteor);
    } else {
      if (state.flash > 0) {
        ctx.fillStyle = `rgba(255, 90, 78, ${Math.min(0.35, state.flash)})`;
        ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      }
      drawItems(state, t);
      drawCatcher(state, t);
      drawHud(state, best);
    }
  }

  return { draw };
}
