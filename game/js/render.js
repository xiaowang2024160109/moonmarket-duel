// Moonmarket Duel — rendering. Cards are drawn as inline SVG scenes, one
// original motif per card, tinted by element so suits read at a glance.
'use strict';

function motifArt(card) {
  const e = ELEMENTS[card.element];
  const sil = '#14102b';
  const motifs = {
    fox:     '<path d="M30 78 L46 44 L58 62 L74 40 L86 78 Q58 92 30 78Z"/><circle cx="50" cy="60" r="3" fill="#ffd98a"/><circle cx="68" cy="60" r="3" fill="#ffd98a"/>',
    imp:     '<circle cx="58" cy="52" r="20"/><path d="M42 38 L34 18 L52 30Z M74 38 L82 18 L64 30Z"/><circle cx="50" cy="50" r="3.4" fill="#ffd98a"/><circle cx="66" cy="50" r="3.4" fill="#ffd98a"/><path d="M48 64 Q58 72 68 64" stroke="#ffd98a" fill="none" stroke-width="3"/>',
    moth:    '<ellipse cx="38" cy="50" rx="24" ry="14" transform="rotate(-24 38 50)"/><ellipse cx="78" cy="50" rx="24" ry="14" transform="rotate(24 78 50)"/><rect x="54" y="34" width="8" height="44" rx="4"/><circle cx="58" cy="30" r="7" fill="#ffe9a8"/>',
    golem:   '<rect x="34" y="30" width="48" height="52" rx="10"/><rect x="46" y="14" width="24" height="20" rx="6"/><circle cx="52" cy="24" r="3" fill="#ffb35c"/><circle cx="64" cy="24" r="3" fill="#ffb35c"/><path d="M40 58 H76" stroke="#ffb35c" stroke-width="4"/>',
    phoenix: '<path d="M58 86 Q30 60 26 26 Q46 40 54 58 Q58 34 74 16 Q78 44 70 60 Q86 46 94 30 Q92 68 58 86Z"/><circle cx="62" cy="52" r="3" fill="#fff3c4"/>',
    turtle:  '<path d="M18 74 Q58 30 98 74Z"/><path d="M34 66 Q58 42 82 66" stroke="#ffb35c" fill="none" stroke-width="3"/><circle cx="100" cy="70" r="8"/><rect x="30" y="74" width="10" height="12"/><rect x="76" y="74" width="10" height="12"/>',
    dragon:  '<path d="M20 84 Q44 40 78 30 L96 18 L90 40 Q104 52 92 66 Q60 92 20 84Z"/><path d="M48 52 L30 24 L62 38Z"/><circle cx="84" cy="36" r="3.4" fill="#fff3c4"/>',
    witch:   '<path d="M58 12 L84 58 H32Z"/><rect x="24" y="56" width="68" height="7" rx="3"/><circle cx="58" cy="76" r="13"/><circle cx="53" cy="74" r="2.6" fill="#ffd98a"/><circle cx="63" cy="74" r="2.6" fill="#ffd98a"/>',
    sprite:  '<circle cx="58" cy="46" r="17"/><path d="M58 63 Q44 84 34 88 Q52 92 58 80 Q64 92 82 88 Q72 84 58 63Z"/><circle cx="52" cy="44" r="3" fill="#c9f2ff"/><circle cx="64" cy="44" r="3" fill="#c9f2ff"/>',
    diver:   '<circle cx="58" cy="34" r="15"/><rect x="50" y="28" width="16" height="9" rx="4" fill="#c9f2ff"/><path d="M44 52 Q58 44 72 52 L78 88 H38Z"/><circle cx="88" cy="72" r="8" fill="#fff6d8"/>',
    jelly:   '<path d="M28 52 Q58 14 88 52 Q74 62 58 52 Q42 62 28 52Z"/><path d="M38 56 Q34 76 40 90 M58 58 Q58 78 54 92 M78 56 Q82 76 76 90" stroke="' + sil + '" fill="none" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="42" r="3" fill="#eaf9ff"/><circle cx="66" cy="42" r="3" fill="#eaf9ff"/>',
    knight:  '<path d="M58 12 L86 24 V52 Q86 80 58 94 Q30 80 30 52 V24Z"/><path d="M58 24 V82 M40 42 H76" stroke="#bfeaff" stroke-width="5"/>',
    whale:   '<path d="M14 62 Q40 34 78 40 L102 26 L96 52 Q100 74 72 84 Q34 90 14 62Z"/><circle cx="36" cy="58" r="3.4" fill="#dff6ff"/><path d="M58 34 Q54 20 44 14 M66 36 Q66 20 58 12" stroke="#dff6ff" fill="none" stroke-width="3.4" stroke-linecap="round"/>',
    serpent: '<path d="M22 88 Q22 56 52 56 Q84 56 82 34 Q81 16 98 14 L92 32 Q104 44 92 58 Q76 76 48 72 Q34 70 34 88Z"/><circle cx="92" cy="24" r="3" fill="#dff6ff"/>',
    oracle:  '<circle cx="58" cy="40" r="18"/><path d="M34 90 Q40 60 58 60 Q76 60 82 90Z"/><circle cx="58" cy="40" r="7" fill="#bfeaff"/><path d="M28 22 l4 8 M88 22 l-4 8 M58 8 v10" stroke="#bfeaff" stroke-width="3.4" stroke-linecap="round"/>',
    crab:    '<ellipse cx="58" cy="64" rx="28" ry="18"/><circle cx="24" cy="44" r="13"/><circle cx="92" cy="44" r="13"/><path d="M36 78 L22 92 M80 78 L94 92" stroke="' + sil + '" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="58" r="3" fill="#dff6ff"/><circle cx="66" cy="58" r="3" fill="#dff6ff"/>',
    cat:     '<circle cx="58" cy="58" r="24"/><path d="M38 44 L34 20 L54 34Z M78 44 L82 20 L62 34Z"/><path d="M58 34 Q58 20 48 14 M58 34 Q62 18 74 14" stroke="#b8ffc9" fill="none" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="56" r="3" fill="#d8ffe2"/><circle cx="66" cy="56" r="3" fill="#d8ffe2"/>',
    acorn:   '<path d="M34 44 Q58 30 82 44 L76 58 H40Z"/><path d="M40 58 Q44 88 58 94 Q72 88 76 58Z"/><rect x="55" y="24" width="6" height="12" rx="3"/><circle cx="52" cy="70" r="3" fill="#d8ffe2"/><circle cx="64" cy="70" r="3" fill="#d8ffe2"/>',
    shroom:  '<path d="M22 50 Q58 12 94 50 Q58 62 22 50Z"/><rect x="48" y="52" width="20" height="36" rx="8"/><circle cx="44" cy="38" r="5" fill="#eaffef"/><circle cx="70" cy="32" r="4" fill="#eaffef"/><circle cx="60" cy="44" r="3.4" fill="#eaffef"/>',
    stag:    '<path d="M40 90 Q38 58 58 50 Q80 58 78 90Z"/><path d="M48 50 Q34 34 26 14 M48 44 Q36 40 26 42 M68 50 Q82 34 90 14 M68 44 Q80 40 90 42" stroke="' + sil + '" fill="none" stroke-width="5" stroke-linecap="round"/><circle cx="52" cy="64" r="3" fill="#d8ffe2"/><circle cx="64" cy="64" r="3" fill="#d8ffe2"/>',
    owl:     '<ellipse cx="58" cy="56" rx="27" ry="34"/><circle cx="47" cy="48" r="9" fill="#eaffef"/><circle cx="69" cy="48" r="9" fill="#eaffef"/><circle cx="47" cy="48" r="4"/><circle cx="69" cy="48" r="4"/><path d="M53 60 L63 60 L58 68Z" fill="#ffd98a"/>',
    dancer:  '<circle cx="58" cy="26" r="11"/><path d="M58 38 Q40 58 30 88 Q52 76 58 62 Q66 80 88 88 Q74 56 58 38Z"/><path d="M46 48 Q26 40 18 24 M70 48 Q90 40 98 24" stroke="' + sil + '" fill="none" stroke-width="6" stroke-linecap="round"/>',
    tree:    '<path d="M54 92 L56 58 H60 L62 92Z"/><circle cx="58" cy="40" r="26"/><circle cx="36" cy="54" r="16"/><circle cx="80" cy="54" r="16"/><circle cx="50" cy="34" r="3.4" fill="#ffe9a8"/><circle cx="68" cy="46" r="3.4" fill="#ffe9a8"/><circle cx="58" cy="58" r="3" fill="#ffe9a8"/>',
    giant:   '<circle cx="58" cy="30" r="16"/><path d="M34 92 Q36 50 58 48 Q80 50 82 92Z"/><path d="M36 60 Q18 70 16 88 M80 60 Q98 70 100 88" stroke="' + sil + '" fill="none" stroke-width="9" stroke-linecap="round"/><circle cx="52" cy="28" r="3" fill="#d8ffe2"/><circle cx="64" cy="28" r="3" fill="#d8ffe2"/>',
  };
  const gid = 'g-' + card.id;
  return '<svg class="card-art" viewBox="0 0 116 100" aria-hidden="true">'
    + '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">'
    + '<stop offset="0" stop-color="' + e.hue + '"/><stop offset="1" stop-color="' + e.deep + '"/>'
    + '</linearGradient></defs>'
    + '<rect width="116" height="100" fill="url(#' + gid + ')"/>'
    + '<circle cx="94" cy="18" r="10" fill="#fff7d6" opacity="0.9"/>'
    + '<circle cx="18" cy="16" r="1.8" fill="#ffffff"/><circle cx="34" cy="10" r="1.4" fill="#ffffff"/>'
    + '<circle cx="70" cy="12" r="1.6" fill="#ffffff"/>'
    + '<path d="M0 92 Q30 80 58 90 T116 88 V100 H0Z" fill="#0d0a24" opacity="0.55"/>'
    + '<g fill="' + sil + '">' + (motifs[card.motif] || motifs.cat) + '</g></svg>';
}

