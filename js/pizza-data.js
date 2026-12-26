// Core ingredients, sauces, toppings, and pre-seeded showcase pies

export const SHOPPING_LIST = [
  { id: 'flour', name: '00 Pizza Flour', emoji: '🌾', aisle: 'Baking Aisle', doughStep: true },
  { id: 'yeast', name: 'Active Dry Yeast', emoji: '🫧', aisle: 'Baking Aisle', doughStep: true },
  { id: 'water', name: 'Warm Spring Water', emoji: '💧', aisle: 'Beverages', doughStep: true },
  { id: 'olive_oil', name: 'Extra Virgin Olive Oil', emoji: '🫒', aisle: 'Pantry', doughStep: true },
  { id: 'salt', name: 'Fine Sea Salt', emoji: '🧂', aisle: 'Spices', doughStep: true },
  { id: 'mozzarella', name: 'Fresh Mozzarella', emoji: '🧀', aisle: 'Cheese Counter', doughStep: false }
];

export const MARKET_DECOYS = [
  { id: 'pancake_mix', name: 'Pancake Mix', emoji: '🥞', aisle: 'Breakfast', hint: 'Fluffy pancakes are great, just not for pizza dough!' },
  { id: 'maple_syrup', name: 'Maple Syrup', emoji: '🍁', aisle: 'Breakfast', hint: 'Way too sticky for authentic pizza dough!' },
  { id: 'mayo', name: 'Mayonnaise Jar', emoji: '🫙', aisle: 'Condiments', hint: 'Put the mayo back — grab Extra Virgin Olive Oil instead!' },
  { id: 'marshmallow', name: 'Mini Marshmallows', emoji: '☁️', aisle: 'Candy Aisle', hint: 'Dessert aisle! Stick to the shopping list.' },
  { id: 'soy_sauce', name: 'Soy Sauce', emoji: '🍶', aisle: 'Condiments', hint: 'Not on the list — we need Fine Sea Salt for the dough!' },
  { id: 'peanut_butter', name: 'Peanut Butter', emoji: '🥜', aisle: 'Spreads', hint: 'Save the PB for sandwiches, Chef!' },
  { id: 'vinegar', name: 'Apple Cider Vinegar', emoji: '🧪', aisle: 'Pantry', hint: 'Oops, check the list — Warm Spring Water, not vinegar!' },
  { id: 'canned_peas', name: 'Canned Sweet Peas', emoji: '🫛', aisle: 'Canned Goods', hint: 'Not on our artisan pizza shopping list!' },
  { id: 'icing_sugar', name: 'Powdered Sugar', emoji: '🧁', aisle: 'Baking Aisle', hint: 'Careful! That looks like flour, but we need 00 Pizza Flour.' },
  { id: 'ketchup', name: 'Tomato Ketchup', emoji: '🍅', aisle: 'Condiments', hint: 'No ketchup! We have real artisan sauces back in the kitchen.' }
];

