// Savanna Showdown — all canvas painting: the savanna table, the cards and
// the stylised animal portraits, drawn in code with plain canvas 2D shapes.
// No images, no network, system fonts only.

export const W = 1280;
export const H = 720;

export const CARD_W = 148;
export const CARD_H = 204;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = 'bold', align = 'center') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** The savanna table: sunset sky, sun, acacia silhouettes, grass band. */
export function paintTable(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#f7b733');
  sky.addColorStop(0.45, '#f98a3c');
  sky.addColorStop(0.75, '#c96a2e');
  sky.addColorStop(1, '#7a4a21');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Sun.
  circle(ctx, 1060, 118, 58, '#ffe9a8');
  circle(ctx, 1060, 118, 44, '#ffd76a');

  // Distant acacia silhouettes.
  ctx.fillStyle = 'rgba(90, 52, 20, 0.55)';
  acacia(ctx, 180, 330, 1.1);
  acacia(ctx, 420, 350, 0.8);
  acacia(ctx, 1180, 340, 0.9);

  // Grass band the table sits on.
  const grass = ctx.createLinearGradient(0, 380, 0, H);
  grass.addColorStop(0, '#8a7a2e');
  grass.addColorStop(1, '#5d4d1c');
  ctx.fillStyle = grass;
  ctx.fillRect(0, 380, W, H - 380);
  ctx.strokeStyle = 'rgba(60, 45, 15, 0.5)';
  ctx.lineWidth = 2;
  for (let x = 20; x < W; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, 392);
    ctx.lineTo(x + 8, 372);
    ctx.moveTo(x + 16, 392);
    ctx.lineTo(x + 22, 374);
    ctx.stroke();
  }

  // Felt table.
  ctx.fillStyle = 'rgba(20, 60, 32, 0.92)';
  roundRect(ctx, 24, 96, W - 48, H - 190, 26);
  ctx.fill();
  ctx.strokeStyle = '#d9b45b';
  ctx.lineWidth = 4;
  roundRect(ctx, 24, 96, W - 48, H - 190, 26);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(217, 180, 91, 0.35)';
  ctx.lineWidth = 2;
  roundRect(ctx, 40, 112, W - 80, H - 222, 18);
  ctx.stroke();
}

