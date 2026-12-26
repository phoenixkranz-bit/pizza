// Main application controller for Forno Vivo — Artisan Pizza Minigame

import {
  SHOPPING_LIST,
  MARKET_DECOYS,
  SAUCES,
  SAUCE_MAP,
  TOPPINGS,
  TOPPING_MAP,
  TOPPING_CATEGORIES,
  INITIAL_SHOWCASE_PIZZAS
} from './pizza-data.js';
import { sfx } from './audio.js';
import { drawDoughStation, drawPizza } from './pizza-renderer.js';
import { evaluatePizzaWithAI } from './ai-critic.js';

const STORAGE_CHEF_KEY = 'forno_vivo_chef_v1';
const STORAGE_GALLERY_KEY = 'forno_vivo_gallery_v1';
const STAGE_ORDER = ['shop', 'dough', 'sauce', 'toppings', 'bake', 'judge', 'showcase'];

// Application State
const state = {
  stage: 'auth',
  chef: null, // { firstName, lastName, googleAccount }
  // Stage 1: Market
  marketItems: [],
  collectedIds: new Set(),
  shopMistakes: 0,
  // Stage 2: Dough
  doughAdded: new Set(),
  kneadProgress: 0,
  doughWobble: 0,
  doughRipple: 0,
  // Stage 3 & 4 & 5: Pizza
  pizza: createBlankPizza(),
  selectedToppingId: 'mozzarella_fresh',
  selectedCategory: 'all',
  brushSize: 1,
  // Stage 5: Bake
  baking: false,
  bakeRaf: null,
  // Stage 6: AI Evaluation
  lastEval: null,
  // Stage 7: Showcase
  gallery: [],
  spotlightId: null,
  showcaseSpin: true,
  showcaseSliced: false,
  showcaseRotation: 0,
  showcaseRaf: null,
  heroRaf: null,
  confettiParticles: [],
  confettiRaf: null
};

function createBlankPizza() {
  return {
    sauceId: null,
    sauceCoverage: 0,
    sauceStrokes: [],
    toppings: [],
    bakeProgress: 0
  };
}

// DOM Helpers
const $ = (id) => document.getElementById(id);

function init() {
  loadPersistedData();
  bindGlobalEvents();
  bindAuthEvents();
  bindDoughEvents();
  bindSauceEvents();
  bindToppingsEvents();
  bindBakeEvents();
  bindJudgeEvents();
  bindShowcaseEvents();

  updateGalleryBadge();
  startHeroAnimation();

  if (state.chef) {
    populateAuthFields(state.chef);
    updateChefChip();
  }
  goToStage('auth');
}

function loadPersistedData() {
  try {
    const savedChef = localStorage.getItem(STORAGE_CHEF_KEY);
    if (savedChef) state.chef = JSON.parse(savedChef);
  } catch {
    state.chef = null;
  }

  try {
    const savedGallery = localStorage.getItem(STORAGE_GALLERY_KEY);
    if (savedGallery) {
      const parsed = JSON.parse(savedGallery);
      if (Array.isArray(parsed) && parsed.length > 0) {
        state.gallery = parsed;
      } else {
        state.gallery = [...INITIAL_SHOWCASE_PIZZAS];
      }
    } else {
      state.gallery = [...INITIAL_SHOWCASE_PIZZAS];
    }
  } catch {
    state.gallery = [...INITIAL_SHOWCASE_PIZZAS];
  }
  state.spotlightId = state.gallery[0]?.id || null;
}

function saveChef() {
  try {
    localStorage.setItem(STORAGE_CHEF_KEY, JSON.stringify(state.chef));
  } catch {}
}

function saveGallery() {
  try {
    // Keep up to 24 showcase pizzas so localStorage stays lightweight
    localStorage.setItem(STORAGE_GALLERY_KEY, JSON.stringify(state.gallery.slice(0, 24)));
  } catch {}
}

function updateGalleryBadge() {
  $('galleryCountBadge').textContent = String(state.gallery.length);
  $('showcaseNavBtn').classList.toggle('hidden', state.gallery.length === 0);
}

function updateChefChip() {
  const chip = $('chefChip');
  if (!state.chef) {
    chip.classList.add('hidden');
    return;
  }
  chip.classList.remove('hidden');
  const initials = `${state.chef.firstName[0] || 'C'}${state.chef.lastName[0] || 'H'}`.toUpperCase();
  $('chefAvatar').textContent = initials;
  $('chefNameLabel').textContent = `${state.chef.firstName} ${state.chef.lastName}`;
  $('chefEmailLabel').textContent = state.chef.googleAccount;
}

function populateAuthFields(chef) {
  $('firstNameInput').value = chef.firstName || '';
  $('lastNameInput').value = chef.lastName || '';
  $('googleAccountInput').value = chef.googleAccount || '';
}

