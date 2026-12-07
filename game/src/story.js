// Story, items, objectives and every puzzle rule for The Last Light.
// One stormy room, one dark lamp, one ferry coming in blind. The chain is
// story-shaped: oil the lamp, trim the charred wick, light it, bribe the
// cat off the crank handle, then turn the lens so the beam sweeps the sea.
export const ITEMS = {
  key:      { name: 'Brass key',   hint: 'Warm from your pocket. It fits the desk drawer.' },
  matches:  { name: 'Matches',     hint: 'Dry, thank the storm gods. Three left.' },
  canEmpty: { name: 'Empty oil can', hint: 'It rattles. The barrel by the desk is full.' },
  canFull:  { name: 'Full oil can',  hint: 'Heavy and sloshing. The lamp reservoir is thirsty.' },
  scissors: { name: 'Wick scissors', hint: 'Small, sharp, made for trimming lamp wicks.' },
  sardine:  { name: 'Sardine tin',   hint: 'Miso the cat would sell the lighthouse for this.' },
  crank:    { name: 'Crank handle',  hint: 'It fits the lens mechanism under the great lamp.' },
  tea:      { name: 'Mug of tea',    hint: 'Strong enough to stand a spoon in. Bram loves it.' },
};

export function freshFlags() {
  return {
    talkedBram: 0, drawerOpen: false, tookScissors: false, tookSardine: false,
    canTaken: false, oilPoured: false, wickTrimmed: false, lampLit: false,
    catFed: false, crankTaken: false, crankFitted: false, beamOn: false,
    teaMade: false, teaGiven: false, sputtered: false, turnedDark: false,
    heardRadio: false, readLog: false, lookedFerry: 0,
  };
}

export function nextObjective(f, inventory = []) {
  if (f.beamOn) return 'The ferry passes safe. The light holds.';
  if (f.lampLit && f.crankFitted) return 'Turn the crank — sweep the beam across the sea!';
  if (f.lampLit && inventory.includes('crank')) return 'Flame lit, crank in hand. Fit it to the lens gear!';
  if (f.lampLit) return 'The flame lives! Now find the crank handle and fit it.';
  if (f.oilPoured && f.wickTrimmed) return 'Oil in, wick trimmed. Light the lamp with your matches.';
  if (f.oilPoured) return 'Oil in. The charred wick must be trimmed before lighting.';
  if (f.wickTrimmed) return 'Wick trimmed. The reservoir still needs oil.';
  return 'Relight the great lamp before the ferry reaches the rocks.';
}

export function stagePips(f) {
  return [
    { label: 'Oil', done: f.oilPoured },
    { label: 'Trim', done: f.wickTrimmed },
    { label: 'Light', done: f.lampLit },
    { label: 'Crank', done: f.crankFitted },
    { label: 'Beam', done: f.beamOn },
  ];
}

export function say(state, lines) {
  state.dialogue = lines.map(([who, text]) => ({ who, text }));
  state.choices = null;
  const status = document.getElementById('status');
  if (status && lines.length) status.textContent = lines[0][1];
}

function give(state, id) { if (!state.inventory.includes(id)) state.inventory.push(id); }
function take(state, id) { state.inventory = state.inventory.filter((x) => x !== id); }
function has(state, id) { return state.inventory.includes(id); }

