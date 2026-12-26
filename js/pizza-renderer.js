// High-craft 2D Canvas renderer for dough, sauce, unlimited toppings, oven bake & lively display

import { SAUCE_MAP } from './pizza-data.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpColor(hexA, hexB, t) {
  const pa = parseInt(hexA.slice(1), 16);
  const pb = parseInt(hexB.slice(1), 16);
  const r = Math.round(lerp((pa >> 16) & 255, (pb >> 16) & 255, t));
  const g = Math.round(lerp((pa >> 8) & 255, (pb >> 8) & 255, t));
  const b = Math.round(lerp(pa & 255, pb & 255, t));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

// Deterministic pseudo-random helper for crust char spots & flecks
function hash2(i, salt = 1) {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Draw the interactive Dough Mixing / Kneading station
 */
export function drawDoughStation(ctx, w, h, state) {
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2;

  // Warm wooden kitchen counter subtle grain
  const counterGrad = ctx.createRadialGradient(cx, cy, 40, cx, cy, w * 0.55);
  counterGrad.addColorStop(0, '#fff7eb');
  counterGrad.addColorStop(1, '#ecd6ba');
  ctx.fillStyle = counterGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle flour dusting on counter
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  for (let i = 0; i < 42; i++) {
    const a = hash2(i, 1) * Math.PI * 2;
    const r = 70 + hash2(i, 2) * 145;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2 + hash2(i, 3) * 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  if (!state.allAdded) {
    // Mixing bowl phase
    const bowlR = w * 0.34;

    // Bowl outer shadow
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy + 12, bowlR + 6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(70, 38, 16, 0.14)';
    ctx.fill();

    // Ceramic mixing bowl rim
    const rimGrad = ctx.createLinearGradient(cx - bowlR, cy - bowlR, cx + bowlR, cy + bowlR);
    rimGrad.addColorStop(0, '#fff9f2');
    rimGrad.addColorStop(0.5, '#e8d9c5');
    rimGrad.addColorStop(1, '#cbb396');
    ctx.beginPath();
    ctx.arc(cx, cy, bowlR, 0, Math.PI * 2);
    ctx.fillStyle = rimGrad;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#c49d76';
    ctx.stroke();

    // Inner ceramic hollow
    const innerR = bowlR * 0.84;
    const innerGrad = ctx.createRadialGradient(cx - 18, cy - 18, 12, cx, cy, innerR);
    innerGrad.addColorStop(0, '#f5eee4');
    innerGrad.addColorStop(1, '#d7c5ae');
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fillStyle = innerGrad;
    ctx.fill();

    // Visual layers of added ingredients
    const added = state.addedSet;
    if (added.has('flour')) {
      ctx.beginPath();
      ctx.arc(cx, cy + 4, innerR * 0.78, 0, Math.PI * 2);
      ctx.fillStyle = '#fffcf5';
      ctx.fill();
      // Flour mound highlights
      ctx.fillStyle = 'rgba(235, 224, 200, 0.6)';
      ctx.beginPath();
      ctx.arc(cx - 18, cy + 14, innerR * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    if (added.has('water')) {
      ctx.beginPath();
      ctx.arc(cx + 8, cy - 4, innerR * 0.52, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(135, 206, 250, 0.45)';
      ctx.fill();
    }
    if (added.has('olive_oil')) {
      ctx.beginPath();
      ctx.arc(cx - 22, cy - 16, innerR * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(218, 185, 52, 0.72)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + 28, cy + 20, innerR * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }
    if (added.has('yeast')) {
      ctx.fillStyle = '#d4b483';
      for (let i = 0; i < 45; i++) {
        const a = hash2(i, 9) * Math.PI * 2;
        const d = hash2(i, 10) * innerR * 0.56;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (added.has('salt')) {
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 36; i++) {
        const a = hash2(i, 15) * Math.PI * 2;
        const d = hash2(i, 16) * innerR * 0.5;
        ctx.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 3.2, 3.2);
      }
    }
    ctx.restore();
    return;
  }

  // Kneading & stretching phase: dough transforms from shaggy ball -> stretched round pizza skin
  const k = Math.max(0, Math.min(1, state.kneadProgress / 100));
  const wobble = state.wobble || 0;

  // Wooden pizza peel fades in as dough gets stretched
  if (k > 0.35) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (k - 0.35) / 0.55);
    drawWoodenPeel(ctx, cx, cy, w * 0.41);
    ctx.restore();
  }

  // Dough radius expands from ball (0.22w) to full crust (0.37w)
  const baseR = lerp(w * 0.22, w * 0.37, k);
  const squashX = 1 + Math.sin(wobble * 2.2) * 0.08 * (1 - k * 0.5);
  const squashY = 1 / squashX;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(squashX, squashY);

  // Drop shadow
  ctx.beginPath();
  ctx.arc(0, 8, baseR, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(72, 42, 18, 0.18)';
  ctx.fill();

  // Organic dough contour (more lumpy early, smooth circle when kneaded)
  const lumpiness = (1 - k) * 14;
  ctx.beginPath();
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    const wave =
      Math.sin(angle * 5 + wobble) * lumpiness * 0.5 +
      Math.cos(angle * 3 - wobble * 0.6) * lumpiness * 0.5;
    const r = baseR + wave;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  const doughGrad = ctx.createRadialGradient(-baseR * 0.2, -baseR * 0.2, 10, 0, 0, baseR);
  doughGrad.addColorStop(0, '#fff7e5');
  doughGrad.addColorStop(0.75, '#f2dfb8');
  doughGrad.addColorStop(1, '#dfc292');
  ctx.fillStyle = doughGrad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(180, 140, 88, 0.5)';
  ctx.stroke();

  // Puffy cornicione rim appears as dough stretches
  if (k > 0.4) {
    const rimAlpha = Math.min(1, (k - 0.4) / 0.5);
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 0.84, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(232, 207, 165, ${0.32 * rimAlpha})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 248, 232, ${0.7 * rimAlpha})`;
    ctx.lineWidth = 5;
    ctx.stroke();
  }

  // Knead hand-print / ripple animation
  if (state.ripple && state.ripple > 0) {
    ctx.beginPath();
    ctx.arc(0, 0, baseR * (0.4 + (1 - state.ripple) * 0.45), 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(217, 65, 38, ${state.ripple * 0.35})`;
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  ctx.restore();
}

export function drawWoodenPeel(ctx, cx, cy, r) {
  ctx.save();
  // Handle
  ctx.fillStyle = '#c48d55';
  ctx.strokeStyle = '#996434';
  ctx.lineWidth = 2;
  const hw = r * 0.22;
  ctx.beginPath();
  ctx.roundRect(cx - hw / 2, cy + r * 0.72, hw, r * 0.55, 10);
  ctx.fill();
  ctx.stroke();

  // Peel disc
  const woodGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  woodGrad.addColorStop(0, '#dfa972');
  woodGrad.addColorStop(0.5, '#c98e55');
  woodGrad.addColorStop(1, '#b1743d');
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = woodGrad;
  ctx.fill();
  ctx.strokeStyle = '#945c2c';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Wood grain lines
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 3, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = 'rgba(120, 68, 26, 0.14)';
  ctx.lineWidth = 2;
  for (let y = cy - r; y <= cy + r; y += 16) {
    ctx.beginPath();
    ctx.moveTo(cx - r, y);
    ctx.bezierCurveTo(cx - r * 0.3, y + 6, cx + r * 0.3, y - 6, cx + r, y);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

/**
 * Unified Pizza Renderer used across Sauce, Toppings, Oven, AI Critic, Hero & Lively Showcase
 */
export function drawPizza(ctx, w, h, pizza, opts = {}) {
  const {
    showPeel = true,
    rotation = 0,
    sliced = false,
    time = 0,
    scale = 1,
    drawSteam = false,
    drawSparkles = false,
    clear = true
  } = opts;

  if (clear) {
    ctx.clearRect(0, 0, w, h);
  }

  const cx = w / 2;
  const cy = h / 2;
  const bake = Math.max(0, Math.min(1, pizza.bakeProgress || 0));
  // Slight oven puffing during bake
  const puffScale = 1 + bake * 0.035;
  const pizzaR = Math.min(w, h) * 0.39 * scale * puffScale;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);

  if (showPeel) {
    drawWoodenPeel(ctx, 0, 0, pizzaR * 1.13);
  }

  // Soft drop shadow beneath pizza
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 7, pizzaR * 1.01, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(46, 22, 8, 0.25)';
  ctx.fill();
  ctx.restore();

  // Crust base color transitions from pale raw dough -> warm golden baked crust
  const crustOuter = lerpColor('#e5c898', '#c27932', bake);
  const crustMid = lerpColor('#f5e4be', '#df9b47', bake);
  const crustInner = lerpColor('#fbf1d6', '#e7be7c', bake);

  // Outer puffy crust (cornicione)
  ctx.beginPath();
  const rimPts = 64;
  for (let i = 0; i <= rimPts; i++) {
    const a = (i / rimPts) * Math.PI * 2;
    const jitter = Math.sin(a * 9) * 1.8 + Math.cos(a * 13) * 1.3;
    const r = pizzaR + jitter;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  const crustGrad = ctx.createRadialGradient(0, 0, pizzaR * 0.72, 0, 0, pizzaR);
  crustGrad.addColorStop(0, crustInner);
  crustGrad.addColorStop(0.84, crustMid);
  crustGrad.addColorStop(1, crustOuter);
  ctx.fillStyle = crustGrad;
  ctx.fill();

  // Inner crust shadow ring to give 3D puffy rim
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, pizzaR * 0.85, 0, Math.PI * 2);
  ctx.strokeStyle = lerpColor('#c39b62', '#844416', bake);
  ctx.globalAlpha = lerp(0.45, 0.55, bake);
  ctx.lineWidth = Math.max(4, pizzaR * 0.045);
  ctx.stroke();
  ctx.restore();

  // Wood-fired leopard char blisters along the rim (appear after bake > 0.38)
  if (bake > 0.35) {
    const charStrength = Math.min(1, (bake - 0.35) / 0.65);
    ctx.save();
    for (let i = 0; i < 24; i++) {
      const a = hash2(i, 31) * Math.PI * 2;
      const dist = pizzaR * (0.88 + hash2(i, 32) * 0.1);
      const rx = (4 + hash2(i, 33) * 8) * (pizzaR / 180);
      const ry = (3 + hash2(i, 34) * 5) * (pizzaR / 180);
      ctx.save();
      ctx.translate(Math.cos(a) * dist, Math.sin(a) * dist);
      ctx.rotate(a + Math.PI / 2);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(62, 27, 10, ${0.42 * charStrength})`;
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // SAUCE LAYER
  const sauce = pizza.sauceId ? SAUCE_MAP[pizza.sauceId] : null;
  const coverage = Math.max(0, Math.min(100, pizza.sauceCoverage || 0));
  if (sauce && coverage > 0) {
    const sauceMaxR = pizzaR * 0.83;
    const paintedPts = pizza.sauceStrokes && pizza.sauceStrokes.length > 0 ? pizza.sauceStrokes : null;

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, sauceMaxR, 0, Math.PI * 2);
    ctx.clip();

    const baseSauceColor = lerpColor(sauce.color, darkenHex(sauce.color, 0.16), bake);
    const highSauceColor = lerpColor(sauce.highlight, darkenHex(sauce.highlight, 0.12), bake);

    if (paintedPts && coverage < 88) {
      // Draw user-painted ladle strokes smoothly
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const pt of paintedPts) {
        const px = pt.nx * pizzaR;
        const py = pt.ny * pizzaR;
        const sr = pizzaR * 0.21;
        const g = ctx.createRadialGradient(px, py, 2, px, py, sr);
        g.addColorStop(0, highSauceColor);
        g.addColorStop(0.75, baseSauceColor);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, sr, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Rich swirled full sauce coverage
      const covR = sauceMaxR * (0.45 + 0.55 * Math.min(1, coverage / 85));
      const sg = ctx.createRadialGradient(-covR * 0.15, -covR * 0.15, 6, 0, 0, covR);
      sg.addColorStop(0, highSauceColor);
      sg.addColorStop(0.78, baseSauceColor);
      sg.addColorStop(1, darkenHex(baseSauceColor, 0.14));
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, 0, covR, 0, Math.PI * 2);
      ctx.fill();

      // Subtle spiral ladle marks
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = Math.max(2, pizzaR * 0.02);
      ctx.beginPath();
      for (let t = 0; t < Math.PI * 6; t += 0.2) {
        const sr = (t / (Math.PI * 6)) * covR * 0.9;
        const sx = Math.cos(t) * sr;
        const sy = Math.sin(t) * sr;
        if (t === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      // Herb / spice flecks inside the sauce
      ctx.fillStyle = sauce.fleckColor;
      for (let i = 0; i < 42; i++) {
        const a = hash2(i, 51) * Math.PI * 2;
        const d = Math.sqrt(hash2(i, 52)) * covR * 0.9;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * d, Math.sin(a) * d, Math.max(1.2, pizzaR * 0.011), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // TOPPINGS LAYER (supports unlimited toppings cleanly at 60fps!)
  const toppings = pizza.toppings || [];
  const scaleFactor = pizzaR / 185;
  for (let i = 0; i < toppings.length; i++) {
    const item = toppings[i];
    const tx = item.nx * pizzaR;
    const ty = item.ny * pizzaR;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(item.rot || 0);
    const sc = (item.scale || 1) * scaleFactor;
    ctx.scale(sc, sc);
    drawSingleTopping(ctx, item.type, bake, i);
    ctx.restore();
  }

  // Oven sizzling sheen & melted cheese bubbles during/after baking
  if (bake > 0.25) {
    const sheenAlpha = Math.min(0.24, (bake - 0.25) * 0.3);
    const sheen = ctx.createRadialGradient(-pizzaR * 0.25, -pizzaR * 0.25, 10, 0, 0, pizzaR * 0.85);
    sheen.addColorStop(0, `rgba(255, 240, 200, ${sheenAlpha})`);
    sheen.addColorStop(1, 'rgba(255, 180, 90, 0)');
    ctx.fillStyle = sheen;
    ctx.beginPath();
    ctx.arc(0, 0, pizzaR * 0.85, 0, Math.PI * 2);
    ctx.fill();

    // Subtle animated cheese bubbles when actively baking (0.3 < bake < 0.99)
    if (bake < 0.99 && time > 0) {
      for (let i = 0; i < 8; i++) {
        const a = hash2(i, 81) * Math.PI * 2;
        const d = hash2(i, 82) * pizzaR * 0.65;
        const pulse = (Math.sin(time * 0.008 + i * 2.1) + 1) * 0.5;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * d, Math.sin(a) * d, (2.5 + pulse * 4) * scaleFactor, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 248, 224, ${0.45 * pulse})`;
        ctx.fill();
      }
    }
  }

  // Optional 8-Slice Cut Lines for Showcase "Slice View"
  if (sliced) {
    ctx.save();
    ctx.strokeStyle = 'rgba(54, 24, 10, 0.52)';
    ctx.lineWidth = Math.max(2, 2.5 * scaleFactor);
    for (let s = 0; s < 4; s++) {
      const a = (s * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * -pizzaR, Math.sin(a) * -pizzaR);
      ctx.lineTo(Math.cos(a) * pizzaR, Math.sin(a) * pizzaR);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();

  // Rising aromatic steam wisps (world-space so steam always rises upward!)
  if (drawSteam) {
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const phase = ((time * 0.00055 + i * 0.17) % 1);
      const sx = cx + (i - 2.5) * (pizzaR * 0.28) + Math.sin(time * 0.002 + i * 1.4) * 14;
      const sy = cy + pizzaR * 0.25 - phase * (pizzaR * 1.35);
      const alpha = Math.sin(phase * Math.PI) * 0.34;
      ctx.strokeStyle = `rgba(255, 250, 240, ${alpha})`;
      ctx.lineWidth = 6 - phase * 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy + 24);
      ctx.quadraticCurveTo(sx + Math.sin(phase * 6 + i) * 14, sy + 8, sx - Math.cos(phase * 5 + i) * 10, sy - 16);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Lively floating golden sparkles
  if (drawSparkles) {
    ctx.save();
    for (let i = 0; i < 14; i++) {
      const orbitA = time * 0.0006 * (i % 2 === 0 ? 1 : -0.7) + i * 0.45;
      const dist = pizzaR * (1.06 + (i % 3) * 0.11);
      const x = cx + Math.cos(orbitA) * dist;
      const y = cy + Math.sin(orbitA) * dist;
      const twinkle = (Math.sin(time * 0.004 + i * 1.7) + 1) * 0.5;
      const sz = 2.5 + twinkle * 5.5;
      ctx.fillStyle = `rgba(255, 214, 112, ${0.25 + twinkle * 0.72})`;
      ctx.beginPath();
      ctx.moveTo(x, y - sz);
      ctx.lineTo(x + sz * 0.32, y - sz * 0.32);
      ctx.lineTo(x + sz, y);
      ctx.lineTo(x + sz * 0.32, y + sz * 0.32);
      ctx.lineTo(x, y + sz);
      ctx.lineTo(x - sz * 0.32, y + sz * 0.32);
      ctx.lineTo(x - sz, y);
      ctx.lineTo(x - sz * 0.32, y - sz * 0.32);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

function darkenHex(hex, amount) {
  if (!hex.startsWith('#')) return hex;
  const p = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.round(((p >> 16) & 255) * (1 - amount)));
  const g = Math.max(0, Math.round(((p >> 8) & 255) * (1 - amount)));
  const b = Math.max(0, Math.round((p & 255) * (1 - amount)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function drawSingleTopping(ctx, type, bake, idx) {
  switch (type) {
    case 'mozzarella_fresh': {
      const spread = 1 + bake * 0.18;
      ctx.scale(spread, spread * 0.94);
      ctx.fillStyle = lerpColor('#fffdf6', '#fff2ce', bake);
      ctx.beginPath();
      ctx.ellipse(0, 0, 21, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      if (bake > 0.45) {
        ctx.fillStyle = `rgba(196, 126, 46, ${(bake - 0.45) * 0.75})`;
        ctx.beginPath();
        ctx.arc(4, -3, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'shredded_mozz': {
      ctx.strokeStyle = lerpColor('#fff7d6', '#ffd984', bake);
      ctx.lineWidth = 4.2 + bake * 1.4;
      ctx.lineCap = 'round';
      for (let s = -1; s <= 1; s++) {
        ctx.beginPath();
        ctx.moveTo(-12, s * 5);
        ctx.quadraticCurveTo(0, s * 5 + (s % 2 === 0 ? 4 : -4), 13, s * 4);
        ctx.stroke();
      }
      break;
    }
    case 'ricotta': {
      ctx.fillStyle = lerpColor('#ffffff', '#faecd2', bake);
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.arc(6, 4, 9, 0, Math.PI * 2);
      ctx.arc(-5, 5, 8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'parmesan': {
      ctx.fillStyle = lerpColor('#f7e8bc', '#e5bd6c', bake);
      ctx.beginPath();
      ctx.moveTo(-14, -6);
      ctx.lineTo(13, -9);
      ctx.lineTo(10, 7);
      ctx.lineTo(-11, 5);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'gorgonzola': {
      ctx.fillStyle = lerpColor('#f0ebd8', '#e2d2a8', bake);
      ctx.beginPath();
      ctx.roundRect(-11, -9, 22, 18, 6);
      ctx.fill();
      ctx.fillStyle = '#506d7d';
      ctx.beginPath();
      ctx.arc(-3, -2, 3, 0, Math.PI * 2);
      ctx.arc(4, 3, 2.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'pepperoni': {
      const shrink = 1 - bake * 0.08;
      ctx.scale(shrink, shrink);
      ctx.fillStyle = lerpColor('#c22923', '#8c1712', bake);
      ctx.beginPath();
      ctx.arc(0, 0, 19, 0, Math.PI * 2);
      ctx.fill();
      // Crispy curled rim when baked
      ctx.strokeStyle = lerpColor('#9e1b17', '#540c08', bake);
      ctx.lineWidth = 2.6;
      ctx.stroke();
      // Marbling specks
      ctx.fillStyle = 'rgba(255, 220, 200, 0.45)';
      ctx.beginPath();
      ctx.arc(-6, -5, 2.6, 0, Math.PI * 2);
      ctx.arc(5, 4, 2.2, 0, Math.PI * 2);
      ctx.arc(-2, 7, 1.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'sausage': {
      ctx.fillStyle = lerpColor('#8f5436', '#5e2e18', bake);
      ctx.beginPath();
      ctx.arc(-4, -2, 8.5, 0, Math.PI * 2);
      ctx.arc(5, 2, 7.5, 0, Math.PI * 2);
      ctx.arc(0, -6, 6.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'prosciutto': {
      ctx.fillStyle = lerpColor('#d46a64', '#a8423c', bake);
      ctx.beginPath();
      ctx.moveTo(-20, -6);
      ctx.quadraticCurveTo(-4, -14, 18, -4);
      ctx.quadraticCurveTo(14, 10, -16, 8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 232, 224, 0.72)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.quadraticCurveTo(0, -5, 13, 1);
      ctx.stroke();
      break;
    }
    case 'bacon': {
      ctx.fillStyle = lerpColor('#b8442a', '#7c2411', bake);
      ctx.beginPath();
      ctx.roundRect(-14, -6, 28, 12, 3);
      ctx.fill();
      ctx.fillStyle = lerpColor('#f2c8b6', '#d69772', bake);
      ctx.fillRect(-12, -2, 24, 3.5);
      break;
    }
    case 'chicken': {
      ctx.fillStyle = lerpColor('#ebd0a7', '#c48d49', bake);
      ctx.beginPath();
      ctx.roundRect(-14, -9, 28, 18, 7);
      ctx.fill();
      // Grill marks
      ctx.strokeStyle = 'rgba(84, 42, 16, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, -7); ctx.lineTo(-2, 7);
      ctx.moveTo(2, -7); ctx.lineTo(8, 7);
      ctx.stroke();
      break;
    }
    case 'anchovies': {
      ctx.fillStyle = lerpColor('#7f8fa6', '#566170', bake);
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c8d6e5';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-12, 0); ctx.lineTo(12, 0);
      ctx.stroke();
      break;
    }
    case 'basil': {
      ctx.fillStyle = lerpColor('#2f8f46', '#21592d', bake);
      ctx.beginPath();
      ctx.moveTo(0, -17);
      ctx.quadraticCurveTo(14, -6, 0, 16);
      ctx.quadraticCurveTo(-14, -6, 0, -17);
      ctx.fill();
      ctx.strokeStyle = 'rgba(180, 238, 170, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -12); ctx.lineTo(0, 12);
      ctx.stroke();
      break;
    }
    case 'mushroom': {
      ctx.fillStyle = lerpColor('#d6c1a8', '#9c7853', bake);
      ctx.beginPath();
      ctx.arc(0, -2, 14, Math.PI, 0);
      ctx.lineTo(6, 12);
      ctx.lineTo(-6, 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = lerpColor('#8c6d52', '#5c3e26', bake);
      ctx.beginPath();
      ctx.ellipse(-6, -1, 4, 2.5, 0, 0, Math.PI * 2);
      ctx.ellipse(6, -1, 4, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'red_onion': {
      ctx.strokeStyle = lerpColor('#8e3b7a', '#63224f', bake);
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0.2, Math.PI * 1.45);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(245, 224, 240, 0.8)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 11.5, 0.3, Math.PI * 1.35);
      ctx.stroke();
      break;
    }
    case 'olives': {
      ctx.strokeStyle = '#252126';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.arc(-4, -4, 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'bell_pepper': {
      ctx.strokeStyle = lerpColor('#3ca34b', '#2c6e32', bake);
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0.3, Math.PI * 1.25);
      ctx.stroke();
      break;
    }
    case 'cherry_tomato': {
      ctx.fillStyle = lerpColor('#e03b28', '#b02417', bake);
      ctx.beginPath();
      ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff927a';
      ctx.beginPath();
      ctx.arc(-3.5, -2, 3.5, 0, Math.PI * 2);
      ctx.arc(3.5, 2, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'jalapeno': {
      ctx.fillStyle = lerpColor('#3f9431', '#2c6b22', bake);
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e7f2b3';
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff9d6';
      ctx.beginPath();
      ctx.arc(-2.5, 0, 1.8, 0, Math.PI * 2);
      ctx.arc(2.5, 1, 1.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'garlic': {
      ctx.fillStyle = lerpColor('#f7eed7', '#d19b47', bake);
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'spinach': {
      ctx.fillStyle = lerpColor('#2c7a3b', '#1c4d24', bake);
      ctx.beginPath();
      ctx.ellipse(0, 0, 15, 10, 0.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'pineapple': {
      ctx.fillStyle = lerpColor('#ffd23f', '#d9931c', bake);
      ctx.beginPath();
      ctx.moveTo(-12, 8);
      ctx.lineTo(0, -12);
      ctx.lineTo(12, 8);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'hot_honey': {
      ctx.fillStyle = 'rgba(242, 165, 24, 0.82)';
      ctx.beginPath();
      ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 238, 175, 0.7)';
      ctx.beginPath();
      ctx.arc(-3, -3, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'truffle_shaving': {
      ctx.fillStyle = '#29211d';
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 9, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(196, 175, 150, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-7, -3); ctx.lineTo(7, 3);
      ctx.moveTo(-4, 5); ctx.lineTo(5, -4);
      ctx.stroke();
      break;
    }
    case 'corn': {
      ctx.fillStyle = lerpColor('#ffda47', '#d99b1e', bake);
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.arc((k - 1) * 7, (k % 2) * 4 - 2, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'chili_flakes': {
      ctx.fillStyle = '#cf2415';
      ctx.fillRect(-6, -4, 5, 4);
      ctx.fillRect(2, 1, 5, 4);
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(0, -2, 2.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'gold_leaf': {
      const shimmer = 0.8 + Math.sin(idx * 2.3) * 0.2;
      ctx.fillStyle = `rgba(245, 200, 66, ${shimmer})`;
      ctx.beginPath();
      ctx.moveTo(-11, -5);
      ctx.lineTo(4, -10);
      ctx.lineTo(12, 4);
      ctx.lineTo(-5, 9);
      ctx.closePath();
      ctx.fill();
      break;
    }
    default: {
      ctx.fillStyle = '#d94126';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