function cardHTML(inst, options) {
  const opts = options || {};
  const card = CARDS[inst.cardId];
  const e = ELEMENTS[card.element];
  const ability = ABILITIES[card.ability];
  const classes = ['card', 'el-' + card.element];
  if (opts.selected) classes.push('selected');
  if (opts.playable) classes.push('playable');
  if (opts.dim) classes.push('dim');
  if (opts.small) classes.push('small');
  if (opts.fresh) classes.push('fresh');
  return '<button type="button" class="' + classes.join(' ') + '" data-uid="' + inst.uid + '"'
    + (opts.action ? ' data-action="' + opts.action + '"' : '')
    + ' aria-label="' + card.name + ', ' + e.name + ', cost ' + card.cost + ', power ' + card.power + '">'
    + '<span class="card-cost" title="Moonlight cost">' + card.cost + '</span>'
    + '<span class="card-power" title="Power">' + card.power + '</span>'
    + motifArt(card)
    + '<span class="card-name">' + card.name + '</span>'
    + '<span class="card-suit">' + e.glyph + ' ' + e.name + (ability.name ? ' · ' + ability.name : '') + '</span>'
    + (opts.small ? '' : '<span class="card-text">' + (ability.text || card.flavour) + '</span>')
    + '</button>';
}

function duelistHTML(who, label, active) {
  const hearts = Math.max(0, who.hp);
  return '<div class="duelist' + (active ? ' active' : '') + '">'
    + '<span class="duelist-name">' + label + '</span>'
    + '<span class="hp" title="Lantern life">♥ ' + hearts + '<small>/' + who.maxHp + '</small></span>'
    + '<span class="hpbar"><i style="width:' + Math.max(0, Math.min(100, hearts / who.maxHp * 100)) + '%"></i></span>'
    + '<span class="coins" title="Starcoins">★ ' + who.coins + '</span>'
    + '<span class="energy" title="Moonlight">☾ ' + who.energy + '</span>'
    + '<span class="deckcount" title="Cards in deck">▦ ' + who.deck.length + '</span>'
    + '</div>';
}

