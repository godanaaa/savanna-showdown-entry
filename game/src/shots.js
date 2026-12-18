// Savanna Showdown — screenshot presets from the URL query.
// ?shot=start  title screen
// ?shot=play   mid-game table, both sides have played a card, both life totals visible
// ?shot=win    win screen
// ?shot=loss   loss screen
// ?shot=end    alias for win
// &seed=N picks the seeded deal (default 1).

import { GAME, animalById, buildDeck } from './config.js';
import { mulberry32 } from './random.js';

function dealHands(seed) {
  const rng = mulberry32(seed);
  const playerDeck = buildDeck(rng);
  const aiDeck = buildDeck(rng);
  const playerHand = [];
  const aiHand = [];
  for (let i = 0; i < GAME.handSize; i++) {
    playerHand.push(playerDeck.pop());
    aiHand.push(aiDeck.pop());
  }
  return { rng, playerDeck, aiDeck, playerHand, aiHand };
}

function midGame(seed) {
  const { rng, playerDeck, aiDeck, playerHand, aiHand } = dealHands(seed);
  // Force a readable table: the player's Lion vs Tembo's Zebra, Lion winning.
  const lion = animalById('lion');
  const zebra = animalById('zebra');
  const lionInHand = playerHand.findIndex((c) => c.id === 'lion');
  if (lionInHand >= 0) playerHand.splice(lionInHand, 1);
  else playerHand.pop();
  const zebraInHand = aiHand.findIndex((c) => c.id === 'zebra');
  if (zebraInHand >= 0) aiHand.splice(zebraInHand, 1);
  else aiHand.pop();
  return {
    screen: 'play',
    help: false,
    round: 4,
    playerLife: 14,
    aiLife: 11,
    playerEnergy: 4,
    aiEnergy: 3,
    playerDeck,
    aiDeck,
    playerDiscard: [],
    aiDiscard: [],
    playerHand,
    aiHand,
    selected: -1,
    phase: 'reveal',
    playerCard: { ...lion, uid: 'shot-lion' },
    aiCard: { ...zebra, uid: 'shot-zebra' },
    aiCardIndex: 0,
    result: null,
    roundsWon: 3,
    roundsLost: 1,
    log: '',
    rng,
  };
}

function endScreen(won, seed) {
  const { rng, playerDeck, aiDeck, playerHand, aiHand } = dealHands(seed);
  return {
    screen: won ? 'win' : 'loss',
    help: false,
    round: 12,
    playerLife: won ? 9 : 0,
    aiLife: won ? 0 : 12,
    playerEnergy: 2,
    aiEnergy: 2,
    playerDeck,
    aiDeck,
    playerDiscard: [],
    aiDiscard: [],
    playerHand,
    aiHand,
    selected: -1,
    phase: 'choose',
    playerCard: null,
    aiCard: null,
    aiCardIndex: -1,
    result: null,
    roundsWon: won ? 7 : 4,
    roundsLost: won ? 4 : 7,
    log: '',
    rng,
  };
}

export function buildPreset(shot, seed) {
  switch (shot) {
    case 'start':
      return { screen: 'title', help: false, phase: 'choose', playerCard: null, aiCard: null, result: null };
    case 'play':
      return midGame(seed);
    case 'win':
    case 'end':
      return endScreen(true, seed);
    case 'loss':
      return endScreen(false, seed);
    default:
      return null;
  }
}
