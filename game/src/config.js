// Savanna Showdown — card and rule configuration.
// Every card is a savanna animal with a strength, a cost in sun energy, and
// one ability. Abilities are written out in plain words on the card so the
// judge and the player can read them at a glance.

export const GAME = {
  title: 'SAVANNA SHOWDOWN',
  subtitle: 'A battle of the beasts',
  playerName: 'You',
  aiName: 'Tembo',
  startLife: 15,
  handSize: 5,
  startEnergy: 3,
  energyPerRound: 1,
  maxEnergy: 6,
  restEnergy: 2,
  deckSize: 24,
};

export const GRAZERS = new Set(['zebra', 'giraffe', 'antelope', 'wildebeest']);

// id, name, strength, cost, ability key, ability text, colours.
export const ANIMALS = [
  {
    id: 'lion', name: 'Lion', strength: 8, cost: 3, ability: 'roar',
    text: 'Roar: +2 strength vs grazers',
    color: '#c98a2e', dark: '#8a5c14', light: '#f2c14e',
  },
  {
    id: 'elephant', name: 'Elephant', strength: 7, cost: 3, ability: 'stomp',
    text: 'Stomp: +2 damage when it wins',
    color: '#7d8aa0', dark: '#4c5a70', light: '#aeb9cc',
  },
  {
    id: 'rhino', name: 'Rhino', strength: 9, cost: 4, ability: 'hide',
    text: 'Thick Hide: takes 2 less damage',
    color: '#6b7280', dark: '#43484f', light: '#9aa1ab',
  },
  {
    id: 'cheetah', name: 'Cheetah', strength: 6, cost: 2, ability: 'swift',
    text: 'Swift: wins ties',
    color: '#d9a441', dark: '#96690f', light: '#f0c268',
  },
  {
    id: 'giraffe', name: 'Giraffe', strength: 5, cost: 2, ability: 'lookout',
    text: 'Lookout: reveals Tembo’s card',
    color: '#e0a83c', dark: '#9a6f14', light: '#f4cd6d',
  },
  {
    id: 'hyena', name: 'Hyena', strength: 5, cost: 2, ability: 'scavenge',
    text: 'Scavenge: +1 energy if it loses',
    color: '#8a7a5c', dark: '#57503c', light: '#b3a284',
  },
  {
    id: 'wildebeest', name: 'Wildebeest', strength: 5, cost: 2, ability: 'stampede',
    text: 'Stampede: +2 when behind on life',
    color: '#5c4a3a', dark: '#38291d', light: '#8a7360',
  },
  {
    id: 'zebra', name: 'Zebra', strength: 4, cost: 1, ability: 'herd',
    text: 'Herd: +1 strength, always',
    color: '#3f3f46', dark: '#232326', light: '#71717a',
  },
  {
    id: 'honeybadger', name: 'Honey Badger', strength: 4, cost: 1, ability: 'fearless',
    text: 'Fearless: +3 vs stronger cards',
    color: '#4b5563', dark: '#2e3540', light: '#7c8798',
  },
  {
    id: 'antelope', name: 'Antelope', strength: 3, cost: 1, ability: 'dart',
    text: 'Dart: takes no damage if it loses',
    color: '#b07d4f', dark: '#7a5227', light: '#d3a276',
  },
];

// How many copies of each animal go into one 24-card deck.
export const DECK_COUNTS = {
  lion: 2, elephant: 2, rhino: 1, cheetah: 2, giraffe: 2,
  hyena: 3, wildebeest: 3, zebra: 4, antelope: 3, honeybadger: 2,
};

export function animalById(id) {
  return ANIMALS.find((a) => a.id === id);
}

/** Build a fresh shuffled deck of card objects from a seeded RNG. */
export function buildDeck(rng) {
  const deck = [];
  for (const animal of ANIMALS) {
    const count = DECK_COUNTS[animal.id] ?? 0;
    for (let i = 0; i < count; i++) deck.push({ ...animal, uid: `${animal.id}-${i}` });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
