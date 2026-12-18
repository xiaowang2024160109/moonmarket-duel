// Moonmarket Duel — card catalogue.
// Every card is an original stall-keeper, beast or curio of the night market.
// Elements form a counter cycle: Ember beats Verdant, Verdant beats Tide,
// Tide beats Ember. A countering card adds +2 power to its lane at combat.
'use strict';

const ELEMENTS = {
  ember:   { name: 'Ember',   beats: 'verdant', glyph: '▲', hue: '#ff7a3c', deep: '#7a2410' },
  tide:    { name: 'Tide',    beats: 'ember',   glyph: '●', hue: '#38b6ff', deep: '#0d3a63' },
  verdant: { name: 'Verdant', beats: 'tide',    glyph: '◆', hue: '#52d273', deep: '#14532a' },
};

const ABILITIES = {
  none:   { name: '',        text: '' },
  shield: { name: 'Ward',    text: 'Ward: this lane takes 2 less damage.' },
  surge:  { name: 'Surge',   text: 'Surge: +3 power if this lane is behind.' },
  echo:   { name: 'Echo',    text: 'Echo: draw a card when played.' },
  greed:  { name: 'Greed',   text: 'Greed: gain 2 starcoins when played.' },
  pierce: { name: 'Pierce',  text: 'Pierce: lane damage ignores Ward.' },
  rally:  { name: 'Rally',   text: 'Rally: other allies here get +1 power.' },
  mend:   { name: 'Mend',    text: 'Mend: heal your lantern for 2 when played.' },
  blaze:  { name: 'Blaze',   text: 'Blaze: +2 power in the Dawn lane.' },
  deep:   { name: 'Deep',    text: 'Deep: +2 power in the Dusk lane.' },
  bloom:  { name: 'Bloom',   text: 'Bloom: +2 power in the Noon lane.' },
};

// id, name, element, cost (moonlight), power, ability, motif, flavour
const CARD_DEFS = [
  ['ember-fox',      'Ember Fox',        'ember',   1, 2, 'none',   'fox',     'It sells sparks by the handful.'],
  ['cinder-imp',     'Cinder Imp',       'ember',   1, 1, 'greed',  'imp',     'Every coin it touches stays warm.'],
  ['lantern-moth',   'Lantern Moth',     'ember',   2, 3, 'echo',   'moth',    'It reads the market by wing-light.'],
  ['kiln-golem',     'Kiln Golem',       'ember',   3, 4, 'shield', 'golem',   'Baked once, loyal forever.'],
  ['phoenix-kite',   'Phoenix Kite',     'ember',   3, 5, 'blaze',  'phoenix', 'Dawn is just its stage curtain.'],
  ['magma-turtle',   'Magma Turtle',     'ember',   4, 6, 'shield', 'turtle',  'Slow, patient, impossible to move.'],
  ['solar-dragon',   'Solar Dragon',     'ember',   5, 8, 'pierce', 'dragon',  'The noon bell rings when it wakes.'],
  ['ash-witch',      'Ash Witch',        'ember',   2, 2, 'surge',  'witch',   'She only bargains from behind.'],
  ['tide-sprite',    'Tide Sprite',      'tide',    1, 2, 'none',   'sprite',  'It counts waves instead of coins.'],
  ['pearl-diver',    'Pearl Diver',      'tide',    1, 1, 'greed',  'diver',   'Down poor, up shining.'],
  ['moon-jelly',     'Moon Jelly',       'tide',    2, 3, 'mend',   'jelly',   'A soft light for tired lanterns.'],
  ['coral-knight',   'Coral Knight',     'tide',    3, 4, 'shield', 'knight',  'Its shield grew, not forged.'],
  ['storm-whale',    'Storm Whale',      'tide',    4, 6, 'deep',   'whale',   'Dusk deepens where it swims.'],
  ['abyss-serpent',  'Abyss Serpent',    'tide',    5, 8, 'pierce', 'serpent', 'It coils around the harbour bell.'],
  ['rain-oracle',    'Rain Oracle',      'tide',    2, 2, 'echo',   'oracle',  'She hears tomorrow dripping.'],
  ['frost-crab',     'Frost Crab',       'tide',    3, 5, 'surge',  'crab',    'Cornered crabs pinch hardest.'],
  ['sprout-cat',     'Sprout Cat',       'verdant', 1, 2, 'none',   'cat',     'It naps in the herb stall.'],
  ['acorn-broker',   'Acorn Broker',     'verdant', 1, 1, 'greed',  'acorn',   'Buys low, grows high.'],
  ['mushroom-band',  'Mushroom Band',    'verdant', 2, 3, 'rally',  'shroom',  'Every cap keeps the beat.'],
  ['briar-stag',     'Briar Stag',       'verdant', 3, 4, 'bloom',  'stag',    'Noon antlers, evening shade.'],
  ['elder-owl',      'Elder Owl',        'verdant', 2, 2, 'echo',   'owl',     'It has seen every market night.'],
  ['vine-dancer',    'Vine Dancer',      'verdant', 3, 5, 'surge',  'dancer',  'She twirls where the lane is lost.'],
  ['world-tree',     'World-Tree Sapling','verdant',5, 8, 'rally',  'tree',    'Small tree, enormous shadow.'],
  ['moss-giant',     'Moss Giant',       'verdant', 4, 6, 'mend',   'giant',   'Its footsteps leave gardens.'],
];

const CARDS = {};
for (const [id, name, element, cost, power, ability, motif, flavour] of CARD_DEFS) {
  CARDS[id] = { id, name, element, cost, power, ability, motif, flavour };
}

// The 18-card deck both duelists start with; the market adds stronger cards.
const STARTER_DECK = [
  'ember-fox', 'ember-fox', 'cinder-imp', 'lantern-moth', 'kiln-golem', 'ash-witch',
  'tide-sprite', 'tide-sprite', 'pearl-diver', 'moon-jelly', 'coral-knight', 'rain-oracle',
  'sprout-cat', 'sprout-cat', 'acorn-broker', 'mushroom-band', 'briar-stag', 'elder-owl',
];

// Cards that only appear in the between-round market, priced in starcoins.
const MARKET_POOL = [
  'phoenix-kite', 'magma-turtle', 'solar-dragon', 'storm-whale', 'abyss-serpent',
  'frost-crab', 'vine-dancer', 'world-tree', 'moss-giant', 'kiln-golem',
  'coral-knight', 'briar-stag', 'lantern-moth', 'mushroom-band',
];

function marketPrice(card) {
  return 2 + card.cost; // a 5-cost legend costs 7 starcoins
}

const LANES = [
  { id: 'dawn', name: 'Dawn Lane',  icon: '☀', favour: 'ember',   note: 'Ember +1 here' },
  { id: 'noon', name: 'Noon Lane',  icon: '✦', favour: 'verdant', note: 'Verdant +1 here' },
  { id: 'dusk', name: 'Dusk Lane',  icon: '☾', favour: 'tide',    note: 'Tide +1 here' },
];

const DIFFICULTIES = {
  novice:   { name: 'Novice Trader',  blurb: 'Vesper is learning the market.', aiEnergyBonus: -1, aiSkill: 0.35, aiHp: 18 },
  merchant: { name: 'Moon Merchant',  blurb: 'A fair duel under a fair moon.', aiEnergyBonus: 0, aiSkill: 0.75, aiHp: 20 },
  moonlord: { name: 'The Moonlord',   blurb: 'Vesper counts every shadow.',    aiEnergyBonus: 1, aiSkill: 1.0,  aiHp: 22 },
};