function goToStage(stageName) {
  state.stage = stageName;
  document.querySelectorAll('.stage-panel').forEach((el) => el.classList.remove('active'));
  const target = $(`stage-${stageName}`);
  if (target) target.classList.add('active');

  // Update stepper pills
  const idx = STAGE_ORDER.indexOf(stageName);
  document.querySelectorAll('.step-pill').forEach((pill) => {
    const pIdx = STAGE_ORDER.indexOf(pill.dataset.step);
    pill.classList.remove('active', 'done');
    if (pIdx === idx) pill.classList.add('active');
    else if (idx > -1 && pIdx < idx) pill.classList.add('done');
  });

  // Stop stage-specific animation loops when leaving
  if (stageName !== 'showcase' && state.showcaseRaf) {
    cancelAnimationFrame(state.showcaseRaf);
    state.showcaseRaf = null;
  }
  if (stageName === 'showcase') {
    renderShowcaseStage();
  }

  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

/* ============================================================
   GLOBAL EVENTS & HERO ANIMATION
   ============================================================ */
function bindGlobalEvents() {
  $('soundToggleBtn').addEventListener('click', () => {
    const muted = sfx.toggleMute();
    $('soundToggleBtn').textContent = muted ? '🔇' : '🔊';
  });

  $('chefChip').addEventListener('click', () => {
    if (state.chef) populateAuthFields(state.chef);
    goToStage('auth');
  });

  $('showcaseNavBtn').addEventListener('click', () => {
    goToStage('showcase');
  });
}

function startHeroAnimation() {
  const canvas = $('heroPizzaCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const demoPie = INITIAL_SHOWCASE_PIZZAS[0];

  const loop = (t) => {
    if (state.stage === 'auth') {
      drawPizza(ctx, canvas.width, canvas.height, demoPie, {
        showPeel: false,
        rotation: t * 0.00028,
        time: t,
        scale: 1.08,
        drawSteam: true,
        drawSparkles: true
      });
    }
    state.heroRaf = requestAnimationFrame(loop);
  };
  state.heroRaf = requestAnimationFrame(loop);
}

/* ============================================================
   STAGE 0: CHEF SIGN-IN (First Name, Last Name, Google Account)
   ============================================================ */
function bindAuthEvents() {
  $('chefLoginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const firstName = $('firstNameInput').value.trim();
    const lastName = $('lastNameInput').value.trim();
    const googleAccount = $('googleAccountInput').value.trim();
    const errEl = $('authError');

    if (!firstName || !lastName) {
      errEl.textContent = 'Please enter both your first name and last name.';
      errEl.classList.remove('hidden');
      sfx.playWrong();
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(googleAccount)) {
      errEl.textContent = 'Please enter a valid Google account email (e.g. alex@gmail.com). No password needed!';
      errEl.classList.remove('hidden');
      sfx.playWrong();
      return;
    }

    errEl.classList.add('hidden');
    state.chef = { firstName, lastName, googleAccount };
    saveChef();
    updateChefChip();
    sfx.playPickup();
    startNewPizzaRun();
  });

  $('jumpToGalleryFromAuth').addEventListener('click', () => {
    goToStage('showcase');
  });
}

function startNewPizzaRun() {
  state.collectedIds = new Set();
  state.shopMistakes = 0;
  state.doughAdded = new Set();
  state.kneadProgress = 0;
  state.doughWobble = 0;
  state.doughRipple = 0;
  state.pizza = createBlankPizza();
  state.lastEval = null;
  state.baking = false;
  if (state.bakeRaf) {
    cancelAnimationFrame(state.bakeRaf);
    state.bakeRaf = null;
  }

  setupMarketStage();
  goToStage('shop');
}

/* ============================================================
   STAGE 1: NEIGHBORHOOD MARKET SHOPPING
   ============================================================ */
function setupMarketStage() {
  // Shuffle all 6 required items + 8 decoys
  const decoys = shuffle([...MARKET_DECOYS]).slice(0, 8);
  state.marketItems = shuffle([
    ...SHOPPING_LIST.map((x) => ({ ...x, required: true })),
    ...decoys.map((x) => ({ ...x, required: false }))
  ]);

  $('shopFeedback').textContent = 'Click items that match your shopping list!';
  $('shopFeedback').className = 'shop-feedback';
  renderMarketStage();
}

function renderMarketStage() {
  const grid = $('marketGrid');
  grid.innerHTML = '';

  for (const item of state.marketItems) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'market-item';
    const collected = state.collectedIds.has(item.id);
    if (collected) btn.classList.add('collected');
    btn.innerHTML = `
      <span class="item-emoji">${item.emoji}</span>
      <span class="item-name">${item.name}</span>
      <span class="item-aisle">${item.aisle}</span>
    `;
    btn.addEventListener('click', () => handleMarketItemClick(item, btn));
    grid.appendChild(btn);
  }

  // Shopping list paper
  const listEl = $('shoppingListEl');
  listEl.innerHTML = '';
  for (const req of SHOPPING_LIST) {
    const done = state.collectedIds.has(req.id);
    const li = document.createElement('li');
    if (done) li.classList.add('checked');
    li.innerHTML = `
      <span class="check-box">${done ? '✓' : ''}</span>
      <span>${req.emoji} ${req.name}</span>
    `;
    listEl.appendChild(li);
  }

  // Stats & Basket chips
  const count = state.collectedIds.size;
  const total = SHOPPING_LIST.length;
  $('shopProgressText').textContent = `${count} / ${total}`;
  $('shopMistakesText').textContent = String(state.shopMistakes);
  $('basketCountMini').textContent = `${count} ${count === 1 ? 'item' : 'items'}`;

  const chipsEl = $('basketChips');
  if (count === 0) {
    chipsEl.innerHTML = '<span class="empty-muted">Basket is empty...</span>';
  } else {
    chipsEl.innerHTML = '';
    for (const id of state.collectedIds) {
      const found = SHOPPING_LIST.find((x) => x.id === id);
      if (!found) continue;
      const chip = document.createElement('span');
      chip.className = 'mini-chip';
      chip.textContent = `${found.emoji} ${found.name}`;
      chipsEl.appendChild(chip);
    }
  }

  const allDone = count === total;
  const toKitchenBtn = $('toKitchenBtn');
  toKitchenBtn.disabled = !allDone;
  if (allDone) {
    $('shopFeedback').textContent = '🎉 Everything on the list is in your basket! Head to the kitchen!';
    $('shopFeedback').className = 'shop-feedback good';
  }
}

