// Chef Gusto AI — Culinary Rating & Taste Prediction Engine

import { SAUCE_MAP, TOPPING_MAP } from './pizza-data.js';

export function evaluatePizzaWithAI(pizza, metrics) {
  const sauce = SAUCE_MAP[pizza.sauceId] || SAUCE_MAP.marinara;
  const toppings = pizza.toppings || [];
  const totalCount = toppings.length;

  // Tally toppings by type & category
  const counts = {};
  const categoryCounts = { cheese: 0, meat: 0, veggie: 0, wild: 0 };
  let sumDist = 0;

  for (const t of toppings) {
    counts[t.type] = (counts[t.type] || 0) + 1;
    const def = TOPPING_MAP[t.type];
    if (def) {
      categoryCounts[def.category] = (categoryCounts[def.category] || 0) + 1;
    }
    sumDist += Math.hypot(t.nx, t.ny);
  }

  const uniqueIds = Object.keys(counts);
  const uniqueCount = uniqueIds.length;

  // 1. Dough & Market Craft (0–25)
  const mistakes = metrics.shopMistakes || 0;
  const kneadQuality = Math.min(1, (metrics.kneadProgress || 100) / 100);
  const doughScore = Math.max(12, Math.round(25 - Math.min(7, mistakes * 1.5) - (1 - kneadQuality) * 8));

  // 2. Sauce Balance (0–25)
  const cov = pizza.sauceCoverage || 0;
  let sauceScore = 10;
  if (cov >= 70) sauceScore = 25;
  else if (cov >= 45) sauceScore = 21;
  else if (cov >= 20) sauceScore = 16;

  // 3. Topping Harmony & Generosity (0–30)
  let toppingScore = 0;
  if (totalCount === 0) {
    // Bare sauce pizza (Marinara-only) — authentic but sparse, keeps score under 80 unless everything else is max
    toppingScore = 6;
  } else {
    // Generosity curve: rewards nice coverage and even celebrates bold unlimited piles!
    let generosity = 14;
    if (totalCount >= 8 && totalCount <= 60) generosity = 16;
    else if (totalCount > 60 && totalCount <= 160) generosity = 15;
    else if (totalCount > 160) generosity = 13; // "Mega Mountain" style!
    else generosity = 8 + totalCount; // 1-7 items

    // Cheese & harmony bonus
    let harmony = 0;
    if (categoryCounts.cheese > 0) harmony += 5;
    if (uniqueCount >= 2) harmony += 3;
    if (uniqueCount >= 3 && uniqueCount <= 8) harmony += 2;

    // Sauce-topping affinity
    let affinityMatches = 0;
    for (const id of uniqueIds) {
      const def = TOPPING_MAP[id];
      if (def && def.affinity.includes(sauce.id)) {
        affinityMatches++;
      }
    }
    const affinityRatio = uniqueCount > 0 ? affinityMatches / uniqueCount : 0;
    harmony += Math.round(affinityRatio * 4);

    // Slight comedic penalty only for ultra-clash combos like heavy anchovies + pineapple + BBQ
    const hasAnchovy = (counts.anchovies || 0) >= 4;
    const hasSweetWild = (counts.pineapple || 0) >= 3 || (counts.hot_honey || 0) >= 6;
    if (hasAnchovy && hasSweetWild && sauce.id === 'bbq') {
      harmony -= 8;
    }

    // Spread balance (not all stacked on 1 exact pixel)
    const avgDist = totalCount > 0 ? sumDist / totalCount : 0;
    if (totalCount >= 6 && avgDist < 0.14) {
      harmony -= 3;
    }

    toppingScore = Math.max(4, Math.min(30, generosity + harmony));
  }

  // 4. 9-Second Wood-Fired Oven Perfection (0–20)
  const bakeScore = pizza.bakeProgress >= 0.98 ? 20 : Math.round((pizza.bakeProgress || 0) * 18);

  // Total Score (1–100)
  let totalScore = Math.max(15, Math.min(100, doughScore + sauceScore + toppingScore + bakeScore));

  // Ensure a well-crafted pizza with cheese + 2+ toppings feels richly rewarding, while bare or messy ones have real stakes
  const isWin = totalScore > 80;

  // Compute Predicted Flavor Profile (0–100 bars)
  const flavor = computeFlavorBars(sauce, counts, totalCount, bakeScore);

  // Sort top ingredients for specific taste commentary
  const rankedToppings = uniqueIds
    .map((id) => ({ id, count: counts[id], def: TOPPING_MAP[id] }))
    .filter((x) => x.def)
    .sort((a, b) => b.count - a.count);

  const title = generatePizzaTitle(sauce, rankedToppings, totalCount);
  const tastePrediction = generateTastePrediction(sauce, rankedToppings, categoryCounts, totalCount, flavor, isWin, mistakes);
  const tasteNotes = generateTasteNotes(sauce, rankedToppings, categoryCounts, totalCount, flavor);

  return {
    score: totalScore,
    isWin,
    title,
    tastePrediction,
    tasteNotes,
    flavorBars: [
      { label: 'Savory / Umami', value: flavor.savory },
      { label: 'Cheesy Melt', value: flavor.creamy },
      { label: 'Tang & Zest', value: flavor.tangy },
      { label: 'Crunch & Char', value: flavor.crunch },
      { label: 'Heat & Spice', value: flavor.spicy },
      { label: 'Sweet Balance', value: flavor.sweet }
    ],
    subscores: [
      { label: 'Market & Dough Craft', score: `${doughScore} / 25` },
      { label: 'Sauce Coverage', score: `${sauceScore} / 25` },
      { label: 'Topping Synergy', score: `${toppingScore} / 30` },
      { label: '9s Wood-Fired Bake', score: `${bakeScore} / 20` }
    ]
  };
}