function acacia(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillRect(-3, -60, 6, 60);
  ctx.beginPath();
  ctx.moveTo(-3, -58);
  ctx.lineTo(-34, -84);
  ctx.lineTo(-30, -76);
  ctx.lineTo(-3, -52);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(3, -58);
  ctx.lineTo(36, -86);
  ctx.lineTo(32, -76);
  ctx.lineTo(3, -52);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -86, 62, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** One animal portrait, drawn in code inside the given box. */
export function paintAnimal(ctx, id, x, y, w, h) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  switch (id) {
    case 'lion': {
      // Golden mane, tawny face.
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        circle(ctx, cx + Math.cos(a) * 34, cy + Math.sin(a) * 34, 13, '#a86f1c');
      }
      circle(ctx, cx, cy, 38, '#c98a2e');
      circle(ctx, cx, cy + 2, 27, '#e8b96a');
      circle(ctx, cx - 11, cy - 4, 3, '#1c1410');
      circle(ctx, cx + 11, cy - 4, 3, '#1c1410');
      ellipse(ctx, cx, cy + 12, 9, 6, '#8a5c14');
      break;
    }
    case 'elephant': {
      ellipse(ctx, cx - 34, cy - 8, 20, 26, '#5d6b82');
      ellipse(ctx, cx + 34, cy - 8, 20, 26, '#5d6b82');
      circle(ctx, cx, cy, 34, '#7d8aa0');
      ctx.fillStyle = '#5d6b82';
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy + 8);
      ctx.quadraticCurveTo(cx - 14, cy + 44, cx - 4, cy + 50);
      ctx.quadraticCurveTo(cx + 4, cy + 44, cx + 8, cy + 8);
      ctx.closePath();
      ctx.fill();
      circle(ctx, cx - 12, cy - 6, 3, '#1c1410');
      circle(ctx, cx + 12, cy - 6, 3, '#1c1410');
      ctx.strokeStyle = '#f2ede2';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 26, cy + 14);
      ctx.quadraticCurveTo(cx - 34, cy + 30, cx - 28, cy + 40);
      ctx.moveTo(cx + 26, cy + 14);
      ctx.quadraticCurveTo(cx + 34, cy + 30, cx + 28, cy + 40);
      ctx.stroke();
      break;
    }
    case 'rhino': {
      circle(ctx, cx, cy + 4, 36, '#6b7280');
      ctx.fillStyle = '#d9d3c5';
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy - 26);
      ctx.lineTo(cx + 8, cy - 26);
      ctx.lineTo(cx, cy - 52);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#b9b2a2';
      ctx.beginPath();
      ctx.moveTo(cx - 16, cy - 18);
      ctx.lineTo(cx - 4, cy - 18);
      ctx.lineTo(cx - 10, cy - 34);
      ctx.closePath();
      ctx.fill();
      circle(ctx, cx - 14, cy - 6, 3, '#1c1410');
      circle(ctx, cx + 14, cy - 6, 3, '#1c1410');
      break;
    }
    case 'cheetah': {
      circle(ctx, cx, cy, 34, '#d9a441');
      circle(ctx, cx - 24, cy - 26, 10, '#d9a441');
      circle(ctx, cx + 24, cy - 26, 10, '#d9a441');
      for (const [sx, sy] of [[-20, -18], [18, -20], [-8, -26], [6, 8], [-16, 12], [16, 14], [0, -12]]) {
        circle(ctx, cx + sx, cy + sy, 3.5, '#4a2f10');
      }
      ctx.strokeStyle = '#4a2f10';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy - 2);
      ctx.lineTo(cx - 12, cy + 12);
      ctx.moveTo(cx + 12, cy - 2);
      ctx.lineTo(cx + 12, cy + 12);
      ctx.stroke();
      circle(ctx, cx - 11, cy - 4, 3, '#1c1410');
      circle(ctx, cx + 11, cy - 4, 3, '#1c1410');
      break;
    }
    case 'giraffe': {
      // Long neck rising from the bottom, head on top, brown patches.
      ctx.fillStyle = '#e0a83c';
      ctx.fillRect(cx - 11, cy - 6, 22, h / 2 + 6);
      for (const [sx, sy] of [[-4, 14], [6, 26], [-6, 40], [4, 52]]) {
        circle(ctx, cx + sx, cy + sy, 5, '#8a5a1d');
      }
      circle(ctx, cx, cy - 20, 24, '#e0a83c');
      circle(ctx, cx - 8, cy - 34, 5, '#8a5a1d');
      circle(ctx, cx + 10, cy - 30, 5, '#8a5a1d');
      ctx.strokeStyle = '#8a5a1d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy - 40);
      ctx.lineTo(cx - 13, cy - 50);
      ctx.moveTo(cx + 10, cy - 40);
      ctx.lineTo(cx + 13, cy - 50);
      ctx.stroke();
      circle(ctx, cx - 8, cy - 22, 3, '#1c1410');
      circle(ctx, cx + 8, cy - 22, 3, '#1c1410');
      break;
    }
    case 'hyena': {
      circle(ctx, cx, cy + 2, 34, '#8a7a5c');
      ctx.fillStyle = '#57503c';
      ctx.beginPath();
      ctx.moveTo(cx - 26, cy - 22);
      ctx.quadraticCurveTo(cx, cy - 44, cx + 26, cy - 22);
      ctx.quadraticCurveTo(cx, cy - 28, cx - 26, cy - 22);
      ctx.fill();
      circle(ctx, cx - 22, cy - 28, 9, '#8a7a5c');
      circle(ctx, cx + 22, cy - 28, 9, '#8a7a5c');
      ellipse(ctx, cx, cy + 14, 14, 9, '#57503c');
      circle(ctx, cx - 11, cy - 4, 3, '#1c1410');
      circle(ctx, cx + 11, cy - 4, 3, '#1c1410');
      break;
    }
    case 'wildebeest': {
      circle(ctx, cx, cy + 4, 34, '#5c4a3a');
      ctx.strokeStyle = '#d9d3c5';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy - 24);
      ctx.quadraticCurveTo(cx - 40, cy - 34, cx - 30, cy - 14);
      ctx.moveTo(cx + 24, cy - 24);
      ctx.quadraticCurveTo(cx + 40, cy - 34, cx + 30, cy - 14);
      ctx.stroke();
      ellipse(ctx, cx, cy + 16, 13, 8, '#38291d');
      circle(ctx, cx - 11, cy - 4, 3, '#1c1410');
      circle(ctx, cx + 11, cy - 4, 3, '#1c1410');
      break;
    }
    case 'zebra': {
      circle(ctx, cx, cy, 34, '#f2f2f2');
      ctx.strokeStyle = '#232326';
      ctx.lineWidth = 5;
      for (const [x1, y1, x2, y2] of [[-24, -22, -8, -30], [-6, -30, 10, -22], [-28, 0, -6, -6], [4, -8, 26, 2], [-24, 18, -4, 10], [6, 12, 26, 20]]) {
        ctx.beginPath();
        ctx.moveTo(cx + x1, cy + y1);
        ctx.lineTo(cx + x2, cy + y2);
        ctx.stroke();
      }
      circle(ctx, cx - 20, cy - 28, 8, '#f2f2f2');
      circle(ctx, cx + 20, cy - 28, 8, '#f2f2f2');
      circle(ctx, cx - 11, cy - 4, 3, '#1c1410');
      circle(ctx, cx + 11, cy - 4, 3, '#1c1410');
      ellipse(ctx, cx, cy + 14, 9, 6, '#232326');
      break;
    }
    case 'honeybadger': {
      circle(ctx, cx, cy, 34, '#4b5563');
      ctx.fillStyle = '#e8e4da';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 16, 30, 14, 0, Math.PI, 0);
      ctx.fill();
      circle(ctx, cx - 11, cy - 4, 3, '#1c1410');
      circle(ctx, cx + 11, cy - 4, 3, '#1c1410');
      ellipse(ctx, cx, cy + 12, 10, 6, '#1c1410');
      break;
    }
    case 'antelope': {
      circle(ctx, cx, cy, 32, '#b07d4f');
      ctx.strokeStyle = '#5c3d1e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy - 26);
      ctx.quadraticCurveTo(cx - 20, cy - 54, cx - 10, cy - 56);
      ctx.moveTo(cx + 14, cy - 26);
      ctx.quadraticCurveTo(cx + 20, cy - 54, cx + 10, cy - 56);
      ctx.stroke();
      circle(ctx, cx - 20, cy - 22, 8, '#b07d4f');
      circle(ctx, cx + 20, cy - 22, 8, '#b07d4f');
      circle(ctx, cx - 11, cy - 4, 3, '#1c1410');
      circle(ctx, cx + 11, cy - 4, 3, '#1c1410');
      ellipse(ctx, cx, cy + 12, 9, 6, '#5c3d1e');
      break;
    }
    default:
      circle(ctx, cx, cy, 30, '#888');
  }
  ctx.restore();
}