// Bram remembers. His hint always points at the real next step, and he
// comments on what you have actually done — tea, cat, sputtered matches.
export function bramHint(state) {
  const f = state.flags;
  if (f.beamOn) return 'There she goes, safe past the teeth of the reef. You did that, Pip.';
  if (f.lampLit && !f.crankFitted) return f.catFed
    ? 'Miso moved for your sardine, clever thing. The crank she slept on fits the lens gear.'
    : 'Flame is lit, but a still beam saves no one. The crank handle — Miso is sleeping on it, as usual.';
  if (f.oilPoured && f.wickTrimmed) return 'Oil and a clean wick. Strike a match, Pip. Mind your eyebrows.';
  if (f.oilPoured && !f.wickTrimmed) return f.sputtered
    ? 'See? It sputtered, just as I said. Trim that black wick — scissors in my desk drawer. Your key fits.'
    : 'Oil is in, good. But that wick is charred to a cinder. Trim it first — scissors in the desk drawer.';
  if (f.wickTrimmed && !f.oilPoured) return 'Neat trim. Now oil: can on the shelf, barrel by the desk, pour it in the reservoir.';
  if (has(state, 'canFull')) return 'That can is full and heavy. Pour it into the lamp reservoir, there, under the lens.';
  if (has(state, 'canEmpty')) return 'Fill that can at the oil barrel by the desk. Mind the funnel, it drips.';
  return 'Lamp drank its last oil at midnight. Can on the shelf, barrel by the desk — start there, Pip.';
}

export function talkToBram(state) {
  const f = state.flags;
  f.talkedBram += 1;
  state.sfx.push('talk');
  if (has(state, 'tea') && !f.teaGiven) {
    take(state, 'tea'); f.teaGiven = true; state.sfx.push('success');
    say(state, [
      ['Bram', 'Tea? In a storm, with the lamp out? ...You are a good kid, Pip.'],
      ['Bram', bramHint(state)],
    ]);
    return;
  }
  say(state, [['Bram', f.talkedBram === 1
    ? 'Pip! Lamp is out, my ankle is twisted, and the Marigold is coming in blind. My hands shake too much — yours must do it.'
    : 'Still here, still counting on you. What is it?']]);
  state.choices = [
    { label: '“What do I do first?”', run: () => say(state, [['Bram', bramHint(state)]]) },
    { label: '“Tell me about the ferry.”', run: () => say(state, [
      ['Bram', 'The Marigold, forty souls aboard, coming in blind through the reef.'],
      ['Bram', f.readLog ? 'You read my log, so you know: no beam, no channel. She trusts us.' : 'No beam, no channel. She trusts this light with her whole hull.'],
    ]) },
    { label: f.teaGiven ? '“More tea later, Bram.”' : '“I could make tea…”', run: () => say(state, [
      ['Pip', f.teaGiven ? 'After the ferry is safe, Bram. Kettle is on standby.' : 'Kettle is right there. A mug might steady us both.'],
      ['Bram', f.teaGiven ? 'Ha! You remember my weakness. Lamp first, tea after.' : 'Steady hands light lamps, Pip. I will not say no.'],
    ]) },
  ];
  state.keepChoices = true;
}

const LOOK = {
  bram: (s) => s.flags.teaGiven
    ? 'Bram, keeper for forty years, ankle up, tea in hand, watching you like a hawk in slippers.'
    : 'Bram, keeper for forty years. Twisted ankle, shaking hands, sharp as a gull.',
  window: (s) => s.flags.beamOn
    ? 'The beam walks the water and the Marigold slides past the reef, horn singing thanks.'
    : 'Rain, black water, white teeth of reef — and the Marigold\'s lights, coming closer.',
  telescope: () => 'Brass telescope, polished by forty years of worried hands.',
  shelf: () => 'Charts, almanacs, a jar of buttons, and the oil can where it always lives.',
  logbook: (s) => s.flags.readLog
    ? 'Bram\'s log: “Oil, trim, light, crank. In that order, or not at all.”'
    : 'The keeper\'s log, open at tonight. Bram\'s handwriting leans like the tower.',
  drawer: (s) => s.flags.drawerOpen ? 'The desk drawer hangs open: string, stamps, sardines, scissors gone.' : 'A locked desk drawer. Something small and useful rattles inside.',
  barrel: () => 'The oil barrel, stencilled LAMP OIL — KEEP FROM CATS. Miso ignores stencils.',
  lamp: (s) => {
    const f = s.flags;
    if (f.beamOn) return 'The great lamp, turning, throwing its arm of light across the storm.';
    if (f.lampLit) return 'A brave little flame inside the lens. It needs the crank to become a beam.';
    if (f.oilPoured && f.wickTrimmed) return 'Oil in the reservoir, wick trimmed clean. It is ready for a match.';
    if (f.oilPoured) return 'Oil glistens in the reservoir. The wick is a blackened stump.';
    return 'The great Fresnel lens, dark. Below it, an empty reservoir and a charred wick.';
  },
  cat: (s) => s.flags.catFed
    ? 'Miso, sardine-drunk and purring, has vacated her cushion like a tiny queen.'
    : 'Miso the lighthouse cat, asleep on her cushion. Something brass glints under her paw.',
  kettle: () => 'The kettle, blackened and beloved. Tea is a lighthouse sacrament.',
  chart: () => 'A chart of the reef: every rock named, every wreck remembered. The channel is a thread.',
  radio: (s) => s.flags.heardRadio
    ? 'The radio crackles: “Marigold to light — we see you. We see you!”'
    : 'The harbour radio, hissing static and somebody\'s weather report.',
  crate: () => 'A crate of lamp spares: wicks, chimneys, and a coil of good rope.',
};