export const SAUCES = [
  {
    id: 'marinara',
    name: 'San Marzano Marinara',
    desc: 'Bright sun-ripened tomato, sweet basil & oregano',
    color: '#c93320',
    highlight: '#e35339',
    fleckColor: '#2f6e3a',
    profile: { savory: 78, tangy: 86, creamy: 15, spicy: 22, sweet: 42 },
    tasteWord: 'bright San Marzano tomato tang'
  },
  {
    id: 'alfredo',
    name: 'Creamy Garlic Alfredo',
    desc: 'Velvety roasted garlic & aged parmigiano cream',
    color: '#f2e6cc',
    highlight: '#fff9eb',
    fleckColor: '#5c4d3c',
    profile: { savory: 82, tangy: 18, creamy: 95, spicy: 10, sweet: 24 },
    tasteWord: 'silky roasted-garlic parmesan cream'
  },
  {
    id: 'pesto',
    name: 'Basil Pesto Genovese',
    desc: 'Crushed sweet basil, toasted pine nuts & olive oil',
    color: '#3f7d32',
    highlight: '#5ea148',
    fleckColor: '#dce6a8',
    profile: { savory: 84, tangy: 32, creamy: 48, spicy: 14, sweet: 26 },
    tasteWord: 'fragrant herbaceous Genoese basil'
  },
  {
    id: 'bbq',
    name: 'Smoky Sweet BBQ',
    desc: 'Hickory-smoked molasses & tangy brown sugar glaze',
    color: '#732917',
    highlight: '#9c3e25',
    fleckColor: '#3d150c',
    profile: { savory: 74, tangy: 68, creamy: 20, spicy: 36, sweet: 88 },
    tasteWord: 'caramelized hickory-smoke sweetness'
  },
  {
    id: 'arrabbiata',
    name: 'Spicy Arrabbiata',
    desc: 'Fiery Calabrian chili tomato sauce with roasted garlic',
    color: '#b81d18',
    highlight: '#e03926',
    fleckColor: '#ffd166',
    profile: { savory: 80, tangy: 82, creamy: 12, spicy: 86, sweet: 28 },
    tasteWord: 'bold Calabrian chili kick'
  },
  {
    id: 'truffle',
    name: 'Black Truffle Bianca',
    desc: 'Whipped ricotta cream infused with Umbrian black truffle',
    color: '#e8dcc3',
    highlight: '#f7f0e1',
    fleckColor: '#29221c',
    profile: { savory: 94, tangy: 16, creamy: 90, spicy: 8, sweet: 18 },
    tasteWord: 'earthy, luxurious black truffle aroma'
  },
  {
    id: 'buffalo',
    name: 'Hot Honey Buffalo',
    desc: 'Buttery cayenne glaze swirled with wildflower honey',
    color: '#d95d1e',
    highlight: '#f58433',
    fleckColor: '#ffe082',
    profile: { savory: 66, tangy: 78, creamy: 40, spicy: 76, sweet: 66 },
    tasteWord: 'zingy sweet-heat buffalo glaze'
  }
];

export const TOPPING_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'cheese', label: 'Cheeses' },
  { id: 'meat', label: 'Meats' },
  { id: 'veggie', label: 'Veggies & Herbs' },
  { id: 'wild', label: 'Gourmet & Wild' }
];

