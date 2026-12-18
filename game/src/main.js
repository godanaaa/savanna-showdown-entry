// Savanna Showdown — state machine, render loop, AI opponent, round rules.
// The game is player vs Tembo (AI): each round both sides play one animal
// card; the higher effective strength wins and deals damage equal to the
// difference. First side to 0 life loses.

import { GAME, GRAZERS, animalById, buildDeck } from './config.js';
import { mulberry32 } from './random.js';
import {
  W, H, CARD_W, CARD_H, paintTable, paintCard, paintCardBack,
  paintLife, paintEnergy, paintButton, paintAnimal, circle,
} from './scene.js';
import { Input } from './input.js';
import { buildPreset } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number.parseInt(params.get('seed') ?? '1', 10) || 1;

const state = {
  screen: 'title', // title | play | win | loss
  help: false,
  round: 1,
  playerLife: GAME.startLife,
  aiLife: GAME.startLife,
  playerEnergy: GAME.startEnergy,
  aiEnergy: GAME.startEnergy,
  playerDeck: [],
  aiDeck: [],
  playerDiscard: [],
  aiDiscard: [],
  playerHand: [],
  aiHand: [],
  selected: -1,
  phase: 'choose', // choose | reveal
  playerCard: null,
  aiCard: null,
  aiCardIndex: -1,
  result: null,
  roundsWon: 0,
  roundsLost: 0,
  log: 'Pick a card — higher strength wins the round.',
  rng: mulberry32(seed),
};

function handPositions() {
  const n = state.playerHand.length;
  const gap = 14;
  const total = n * CARD_W + (n - 1) * gap;
  const startX = (W - total) / 2;
  return state.playerHand.map((_, i) => ({ x: startX + i * (CARD_W + gap), y: 512 }));
}

function aiHandPositions() {
  const n = state.aiHand.length;
  const w = 74;
  const h = 102;
  const gap = 10;
  const total = n * w + (n - 1) * gap;
  const startX = (W - total) / 2;
  return state.aiHand.map((_, i) => ({ x: startX + i * (w + gap), y: 150, w, h }));
}

function drawFrom(deck, discard, rng) {
  if (deck.length === 0) {
    if (discard.length === 0) return null;
    deck.push(...discard.splice(0));
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
  }
  return deck.pop();
}

function newGame(newSeed = seed) {
  state.rng = mulberry32(newSeed);
  state.screen = 'play';
  state.help = false;
  state.round = 1;
  state.playerLife = GAME.startLife;
  state.aiLife = GAME.startLife;
  state.playerEnergy = GAME.startEnergy;
  state.aiEnergy = GAME.startEnergy;
  state.playerDeck = buildDeck(state.rng);
  state.aiDeck = buildDeck(state.rng);
  state.playerDiscard = [];
  state.aiDiscard = [];
  state.playerHand = [];
  state.aiHand = [];
  for (let i = 0; i < GAME.handSize; i++) {
    state.playerHand.push(drawFrom(state.playerDeck, state.playerDiscard, state.rng));
    state.aiHand.push(drawFrom(state.aiDeck, state.aiDiscard, state.rng));
  }
  state.selected = -1;
  state.phase = 'choose';
  state.playerCard = null;
  state.aiCard = null;
  state.result = null;
  state.roundsWon = 0;
  state.roundsLost = 0;
  state.log = 'Pick a card — higher strength wins the round.';
  aiPick();
}

/** Tembo chooses a card at the start of the round (kept hidden unless the
 *  player holds a Giraffe, whose Lookout reveals it). */
function aiPick() {
  const affordable = () => state.aiHand
    .map((card, i) => ({ card, i }))
    .filter((entry) => entry.card.cost <= state.aiEnergy);
  let guard = 0;
  let choices = affordable();
  while (choices.length === 0 && guard < 3) {
    state.aiEnergy = Math.min(GAME.maxEnergy, state.aiEnergy + GAME.restEnergy);
    choices = affordable();
    guard++;
  }
  if (choices.length === 0) state.aiEnergy = GAME.maxEnergy;
  choices = affordable();
  const behind = state.aiLife < state.playerLife;
  const roll = state.rng();
  let pick;
  if (behind) {
    pick = roll < 0.65
      ? choices.reduce((a, b) => (b.card.strength > a.card.strength ? b : a))
      : choices[Math.floor(state.rng() * choices.length)];
  } else if (roll < 0.5) {
    pick = choices.reduce((a, b) => (b.card.strength < a.card.strength ? b : a));
  } else {
    pick = choices[Math.floor(state.rng() * choices.length)];
  }
  state.aiCardIndex = pick.i;
  state.aiCard = state.aiHand[pick.i];
}