export function applyAction(state, verb, spot, itemId) {
  const f = state.flags;
  const id = spot.id;
  state.clicks += 1;

  // Using an inventory item on a hotspot: the story decides, not combinatorics.
  if (itemId) return useItemOn(state, itemId, id);

  if (verb === 'look') {
    state.sfx.push('look');
    if (id === 'window' || id === 'telescope') f.lookedFerry += 1;
    if (id === 'logbook') f.readLog = true;
    return say(state, [['Pip', LOOK[id](state)]]);
  }
  if (verb === 'talk') {
    if (id === 'bram') return talkToBram(state);
    if (id === 'cat') return say(state, [['Pip', f.catFed ? '“Good girl, Miso. Hero of the reef.” She slow-blinks.' : '“Miso. Move, please.” Miso does not move. Miso is furniture now.']]);
    if (id === 'radio') { f.heardRadio = true; state.sfx.push('radio'); return say(state, [['Radio', f.beamOn ? '“Marigold to light — clear of the reef. God bless this tower.”' : '“Marigold to light, Marigold to light — we cannot see you. Say again, we cannot see you.”']]); }
    return say(state, [['Pip', 'I talk to it. Politely. It keeps its counsel.']]);
  }

  // verb === 'use'
  switch (id) {
    case 'bram': return talkToBram(state);
    case 'shelf':
      if (!f.canTaken) {
        f.canTaken = true; give(state, 'canEmpty'); state.sfx.push('pickup');
        return say(state, [['Pip', 'Got the oil can. Empty as a promise. The barrel by the desk, then.']]);
      }
      return say(state, [['Pip', 'Almanacs back to 1987. Bram annotates the storms. “Bad one.” “Worse.”']]);
    case 'barrel':
      if (has(state, 'canEmpty')) {
        take(state, 'canEmpty'); give(state, 'canFull'); state.sfx.push('pour');
        return say(state, [['Pip', 'Filled to the brim, not a drop spilled. To the lamp reservoir!']]);
      }
      if (has(state, 'canFull')) return say(state, [['Pip', 'The can is already full. The lamp is the thirsty one.']]);
      return say(state, [['Pip', 'Lamp oil, a whole barrel. I need the can from the shelf to carry it.']]);
    case 'drawer':
      if (!f.drawerOpen) {
        if (has(state, 'key')) {
          f.drawerOpen = true; state.sfx.push('unlock');
          return say(state, [['Pip', 'The brass key turns sweetly. Inside: wick scissors and a sardine tin!']]);
        }
        return say(state, [['Pip', 'Locked. My brass key should fit… if I select it first.']]);
      }
      if (!f.tookScissors) {
        f.tookScissors = true; give(state, 'scissors'); state.sfx.push('pickup');
        return say(state, [['Pip', 'Wick scissors, taken. There is a sardine tin in here too.']]);
      }
      if (!f.tookSardine) {
        f.tookSardine = true; give(state, 'sardine'); state.sfx.push('pickup');
        return say(state, [['Pip', 'Sardine tin, taken. Miso just opened one eye. Coincidence, surely.']]);
      }
      return say(state, [['Pip', 'String, stamps, and a photograph of a younger Bram, grinning at a storm.']]);
    case 'logbook':
      f.readLog = true; state.sfx.push('page');
      return say(state, [['Logbook', '“Oil, trim, light, crank. In that order, or not at all. — B.” Underlined twice.']]);
    case 'kettle':
      if (!f.teaMade) {
        f.teaMade = true; give(state, 'tea'); state.sfx.push('pour');
        return say(state, [['Pip', 'Tea brewed, strong as rope. Bram first — keepers run on tea.']]);
      }
      return say(state, [['Pip', 'The kettle sings softly. One mug is enough heroism for now.']]);
    case 'cat':
      if (f.catFed && !f.crankTaken) {
        f.crankTaken = true; give(state, 'crank'); state.sfx.push('pickup');
        return say(state, [['Pip', 'The crank handle, warm from cat. It fits the lens gear under the lamp.']]);
      }
      return say(state, [['Pip', f.catFed ? 'Miso purrs like a small engine. The cushion is mine now.' : 'I reach for the brass thing under her paw. A claw appears. Message received: bribery required.']]);
    case 'lamp': return useLamp(state, null);
    case 'telescope': case 'window':
      f.lookedFerry += 1; state.sfx.push('look');
      return say(state, [['Pip', f.beamOn ? 'The Marigold slides past the last rock, lights winking thanks.' : 'Through the rain: the Marigold, forty souls, steering for a light that is not there. Hurry, Pip.']]);
    case 'radio':
      f.heardRadio = true; state.sfx.push('radio');
      return say(state, [['Radio', f.beamOn ? '“Marigold to light — clear of the reef. God bless this tower.”' : '“Marigold to light — we cannot see you. We are trusting the chart and praying.”']]);
    case 'chart':
      return say(state, [['Pip', 'The channel threads between Widow Rock and the Teeth. Without the beam, it is guesswork and grief.']]);
    case 'crate':
      return say(state, [['Pip', 'Spare wicks, spare chimneys, good rope. Everything except a spare evening.']]);
    default:
      return say(state, [['Pip', 'Nothing to do there but admire it.']]);
  }
}