/** A face-down card back: savanna sun over stripes. */
export function paintCardBack(ctx, x, y, w = CARD_W, h = CARD_H, small = false) {
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = '#274d33';
  ctx.fill();
  ctx.strokeStyle = '#d9b45b';
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 12);
  ctx.stroke();
  ctx.save();
  roundRect(ctx, x, y, w, h, 12);
  ctx.clip();
  ctx.strokeStyle = 'rgba(217, 180, 91, 0.5)';
  ctx.lineWidth = 3;
  for (let i = -h; i < w + h; i += 18) {
    ctx.beginPath();
    ctx.moveTo(x + i, y + h);
    ctx.lineTo(x + i + h, y);
    ctx.stroke();
  }
  circle(ctx, x + w / 2, y + h / 2, small ? 18 : 26, '#f7b733');
  ctx.restore();
}

/**
 * One playable card. opts: selected (raised + glow), disabled (cannot afford),
 * revealed (face-up; otherwise the back), dimmed (played/discarded look).
 */
export function paintCard(ctx, card, x, y, opts = {}) {
  const { selected = false, disabled = false, revealed = true, dimmed = false } = opts;
  const drawY = selected ? y - 18 : y;
  if (!revealed) {
    paintCardBack(ctx, x, drawY);
    return;
  }
  ctx.save();
  if (dimmed) ctx.globalAlpha = 0.45;
  if (selected) {
    ctx.shadowColor = '#ffd76a';
    ctx.shadowBlur = 22;
  }
  roundRect(ctx, x, drawY, CARD_W, CARD_H, 12);
  ctx.fillStyle = '#fdf6e3';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = selected ? '#ffd76a' : card.dark;
  ctx.lineWidth = selected ? 5 : 3;
  roundRect(ctx, x, drawY, CARD_W, CARD_H, 12);
  ctx.stroke();

  // Header band with the animal's name.
  ctx.fillStyle = card.color;
  roundRect(ctx, x + 3, drawY + 3, CARD_W - 6, 30, 9);
  ctx.fill();
  text(ctx, card.name.toUpperCase(), x + CARD_W / 2, drawY + 19, 15, '#fff');

  // Portrait, then the cost suns on top of its top-right corner so the
  // animal art never covers a sun.
  paintAnimal(ctx, card.id, x + 14, drawY + 40, CARD_W - 28, 92);
  for (let i = 0; i < card.cost; i++) {
    const sx = x + CARD_W - 18 - i * 20;
    circle(ctx, sx, drawY + 52, 8, '#f7b733');
    ctx.strokeStyle = '#b97e0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, drawY + 52, 8, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Strength, big and bottom-left.
  circle(ctx, x + 30, drawY + 160, 21, card.dark);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + 30, drawY + 160, 21, 0, Math.PI * 2);
  ctx.stroke();
  text(ctx, String(card.strength), x + 30, drawY + 161, 26, '#fff');

  // Ability text, two short lines.
  ctx.fillStyle = '#3a2c14';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const words = card.text.split(' ');
  let line = '';
  let ly = drawY + 152;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > 82 && line) {
      ctx.fillText(line, x + 58, ly);
      line = word;
      ly += 13;
    } else line = trial;
  }
  ctx.fillText(line, x + 58, ly);

  if (disabled) {
    ctx.fillStyle = 'rgba(40, 30, 10, 0.45)';
    roundRect(ctx, x, drawY, CARD_W, CARD_H, 12);
    ctx.fill();
    text(ctx, 'NEED SUN', x + CARD_W / 2, drawY + CARD_H / 2, 15, '#fff');
  }
  ctx.restore();
}