function playerHasLookout() {
  return state.playerHand.some((card) => card && card.ability === 'lookout');
}

function effectiveStrength(card, ownLife, foeLife, foeCard) {
  let str = card.strength;
  if (card.ability === 'roar' && GRAZERS.has(foeCard.id)) str += 2;
  if (card.ability === 'herd') str += 1;
  if (card.ability === 'fearless' && foeCard.strength > card.strength) str += 3;
  if (card.ability === 'stampede' && ownLife < foeLife) str += 2;
  return str;
}

function computeResult() {
  const pc = state.playerCard;
  const ac = state.aiCard;
  const pStr = effectiveStrength(pc, state.playerLife, state.aiLife, ac);
  const aStr = effectiveStrength(ac, state.aiLife, state.playerLife, pc);
  let winner = 'tie';
  if (pStr > aStr) winner = 'player';
  else if (aStr > pStr) winner = 'ai';
  else if (pc.ability === 'swift' && ac.ability !== 'swift') winner = 'player';
  else if (ac.ability === 'swift' && pc.ability !== 'swift') winner = 'ai';

  let damage = 0;
  if (winner !== 'tie') {
    // A win always deals at least 2, so games finish in ~15 rounds, not 40.
    damage = Math.max(2, Math.abs(pStr - aStr));
    const loserCard = winner === 'player' ? ac : pc;
    const winnerCard = winner === 'player' ? pc : ac;
    if (winnerCard.ability === 'stomp') damage += 2;
    if (loserCard.ability === 'hide') damage = Math.max(0, damage - 2);
    if (loserCard.ability === 'dart') damage = 0;
  }
  return { winner, damage, pStr, aStr };
}

function playCard(index) {
  if (state.screen !== 'play' || state.phase !== 'choose') return;
  const card = state.playerHand[index];
  if (!card || card.cost > state.playerEnergy) return;
  state.playerEnergy -= card.cost;
  state.playerCard = state.playerHand.splice(index, 1)[0];
  state.aiHand.splice(state.aiCardIndex, 1);
  state.selected = -1;
  state.phase = 'reveal';
  state.result = computeResult();
  const { winner, damage, pStr, aStr } = state.result;
  if (winner === 'player') {
    state.aiLife = Math.max(0, state.aiLife - damage);
    state.roundsWon++;
    state.log = `${state.playerCard.name} (${pStr}) beats ${state.aiCard.name} (${aStr})! Tembo loses ${damage} life.`;
    if (state.playerCard.ability === 'stomp') state.log += ' Stomp!';
  } else if (winner === 'ai') {
    state.playerLife = Math.max(0, state.playerLife - damage);
    state.roundsLost++;
    state.log = `${state.aiCard.name} (${aStr}) beats ${state.playerCard.name} (${pStr})! You lose ${damage} life.`;
    if (state.aiCard.ability === 'scavenge') {
      state.aiEnergy = Math.min(GAME.maxEnergy, state.aiEnergy + 1);
      state.log += ' Tembo scavenges +1 sun.';
    }
    if (state.playerCard.ability === 'scavenge') {
      state.playerEnergy = Math.min(GAME.maxEnergy, state.playerEnergy + 1);
      state.log += ' You scavenge +1 sun.';
    }
  } else {
    state.log = `${state.playerCard.name} (${pStr}) ties ${state.aiCard.name} (${aStr}) — no damage.`;
  }
  beep(winner === 'player' ? 660 : winner === 'ai' ? 220 : 440, 0.12);
}

function nextRound() {
  if (state.screen !== 'play' || state.phase !== 'reveal') return;
  if (state.playerLife <= 0) {
    state.screen = 'loss';
    return;
  }
  if (state.aiLife <= 0) {
    state.screen = 'win';
    return;
  }
  state.playerDiscard.push(state.playerCard);
  state.aiDiscard.push(state.aiCard);
  state.playerCard = null;
  state.aiCard = null;
  state.result = null;
  state.round++;
  state.playerEnergy = Math.min(GAME.maxEnergy, state.playerEnergy + GAME.energyPerRound);
  state.aiEnergy = Math.min(GAME.maxEnergy, state.aiEnergy + GAME.energyPerRound);
  const pDraw = drawFrom(state.playerDeck, state.playerDiscard, state.rng);
  const aDraw = drawFrom(state.aiDeck, state.aiDiscard, state.rng);
  if (pDraw) state.playerHand.push(pDraw);
  if (aDraw) state.aiHand.push(aDraw);
  state.phase = 'choose';
  state.log = 'Pick a card — higher strength wins the round.';
  aiPick();
}