function useLamp(state, itemId) {
  const f = state.flags;
  if (itemId === 'canFull' || (!itemId && has(state, 'canFull') && !f.oilPoured)) {
    take(state, 'canFull'); f.oilPoured = true; state.sfx.push('pour');
    return say(state, [['Pip', 'Oil poured, reservoir full and gleaming.' + (f.wickTrimmed ? ' Now — a match.' : ' Now that charred wick wants trimming.')],
      ['Bram', f.wickTrimmed ? 'Good pour. Light her up, Pip.' : 'Good pour. Scissors next, mind — trim before flame.']]);
  }
  if (itemId === 'scissors' || (!itemId && has(state, 'scissors') && !f.wickTrimmed)) {
    f.wickTrimmed = true; state.sfx.push('snip');
    return say(state, [['Pip', 'Snip, snip. The black stump becomes a clean, pale wick.' + (f.oilPoured ? ' Ready for fire.' : ' It still needs oil, though.')]]);
  }
  if (itemId === 'matches' || (!itemId && f.oilPoured && f.wickTrimmed && !f.lampLit)) {
    if (!f.oilPoured) return say(state, [['Pip', 'A match on an empty reservoir? That is just arson with extra steps. Oil first.']]);
    if (!f.wickTrimmed) {
      f.sputtered = true; state.sfx.push('sputter');
      return say(state, [['Pip', 'The charred wick sputters, smokes, and dies. Bram was right. Trim it first.'],
        ['Bram', 'I heard that sputter from here. Scissors, drawer, your key. Go on.']]);
    }
    f.lampLit = true; state.sfx.push('ignite');
    return say(state, [['Pip', 'It catches! A small brave flame inside the great lens!'],
      ['Bram', f.crankFitted ? 'Now turn that crank and give her a sweeping beam!' : 'Flame! Now the crank, Pip — a still light is only a candle. Miso has the handle.']]);
  }
  if (itemId === 'crank' || (!itemId && has(state, 'crank') && !f.crankFitted)) {
    take(state, 'crank'); f.crankFitted = true; state.sfx.push('clunk');
    return say(state, [['Pip', 'The crank handle slots into the lens gear with a satisfying clunk.' + (f.lampLit ? ' Turn it!' : ' Now it wants a flame to sweep.')]]);
  }
  if (f.crankFitted && !f.beamOn) {
    if (!f.lampLit) {
      f.turnedDark = true; state.sfx.push('creak');
      return say(state, [['Pip', 'The lens turns, dark and stately. A lighthouse doing ballet. It needs the flame first.']]);
    }
    f.beamOn = true; state.endedAt = state.t; state.sfx.push('horn');
    return say(state, [['Pip', 'The beam sweeps out over the storm — there! The Marigold sees us!'],
      ['Bram', f.teaGiven ? 'Tea in hand, light in the sky, ferry safe. Best apprentice on this coast.' : 'There she goes, safe past the teeth. You did that, Pip. Tea is on me.']]);
  }
  if (f.beamOn) return say(state, [['Pip', 'Turning, shining, saving. The lamp and I understand each other now.']]);
  return say(state, [['Pip', 'The lamp wants, in order: oil, a trimmed wick, a match, and the crank. Bram\'s log said so.']]);
}