function handleMarketItemClick(item, btnEl) {
  if (state.collectedIds.has(item.id)) return;

  if (item.required) {
    state.collectedIds.add(item.id);
    sfx.playPickup();
    $('shopFeedback').textContent = `Nice! Added ${item.name} to your basket.`;
    $('shopFeedback').className = 'shop-feedback good';
    renderMarketStage();
  } else {
    state.shopMistakes++;
    sfx.playWrong();
    btnEl.classList.remove('shake');
    void btnEl.offsetWidth;
    btnEl.classList.add('shake');
    $('shopMistakesText').textContent = String(state.shopMistakes);
    $('shopFeedback').textContent = item.hint || `Oops! ${item.name} isn't on the pizza shopping list.`;
    $('shopFeedback').className = 'shop-feedback bad';
  }
}

/* ============================================================
   STAGE 2: KITCHEN DOUGH MAKING
   ============================================================ */
function bindDoughEvents() {
  $('toKitchenBtn').addEventListener('click', () => {
    sfx.playPickup();
    setupDoughStage();
    goToStage('dough');
  });

  const canvas = $('doughCanvas');
  let dragging = false;
  let lastPt = null;

  const getPt = (e) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height)
    };
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (state.doughAdded.size < 5) return;
    dragging = true;
    canvas.setPointerCapture(e.pointerId);
    lastPt = getPt(e);
    applyKneadEnergy(6);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragging || state.doughAdded.size < 5) return;
    const pt = getPt(e);
    const dist = Math.hypot(pt.x - lastPt.x, pt.y - lastPt.y);
    if (dist > 14) {
      applyKneadEnergy(Math.min(7, dist * 0.12));
      lastPt = pt;
    }
  });

  const endDrag = () => { dragging = false; lastPt = null; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  $('kneadBoostBtn').addEventListener('click', () => {
    if (state.doughAdded.size < 5) return;
    applyKneadEnergy(12);
  });

  $('toSauceBtn').addEventListener('click', () => {
    sfx.playPickup();
    setupSauceStage();
    goToStage('sauce');
  });
}

function setupDoughStage() {
  const doughItems = SHOPPING_LIST.filter((x) => x.doughStep);
  const container = $('doughIngredientBtns');
  container.innerHTML = '';

  for (const item of doughItems) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dough-ing-btn';
    btn.dataset.id = item.id;
    btn.innerHTML = `<span>${item.emoji} ${item.name}</span><span>+ Pour</span>`;
    btn.addEventListener('click', () => {
      if (state.doughAdded.has(item.id)) return;
      state.doughAdded.add(item.id);
      sfx.playPour();
      btn.classList.add('added');
      btn.disabled = true;
      btn.innerHTML = `<span>${item.emoji} ${item.name}</span><span>✓ In Bowl</span>`;
      updateDoughUI();
    });
    container.appendChild(btn);
  }

  $('kneadControls').classList.add('hidden');
  $('kneadBoostBtn').disabled = false;
  $('kneadBoostBtn').textContent = '🙌 Knead / Stretch (+12%)';
  $('toSauceBtn').disabled = true;
  updateDoughUI();
}

function applyKneadEnergy(amount) {
  if (state.kneadProgress >= 100) return;
  state.kneadProgress = Math.min(100, state.kneadProgress + amount);
  state.doughWobble += 0.9;
  state.doughRipple = 1;
  sfx.playKnead();
  updateDoughUI();

  // Decay ripple smoothly
  const fade = () => {
    if (state.doughRipple > 0.03) {
      state.doughRipple *= 0.84;
      renderDoughCanvas();
      requestAnimationFrame(fade);
    } else {
      state.doughRipple = 0;
      renderDoughCanvas();
    }
  };
  requestAnimationFrame(fade);
}

function updateDoughUI() {
  const allAdded = state.doughAdded.size >= 5;
  const kneadPct = Math.round(state.kneadProgress);
  const meterPct = allAdded ? kneadPct : Math.round((state.doughAdded.size / 5) * 100);

  $('doughProgressBar').style.width = `${meterPct}%`;
  $('doughPercentText').textContent = `${meterPct}%`;

  if (!allAdded) {
    $('doughStageLabel').textContent = `Mixing (${state.doughAdded.size}/5)`;
    $('doughInstruction').textContent = 'First, toss your 5 dough ingredients into the mixing bowl!';
    $('doughOverlayHint').textContent = 'Pour all 5 dough ingredients from the ingredient list';
  } else if (state.kneadProgress < 100) {
    $('doughStageLabel').textContent = 'Kneading & Stretching';
    $('doughInstruction').textContent = 'Rub and drag across the dough (or press Knead) to stretch it into a round crust!';
    $('doughOverlayHint').textContent = `Keep kneading! ${kneadPct}%`;
    $('kneadControls').classList.remove('hidden');
    $('kneadBoostBtn').disabled = false;
    $('kneadBoostBtn').textContent = '🙌 Knead / Stretch (+12%)';
  } else {
    $('doughStageLabel').textContent = 'Ready for Sauce!';
    $('doughInstruction').textContent = 'Perfetto! Your hand-stretched dough has an airy, puffy cornicione rim.';
    $('doughOverlayHint').textContent = '✨ Dough stretched to perfection!';
    $('kneadBoostBtn').disabled = true;
    $('kneadBoostBtn').textContent = '✓ Dough Stretched!';
    $('toSauceBtn').disabled = false;
  }

  renderDoughCanvas();
}

