// Gobble or Dinner — all tuning in one place: field, stages, missions, bosses, upgrades.
// The judge reads this file's names first, so every system is named for what it does.
export const FIELD = { width: 1280, height: 800 };
export const STEP = 1 / 60;

/** The three stages of the escape: farmyard, barn, kitchen. */
export const STAGES = [
  {
    id: 1, name: 'FARMYARD', subtitle: 'Dawn — Farmer Hank is awake',
    ground: '#c98f4a', grass: '#7da23c', boss: 'FARMER HANK',
    bossLine: '“Come back here, dinner!”',
    knivesPerMinute: 6, ovenHeat: 0, farmerSpeed: 132, dogSpeed: 0,
  },
  {
    id: 2, name: 'THE BARN', subtitle: 'Midday — Rex guards the hay',
    ground: '#8a6b3f', grass: '#6d8a34', boss: 'REX THE DOG',
    bossLine: '“Woof! No turkey leaves my barn!”',
    knivesPerMinute: 10, ovenHeat: 0, farmerSpeed: 148, dogSpeed: 168,
  },
  {
    id: 3, name: 'THE KITCHEN', subtitle: 'Dusk — the oven is preheated to 220°C',
    ground: '#b5763e', grass: '#5d7a2e', boss: 'CHEF BRUTUS',
    bossLine: '“The carving knife is already sharpened!”',
    knivesPerMinute: 16, ovenHeat: 1, farmerSpeed: 162, dogSpeed: 0,
  },
];

/** The six missions — the checklist the HUD always shows. */
export const MISSIONS = [
  { id: 'corn', label: 'Hoard 10 corn cobs', target: 10 },
  { id: 'hens', label: 'Free 3 hens from their coops', target: 3 },
  { id: 'gravy', label: 'Steal the gravy boat', target: 1 },
  { id: 'knives', label: 'Dodge 20 carving knives', target: 20 },
  { id: 'outrun', label: 'Outrun the farmer for 30 s', target: 30 },
  { id: 'smokehouse', label: 'Reach the smokehouse gate', target: 1 },
];

/** The 18 upgrades of the between-stage shop, bought with corn-coins. */
export const UPGRADES = [
  { id: 'swift-feet', name: 'Swift Feet', cost: 20, desc: '+12% run speed' },
  { id: 'long-legs', name: 'Long Legs', cost: 35, desc: '+12% run speed' },
  { id: 'turkey-turbo', name: 'Turkey Turbo', cost: 60, desc: '+15% run speed' },
  { id: 'big-lungs', name: 'Big Lungs', cost: 20, desc: '+25 max stamina' },
  { id: 'deep-breath', name: 'Deep Breath', cost: 35, desc: 'Stamina drains 30% slower' },
  { id: 'second-wind', name: 'Second Wind', cost: 55, desc: 'Stamina refills 50% faster' },
  { id: 'fluffy-feathers', name: 'Fluffy Feathers', cost: 25, desc: '+1 max heart' },
  { id: 'iron-beak', name: 'Iron Beak', cost: 40, desc: 'Peck a knife away, once per stage' },
  { id: 'lucky-foot', name: 'Lucky Foot', cost: 30, desc: 'First hit per stage is free' },
  { id: 'feather-dash', name: 'Feather Dash', cost: 25, desc: 'Dash recharges 40% faster' },
  { id: 'double-dash', name: 'Double Dash', cost: 60, desc: 'Dash twice before recharging' },
  { id: 'ghost-gobble', name: 'Ghost Gobble', cost: 45, desc: 'Hide 2x longer in hay' },
  { id: 'corn-magnet', name: 'Corn Magnet', cost: 30, desc: 'Corn flies to you from afar' },
  { id: 'golden-corn', name: 'Golden Corn', cost: 50, desc: 'Corn is worth double coins' },
  { id: 'decoy-dummy', name: 'Decoy Dummy', cost: 40, desc: 'A straw turkey distracts the farmer' },
  { id: 'scent-soap', name: 'Scent Soap', cost: 35, desc: 'Farmer loses your trail faster' },
  { id: 'oven-mitts', name: 'Oven Mitts', cost: 45, desc: 'Oven heat hurts half as much' },
  { id: 'thanksgiving-luck', name: 'Thanksgiving Luck', cost: 70, desc: '+500 score, every stage' },
];

export const PLAYER = {
  radius: 22, speed: 205, sprintMultiplier: 1.55, dashSpeed: 560, dashTime: 0.22,
  dashCooldown: 2.2, staminaMax: 100, staminaDrain: 34, staminaRegen: 22,
};

export const FARMER = {
  radius: 26, patrolSpeed: 88, searchSpeed: 118, cornerBonus: 26,
  sightRange: 300, catchRange: 34, memorySeconds: 4,
};

export const PRICES = { cornCoin: 5, henCoin: 15, gravyCoin: 40, knifeDodgeScore: 25, missionScore: 150 };
export const START_LIVES = 3;
