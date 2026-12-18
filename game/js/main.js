// Moonmarket Duel — controller: screens, input, turn flow and animation.
// The ?shot=title|battle|market|victory modes stage a real match state so
// screenshots are honest renders of this same code.
'use strict';

const ui = {
  screen: 'title', // title | battle | market | end
  difficulty: 'merchant',
  selectedUid: null,
  targetLane: null,
  showHelp: false,
  busy: false,
  banner: '',
};

let state = null;
const app = document.getElementById('app');

function el(html) {
  app.innerHTML = html;
}

// Scale the whole screen down (never up) when the viewport is shorter or
// narrower than the board, so every card stays visible without scrolling.
function fitViewport() {
  const screen = app.querySelector('.board, .title-screen, .end-screen');
  if (!screen) return;
  screen.style.transform = '';
  const scale = Math.min(1, window.innerHeight / screen.scrollHeight,
    window.innerWidth / screen.offsetWidth);
  if (scale < 1) {
    screen.style.animation = 'none';
    screen.style.transformOrigin = 'top left';
    screen.style.transform = 'translateX('
      + ((window.innerWidth - screen.offsetWidth * scale) / 2) + 'px) scale(' + scale + ')';
  }
}

window.addEventListener('resize', fitViewport);

function bannerHTML() {
  return ui.banner ? '<div class="banner">' + ui.banner + '</div>' : '';
}

function render() {
  if (ui.screen === 'title') {
    el('<div class="sky"></div>' + titleHTML(ui)
      + (ui.showHelp ? '<div class="overlay">' + helpHTML() + '</div>' : ''));
    fitViewport();
    return;
  }
  if (!state) return;
  if (ui.screen === 'end') {
    el('<div class="sky"></div>' + endHTML(state));
    fitViewport();
    return;
  }
  const lanes = [0, 1, 2].map((i) => laneHTML(state, i, ui)).join('');
  el('<div class="sky"></div>'
    + '<div class="board">'
    + '<div class="topbar">'
    + duelistHTML(state.foe, 'Vesper · ' + DIFFICULTIES[state.difficulty].name, ui.busy)
    + '<div class="round-badge">Round ' + state.round + ' / ' + state.maxRounds + '</div>'
    + '<button type="button" class="icon-btn" data-action="mute" title="Sound on/off">'
    + (Sound.muted ? '♪̸' : '♪') + '</button>'
    + '<button type="button" class="icon-btn" data-action="help" title="How to play">?</button>'
    + '</div>'
    + '<div class="foe-hand-row"><span class="row-label">Vesper\'s hand</span>'
    + '<div class="foe-hand">' + foeHandHTML(state) + '</div>'
    + '<div class="intent">☾ ' + state.intent + '</div></div>'
    + '<div class="lanes">' + lanes + '</div>'
    + bannerHTML()
    + '<div class="bottombar">'
    + duelistHTML(state.player, 'You', !ui.busy && ui.screen === 'battle')
    + '<div class="log">' + logHTML(state) + '</div>'
    + (ui.screen === 'battle'
      ? '<button type="button" class="primary-btn end-turn" data-action="end-turn"'
        + (ui.busy ? ' disabled' : '') + '>End turn ⏎</button>'
      : '')
    + '</div>'
    + (ui.screen === 'battle'
      ? '<div class="hand">' + handHTML(state, ui) + '</div>'
      : marketHTML(state))
    + '</div>'
    + (ui.showHelp ? '<div class="overlay">' + helpHTML() + '</div>' : ''));
  fitViewport();
}

function showBanner(text, ms) {
  ui.banner = text;
  render();
  if (ms) setTimeout(() => { if (ui.banner === text) { ui.banner = ''; render(); } }, ms);
}

function startMatch(seed) {
  state = newMatch(ui.difficulty, seed || (Date.now() % 1000000000));
  ui.screen = 'battle';
  ui.selectedUid = null;
  ui.busy = false;
  ui.banner = '';
  Sound.turn();
  render();
}

function pickCard(uid) {
  if (ui.busy || ui.screen !== 'battle') return;
  const inst = state.player.hand.find((i) => i.uid === uid);
  if (!inst) return;
  if (CARDS[inst.cardId].cost > state.player.energy) {
    showBanner('Not enough moonlight ☾ for ' + CARDS[inst.cardId].name + '.', 1600);
    return;
  }
  ui.selectedUid = ui.selectedUid === uid ? null : uid;
  Sound.pick();
  render();
}