function renderDoughCanvas() {
  const canvas = $('doughCanvas');
  const ctx = canvas.getContext('2d');
  drawDoughStation(ctx, canvas.width, canvas.height, {
    allAdded: state.doughAdded.size >= 5,
    addedSet: state.doughAdded,
    kneadProgress: state.kneadProgress,
    wobble: state.doughWobble,
    ripple: state.doughRipple
  });
}

/* ============================================================
   STAGE 3: SAUCE SELECTION & LADLE SWIRL
   ============================================================ */
function bindSauceEvents() {
  const canvas = $('sauceCanvas');
  let painting = false;

  const paintAt = (e) => {
    if (!state.pizza.sauceId) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const pizzaR = canvas.width * 0.39;
    const nx = (x - cx) / pizzaR;
    const ny = (y - cy) / pizzaR;
    if (Math.hypot(nx, ny) <= 0.8) {
      const strokes = state.pizza.sauceStrokes;
      const last = strokes[strokes.length - 1];
      if (!last || Math.hypot(nx - last.nx, ny - last.ny) > 0.08) {
        strokes.push({ nx, ny });
        state.pizza.sauceCoverage = Math.min(100, Math.round(strokes.length * 4.5));
        if (strokes.length % 3 === 0) sfx.playSwirl();
        updateSauceUI();
      }
    }
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (!state.pizza.sauceId) return;
    painting = true;
    canvas.setPointerCapture(e.pointerId);
    paintAt(e);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (painting) paintAt(e);
  });

  const stop = () => { painting = false; };
  canvas.addEventListener('pointerup', stop);
  canvas.addEventListener('pointercancel', stop);

  $('autoSwirlBtn').addEventListener('click', () => {
    if (!state.pizza.sauceId) return;
    sfx.playSwirl();
    state.pizza.sauceStrokes = [];
    state.pizza.sauceCoverage = 94;
    updateSauceUI();
  });

  $('clearSauceBtn').addEventListener('click', () => {
    state.pizza.sauceStrokes = [];
    state.pizza.sauceCoverage = 0;
    updateSauceUI();
  });

  $('toToppingsBtn').addEventListener('click', () => {
    sfx.playPickup();
    setupToppingsStage();
    goToStage('toppings');
  });
}

function setupSauceStage() {
  const list = $('sauceOptionsList');
  list.innerHTML = '';

  for (const sauce of SAUCES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sauce-card';
    if (state.pizza.sauceId === sauce.id) btn.classList.add('selected');
    btn.innerHTML = `
      <span class="sauce-swatch" style="background: radial-gradient(circle at 35% 35%, ${sauce.highlight}, ${sauce.color});"></span>
      <span>
        <strong>${sauce.name}</strong>
        <small>${sauce.desc}</small>
      </span>
    `;
    btn.addEventListener('click', () => {
      state.pizza.sauceId = sauce.id;
      if (state.pizza.sauceCoverage < 15) {
        // Give a starter center ladle dollop immediately so picking a sauce feels rewarding!
        state.pizza.sauceStrokes = [{ nx: 0, ny: 0 }, { nx: 0.14, ny: 0.08 }, { nx: -0.12, ny: 0.1 }, { nx: 0.02, ny: -0.14 }];
        state.pizza.sauceCoverage = 22;
      }
      sfx.playSwirl();
      document.querySelectorAll('.sauce-card').forEach((c) => c.classList.remove('selected'));
      btn.classList.add('selected');
      updateSauceUI();
    });
    list.appendChild(btn);
  }

  updateSauceUI();
}

function updateSauceUI() {
  const cov = state.pizza.sauceCoverage;
  $('sauceCoverageBar').style.width = `${cov}%`;
  $('sauceCoverageText').textContent = `${cov}%`;
  $('autoSwirlBtn').disabled = !state.pizza.sauceId;
  $('toToppingsBtn').disabled = !state.pizza.sauceId || cov < 20;

  if (!state.pizza.sauceId) {
    $('sauceCanvasHint').textContent = 'Pick a sauce from the Sauce Selector to grab your ladle!';
  } else if (cov < 75) {
    $('sauceCanvasHint').textContent = 'Drag across the dough to swirl your sauce — or tap Perfect Ladle Swirl!';
  } else {
    $('sauceCanvasHint').textContent = `✨ ${SAUCE_MAP[state.pizza.sauceId].name} swirled smoothly!`;
  }

  const canvas = $('sauceCanvas');
  drawPizza(canvas.getContext('2d'), canvas.width, canvas.height, state.pizza, { showPeel: true });
}