function computeFlavorBars(sauce, counts, totalCount, bakeScore) {
  let savory = sauce.profile.savory * 0.55;
  let tangy = sauce.profile.tangy * 0.55;
  let creamy = sauce.profile.creamy * 0.5;
  let spicy = sauce.profile.spicy * 0.55;
  let sweet = sauce.profile.sweet * 0.55;
  let crunch = 48 + (bakeScore / 20) * 32;

  if (totalCount > 0) {
    let wSav = 0, wTan = 0, wCre = 0, wSpi = 0, wSwe = 0, wCru = 0;
    for (const [id, c] of Object.entries(counts)) {
      const def = TOPPING_MAP[id];
      if (!def) continue;
      const weight = c / totalCount;
      wSav += def.savory * weight;
      wTan += def.tangy * weight;
      wCre += def.creamy * weight;
      wSpi += def.spicy * weight;
      wSwe += def.sweet * weight;
      wCru += def.crunch * weight;
    }
    savory += wSav * 0.52;
    tangy += wTan * 0.48;
    creamy += wCre * 0.62;
    spicy += wSpi * 0.55;
    sweet += wSwe * 0.5;
    crunch = crunch * 0.62 + wCru * 0.45;

    // Extra boost for super generous cheese or spicy piles
    if ((counts.jalapeno || 0) + (counts.chili_flakes || 0) >= 8) spicy += 16;
    if ((counts.mozzarella_fresh || 0) + (counts.shredded_mozz || 0) + (counts.ricotta || 0) >= 10) creamy += 14;
    if ((counts.hot_honey || 0) + (counts.pineapple || 0) >= 6) sweet += 14;
  }

  const clamp = (v) => Math.max(8, Math.min(99, Math.round(v)));
  return {
    savory: clamp(savory),
    tangy: clamp(tangy),
    creamy: clamp(creamy),
    spicy: clamp(spicy),
    sweet: clamp(sweet),
    crunch: clamp(crunch)
  };
}

function generatePizzaTitle(sauce, ranked, totalCount) {
  if (totalCount === 0) return `Minimalist ${sauce.name} Flatbread`;
  const lead = ranked[0]?.def?.name || 'Artisan';
  const second = ranked[1]?.def?.name;

  if (totalCount >= 100) return `The Infinite ${lead} Colossal`;
  if (totalCount >= 55) return `Overloaded ${lead} Feast`;

  const saucePrefix = {
    marinara: 'Neapolitan',
    alfredo: 'Velvet Garlic',
    pesto: 'Emerald Pesto',
    bbq: 'Smokehouse',
    arrabbiata: 'Inferno',
    truffle: 'Umbrian Truffle',
    buffalo: 'Blazing Buffalo'
  }[sauce.id] || 'Artisan';

  if (second) {
    return `${saucePrefix} ${shortWord(lead)} & ${shortWord(second)}`;
  }
  return `${saucePrefix} ${shortWord(lead)} Special`;
}

