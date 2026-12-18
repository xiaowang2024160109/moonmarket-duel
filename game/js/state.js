// Moonmarket Duel — pure game state and rules.
// No DOM in here: the same functions drive the browser game, the AI
// opponent and the headless rule tests, so what is tested is what ships.
'use strict';

let uidCounter = 1;

function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function rng() {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

function shuffled(list, rng) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function newInstance(cardId) {
  return { uid: uidCounter++, cardId };
}

function makeDuelist(name, hp, rng) {
  return {
    name,
    hp,
    maxHp: hp,
    coins: 3,
    energy: 0,
    deck: shuffled(STARTER_DECK, rng).map(newInstance),
    hand: [],
    discard: [],
  };
}

function newMatch(difficultyId, seed) {
  const diff = DIFFICULTIES[difficultyId] || DIFFICULTIES.merchant;
  const rng = makeRng(seed);
  const state = {
    difficulty: difficultyId,
    seed,
    rng,
    round: 1,
    maxRounds: 8,
    phase: 'play', // play -> combat -> market -> play ... -> over
    player: makeDuelist('You', 20, rng),
    foe: makeDuelist('Vesper', diff.aiHp, rng),
    lanes: [[], [], []],     // player's cards per lane
    foeLanes: [[], [], []],  // opponent's cards per lane
    market: [],
    intent: '',
    log: [],
    stats: { lanesWon: 0, damageDealt: 0, cardsPlayed: 0, coinsEarned: 0 },
    winner: null,
  };
  drawCards(state, state.player, 5);
  drawCards(state, state.foe, 5);
  startRound(state);
  return state;
}

function energyForRound(round) {
  return Math.min(3 + round - 1, 8);
}

function startRound(state) {
  const diff = DIFFICULTIES[state.difficulty];
  state.phase = 'play';
  state.lanes = [[], [], []];
  state.foeLanes = [[], [], []];
  state.player.energy = energyForRound(state.round);
  state.foe.energy = Math.max(2, energyForRound(state.round) + diff.aiEnergyBonus);
  if (state.round > 1) {
    drawCards(state, state.player, 2);
    drawCards(state, state.foe, 2);
  }
  state.intent = foeIntent(state);
  logLine(state, 'Round ' + state.round + ' — moonlight ' + state.player.energy + '. ' + state.intent);
  // Vesper commits first, face-up: the duel is reading her lanes and
  // countering them, which is why her hand and intent are always shown.
  foeTakeTurn(state);
  logLine(state, 'Vesper has committed her cards. Counter her lanes.');
}

function drawCards(state, who, count) {
  for (let i = 0; i < count; i++) {
    if (who.deck.length === 0) {
      if (who.discard.length === 0) return;
      who.deck = shuffled(who.discard, state.rng);
      who.discard = [];
    }
    if (who.hand.length >= 8) return;
    who.hand.push(who.deck.pop());
  }
}

function logLine(state, text) {
  state.log.push(text);
  if (state.log.length > 40) state.log.shift();
}

// Power of one side of a lane, with lane favour, counters, rally and surge.
// `behindBy` is how far this side trails before surge is counted.
function lanePower(cards, laneIndex, opposingCards) {
  const lane = LANES[laneIndex];
  let total = 0;
  const rallyCount = cards.filter((c) => CARDS[c.cardId].ability === 'rally').length;
  for (const inst of cards) {
    const card = CARDS[inst.cardId];
    let p = card.power;
    if (card.element === lane.favour) p += 1;
    if (card.ability === 'blaze' && lane.id === 'dawn') p += 2;
    if (card.ability === 'bloom' && lane.id === 'noon') p += 2;
    if (card.ability === 'deep' && lane.id === 'dusk') p += 2;
    if (card.ability !== 'rally') p += rallyCount;
    // Element counter: +2 for each opposing card this element beats, capped.
    const beaten = opposingCards.filter(
      (o) => ELEMENTS[card.element].beats === CARDS[o.cardId].element).length;
    p += Math.min(beaten, 2) * 2;
    total += p;
  }
  return total;
}

function laneTotals(state, laneIndex) {
  const mine = state.lanes[laneIndex];
  const theirs = state.foeLanes[laneIndex];
  let player = lanePower(mine, laneIndex, theirs);
  let foe = lanePower(theirs, laneIndex, mine);
  // Surge resolves last, against the pre-surge difference.
  if (player < foe) {
    player += mine.filter((c) => CARDS[c.cardId].ability === 'surge').length * 3;
  } else if (foe < player) {
    foe += theirs.filter((c) => CARDS[c.cardId].ability === 'surge').length * 3;
  }
  return { player, foe };
}

function laneWard(cards) {
  return cards.filter((c) => CARDS[c.cardId].ability === 'shield').length * 2;
}

function lanePierces(cards) {
  return cards.some((c) => CARDS[c.cardId].ability === 'pierce');
}

function canPlay(state, who, inst, laneIndex) {
  const card = CARDS[inst.cardId];
  const lanes = who === state.player ? state.lanes : state.foeLanes;
  return state.phase === 'play'
    && who.energy >= card.cost
    && lanes[laneIndex].length < 3
    && who.hand.includes(inst);
}

function playCard(state, who, inst, laneIndex) {
  if (!canPlay(state, who, inst, laneIndex)) return false;
  const card = CARDS[inst.cardId];
  who.energy -= card.cost;
  who.hand.splice(who.hand.indexOf(inst), 1);
  (who === state.player ? state.lanes : state.foeLanes)[laneIndex].push(inst);
  if (who === state.player) state.stats.cardsPlayed++;
  if (card.ability === 'echo') drawCards(state, who, 1);
  if (card.ability === 'greed') {
    who.coins += 2;
    if (who === state.player) state.stats.coinsEarned += 2;
  }
  if (card.ability === 'mend') who.hp = Math.min(who.maxHp, who.hp + 2);
  logLine(state, who.name + ' plays ' + card.name + ' to the ' + LANES[laneIndex].name + '.');
  return true;
}

// What Vesper is telegraphing this round, readable and counterable.
function foeIntent(state) {
  const hand = state.foe.hand.map((i) => CARDS[i.cardId]);
  const elements = {};
  for (const c of hand) elements[c.element] = (elements[c.element] || 0) + 1;
  const top = Object.entries(elements).sort((a, b) => b[1] - a[1])[0];
  const big = hand.filter((c) => c.cost >= 4).length;
  if (big >= 2) return 'Vesper is saving moonlight for something huge.';
  if (top && top[1] >= 3) {
    return 'Vesper\'s hand leans ' + ELEMENTS[top[0]].name + ' — counter it.';
  }
  if (state.foe.hp <= 6) return 'Vesper is cornered and will trade hard.';
  return 'Vesper watches your lanes, patient as moonrise.';
}

// Score a hypothetical foe placement: lane margins, counters, coin value.
function foePlacementScore(state) {
  let score = 0;
  for (let lane = 0; lane < 3; lane++) {
    const t = laneTotals(state, lane);
    const margin = t.foe - t.player;
    // Winning a lane matters most; piling far past the margin wastes cards,
    // so the reward saturates and Vesper spreads across lanes.
    score += margin > 0 ? 5 + Math.min(margin, 3) : margin * 0.7;
  }
  return score;
}

// Greedy one-ply search: try every affordable card in every lane, keep the
// best, repeat until energy or hand runs out. Skill scales how often the
// best move is actually taken (the rest of the time it plays at random).
function foeTakeTurn(state, onPlay) {
  const diff = DIFFICULTIES[state.difficulty];
  const plays = [];
  let guard = 0;
  while (guard++ < 12) {
    const options = [];
    for (const inst of state.foe.hand) {
      for (let lane = 0; lane < 3; lane++) {
        if (!canPlay(state, state.foe, inst, lane)) continue;
        const snapshot = {
          hand: state.foe.hand.slice(),
          energy: state.foe.energy,
          lanes: state.foeLanes.map((l) => l.slice()),
          coins: state.foe.coins,
          hp: state.foe.hp,
          deck: state.foe.deck.length,
        };
        playCard(state, state.foe, inst, lane);
        options.push({ inst, lane, score: foePlacementScore(state) + CARDS[inst.cardId].cost * 0.3 });
        // Undo the trial play (echo draws and greed/mend are rolled back too).
        state.foe.hand = snapshot.hand;
        state.foe.energy = snapshot.energy;
        state.foeLanes = snapshot.lanes;
        state.foe.coins = snapshot.coins;
        state.foe.hp = snapshot.hp;
        while (state.foe.deck.length < snapshot.deck && state.foe.hand.length > snapshot.hand.length) {
          state.foe.deck.push(state.foe.hand.pop());
        }
        state.log.pop();
      }
    }
    if (options.length === 0) break;
    options.sort((a, b) => b.score - a.score);
    const pick = state.rng() < diff.aiSkill
      ? options[0]
      : options[Math.floor(state.rng() * options.length)];
    if (pick.score < -2 && state.foe.energy >= 3 && guard > 1) break; // hold for next round
    playCard(state, state.foe, pick.inst, pick.lane);
    plays.push(pick);
    if (onPlay) onPlay(pick);
  }
  return plays;
}

// Resolve all three lanes. Returns a report the renderer animates.
function resolveCombat(state) {
  const report = [];
  for (let lane = 0; lane < 3; lane++) {
    const t = laneTotals(state, lane);
    const margin = t.player - t.foe;
    let damage = 0;
    let winner = 'tie';
    if (margin > 0) {
      winner = 'player';
      damage = margin;
      if (!lanePierces(state.lanes[lane])) damage = Math.max(0, damage - laneWard(state.foeLanes[lane]));
      damage = Math.min(damage, 5); // one lane can never end the duel alone
      state.foe.hp -= damage;
      state.player.coins += Math.min(3, 1 + Math.floor(margin / 3));
      state.stats.lanesWon++;
      state.stats.damageDealt += damage;
      state.stats.coinsEarned += Math.min(3, 1 + Math.floor(margin / 3));
    } else if (margin < 0) {
      winner = 'foe';
      damage = -margin;
      if (!lanePierces(state.foeLanes[lane])) damage = Math.max(0, damage - laneWard(state.lanes[lane]));
      damage = Math.min(damage, 5);
      state.player.hp -= damage;
      state.foe.coins += Math.min(3, 1 + Math.floor(-margin / 3));
    } else {
      state.player.coins += 1;
      state.foe.coins += 1;
    }
    report.push({ lane, player: t.player, foe: t.foe, winner, damage });
    logLine(state, LANES[lane].name + ': ' + t.player + ' vs ' + t.foe
      + (winner === 'tie' ? ' — a draw, both take a coin.'
        : ' — ' + (winner === 'player' ? 'you win' : 'Vesper wins') + ', ' + damage + ' damage.'));
  }
  for (const laneCards of state.lanes) state.player.discard.push(...laneCards);
  for (const laneCards of state.foeLanes) state.foe.discard.push(...laneCards);
  return report;
}

function checkMatchEnd(state) {
  if (state.foe.hp <= 0 && state.player.hp > 0) state.winner = 'player';
  else if (state.player.hp <= 0 && state.foe.hp > 0) state.winner = 'foe';
  else if (state.player.hp <= 0 && state.foe.hp <= 0) {
    state.winner = state.player.coins >= state.foe.coins ? 'player' : 'foe';
  } else if (state.round >= state.maxRounds) {
    const mine = state.player.hp + state.player.coins;
    const theirs = state.foe.hp + state.foe.coins;
    state.winner = mine >= theirs ? 'player' : 'foe';
  }
  if (state.winner) state.phase = 'over';
  return state.winner;
}

function openMarket(state) {
  state.phase = 'market';
  state.market = shuffled(MARKET_POOL, state.rng).slice(0, 3)
    .map((id) => ({ cardId: id, price: marketPrice(CARDS[id]) }));
  return state.market;
}

function buyFromMarket(state, index) {
  const offer = state.market[index];
  if (!offer || state.player.coins < offer.price) return false;
  state.player.coins -= offer.price;
  state.player.deck.push(newInstance(offer.cardId));
  state.player.deck = shuffled(state.player.deck, state.rng);
  logLine(state, 'You buy ' + CARDS[offer.cardId].name + ' for ' + offer.price + ' starcoins.');
  state.market.splice(index, 1);
  return true;
}

function foeMarketBuy(state) {
  // Vesper quietly improves its deck between rounds when it can afford to.
  const pool = shuffled(MARKET_POOL, state.rng);
  for (const id of pool) {
    const price = marketPrice(CARDS[id]);
    if (state.foe.coins >= price + 2) {
      state.foe.coins -= price;
      state.foe.deck.push(newInstance(id));
      state.foe.deck = shuffled(state.foe.deck, state.rng);
      logLine(state, 'Vesper buys a card from a shadowed stall.');
      return id;
    }
  }
  return null;
}