/* ============================================================
   STAGE 4: UNLIMITED TOPPINGS BAR ("NO LIMITS!")
   ============================================================ */
function bindToppingsEvents() {
  const canvas = $('toppingsCanvas');
  let dragging = false;
  let lastPlaceTime = 0;

  const placeAtEvent = (e, burstCount) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const pizzaR = canvas.width * 0.39;
    const baseNx = (x - cx) / pizzaR;
    const baseNy = (y - cy) / pizzaR;

    if (Math.hypot(baseNx, baseNy) > 0.84) return;

    for (let i = 0; i < burstCount; i++) {
      const spread = burstCount === 1 ? 0 : 0.22;
      let nx = baseNx + (Math.random() - 0.5) * spread * 2;
      let ny = baseNy + (Math.random() - 0.5) * spread * 2;
      const d = Math.hypot(nx, ny);
      if (d > 0.78) {
        nx = (nx / d) * 0.76;
        ny = (ny / d) * 0.76;
      }
      state.pizza.toppings.push({
        type: state.selectedToppingId,
        nx,
        ny,
        rot: Math.random() * Math.PI * 2,
        scale: 0.85 + Math.random() * 0.32
      });
    }
    sfx.playPop();
    updateToppingsUI();
  };

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    canvas.setPointerCapture(e.pointerId);
    lastPlaceTime = performance.now();
    placeAtEvent(e, state.brushSize);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const now = performance.now();
    if (now - lastPlaceTime > 55) {
      lastPlaceTime = now;
      placeAtEvent(e, Math.min(3, state.brushSize));
    }
  });

  const endDrag = () => { dragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  // Brush size buttons
  document.querySelectorAll('[data-brush]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.brushSize = Number(btn.dataset.brush) || 1;
      document.querySelectorAll('[data-brush]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Scatter +10 anywhere on pizza (truly no limits!)
  $('showerToppingBtn').addEventListener('click', () => {
    for (let i = 0; i < 10; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.sqrt(Math.random()) * 0.76;
      state.pizza.toppings.push({
        type: state.selectedToppingId,
        nx: Math.cos(angle) * dist,
        ny: Math.sin(angle) * dist,
        rot: Math.random() * Math.PI * 2,
        scale: 0.85 + Math.random() * 0.32
      });
    }
    sfx.playPop();
    updateToppingsUI();
  });

  $('undoToppingBtn').addEventListener('click', () => {
    if (state.pizza.toppings.length === 0) return;
    state.pizza.toppings.pop();
    updateToppingsUI();
  });

  $('clearToppingsBtn').addEventListener('click', () => {
    state.pizza.toppings = [];
    updateToppingsUI();
  });

  $('toBakeBtn').addEventListener('click', () => {
    sfx.playPickup();
    setupBakeStage();
    goToStage('bake');
  });
}

function setupToppingsStage() {
  renderToppingTabs();
  renderToppingsGrid();
  updateToppingsUI();
}

function renderToppingTabs() {
  const tabs = $('toppingCategoryTabs');
  tabs.innerHTML = '';
  for (const cat of TOPPING_CATEGORIES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `btn btn-chip ${state.selectedCategory === cat.id ? 'active' : ''}`;
    btn.textContent = cat.label;
    btn.addEventListener('click', () => {
      state.selectedCategory = cat.id;
      renderToppingTabs();
      renderToppingsGrid();
    });
    tabs.appendChild(btn);
  }
}

function renderToppingsGrid() {
  const grid = $('toppingsGrid');
  grid.innerHTML = '';

  const counts = tallyToppings();
  const filtered = state.selectedCategory === 'all'
    ? TOPPINGS
    : TOPPINGS.filter((t) => t.category === state.selectedCategory);

  for (const t of filtered) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `topping-btn ${state.selectedToppingId === t.id ? 'selected' : ''}`;
    const c = counts[t.id] || 0;
    btn.innerHTML = `
      ${c > 0 ? `<span class="t-count">${c}</span>` : ''}
      <span class="t-icon">${t.emoji}</span>
      <span class="t-label">${t.name}</span>
    `;
    btn.addEventListener('click', () => {
      state.selectedToppingId = t.id;
      renderToppingsGrid();
      $('toppingsHint').textContent = `Selected: ${t.emoji} ${t.name} — click or drag on the pizza! (No limits!)`;
    });
    grid.appendChild(btn);
  }
}

function tallyToppings() {
  const map = {};
  for (const item of state.pizza.toppings) {
    map[item.type] = (map[item.type] || 0) + 1;
  }
  return map;
}

function updateToppingsUI() {
  const total = state.pizza.toppings.length;
  const counts = tallyToppings();
  const uniqueEntries = Object.entries(counts);

  $('toppingCountText').textContent = String(total);
  $('uniqueToppingCountText').textContent = String(uniqueEntries.length);

  // Update summary chips
  const summaryEl = $('toppingSummaryChips');
  if (total === 0) {
    summaryEl.innerHTML = '<span class="empty-muted">No toppings placed yet — add as many as you want!</span>';
  } else {
    summaryEl.innerHTML = '';
    for (const [id, c] of uniqueEntries.sort((a, b) => b[1] - a[1])) {
      const def = TOPPING_MAP[id];
      if (!def) continue;
      const chip = document.createElement('span');
      chip.className = 'mini-chip';
      chip.textContent = `${def.emoji} ${def.name} ×${c}`;
      summaryEl.appendChild(chip);
    }
  }

  renderToppingsGrid();

  const canvas = $('toppingsCanvas');
  drawPizza(canvas.getContext('2d'), canvas.width, canvas.height, state.pizza, { showPeel: true });
}

/* ============================================================
   STAGE 5: 9-SECOND WOOD-FIRED OVEN
   ============================================================ */
function bindBakeEvents() {
  $('startBakeBtn').addEventListener('click', () => {
    if (state.baking) return;
    runNineSecondBake();
  });
}

function setupBakeStage() {
  state.pizza.bakeProgress = 0;
  state.baking = false;
  $('bakeTimerText').textContent = '9.0s';
  $('bakeProgressFill').style.width = '0%';
  $('bakeStatusLine').textContent = 'Slide your pizza into the roaring brick oven when you’re ready.';
  $('startBakeBtn').disabled = false;
  $('startBakeBtn').textContent = '🔥 Start 9-Second Bake';
  document.querySelector('.oven-chamber').classList.remove('baking');

  const canvas = $('bakeCanvas');
  drawPizza(canvas.getContext('2d'), canvas.width, canvas.height, state.pizza, { showPeel: true });
}

function runNineSecondBake() {
  state.baking = true;
  const chamber = document.querySelector('.oven-chamber');
  chamber.classList.add('baking');
  $('startBakeBtn').disabled = true;
  $('startBakeBtn').textContent = '🔥 Baking in Brick Oven...';

  const BAKE_DURATION_MS = 9000;
  const startTime = performance.now();
  let lastWholeSecond = 9;
  const canvas = $('bakeCanvas');
  const ctx = canvas.getContext('2d');

  const tick = (now) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / BAKE_DURATION_MS);
    const remaining = Math.max(0, (BAKE_DURATION_MS - elapsed) / 1000);
    state.pizza.bakeProgress = progress;

    $('bakeTimerText').textContent = `${remaining.toFixed(1)}s`;
    $('bakeProgressFill').style.width = `${progress * 100}%`;

    const wholeSec = Math.ceil(remaining);
    if (wholeSec < lastWholeSecond && wholeSec > 0) {
      lastWholeSecond = wholeSec;
      sfx.playOvenTick(wholeSec <= 3);
    }

    if (progress < 0.33) {
      $('bakeStatusLine').textContent = 'Crust is rising and warming at 900°F...';
    } else if (progress < 0.66) {
      $('bakeStatusLine').textContent = 'Cheese is bubbling and toppings are sizzling!';
    } else if (progress < 1) {
      $('bakeStatusLine').textContent = 'Golden leopard char forming on the crust rim!';
    }

    drawPizza(ctx, canvas.width, canvas.height, state.pizza, {
      showPeel: true,
      time: now,
      drawSteam: progress > 0.45
    });

    if (progress < 1) {
      state.bakeRaf = requestAnimationFrame(tick);
    } else {
      state.baking = false;
      chamber.classList.remove('baking');
      $('bakeTimerText').textContent = '0.0s';
      $('bakeStatusLine').textContent = '🔔 Ding! Fresh out of the brick oven — sending to Chef Gusto AI!';
      sfx.playOvenDone();
      setTimeout(() => {
        runAICritiqueStage();
      }, 650);
    }
  };

  state.bakeRaf = requestAnimationFrame(tick);
}