function rest() {
  if (state.screen !== 'play' || state.phase !== 'choose') return;
  state.playerEnergy = Math.min(GAME.maxEnergy, state.playerEnergy + GAME.restEnergy);
  state.aiEnergy = Math.min(GAME.maxEnergy, state.aiEnergy + GAME.energyPerRound);
  state.round++;
  state.log = 'You rest and gather 2 sun. Tembo keeps its card.';
  aiPick();
}

// ---- tiny sound: short oscillator blips, no audio files ----
let audioCtx = null;
function beep(freq, dur) {
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.value = freq;
    osc.type = 'triangle';
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch {
    // Sound is garnish; silence is fine.
  }
}

// ---- input wiring ----
const input = new Input(canvas, (action, data) => {
  if (action === 'help') {
    if (state.screen === 'play') state.help = !state.help;
    return;
  }
  if (action === 'title') {
    state.screen = 'title';
    state.help = false;
    return;
  }
  if (action === 'restart') {
    newGame();
    return;
  }
  if (state.help) return;
  if (action === 'start') {
    newGame();
    beep(520, 0.1);
    return;
  }
  if (state.screen === 'title') return;
  if (state.screen === 'win' || state.screen === 'loss') {
    if (action === 'again') newGame();
    return;
  }
  if (action === 'select-prev' || action === 'select-next') {
    if (state.phase !== 'choose' || state.playerHand.length === 0) return;
    const dir = action === 'select-next' ? 1 : -1;
    state.selected = (state.selected + dir + state.playerHand.length) % state.playerHand.length;
    return;
  }
  if (action === 'confirm') {
    if (state.phase === 'reveal') nextRound();
    else if (state.selected >= 0) playCard(state.selected);
    return;
  }
  if (action === 'next') {
    if (state.phase === 'reveal') nextRound();
    return;
  }
  if (action === 'card') {
    if (state.phase !== 'choose') return;
    if (state.selected === data) playCard(data);
    else state.selected = data;
    return;
  }
  if (action === 'rest') rest();
});

// ---- rendering ----
function paintText(ctx2, str, x, y, size, color, weight = 'bold', align = 'center') {
  ctx2.fillStyle = color;
  ctx2.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx2.textAlign = align;
  ctx2.textBaseline = 'middle';
  ctx2.fillText(str, x, y);
}

function drawCardScaled(card, x, y, scale, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  paintCard(ctx, card, 0, 0, opts);
  ctx.restore();
}

function render() {
  ctx.clearRect(0, 0, W, H);
  paintTable(ctx);
  const regions = [];

  if (state.screen === 'title') {
    renderTitle(regions);
  } else if (state.screen === 'play') {
    renderPlay(regions);
  } else {
    renderEnd(regions);
  }
  if (state.help && state.screen === 'play') renderHelp(regions);
  input.setRegions(regions);
}

function renderTitle(regions) {
  ctx.fillStyle = 'rgba(20, 40, 22, 0.55)';
  ctx.fillRect(24, 96, W - 48, H - 190);
  paintText(ctx, GAME.title, W / 2, 190, 64, '#ffd76a');
  paintText(ctx, GAME.subtitle, W / 2, 238, 22, '#fff', 'normal');
  paintText(ctx, 'You vs Tembo — the crafty old bull elephant', W / 2, 272, 18, '#ffe9a8', 'normal');

  // A fan of sample cards.
  const samples = ['lion', 'elephant', 'cheetah', 'giraffe', 'zebra'].map((id) => animalById(id));
  samples.forEach((animal, i) => {
    const x = W / 2 - 2.5 * CARD_W - 2 * 12 + i * (CARD_W + 12);
    ctx.save();
    ctx.translate(x + CARD_W / 2, 420);
    ctx.rotate((i - 2) * 0.06);
    ctx.translate(-CARD_W / 2, -CARD_H / 2);
    paintCard(ctx, { ...animal, uid: `sample-${animal.id}` }, 0, 0);
    ctx.restore();
  });

  paintText(ctx, 'Play a card each round. Higher strength wins and deals the difference as damage.', W / 2, 560, 17, '#fff', 'normal');
  paintText(ctx, 'First to bring the other to 0 life wins. Sun refills every round — spend it wisely.', W / 2, 586, 17, '#fff', 'normal');
  const btn = paintButton(ctx, '▶  START THE SHOWDOWN', W / 2 - 170, 612, 340, 52);
  regions.push({ ...btn, id: 'start' });
  paintText(ctx, 'Mouse or keyboard: ← → pick a card · Enter play · H help · R restart', W / 2, 690, 14, '#ffe9a8', 'normal');
}