/** Life display: label, hearts in rows of 10, and the number at the end. */
export function paintLife(ctx, label, life, max, x, y, align = 'left') {
  const perRow = 10;
  const heart = (hx, hy, filled) => {
    ctx.fillStyle = filled ? '#e63946' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 8);
    ctx.bezierCurveTo(hx - 11, hy - 4, hx - 22, hy + 6, hx, hy + 20);
    ctx.bezierCurveTo(hx + 22, hy + 6, hx + 11, hy - 4, hx, hy + 8);
    ctx.fill();
  };
  const rows = Math.ceil(max / perRow);
  const rowW = perRow * 13;
  const total = rowW + 90;
  const startX = align === 'right' ? x - total : x;
  text(ctx, label, startX, y + 9, 17, '#fff', 'bold', 'left');
  const labelW = ctx.measureText(label).width;
  const step = 13;
  for (let i = 0; i < max; i++) {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    heart(startX + labelW + 14 + col * step + 11, y + row * 22, i < life);
  }
  text(ctx, `${life}`, startX + labelW + 14 + rowW + 22, y + 9 + (rows - 1) * 11, 20, '#ffd76a', 'bold', 'left');
}

/** Energy pips: suns filled by current energy. */
export function paintEnergy(ctx, energy, max, x, y) {
  text(ctx, 'SUN', x, y + 9, 15, '#ffd76a', 'bold', 'left');
  for (let i = 0; i < max; i++) {
    const px = x + 48 + i * 24;
    circle(ctx, px, y + 9, 9, i < energy ? '#f7b733' : 'rgba(255,255,255,0.2)');
    ctx.strokeStyle = '#b97e0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, y + 9, 9, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** Small pill button; returns its rect for hit-testing. */
export function paintButton(ctx, label, x, y, w, h, active = true) {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = active ? '#d9b45b' : 'rgba(255,255,255,0.2)';
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, 17, active ? '#2c1e08' : '#ddd');
  return { x, y, w, h };
}