/* ============================================================
   STAGE 6: AI CRITIC & TASTE PREDICTOR
   ============================================================ */
function bindJudgeEvents() {
  $('enterShowcaseBtn').addEventListener('click', () => {
    sfx.playWinFanfare();
    goToStage('showcase');
  });

  $('retryFromToppingsBtn').addEventListener('click', () => {
    state.pizza.bakeProgress = 0;
    setupToppingsStage();
    goToStage('toppings');
  });

  $('bakeAnotherFromJudgeBtn').addEventListener('click', () => {
    startNewPizzaRun();
  });
}

function runAICritiqueStage() {
  goToStage('judge');
  $('aiScanningOverlay').classList.remove('hidden');
  $('aiResultLayout').classList.add('hidden');

  const scanSteps = [
    'Scanning crust blister & 9-second wood-fired char...',
    'Measuring sauce-to-crust balance and moisture...',
    `Analyzing ${state.pizza.toppings.length} toppings & flavor synergy...`,
    'Predicting taste profile & final culinary score...'
  ];

  let stepIdx = 0;
  $('aiScanStep').textContent = scanSteps[0];
  const stepTimer = setInterval(() => {
    stepIdx++;
    if (stepIdx < scanSteps.length) {
      $('aiScanStep').textContent = scanSteps[stepIdx];
    }
  }, 430);

  const evalResult = evaluatePizzaWithAI(state.pizza, {
    shopMistakes: state.shopMistakes,
    kneadProgress: state.kneadProgress
  });
  state.lastEval = evalResult;

  setTimeout(() => {
    clearInterval(stepTimer);
    $('aiScanningOverlay').classList.add('hidden');
    $('aiResultLayout').classList.remove('hidden');
    displayAIResults(evalResult);
  }, 1850);
}