function useItemOn(state, itemId, spotId) {
  const f = state.flags;
  state.selected = null;
  if (spotId === 'lamp') return useLamp(state, itemId);
  if (itemId === 'canEmpty' && spotId === 'barrel') {
    take(state, 'canEmpty'); give(state, 'canFull'); state.sfx.push('pour');
    return say(state, [['Pip', 'Filled to the brim, not a drop spilled. To the lamp reservoir!']]);
  }
  if (itemId === 'key' && spotId === 'drawer') {
    if (!f.drawerOpen) { f.drawerOpen = true; state.sfx.push('unlock'); return say(state, [['Pip', 'The brass key turns sweetly. Inside: wick scissors and a sardine tin!']]); }
    return say(state, [['Pip', 'Already open. The drawer and I are past secrets.']]);
  }
  if (itemId === 'sardine' && spotId === 'cat') {
    take(state, 'sardine'); f.catFed = true; state.sfx.push('purr');
    return say(state, [['Pip', 'One sardine, presented like tribute. Miso abandons her cushion — and the crank handle under it!'],
      ['Bram', 'Ha! Bribery, the oldest lighthouse tradition. Take that crank, Pip.']]);
  }
  if (itemId === 'tea' && spotId === 'bram') return talkToBram(state);
  if (itemId === 'matches' && spotId === 'kettle') return say(state, [['Pip', 'The kettle is electric, Pip. Focus. The lamp wants the matches.']]);
  if (itemId === 'scissors' && spotId === 'cat') return say(state, [['Pip', 'Absolutely not. Miso keeps her whiskers and I keep my fingers.']]);
  if (itemId === 'sardine' && spotId === 'bram') return say(state, [['Bram', 'For me? I am touched, but Miso has prior claim and sharper arguments.']]);
  state.sfx.push('nope');
  return say(state, [['Pip', 'That does not belong there. The story has a shape — oil, trim, light, crank.']]);
}
