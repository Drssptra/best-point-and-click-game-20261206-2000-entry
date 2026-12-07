// Screenshot staging behind ?shot=cover|dialogue|puzzle|ending.
// Each scene is the real game state mid-story — same code, same art —
// arranged so the cover shows scene, character, labelled hotspots, a
// dialogue line and a full inventory strip at a glance.
import { HOTSPOTS } from './hotspots.js';

export function stageShot(name, state) {
  const f = state.flags;
  state.showLabels = true;
  if (name === 'dialogue') {
    f.talkedBram = 1; f.canTaken = true;
    state.inventory = ['key', 'matches', 'canEmpty'];
    state.pip.x = 850; state.pip.facing = -1;
    state.dialogue = [{ who: 'Bram', text: 'Lamp is out, my ankle is twisted, and the Marigold is coming in blind. Your hands must do it, Pip.' }];
    state.choices = [
      { label: '“What do I do first?”', run: () => {} },
      { label: '“Tell me about the ferry.”', run: () => {} },
      { label: '“I could make tea…”', run: () => {} },
    ];
    state.mouse = { x: 430, y: 356 };
    state.hover = HOTSPOTS.find((h) => h.id === 'bram');
    return;
  }
  if (name === 'puzzle') {
    Object.assign(f, {
      talkedBram: 2, drawerOpen: true, tookScissors: true, tookSardine: true,
      canTaken: true, oilPoured: true, wickTrimmed: true, lampLit: true,
      catFed: true, crankTaken: true, teaMade: true, teaGiven: true, readLog: true,
    });
    state.inventory = ['key', 'matches', 'scissors', 'crank'];
    state.selected = 'crank';
    state.pip.x = 968; state.pip.facing = 1;
    state.dialogue = [{ who: 'Pip', text: 'Flame lit, Miso bribed, crank in hand. Now fit it to the lens gear and turn!' }];
    state.mouse = { x: 1046, y: 470 };
    state.hover = HOTSPOTS.find((h) => h.id === 'lamp');
    return;
  }
  if (name === 'ending') {
    Object.assign(f, {
      talkedBram: 3, drawerOpen: true, tookScissors: true, tookSardine: true,
      canTaken: true, oilPoured: true, wickTrimmed: true, lampLit: true,
      catFed: true, crankTaken: true, crankFitted: true, beamOn: true,
      teaMade: true, teaGiven: true, readLog: true, heardRadio: true,
    });
    state.inventory = ['key', 'matches', 'scissors'];
    state.pip.x = 880; state.pip.facing = 1;
    state.t = 96; state.endedAt = 96; state.clicks = 21;
    state.dialogue = [{ who: 'Bram', text: 'There she goes, safe past the teeth of the reef. Tea in hand, light in the sky — best apprentice on this coast.' }];
    state.mouse = { x: 520, y: 240 };
    state.hover = HOTSPOTS.find((h) => h.id === 'window');
    return;
  }
  // Cover: mid-puzzle, full oil can selected, about to pour.
  Object.assign(f, {
    talkedBram: 1, drawerOpen: true, tookScissors: true, canTaken: true, readLog: true,
  });
  state.inventory = ['key', 'matches', 'canFull', 'scissors'];
  state.selected = 'canFull';
  state.verb = 'use';
  state.pip.x = 972; state.pip.facing = 1;
  state.dialogue = [{ who: 'Bram', text: 'Oil in the reservoir, then trim that charred wick. In that order, Pip — the Marigold is counting on us.' }];
  state.mouse = { x: 1088, y: 330 };
  state.hover = HOTSPOTS.find((h) => h.id === 'lamp');
}