function displayAIResults(result) {
  const chefName = state.chef ? `${state.chef.firstName} ${state.chef.lastName}` : 'Guest Chef';
  const googleAccount = state.chef ? state.chef.googleAccount : 'guest@gmail.com';

  // Render finished pizza on judge canvas
  const canvas = $('judgeCanvas');
  drawPizza(canvas.getContext('2d'), canvas.width, canvas.height, state.pizza, {
    showPeel: false,
    scale: 1.06
  });

  $('aiPizzaName').textContent = result.title;
  $('judgeChefCredit').textContent = `By ${chefName} · ${googleAccount}`;

  const banner = $('verdictBanner');
  banner.className = `verdict-banner ${result.isWin ? 'win' : 'lose'}`;
  $('verdictBadge').textContent = result.isWin
    ? `🏆 WINNER! SCORED ${result.score} / 100 (OVER 80!)`
    : `🍽️ SCORED ${result.score} / 100 — NEEDS OVER 80 TO WIN`;

  $('verdictHeadline').textContent = result.isWin
    ? 'Bellissimo! You Won!'
    : 'So Close! Give It Another Spin';
  $('verdictSubtext').textContent = result.isWin
    ? 'Your masterpiece beat 80/100 and is ready for the Lively Pizza Display!'
    : 'You need a score over 80 to unlock the Lively Showcase — tweak your toppings and rebake!';

  $('aiTastePrediction').textContent = result.tastePrediction;

  const notesEl = $('aiTasteNotes');
  notesEl.innerHTML = '';
  for (const note of result.tasteNotes) {
    const span = document.createElement('span');
    span.className = 'taste-chip';
    span.textContent = note;
    notesEl.appendChild(span);
  }

  // Flavor bars
  const barsEl = $('flavorBars');
  barsEl.innerHTML = '';
  for (const bar of result.flavorBars) {
    const row = document.createElement('div');
    row.className = 'flavor-row';
    row.innerHTML = `
      <span>${bar.label}</span>
      <div class="flavor-track"><div class="flavor-fill" style="width:${bar.value}%"></div></div>
      <strong>${bar.value}</strong>
    `;
    barsEl.appendChild(row);
  }

  // Subscores
  const subEl = $('subscoreGrid');
  subEl.innerHTML = '';
  for (const s of result.subscores) {
    const div = document.createElement('div');
    div.className = 'subscore-card';
    div.innerHTML = `<span>${s.label}</span><strong>${s.score}</strong>`;
    subEl.appendChild(div);
  }

  // Animate score ring & counter
  animateScoreCounter(result.score, result.isWin);

  // Show win vs retry buttons
  $('enterShowcaseBtn').classList.toggle('hidden', !result.isWin);
  $('retryFromToppingsBtn').classList.toggle('hidden', result.isWin);

  if (result.isWin) {
    sfx.playWinFanfare();
    launchConfetti();
    // Save directly to Lively Showcase gallery so it's live right away!
    const showcaseEntry = {
      id: `pie-${Date.now()}`,
      title: result.title,
      chefName,
      googleAccount,
      score: result.score,
      sauceId: state.pizza.sauceId,
      sauceCoverage: state.pizza.sauceCoverage,
      bakeProgress: 1,
      cheers: 1,
      tasteQuote: result.tastePrediction,
      tasteNotes: result.tasteNotes,
      // Store up to 600 toppings cleanly in saved gallery
      toppings: state.pizza.toppings.slice(0, 600)
    };
    state.gallery.unshift(showcaseEntry);
    state.spotlightId = showcaseEntry.id;
    saveGallery();
    updateGalleryBadge();
  } else {
    sfx.playTryAgain();
  }
}