function shortWord(name) {
  return name
    .replace('Crispy ', '')
    .replace('Fresh ', '')
    .replace('Shredded ', '')
    .replace('Smoked ', '')
    .replace('Cremini ', '')
    .replace('Golden ', '')
    .replace('Charred ', '')
    .replace('24K Edible ', '24K ');
}

function generateTastePrediction(sauce, ranked, catCounts, totalCount, flavor, isWin, mistakes) {
  if (totalCount === 0) {
    return `Expect a crisp, wood-kissed crust dominated purely by ${sauce.tasteWord}. It tastes clean and rustic, though adding melted cheese and toppings will unlock much deeper texture and richness (and push you past 80!).`;
  }

  const topNames = ranked.slice(0, 3).map((r) => r.def.name.toLowerCase());
  const topListStr =
    topNames.length === 1
      ? topNames[0]
      : topNames.length === 2
      ? `${topNames[0]} and ${topNames[1]}`
      : `${topNames[0]}, ${topNames[1]}, and ${topNames[2]}`;

  const parts = [];

  if (totalCount >= 80) {
    parts.push(`Whoa — ${totalCount} toppings stacked high! Every fork-and-knife bite delivers a towering rush of ${topListStr} cushioned by ${sauce.tasteWord}.`);
  } else if (totalCount >= 35) {
    parts.push(`A gloriously loaded pie (${totalCount} toppings) where ${sauce.tasteWord} anchors waves of ${topListStr}.`);
  } else {
    parts.push(`Your 9-second brick-oven bake creates an airy blistered crust layered with ${sauce.tasteWord} and ${topListStr}.`);
  }

  if (catCounts.cheese > 0 && catCounts.meat > 0) {
    parts.push('Bubbling melted cheese mellows the savory roasted meat oils for a classic pizzeria bite.');
  } else if (catCounts.cheese > 0 && catCounts.veggie > 0) {
    parts.push('Creamy melted cheese balances the sweet roasted aromatics and garden freshness.');
  } else if (catCounts.cheese === 0) {
    parts.push('Going cheeseless makes the sauce and roasted toppings hit sharper and brighter — adding mozzarella could elevate the mouthfeel even higher.');
  }

  if (flavor.spicy >= 65 && flavor.sweet >= 55) {
    parts.push('The sweet-heat contrast lingers deliciously on the finish!');
  } else if (flavor.spicy >= 68) {
    parts.push('Fair warning: it packs a lively, tingly chili kick!');
  } else if (flavor.sweet >= 68) {
    parts.push('Caramelized sweet notes shine through the smoky crust char.');
  } else if (flavor.savory >= 84) {
    parts.push('Deep, lingering umami makes every slice seriously craveable.');
  }

  if (!isWin) {
    if (mistakes >= 4) {
      parts.push('Tip: cleaner shopping accuracy and balanced cheese + toppings will easily push this above 80!');
    } else {
      parts.push('Tip: try piling on a bit more melted cheese or complementary toppings to break past 80 / 100!');
    }
  }

  return parts.join(' ');
}

function generateTasteNotes(sauce, ranked, catCounts, totalCount, flavor) {
  const notes = [];
  if (flavor.crunch >= 70) notes.push('🔥 Blistered Leopard Crust');
  if (catCounts.cheese > 0) notes.push('🧀 Gooey Melt');
  if (flavor.spicy >= 60) notes.push('🌶️ Bold Spice Kick');
  if (flavor.sweet >= 60) notes.push('🍯 Sweet Caramelized Notes');
  if (flavor.savory >= 82) notes.push('✨ Umami Bomb');
  if (totalCount >= 50) notes.push(`⛰️ ${totalCount}-Topping Mountain`);
  if (ranked[0]?.def) notes.push(`${ranked[0].def.emoji} ${ranked[0].def.name} Star`);
  notes.push(`🥄 ${sauce.name}`);
  return notes.slice(0, 5);
}