function renderPlay(regions) {
  // Top bar.
  paintText(ctx, GAME.title, 40, 48, 26, '#ffd76a', 'bold', 'left');
  paintText(ctx, `Round ${state.round}   ·   Rounds won ${state.roundsWon} – ${state.roundsLost}`, W / 2, 48, 18, '#fff');
  paintText(ctx, 'H help · R restart · Esc title', W - 40, 48, 14, '#ffe9a8', 'normal', 'right');

  // Tembo's side.
  paintLife(ctx, 'TEMBO', state.aiLife, GAME.startLife, 48, 116);
  paintText(ctx, `Deck ${state.aiDeck.length}`, W - 48, 130, 15, '#fff', 'normal', 'right');
  const aiPos = aiHandPositions();
  aiPos.forEach((pos, i) => {
    const revealed = playerHasLookout() && state.phase === 'choose';
    if (revealed) {
      drawCardScaled(state.aiHand[i], pos.x, pos.y, 0.5, {});
    } else {
      paintCardBack(ctx, pos.x, pos.y, pos.w, pos.h, true);
    }
  });
  if (playerHasLookout() && state.phase === 'choose') {
    paintText(ctx, '👁 LOOKOUT — Giraffe in your hand reveals Tembo’s card', W / 2, 268, 15, '#ffd76a');
  }

  // Table slots for the played cards.
  const slotY = 280;
  const aiSlotX = 500;
  const pSlotX = 652;
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(aiSlotX, slotY, CARD_W, CARD_H);
  ctx.strokeRect(pSlotX, slotY, CARD_W, CARD_H);
  ctx.setLineDash([]);
  paintText(ctx, 'TEMBO', aiSlotX + CARD_W / 2, slotY - 14, 13, '#fff');
  paintText(ctx, 'YOU', pSlotX + CARD_W / 2, slotY - 14, 13, '#fff');
  if (state.phase === 'reveal') {
    if (state.aiCard) paintCard(ctx, state.aiCard, aiSlotX, slotY);
    if (state.playerCard) paintCard(ctx, state.playerCard, pSlotX, slotY);
    circle(ctx, W / 2, slotY + CARD_H / 2, 26, 'rgba(20, 40, 22, 0.9)');
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(W / 2, slotY + CARD_H / 2, 26, 0, Math.PI * 2);
    ctx.stroke();
    paintText(ctx, 'VS', W / 2, slotY + CARD_H / 2 + 1, 22, '#ffd76a');
    const { winner, damage } = state.result;
    const banner = winner === 'player'
      ? `YOU WIN THE ROUND — ${damage} damage!`
      : winner === 'ai'
        ? `TEMBO WINS THE ROUND — ${damage} damage!`
        : 'TIE — no damage.';
    paintText(ctx, banner, W / 2, 498, 20, winner === 'player' ? '#ffd76a' : winner === 'ai' ? '#ff9a8a' : '#fff');
    const nextBtn = paintButton(ctx, 'Next round  ▶', 1060, 560, 170, 44);
    regions.push({ ...nextBtn, id: 'next' });
  } else {
    paintText(ctx, state.log, W / 2, 498, 17, '#fff', 'normal');
  }

  // Player hand.
  const positions = handPositions();
  positions.forEach((pos, i) => {
    const card = state.playerHand[i];
    const affordable = card.cost <= state.playerEnergy;
    paintCard(ctx, card, pos.x, pos.y, {
      selected: state.selected === i,
      disabled: state.phase === 'choose' && !affordable,
    });
    if (state.phase === 'choose') {
      regions.push({ x: pos.x, y: pos.y - (state.selected === i ? 18 : 0), w: CARD_W, h: CARD_H, id: 'card', data: i });
    }
  });

  // Player panel, left of the hand.
  paintLife(ctx, 'YOU', state.playerLife, GAME.startLife, 40, 520);
  paintEnergy(ctx, state.playerEnergy, GAME.maxEnergy, 40, 580);
  paintText(ctx, `Deck ${state.playerDeck.length}`, 40, 644, 15, '#fff', 'normal', 'left');
  paintText(ctx, `Won ${state.roundsWon} · Lost ${state.roundsLost}`, 40, 668, 15, '#fff', 'normal', 'left');

  // Buttons, right of the hand.
  if (state.phase === 'choose') {
    const restBtn = paintButton(ctx, '😴  Rest +2 sun', 1060, 560, 170, 44);
    regions.push({ ...restBtn, id: 'rest' });
  }
  const helpBtn = paintButton(ctx, '?  Help (H)', 1060, 616, 170, 44);
  regions.push({ ...helpBtn, id: 'help' });
}