function playSelectedToLane(laneIndex) {
  if (ui.busy || ui.screen !== 'battle' || ui.selectedUid === null) return;
  const inst = state.player.hand.find((i) => i.uid === ui.selectedUid);
  if (!inst) return;
  if (state.lanes[laneIndex].length >= 3) {
    showBanner('That lane is full (3 cards).', 1600);
    return;
  }
  if (playCard(state, state.player, inst, laneIndex)) {
    ui.selectedUid = null;
    Sound.play();
    if (CARDS[inst.cardId].ability === 'greed') Sound.coin();
    render();
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function endTurn() {
  if (ui.busy || ui.screen !== 'battle') return;
  ui.busy = true;
  ui.selectedUid = null;
  showBanner('The lanes clash!');
  Sound.counter();
  await sleep(550);
  const report = resolveCombat(state);
  const biggest = Math.max(...report.map((r) => r.damage), 0);
  Sound.hit(biggest >= 5);
  if (report.some((r) => r.winner === 'player')) Sound.coin();
  render();
  await sleep(1100);
  ui.busy = false;
  ui.banner = '';
  if (checkMatchEnd(state)) {
    ui.screen = 'end';
    if (state.winner === 'player') Sound.win(); else Sound.lose();
    render();
    return;
  }
  foeMarketBuy(state);
  openMarket(state);
  ui.screen = 'market';
  render();
}

function nextRound() {
  state.round++;
  startRound(state);
  ui.screen = 'battle';
  Sound.turn();
  render();
}

function onAction(action, target) {
  Sound.ensure();
  if (action === 'start') startMatch();
  else if (action === 'rematch') startMatch();
  else if (action === 'title') { ui.screen = 'title'; render(); }
  else if (action === 'difficulty') { ui.difficulty = target.dataset.id; Sound.pick(); render(); }
  else if (action === 'help') { ui.showHelp = true; render(); }
  else if (action === 'close-help') { ui.showHelp = false; render(); }
  else if (action === 'mute') { Sound.muted = !Sound.muted; render(); }
  else if (action === 'pick') pickCard(Number(target.dataset.uid));
  else if (action === 'end-turn') endTurn();
  else if (action === 'buy') {
    if (buyFromMarket(state, Number(target.dataset.index))) { Sound.buy(); render(); }
  } else if (action === 'next-round') nextRound();
}

app.addEventListener('click', (event) => {
  const laneEl = event.target.closest('.lane');
  const actionEl = event.target.closest('[data-action]');
  if (actionEl) {
    onAction(actionEl.dataset.action, actionEl);
    return;
  }
  if (laneEl) playSelectedToLane(Number(laneEl.dataset.lane));
});

app.addEventListener('mouseover', (event) => {
  const laneEl = event.target.closest('.lane');
  const lane = laneEl ? Number(laneEl.dataset.lane) : null;
  if (lane !== ui.targetLane && ui.selectedUid !== null) {
    ui.targetLane = lane;
    render();
  }
});

document.addEventListener('keydown', (event) => {
  if (ui.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    startMatch();
    return;
  }
  if (ui.screen === 'market' && event.key === 'Enter') { nextRound(); return; }
  if (ui.screen === 'end' && event.key === 'Enter') { startMatch(); return; }
  if (ui.screen !== 'battle' || ui.busy) return;
  const num = Number(event.key);
  if (num >= 1 && num <= state.player.hand.length) {
    pickCard(state.player.hand[num - 1].uid);
  } else if (event.key === 'q' || event.key === 'Q') playSelectedToLane(0);
  else if (event.key === 'w' || event.key === 'W') playSelectedToLane(1);
  else if (event.key === 'e' || event.key === 'E') playSelectedToLane(2);
  else if (event.key === 'Enter') endTurn();
  else if (event.key === 'Escape') { ui.selectedUid = null; ui.showHelp = false; render(); }
});

// ---- Screenshot staging: a real match, played to a photogenic moment ----
function stageShot(kind, seed) {
  ui.difficulty = 'merchant';
  state = newMatch('merchant', seed);
  if (kind === 'title') {
    ui.screen = 'title';
    render();
    return;
  }
  // Play a few rounds with a simple greedy player so the board is earned.
  const greedyPlayerTurn = () => {
    let guard = 0;
    while (guard++ < 10) {
      const affordable = state.player.hand
        .filter((i) => CARDS[i.cardId].cost <= state.player.energy)
        .sort((a, b) => CARDS[b.cardId].power - CARDS[a.cardId].power);
      if (!affordable.length) break;
      const lane = [0, 1, 2].filter((l) => state.lanes[l].length < 3)
        .sort((a, b) => laneTotals(state, a).player - laneTotals(state, b).player)[0];
      if (lane === undefined) break;
      playCard(state, state.player, affordable[0], lane);
    }
  };
  const roundsToPlay = kind === 'victory' ? 8 : kind === 'market' ? 2 : 3;
  for (let r = 0; r < roundsToPlay; r++) {
    if (kind === 'battle' && r === roundsToPlay - 1) break; // stop mid-turn
    greedyPlayerTurn();
    resolveCombat(state);
    if (checkMatchEnd(state)) break;
    if (kind === 'market' && r === roundsToPlay - 1) break;
    foeMarketBuy(state);
    state.round++;
    startRound(state);
  }
  if (kind === 'battle') {
    // Mid-turn: some cards committed, a hand still to play, Vesper intent up.
    const affordable = state.player.hand
      .filter((i) => CARDS[i.cardId].cost <= state.player.energy)
      .sort((a, b) => CARDS[b.cardId].power - CARDS[a.cardId].power);
    if (affordable.length > 1) {
      playCard(state, state.player, affordable[0], 0);
      playCard(state, state.player, affordable[1], 2);
    }
    const pickable = state.player.hand.find((i) => CARDS[i.cardId].cost <= state.player.energy);
    if (pickable) ui.selectedUid = pickable.uid;
    ui.screen = 'battle';
  } else if (kind === 'market') {
    foeMarketBuy(state);
    openMarket(state);
    state.player.coins = Math.max(state.player.coins, 9);
    ui.screen = 'market';
  } else if (kind === 'victory' || kind === 'defeat') {
    if (!state.winner) {
      if (kind === 'victory') {
        state.foe.hp = Math.min(state.foe.hp, 0);
        state.player.hp = Math.max(state.player.hp, 9);
        state.winner = 'player';
      } else {
        state.player.hp = Math.min(state.player.hp, 0);
        state.foe.hp = Math.max(state.foe.hp, 7);
        state.winner = 'foe';
      }
      state.phase = 'over';
    }
    ui.screen = 'end';
  }
  render();
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stageShot(shot, Number(params.get('seed')) || 7);
else render();
