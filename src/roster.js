// Order matches the two rows of the crew and guest atlases.
// Power is per hit, cooldown in seconds, all distances in board coordinates.
export const CREW = [
  {
    id: 'greeter', name: 'The Greeter', short: 'Greeter', role: 'Stun', color: '#ff926d',
    line: 'She remembers your name. And she’s still shaking your hand.',
    tip: 'Stops one guest briefly with each handshake. Put her on the inside of a bend.',
    cost: 85, power: 34, range: 138, cooldown: 0.78, stun: 0.26,
    paths: [
      ['Bear hug', 'Longer hold and harder hits', { power: 52, stun: 0.48 }],
      ['Both hands', 'Greet two guests at once', { power: 32, targets: 2 }],
    ],
  },
  {
    id: 'handout', name: 'Handout Giver', short: 'Handout', role: 'Range', color: '#7ecbff',
    line: 'There are six bulletins. You’re taking all six.',
    tip: 'Throws bulletins from a distance. A reliable first pick that covers several turns.',
    cost: 105, power: 28, range: 224, cooldown: 0.76,
    paths: [
      ['Air mail', 'Longer reach and +22 power', { power: 50, range: 276 }],
      ['Extra copies', 'Throw two bulletins at once', { power: 27, targets: 2 }],
    ],
  },
  {
    id: 'coffee', name: 'Coffee Tosser', short: 'Coffee', role: 'Splash', color: '#f7b25e',
    line: 'Decaf? In this economy?',
    tip: 'Splashes a group and slows them 20% for a second. Great against sugar rushes.',
    cost: 150, power: 40, range: 181, cooldown: 1.25, splash: 83, slow: 0.2,
    paths: [
      ['Extra hot', 'Wider splash and +22 power', { power: 62, splash: 109 }],
      ['Cold brew', 'Slow 40% and serve faster', { cooldown: 0.9, slow: 0.4 }],
    ],
  },
  {
    id: 'hypeman', name: 'The Hype-Man', short: 'Hype-Man', role: 'Rapid', color: '#fa7796',
    line: 'He’s been warming up since Thursday. LET’S GOOOO!',
    tip: 'Rapid high fives tear through book shields. Needs to be close to the action.',
    cost: 110, power: 13, range: 132, cooldown: 0.21,
    paths: [
      ['Encore', 'High fives hit twice as hard', { power: 26 }],
      ['Crowd work', 'Reach farther, hit a pair', { range: 160, targets: 2 }],
    ],
  },
  {
    id: 'talker', name: 'The Talker', short: 'Talker', role: 'Slow', color: '#d29aff',
    line: '“How was your week?” Forty minutes later, you’re still here.',
    tip: 'An ongoing conversation slows nearby guests by 37%. Pair with damage dealers.',
    cost: 110, range: 167, slowAura: 0.37,
    paths: [
      ['Life story', 'Slow guests by 52%', { slowAura: 0.52 }],
      ['Gossip', 'Guests take 25% more damage', { vulnerable: 0.25, range: 185 }],
    ],
  },
  {
    id: 'usher', name: 'The Usher', short: 'Usher', role: 'Push', color: '#63d7d0',
    line: '“Sorry, the back row’s full. Right this way.”',
    tip: 'Sends a guest back down the path. Guests get a brief break between pushes.',
    cost: 115, power: 22, range: 158, cooldown: 0.92, push: 54,
    paths: [
      ['Front row', 'Push farther and +18 power', { power: 40, push: 86 }],
      ['Family seats', 'Redirect up to three guests', { power: 18, targets: 3, push: 38 }],
    ],
  },
  {
    id: 'soundbooth', name: 'Sound Booth Guy', short: 'Sound Guy', role: 'Speed', color: '#85baff',
    line: 'You’re going to feel that kick drum in the parking lot.',
    tip: 'Nearby attackers work 32% faster. Same boosts never stack. Cover a cluster.',
    cost: 135, range: 235, haste: 0.32,
    paths: [
      ['Bass boost', 'Attack 55% faster', { haste: 0.55 }],
      ['Surround', 'More reach for him and allies', { range: 315, reach: 0.18 }],
    ],
  },
  {
    id: 'snackrunner', name: 'Snack Runner', short: 'Snacks', role: 'Power', color: '#9cde89',
    line: 'One pretzel now. One for the road. One for morale.',
    tip: 'Nearby attackers hit 32% harder. Pairs with Sound Booth Guy. Same boosts never stack.',
    cost: 135, range: 235, boost: 0.32,
    paths: [
      ['Family pack', 'Boost damage by 58%', { boost: 0.58 }],
      ['Trail mix', 'Wider aura and +30% vs bosses', { range: 300, elite: 0.3 }],
    ],
  },
  {
    id: 'organizer', name: 'The Organizer', short: 'Organizer', role: 'Income', color: '#ffa1ae',
    line: 'He has a clipboard. And a second clipboard for clipboard inventory.',
    tip: 'Earn 35 Spirit each full wave served. One per team. Hire him between waves.',
    cost: 135, range: 0, income: 35, limit: 1,
    paths: [
      ['Bake sale', 'Earn 65 Spirit per full wave', { income: 65 }],
      ['Meal train', 'Bring back a cookie each wave', { heal: 1 }],
    ],
  },
  {
    id: 'pk', name: 'The Pastor’s Kid', short: 'Pastor’s Kid', role: 'Heavy', color: '#ffd34c',
    line: 'He has every key, the Wi-Fi password and absolutely no fear.',
    tip: 'Big key, big impact. Hits a crowd every 1.8 seconds. Protect him from fast runners.',
    cost: 290, power: 112, range: 223, cooldown: 1.8, splash: 99,
    paths: [
      ['Master key', 'Double damage to bosses', { power: 135, bossBonus: 1 }],
      ['Key ring', 'Faster hits and wider splash', { cooldown: 1.18, splash: 126 }],
    ],
  },
];