function animateScoreCounter(targetScore, isWin) {
  const numEl = $('aiScoreNumber');
  const ring = $('scoreRing');
  const ringColor = isWin ? '#2f7d4a' : '#f08c28';
  const start = performance.now();
  const dur = 950;

  const step = (now) => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    const current = Math.round(eased * targetScore);
    numEl.textContent = String(current);
    const deg = Math.round((current / 100) * 360);
    ring.style.background = `conic-gradient(${ringColor} ${deg}deg, #f0dfc8 ${deg}deg)`;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ============================================================
   STAGE 7: LIVELY PIZZA DISPLAY SHOWCASE
   ============================================================ */
function bindShowcaseEvents() {
  $('toggleSpinBtn').addEventListener('click', () => {
    state.showcaseSpin = !state.showcaseSpin;
    $('toggleSpinBtn').classList.toggle('active', state.showcaseSpin);
  });

  $('toggleSliceBtn').addEventListener('click', () => {
    state.showcaseSliced = !state.showcaseSliced;
    $('toggleSliceBtn').classList.toggle('active', state.showcaseSliced);
    sfx.playPop();
  });

  $('cheerBtn').addEventListener('click', () => {
    const current = getSpotlightPizza();
    if (!current) return;
    current.cheers = (current.cheers || 0) + 1;
    $('cheerCount').textContent = String(current.cheers);
    saveGallery();
    renderGalleryGrid();
    sfx.playCheer();
    launchConfetti(36);
  });

  $('downloadPizzaBtn').addEventListener('click', () => {
    const canvas = $('livelyShowcaseCanvas');
    const current = getSpotlightPizza();
    const link = document.createElement('a');
    link.download = `${(current?.title || 'my-pizza').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  });

  $('makeNewPizzaBtn').addEventListener('click', () => {
    if (!state.chef) {
      goToStage('auth');
    } else {
      startNewPizzaRun();
    }
  });
}

function getSpotlightPizza() {
  return state.gallery.find((p) => p.id === state.spotlightId) || state.gallery[0] || null;
}

function renderShowcaseStage() {
  const pie = getSpotlightPizza();
  if (!pie) return;

  $('spotlightTitle').textContent = pie.title;
  $('spotlightChef').textContent = `Crafted live by ${pie.chefName} (${pie.googleAccount})`;
  $('spotlightScore').textContent = `${pie.score} / 100`;
  $('spotlightTasteQuote').textContent = pie.tasteQuote;
  $('cheerCount').textContent = String(pie.cheers || 0);
  $('spotlightSauce').textContent = SAUCE_MAP[pie.sauceId]?.name || 'Artisan Sauce';
  $('spotlightToppingsCount').textContent = `${pie.toppings.length} toppings`;
  $('spotlightAccount').textContent = pie.googleAccount;

  const tagsEl = $('spotlightTags');
  tagsEl.innerHTML = '';
  for (const tag of pie.tasteNotes || []) {
    const span = document.createElement('span');
    span.className = 'taste-chip';
    span.textContent = tag;
    tagsEl.appendChild(span);
  }

  renderGalleryGrid();
  startLivelyShowcaseLoop();
}

function renderGalleryGrid() {
  const grid = $('showcaseGalleryGrid');
  grid.innerHTML = '';
  $('galleryTotalLabel').textContent = `${state.gallery.length} Winning ${state.gallery.length === 1 ? 'Pizza' : 'Pizzas'}`;

  for (const pie of state.gallery) {
    const card = document.createElement('article');
    card.className = `gallery-card ${pie.id === state.spotlightId ? 'active' : ''}`;
    card.innerHTML = `
      <div class="gallery-thumb-wrap">
        <canvas width="180" height="180"></canvas>
        <span class="gallery-score-badge">${pie.score}/100</span>
      </div>
      <div>
        <h4>${pie.title}</h4>
        <div class="gallery-card-meta">${pie.chefName} · ${pie.googleAccount}</div>
        <div class="gallery-card-meta">${pie.toppings.length} toppings · 👏 ${pie.cheers || 0}</div>
      </div>
    `;
    const thumbCanvas = card.querySelector('canvas');
    drawPizza(thumbCanvas.getContext('2d'), 180, 180, pie, {
      showPeel: false,
      scale: 1.05
    });

    card.addEventListener('click', () => {
      state.spotlightId = pie.id;
      sfx.playPop();
      renderShowcaseStage();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    grid.appendChild(card);
  }
}

function startLivelyShowcaseLoop() {
  if (state.showcaseRaf) cancelAnimationFrame(state.showcaseRaf);
  const canvas = $('livelyShowcaseCanvas');
  const ctx = canvas.getContext('2d');
  let lastT = performance.now();

  const frame = (t) => {
    const dt = Math.min(50, t - lastT);
    lastT = t;
    const pie = getSpotlightPizza();
    if (!pie || state.stage !== 'showcase') return;

    if (state.showcaseSpin) {
      state.showcaseRotation += dt * 0.00042;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Subtle glowing pedestal halo
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const pulse = 1 + Math.sin(t * 0.003) * 0.04;
    const halo = ctx.createRadialGradient(cx, cy, 40, cx, cy, 240 * pulse);
    halo.addColorStop(0, 'rgba(255, 185, 80, 0.28)');
    halo.addColorStop(0.65, 'rgba(217, 65, 38, 0.1)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Floating gentle vertical bob
    ctx.save();
    ctx.translate(0, Math.sin(t * 0.0024) * 6);
    drawPizza(ctx, canvas.width, canvas.height, pie, {
      showPeel: false,
      rotation: state.showcaseRotation,
      sliced: state.showcaseSliced,
      time: t,
      scale: 1.02,
      drawSteam: true,
      drawSparkles: true,
      clear: false
    });
    ctx.restore();

    state.showcaseRaf = requestAnimationFrame(frame);
  };

  state.showcaseRaf = requestAnimationFrame(frame);
}

/* ============================================================
   CONFETTI CELEBRATION OVERLAY
   ============================================================ */
function launchConfetti(count = 90) {
  const canvas = $('confettiCanvas');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');
  const colors = ['#d94126', '#f5b938', '#2f7d4a', '#ff8552', '#fff3d6'];

  for (let i = 0; i < count; i++) {
    state.confettiParticles.push({
      x: canvas.width * (0.2 + Math.random() * 0.6),
      y: -20 - Math.random() * 100,
      vx: (Math.random() - 0.5) * 6,
      vy: 2.5 + Math.random() * 4.5,
      size: 6 + Math.random() * 7,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.2,
      color: colors[i % colors.length],
      life: 1
    });
  }

  if (state.confettiRaf) return;
  const loop = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    state.confettiParticles = state.confettiParticles.filter((p) => p.y < canvas.height + 30 && p.life > 0.02);
    for (const p of state.confettiParticles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.rot += p.vrot;
      p.life -= 0.005;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      ctx.restore();
    }
    if (state.confettiParticles.length > 0) {
      state.confettiRaf = requestAnimationFrame(loop);
    } else {
      state.confettiRaf = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };
  state.confettiRaf = requestAnimationFrame(loop);
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Boot the app!
init();
