// What the game calls a room -- both pages' (web/planner.js its leads, web/app.js roomLabel, vr/main.js the statistics'
// room names: docs/metrics.md). The sign on its door first (levels.json's doors: the game's own text, `LBS-Zentrale`
// for 34200300); a room without a door of its own by the names the game uses for it elsewhere (PLACE_NAMES); a flat
// `Wohnung` -- never its door's sign, which is your name (vr/main.js flatLabels).

/** Names the game uses for a place besides its door's sign, the first the one to show: the Erlebniswelt's places (in
 *  the yellow pages without a room), the lasers' rooms ("wo ich bin, ist eine Laserbarriere"), Sensible's
 *  "Horchposten". */
export const PLACE_NAMES = {
  besch: ['Beschwerdestelle', 'Mosereck'], dextras: ["Dextra's Lollishop", 'Lollishop'],
  friseur: ['Frisiersalon', 'Friseursalon'], jaques: ["Jaques' Restaurant"], kapelle: ['Kapelle'],
  museum: ['Museum'], pils: ['Pilzland'], ruinen: ['Ruinen'], schwimm: ['Schwimmbad'],
  spielo: ["Tom's Gameworld", 'Gameworld'], vulcano: ['Vulcano'], wald: ['Waldland'],
  wendys: ['Wendys Burgershop', "Wendy's"],
  '06031600': ['Geheimraum', 'Geheimlabor', 'Laserbarriere', 'Laserbarrieren'],
  laser: ['Laserbarriere', 'Laserbarrieren'],
  '36380600': ['Horchposten'],
};

/** Each room's door sign, from levels.json's `doors` ({ 'e/x/y': [{ room, label }] }): room -> the first label. */
export function roomSigns(doors = {}) {
  const out = new Map();
  for (const entries of Object.values(doors)) for (const e of entries) if (e.room && e.label && !out.has(e.room)) out.set(e.room, e.label);
  return out;
}

/** A room's name (`signs`: roomSigns), null if the game gives it none. */
export function roomName(room, signs) {
  if (/^spiel\d+$/.test(room)) return 'Wohnung';
  return signs?.get(room) ?? PLACE_NAMES[room]?.[0] ?? null;
}