function laneHTML(state, laneIndex, ui) {
  const lane = LANES[laneIndex];
  const totals = laneTotals(state, laneIndex);
  const foeCards = state.foeLanes[laneIndex].map((inst) => cardHTML(inst, { small: true })).join('');
  const myCards = state.lanes[laneIndex].map((inst) => cardHTML(inst, { small: true })).join('');
  const verdict = totals.player > totals.foe ? 'winning' : totals.player < totals.foe ? 'losing' : 'tied';
  return '<section class="lane lane-' + lane.id + (ui.targetLane === laneIndex ? ' target' : '') + '" data-lane="' + laneIndex + '">'
    + '<header><span class="lane-icon">' + lane.icon + '</span> ' + lane.name
    + '<small>' + lane.note + '</small></header>'
    + '<div class="lane-side foe-side">' + (foeCards || '<span class="empty-slot">·</span>') + '</div>'
    + '<div class="lane-score ' + verdict + '"><b>' + totals.player + '</b><span>vs</span><b>' + totals.foe + '</b></div>'
    + '<div class="lane-side my-side">' + (myCards || '<span class="empty-slot">play here</span>') + '</div>'
    + '</section>';
}

function handHTML(state, ui) {
  return state.player.hand.map((inst, i) => {
    const card = CARDS[inst.cardId];
    return '<div class="hand-slot"><span class="hotkey">' + (i + 1) + '</span>'
      + cardHTML(inst, {
        selected: ui.selectedUid === inst.uid,
        playable: state.phase === 'play' && card.cost <= state.player.energy,
        dim: card.cost > state.player.energy,
        action: 'pick',
      }) + '</div>';
  }).join('');
}

function foeHandHTML(state) {
  return state.foe.hand.map((inst) => cardHTML(inst, { small: true, dim: true })).join('')
    || '<span class="empty-slot">hand empty</span>';
}