export const GUESTS = [
  {
    id: 'late', name: 'Late Arrival', hp: 57, speed: 101, loot: 6, bite: 1,
    tip: 'Always in a hurry. A Handout Giver covers a long stretch of hallway.',
    line: '“I thought it started at eleven!”',
  },
  {
    id: 'potluck', name: 'Potluck Pirate', hp: 125, speed: 72, loot: 8, bite: 1,
    tip: 'Much sturdier than a Late Arrival. Let the Greeter hold him at a corner.',
    line: 'He brought a fork. That counts as a contribution.',
  },
  {
    id: 'vbs', name: 'VBS Sugar Kid', hp: 36, speed: 160, loot: 4, bite: 1,
    tip: 'Fast and fragile. Slow the pack with the Talker or splash it with coffee.',
    line: 'Three juice boxes. No brakes.',
  },
  {
    id: 'asker', name: 'Question Asker', hp: 173, speed: 63, loot: 10, bite: 2, guard: 2,
    tip: 'His book blocks the first two hits. Hype-Man gets past it in a flash.',
    line: '“Mine’s more of a comment, actually.”',
  },
  {
    id: 'choir', name: 'Choir Captain', hp: 117, speed: 85, loot: 9, bite: 1,
    tip: 'Speeds up nearby guests by 25%. The boost stops when she leaves the choir.',
    line: 'The final chorus just got a whole lot faster.',
  },
  {
    id: 'twins', name: 'Double Dippers', hp: 124, speed: 91, loot: 6, bite: 2,
    tip: 'Split into two Sugar Kids when stopped. Keep another volunteer downstream.',
    line: 'Two kids. One coat. Perfect disguise.',
  },
  {
    id: 'aunt', name: 'Aunt Marge', hp: 815, speed: 60, loot: 25, bite: 4, boss: true,
    tip: 'Sends three Sugar Kids ahead at half health. Save the bell for her surprise.',
    line: 'She wants her casserole dish back. Today.',
  },
  {
    id: 'boss', name: 'The Committee', hp: 1490, speed: 54, loot: 40, bite: 5, boss: true,
    tip: 'Calls a vote at half health and speeds up. Final wave? He takes the whole plate, or half on Relaxed.',
    line: '“All in favor of seconds?”',
  },
];

export const crew = Object.fromEntries(CREW.map(c => [c.id, c]));
export const guests = Object.fromEntries(GUESTS.map(g => [g.id, g]));
export const targets = ['First', 'Strong', 'Fast', 'Last'];

export const MODES = {
  relaxed: { name: 'Relaxed', hp: 0.78, speed: 0.92, lives: 1.5, cash: 60, tip: 'Extra Spirit and cookies. Final bosses take half the plate.' },
  classic: { name: 'Classic', hp: 1, speed: 1, lives: 1, cash: 0, tip: 'The regular crowd. A good place to start.' },
  committee: { name: 'Committee', hp: 1.08, speed: 1.05, lives: 0.65, cash: 0, tip: 'Tougher, faster guests. Fewer cookies to spare.' },
};

// Costs and stats are shared by the shop, guide, simulation and save-file checks.
export function price(kind, level = 1) {
  const cost = crew[kind].cost;
  if (level === 1) return cost;
  if (level === 2) return 5 * Math.round(cost * 0.8 / 5);
  if (level === 3) return 5 * Math.round(cost * 1.12 / 5);
  return 5 * Math.round((cost * 1.2 + (level - 4) * 15) / 5);
}

export function attributes(kind, level = 1, path = 0) {
  const base = crew[kind];
  const spec = { ...base, ...(level > 1 ? base.paths[path][2] : {}) };
  if (level >= 3) {
    if (spec.power) {
      spec.power = Math.round(spec.power * (1.72 + 0.55 * (level - 3)));
      spec.range += 20;
    } else if (kind === 'organizer') {
      spec.income += 40;
      spec.heal = (spec.heal || 0) + 1;
    } else {
      spec.range += 55;
      if (spec.slowAura) spec.slowAura += 0.08;
      if (spec.haste) spec.haste += 0.16;
      if (spec.boost) spec.boost += 0.16;
    }
  }
  return spec;
}

export const PERKS = {
  coffee: ['Double shot', 'The crew attacks 14% faster.', 'cup'],
  recipe: ['Secret recipe', 'All hits deal 15% more damage.', 'cookie'],
  seats: ['Front row seats', 'All volunteers reach 12% farther.', 'papers'],
  chorus: ['Encore!', 'Get a second bell ring every wave.', 'bell'],
  jar: ['Tip jar', 'Get 140 Spirit and restore up to 2 cookies now.', 'heart'],
  vip: ['Reserved seating', 'Deal 40% more damage to bosses.', 'star'],
  slippers: ['Slippery floor', 'All guests move 9% slower.', 'cup'],
  picnic: ['Snack break', 'Restore up to 5 cookies. Get 45 Spirit now.', 'table'],
  sale: ['Fundraiser', 'Earn 30 extra Spirit after every wave.', 'trophy'],
};
