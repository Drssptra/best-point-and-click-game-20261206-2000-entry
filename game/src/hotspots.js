// Every clickable thing in the lamp room: where it is, where Pip stands
// to use it, and what the cursor calls it. Thirteen hotspots, all labelled.
export const HOTSPOTS = [
  { id: 'shelf',     name: 'Shelf & oil can', x: 18,   y: 110, w: 128, h: 250, standX: 190, labelY: 100 },
  { id: 'bram',      name: 'Bram the keeper', x: 150,  y: 300, w: 190, h: 235, standX: 375, labelY: 288 },
  { id: 'kettle',    name: 'Kettle',          x: 330,  y: 415, w: 78,  h: 92,  standX: 375, labelY: 405 },
  { id: 'window',    name: 'Storm window',    x: 350,  y: 92,  w: 270, h: 300, standX: 485, labelY: 82 },
  { id: 'telescope', name: 'Telescope',       x: 565,  y: 330, w: 110, h: 165, standX: 545, labelY: 320 },
  { id: 'chart',     name: 'Reef chart',      x: 640,  y: 118, w: 150, h: 170, standX: 700, labelY: 108 },
  { id: 'logbook',   name: 'Keeper\'s log',   x: 655,  y: 360, w: 105, h: 62,  standX: 700, labelY: 350 },
  { id: 'drawer',    name: 'Desk drawer',     x: 660,  y: 428, w: 150, h: 96,  standX: 700, labelY: 418 },
  { id: 'radio',     name: 'Harbour radio',   x: 768,  y: 345, w: 92,  h: 78,  standX: 800, labelY: 335 },
  { id: 'barrel',    name: 'Oil barrel',      x: 862,  y: 392, w: 104, h: 148, standX: 845, labelY: 382 },
  { id: 'cat',       name: 'Miso the cat',    x: 700,  y: 508, w: 150, h: 84,  standX: 665, labelY: 476 },
  { id: 'crate',     name: 'Spare-parts crate', x: 420, y: 505, w: 140, h: 88, standX: 490, labelY: 497 },
  { id: 'lamp',      name: 'THE GREAT LAMP',  x: 972,  y: 92,  w: 270, h: 448, standX: 945, labelY: 82 },
];

export function hotspotAt(x, y) {
  // Smallest containing hotspot wins, so the logbook beats the desk area.
  let best = null;
  for (const h of HOTSPOTS) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      if (!best || h.w * h.h < best.w * best.h) best = h;
    }
  }
  return best;
}

export function verbPhrase(verb, spot, itemName) {
  if (itemName) return 'Use ' + itemName + ' on ' + spot.name;
  if (verb === 'look') return 'Look at ' + spot.name;
  if (verb === 'talk') return 'Talk to ' + spot.name;
  if (verb === 'walk') return 'Walk to ' + spot.name;
  return 'Use ' + spot.name;
}