function logHTML(state) {
  return state.log.slice(-5).map((line) => '<div>' + line + '</div>').join('');
}

function marketHTML(state) {
  const offers = state.market.map((offer, i) => {
    const card = CARDS[offer.cardId];
    const afford = state.player.coins >= offer.price;
    return '<div class="offer">' + cardHTML({ uid: 'm' + i, cardId: offer.cardId }, { dim: !afford })
      + '<button type="button" class="buy-btn" data-action="buy" data-index="' + i + '"'
      + (afford ? '' : ' disabled') + '>Buy · ★ ' + offer.price + '</button></div>';
  }).join('');
  return '<div class="market"><h2>☾ The Night Market</h2>'
    + '<p>Round ' + state.round + ' is settled. Spend starcoins (you have ★ ' + state.player.coins
    + ') on a stronger card for your deck, or save them — coins also break the final tie.</p>'
    + '<div class="offers">' + (offers || '<p>The stalls are empty tonight.</p>') + '</div>'
    + '<button type="button" class="primary-btn" data-action="next-round">Next round →</button></div>';
}

function endHTML(state) {
  const won = state.winner === 'player';
  return '<div class="end-screen ' + (won ? 'won' : 'lost') + '">'
    + '<div class="end-moon">' + (won ? '☀' : '☾') + '</div>'
    + '<h2>' + (won ? 'Victory — the market is yours!' : 'Defeat — Vesper keeps the moon.') + '</h2>'
    + '<p class="end-score">Your lantern ♥ ' + Math.max(0, state.player.hp) + ' · ★ ' + state.player.coins
    + ' &nbsp;—&nbsp; Vesper ♥ ' + Math.max(0, state.foe.hp) + ' · ★ ' + state.foe.coins + '</p>'
    + '<div class="end-stats">'
    + '<span>Lanes won <b>' + state.stats.lanesWon + '</b></span>'
    + '<span>Damage dealt <b>' + state.stats.damageDealt + '</b></span>'
    + '<span>Cards played <b>' + state.stats.cardsPlayed + '</b></span>'
    + '<span>Starcoins earned <b>' + state.stats.coinsEarned + '</b></span>'
    + '</div>'
    + '<button type="button" class="primary-btn" data-action="rematch">Rematch</button> '
    + '<button type="button" class="ghost-btn" data-action="title">Title screen</button></div>';
}

function titleHTML(ui) {
  const diffs = Object.entries(DIFFICULTIES).map(([id, d]) =>
    '<button type="button" class="diff-btn' + (ui.difficulty === id ? ' chosen' : '')
    + '" data-action="difficulty" data-id="' + id + '"><b>' + d.name + '</b><small>' + d.blurb + '</small></button>'
  ).join('');
  return '<div class="title-screen">'
    + '<div class="title-moon">☾</div>'
    + '<h1>Moonmarket Duel</h1>'
    + '<p class="subtitle">月市对决 · a three-lane card duel under one moon</p>'
    + '<p class="title-blurb">Outbid Vesper across the Dawn, Noon and Dusk lanes. '
    + 'Ember ▲ beats Verdant ◆, Verdant beats Tide ●, Tide beats Ember. '
    + 'Win lanes to dim her lantern and earn starcoins for the night market.</p>'
    + '<div class="diff-row">' + diffs + '</div>'
    + '<button type="button" class="primary-btn big" data-action="start">Start the duel</button>'
    + '<button type="button" class="ghost-btn" data-action="help">How to play</button>'
    + '<p class="title-keys">Mouse: click a card, then a lane · Keys: 1–8 pick, Q/W/E lane, Enter end turn</p>'
    + '</div>';
}

function helpHTML() {
  return '<div class="help-card"><h2>How to play</h2><ul>'
    + '<li><b>Goal:</b> reduce Vesper\'s lantern ♥ to 0 in 8 rounds, or finish ahead on ♥ + ★.</li>'
    + '<li><b>Your turn:</b> Vesper commits first, face-up. Spend ☾ moonlight to play cards '
    + 'into the three lanes (max 3 each) and counter the lanes she has shown you.</li>'
    + '<li><b>Combat:</b> each lane compares total power. Lane favour gives +1, a countering element '
    + 'gives +2 per card it beats. The margin is damage; winning lanes earns ★ starcoins.</li>'
    + '<li><b>Abilities:</b> Ward blocks damage, Surge strikes from behind, Echo draws, Greed pays coins, '
    + 'Pierce ignores Ward, Rally lifts allies, Mend heals.</li>'
    + '<li><b>Market:</b> between rounds, buy stronger cards into your deck with starcoins.</li>'
    + '</ul><button type="button" class="primary-btn" data-action="close-help">Back</button></div>';
}