export const TOPPINGS = [
  // Cheeses
  { id: 'mozzarella_fresh', name: 'Fresh Mozzarella', emoji: '⚪', category: 'cheese', radius: 22, savory: 72, creamy: 94, tangy: 22, spicy: 0, sweet: 12, crunch: 15, affinity: ['marinara', 'pesto', 'arrabbiata', 'truffle'] },
  { id: 'shredded_mozz', name: 'Shredded Mozz', emoji: '🧀', category: 'cheese', radius: 18, savory: 70, creamy: 88, tangy: 20, spicy: 0, sweet: 14, crunch: 22, affinity: ['marinara', 'bbq', 'buffalo', 'alfredo', 'arrabbiata'] },
  { id: 'ricotta', name: 'Ricotta Dollops', emoji: '☁️', category: 'cheese', radius: 17, savory: 55, creamy: 96, tangy: 18, spicy: 0, sweet: 24, crunch: 10, affinity: ['marinara', 'pesto', 'truffle', 'alfredo'] },
  { id: 'parmesan', name: 'Shaved Parmigiano', emoji: '🧈', category: 'cheese', radius: 16, savory: 95, creamy: 65, tangy: 44, spicy: 0, sweet: 10, crunch: 45, affinity: ['marinara', 'alfredo', 'pesto', 'truffle', 'arrabbiata'] },
  { id: 'gorgonzola', name: 'Gorgonzola', emoji: '🔷', category: 'cheese', radius: 14, savory: 92, creamy: 82, tangy: 78, spicy: 12, sweet: 15, crunch: 12, affinity: ['truffle', 'buffalo', 'alfredo'] },

  // Meats
  { id: 'pepperoni', name: 'Crispy Pepperoni', emoji: '🔴', category: 'meat', radius: 20, savory: 94, creamy: 18, tangy: 38, spicy: 52, sweet: 12, crunch: 72, affinity: ['marinara', 'arrabbiata', 'buffalo', 'bbq'] },
  { id: 'sausage', name: 'Italian Sausage', emoji: '🟤', category: 'meat', radius: 15, savory: 92, creamy: 15, tangy: 22, spicy: 46, sweet: 16, crunch: 58, affinity: ['marinara', 'arrabbiata', 'alfredo', 'pesto'] },
  { id: 'prosciutto', name: 'Prosciutto', emoji: '🥓', category: 'meat', radius: 22, savory: 96, creamy: 24, tangy: 30, spicy: 8, sweet: 28, crunch: 48, affinity: ['truffle', 'marinara', 'pesto', 'alfredo'] },
  { id: 'bacon', name: 'Smoked Bacon', emoji: '🥩', category: 'meat', radius: 14, savory: 95, creamy: 20, tangy: 22, spicy: 18, sweet: 32, crunch: 84, affinity: ['bbq', 'alfredo', 'buffalo', 'marinara'] },
  { id: 'chicken', name: 'Grilled Chicken', emoji: '🍗', category: 'meat', radius: 17, savory: 82, creamy: 16, tangy: 14, spicy: 10, sweet: 14, crunch: 42, affinity: ['bbq', 'buffalo', 'alfredo', 'pesto'] },
  { id: 'anchovies', name: 'Anchovies', emoji: '🐟', category: 'meat', radius: 19, savory: 99, creamy: 10, tangy: 70, spicy: 14, sweet: 5, crunch: 35, affinity: ['marinara', 'arrabbiata'] },

  // Veggies & Herbs
  { id: 'basil', name: 'Fresh Basil', emoji: '🌿', category: 'veggie', radius: 19, savory: 54, creamy: 8, tangy: 34, spicy: 8, sweet: 38, crunch: 34, affinity: ['marinara', 'pesto', 'arrabbiata', 'truffle'] },
  { id: 'mushroom', name: 'Cremini Mushrooms', emoji: '🍄', category: 'veggie', radius: 18, savory: 88, creamy: 26, tangy: 14, spicy: 0, sweet: 18, crunch: 46, affinity: ['truffle', 'alfredo', 'marinara', 'pesto'] },
  { id: 'red_onion', name: 'Red Onion Rings', emoji: '🧅', category: 'veggie', radius: 19, savory: 62, creamy: 6, tangy: 58, spicy: 28, sweet: 54, crunch: 66, affinity: ['bbq', 'buffalo', 'marinara', 'pesto'] },
  { id: 'olives', name: 'Black Olives', emoji: '🫒', category: 'veggie', radius: 13, savory: 84, creamy: 22, tangy: 68, spicy: 6, sweet: 8, crunch: 44, affinity: ['marinara', 'arrabbiata', 'pesto'] },
  { id: 'bell_pepper', name: 'Green Peppers', emoji: '🫑', category: 'veggie', radius: 18, savory: 46, creamy: 5, tangy: 42, spicy: 16, sweet: 44, crunch: 78, affinity: ['marinara', 'bbq', 'arrabbiata'] },
  { id: 'cherry_tomato', name: 'Cherry Tomatoes', emoji: '🍅', category: 'veggie', radius: 15, savory: 58, creamy: 12, tangy: 78, spicy: 4, sweet: 66, crunch: 38, affinity: ['pesto', 'alfredo', 'marinara', 'truffle'] },
  { id: 'jalapeno', name: 'Jalapeños', emoji: '🌶️', category: 'veggie', radius: 14, savory: 48, creamy: 4, tangy: 62, spicy: 94, sweet: 16, crunch: 72, affinity: ['bbq', 'buffalo', 'arrabbiata', 'marinara'] },
  { id: 'garlic', name: 'Roasted Garlic', emoji: '🧄', category: 'veggie', radius: 13, savory: 90, creamy: 42, tangy: 22, spicy: 24, sweet: 48, crunch: 30, affinity: ['alfredo', 'marinara', 'pesto', 'truffle', 'arrabbiata'] },
  { id: 'spinach', name: 'Baby Spinach', emoji: '🥬', category: 'veggie', radius: 18, savory: 52, creamy: 10, tangy: 24, spicy: 0, sweet: 20, crunch: 32, affinity: ['alfredo', 'truffle', 'pesto', 'marinara'] },

  // Gourmet & Wild
  { id: 'pineapple', name: 'Golden Pineapple', emoji: '🍍', category: 'wild', radius: 16, savory: 24, creamy: 10, tangy: 74, spicy: 4, sweet: 95, crunch: 48, affinity: ['bbq', 'marinara', 'buffalo'] },
  { id: 'hot_honey', name: 'Hot Honey Drops', emoji: '🍯', category: 'wild', radius: 15, savory: 32, creamy: 26, tangy: 36, spicy: 72, sweet: 96, crunch: 15, affinity: ['marinara', 'arrabbiata', 'buffalo', 'truffle'] },
  { id: 'truffle_shaving', name: 'Truffle Shavings', emoji: '🖤', category: 'wild', radius: 15, savory: 98, creamy: 38, tangy: 18, spicy: 6, sweet: 12, crunch: 38, affinity: ['truffle', 'alfredo', 'pesto'] },
  { id: 'corn', name: 'Charred Sweet Corn', emoji: '🌽', category: 'wild', radius: 12, savory: 44, creamy: 20, tangy: 22, spicy: 6, sweet: 82, crunch: 74, affinity: ['bbq', 'buffalo', 'alfredo'] },
  { id: 'chili_flakes', name: 'Calabrian Chili', emoji: '🔥', category: 'wild', radius: 11, savory: 45, creamy: 0, tangy: 34, spicy: 98, sweet: 10, crunch: 55, affinity: ['marinara', 'arrabbiata', 'pesto', 'truffle', 'buffalo'] },
  { id: 'gold_leaf', name: '24K Edible Gold', emoji: '✨', category: 'wild', radius: 15, savory: 50, creamy: 20, tangy: 10, spicy: 0, sweet: 35, crunch: 25, affinity: ['truffle', 'alfredo', 'marinara'] }
];