function renderEnd(regions) {
  const won = state.screen === 'win';
  ctx.fillStyle = 'rgba(20, 40, 22, 0.6)';
  ctx.fillRect(24, 96, W - 48, H - 190);
  paintText(ctx, won ? '🏆  YOU WIN!' : 'TEMBO WINS', W / 2, 220, 60, won ? '#ffd76a' : '#ff9a8a');
  paintText(
    ctx,
    won ? 'The savanna cheers your name — every beast bows to the new champion.'
      : 'The old bull outplayed you this time. The savanna awaits a rematch.',
    W / 2, 280, 19, '#fff', 'normal',
  );
  paintText(ctx, `Final score — You ${state.playerLife} life · Tembo ${state.aiLife} life`, W / 2, 330, 20, '#ffd76a');
  paintText(ctx, `Rounds: ${state.round} played · ${state.roundsWon} won · ${state.roundsLost} lost`, W / 2, 362, 18, '#fff', 'normal');
  const againBtn = paintButton(ctx, '↻  PLAY AGAIN', W / 2 - 220, 420, 200, 52);
  const titleBtn = paintButton(ctx, 'Title screen', W / 2 + 20, 420, 200, 52);
  regions.push({ ...againBtn, id: 'again' });
  regions.push({ ...titleBtn, id: 'title' });
}

function renderHelp(regions) {
  ctx.fillStyle = 'rgba(10, 20, 12, 0.88)';
  ctx.fillRect(180, 130, W - 360, 460);
  ctx.strokeStyle = '#d9b45b';
  ctx.lineWidth = 3;
  ctx.strokeRect(180, 130, W - 360, 460);
  paintText(ctx, 'HOW TO PLAY', W / 2, 170, 28, '#ffd76a');
  const lines = [
    'Each round, play one animal card. Tembo plays one too.',
    'Higher strength wins the round and deals the difference as damage.',
    'A tie deals no damage — except Swift cards, which win ties.',
    'Cards cost sun. You gain 1 sun a round (max 6); Rest gives +2.',
    'Every card has an ability — read it on the card. Lion roars at',
    'grazers, Elephant stomps for +2 damage, Giraffe reveals Tembo’s card.',
    'First side to 0 life loses. Click a card to select it, click again',
    'to play it. Arrow keys + Enter work too. R restarts, Esc quits.',
  ];
  lines.forEach((line, i) => paintText(ctx, line, W / 2, 210 + i * 30, 16, '#fff', 'normal'));
  const closeBtn = paintButton(ctx, 'Close (H)', W / 2 - 70, 520, 140, 44);
  regions.push({ ...closeBtn, id: 'help' });
}

// ---- screenshot presets and startup ----
function applyShot() {
  const shot = params.get('shot');
  if (!shot) return;
  const preset = buildPreset(shot, seed);
  if (!preset) return;
  Object.assign(state, preset);
  if (state.phase === 'reveal' && state.playerCard && state.aiCard) {
    state.result = computeResult();
    const { winner, damage, pStr, aStr } = state.result;
    state.log = winner === 'player'
      ? `${state.playerCard.name} (${pStr}) beats ${state.aiCard.name} (${aStr})! Tembo loses ${damage} life.`
      : winner === 'ai'
        ? `${state.aiCard.name} (${aStr}) beats ${state.playerCard.name} (${pStr})! You lose ${damage} life.`
        : `${state.playerCard.name} (${pStr}) ties ${state.aiCard.name} (${aStr}) — no damage.`;
  }
}

if (params.get('shot')) {
  // Presets build their own state; newGame's fresh deal is replaced.
  newGame(seed);
  applyShot();
}

function loop() {
  render();
  requestAnimationFrame(loop);
}
loop();

// Playtest handle: lets an automated browser drive a full game.
window.SAVANNA = {
  state,
  newGame,
  playCard,
  nextRound,
  rest,
  playFirstAffordable() {
    const i = state.playerHand.findIndex((c) => c.cost <= state.playerEnergy);
    if (i >= 0) playCard(i);
    return i;
  },
};