export const TOPPING_MAP = Object.fromEntries(TOPPINGS.map((t) => [t.id, t]));
export const SAUCE_MAP = Object.fromEntries(SAUCES.map((s) => [s.id, s]));

// Helper to build deterministic pre-seeded showcase pizzas
function seededPieToppings(recipe) {
  const items = [];
  let seed = recipe.seed || 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (const [type, count] of recipe.counts) {
    for (let i = 0; i < count; i++) {
      const angle = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand()) * 0.76;
      items.push({
        type,
        nx: Math.cos(angle) * dist,
        ny: Math.sin(angle) * dist,
        rot: rand() * Math.PI * 2,
        scale: 0.86 + rand() * 0.3
      });
    }
  }
  return items;
}

export const INITIAL_SHOWCASE_PIZZAS = [
  {
    id: 'house-margherita-diavola',
    title: 'Diavola Hot-Honey Crown',
    chefName: 'Elena Conti',
    googleAccount: 'elena.conti@gmail.com',
    score: 94,
    sauceId: 'marinara',
    sauceCoverage: 92,
    bakeProgress: 1,
    cheers: 18,
    tasteQuote: 'Blistered wood-fired crust meets smoky crisped pepperoni cups, creamy melted mozzarella pools, and a floral hot-honey finish.',
    tasteNotes: ['Crispy Pepperoni Cups', 'Bright San Marzano', 'Sweet-Heat Finish', 'Leopard Char'],
    toppings: seededPieToppings({
      seed: 101,
      counts: [['mozzarella_fresh', 12], ['pepperoni', 22], ['basil', 9], ['hot_honey', 10], ['parmesan', 8]]
    })
  },
  {
    id: 'house-truffle-bosco',
    title: 'Umbrian Truffle Bosco',
    chefName: 'Mateo Alvarez',
    googleAccount: 'mateo.bakes@gmail.com',
    score: 91,
    sauceId: 'truffle',
    sauceCoverage: 90,
    bakeProgress: 1,
    cheers: 14,
    tasteQuote: 'Velvety black-truffle bianca base layered with wood-roasted cremini mushrooms, salty prosciutto ribbons, and nutty shaved parmigiano.',
    tasteNotes: ['Earthy Black Truffle', 'Velvety Bianca', 'Savory Prosciutto', 'Crisp Rim'],
    toppings: seededPieToppings({
      seed: 202,
      counts: [['shredded_mozz', 16], ['mushroom', 18], ['prosciutto', 10], ['truffle_shaving', 12], ['garlic', 9], ['parmesan', 10]]
    })
  },
  {
    id: 'house-pesto-giardino',
    title: 'Emerald Pesto Giardino',
    chefName: 'Priya Nair',
    googleAccount: 'priya.nair@gmail.com',
    score: 88,
    sauceId: 'pesto',
    sauceCoverage: 89,
    bakeProgress: 1,
    cheers: 11,
    tasteQuote: 'Aromatic Genoese basil pesto pops against sweet burst cherry tomatoes, cloud-like ricotta dollops, and toasted garlic crunch.',
    tasteNotes: ['Fresh Basil Pesto', 'Juicy Burst Tomato', 'Creamy Ricotta', 'Aromatic'],
    toppings: seededPieToppings({
      seed: 303,
      counts: [['ricotta', 12], ['mozzarella_fresh', 9], ['cherry_tomato', 16], ['garlic', 10], ['basil', 10], ['olives', 8]]
    })
  }
];
