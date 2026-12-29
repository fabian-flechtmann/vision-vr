// Every variable of the game -- the original's 103 and ours -- in one of three groups (the user's, 2026-12-18):
//   story   the plot's state: what the Stufen, the people's lines and the places open wait on
//   jobs    a job's own: its counter (`berufN`: rounds done), and the two side jobs' own variables (Rita's courier,
//           shared/courier.js; Alma Atta's chain) -- a job's scripts use these and the shared ones, nothing of the
//           story's but to check where it stands (`stufe`, `robot`); with the Stufen the story's steps test one in
//           (`story`: the courier's at Stufe 4, its second delivery) -- elsewhere the planner leaves it out of its
//           states (web/planner.js stateVars)
//   shared  what everything uses: money, the clock, the body, where you are, the minigames' parameters and results,
//           the scratch registers (`tom`..`tom5`: a click's state, a conversation's answer), the page's own
// Each with its part (a job's name, the kind of shared) and a line on what it is. Both pages' state panels show them so
// (web/app.js, vr/gamestate.js), docs/vr-gamestate.md lists them, tools/varthreads.py checks the scripts against them
// (a job's using a story variable, or another job's).
// The original names stay: the scripts are the original's, so are its saves. Where one variable carried two threads it
// was split (shared/ownvars.js: the courier's from `puzzle`, `zeit` and `tom5`, Alma's from `ata`, `putz`, `zeit`, Tom's
// from `alex`); the jobs played in rounds keep theirs where a job is resumed (shared/jobs.js: Filo Fax's, Slowgan's,
// Erika's).

/** The job behind each minigame number N (`exec berufe N`, BERUFE.EXE: README's table) -- and its counter `berufN`,
 *  where it has one (not 0 and 25). */
export const JOBS = {
  0: 'Algenautomat', 1: 'Boot', 2: 'Roboterverkabelung', 3: 'Platinen', 4: 'Algen', 5: 'Lolli', 6: 'Teppich', 7: 'Info-Assistent',
  9: 'Widerstände', 11: 'Gärtner', 12: 'Chemie', 13: 'Schatten', 15: 'Info-Times', 17: 'Maschinen', 19: 'Fischer',
  20: 'Arzt', 21: 'Klatsch', 22: 'Vasen', 24: 'Manager', 25: 'Codes', 27: 'Hacker', 28: 'Putzen (Alma Atta)', 31: 'Werbung', 32: 'Möbel',
  35: 'Lolli 2', 36: 'Barmixer',
};

const S = (part, note) => ({ group: 'story', part, note });
const J = (part, note, story = []) => ({ group: 'jobs', part, note, story });   // (`story`: the Stufen whose story steps test it)
const H = (part, note) => ({ group: 'shared', part, note });

/** name (lower case) -> { group, part, note }. */
export const VARIABLES = {
  // -- story
  stufe: S('Stufe', 'the chapter, 0..8: each promotion one up'),
  robot: S('Stufe', 'the step within the Stufe (0 at each promotion)'),
  puzzle: S('Stufe', 'a second step counter: Stufe 2 and 3 (Klefisch\'s offer, Zeng\'s tip), 5..7 (0 at each promotion)'),
  dream: S('Stufe', 'the dreams seen'),
  morgen: S('Stufe', 'the morning after: a day begun where the story waits for one'),
  maxplo: S('Stufe', 'Max at the start (20) and after his explosion (10)'),
  ok: S('Stufe', 'the first Stufen at the LBS: the quiz and Loretta (10, 100)'),
  sympa: S('Stufe', 'Loretta\'s liking won, against `sympaok` for a promotion'),
  sympaok: S('Stufe', 'the liking a promotion needs'),
  lor_intro: S('people', 'Loretta introduced (larsen/gangtref)'),
  fred: S('people', 'Fred Fräser\'s laser combinations'),
  scotfrag: S('people', 'Scotty asked about the U-boat (11: the ride; the U-boat resets it)'),
  axeltreff: S('people', 'Axel met at the docks (fred/dock, knister/dock)'),
  elo: S('people', 'Elo\'s test conversation (elo/bug, elo/test)'),
  mcclonewo: S('people', 'ours, worked out (not kept): where the story holds McClone -- 0 free, 1 the Geheimraum, 2 Pilzland (shared/whereabouts.js)'),
  tomwo: S('people', 'ours, worked out: where the story holds Tom (as `mcclonewo`)'),
  elowo: S('people', 'ours, worked out: where the story holds Elo (as `mcclonewo`)'),
  vision: S('places', 'the Kapelle\'s organ (`mcclone/4orgel`): the VISION seen'),
  'aussteig$': S('places', 'the floors the lift stops at, one character each'),
  'laser$': S('places', 'the underworld\'s barriers and switches, one character each'),
  ata: S('underworld', 'the androids at Stufe 7 (Alma Atta\'s chain: `almaata`)'),
  putz: S('underworld', 'the molecule at Stufe 7 (Alma Atta\'s chain: `almaputz`)'),
  'putz$': S('underworld', 'the androids\' password (ALIENSLIME)'),
  boot: H('story and jobs', 'the U-boat: 1 the ride down, 2 the dock (the Boot job\'s minigame drives it)'),
  // -- jobs: the side jobs' own (shared/ownvars.js)
  kurier: J('Kurier (Rita)', 'the courier\'s counter: 1 offered, three steps a delivery, 14 the round over (shared/courier.js)', [4]),
  kurzeit: J('Kurier (Rita)', 'when the job under way was taken, game seconds; -1 a job owed', [4]),
  kurdauer: J('Kurier (Rita)', 'how long the delivery just back took, game seconds (Rita\'s times in her lines)'),
  almaata: J('Putzen (Alma Atta)', 'her chain: 1..3 the hairdresser\'s errand, 4 back with it'),
  almaputz: J('Putzen (Alma Atta)', 'her cleaning job: 2 offered and played'),
  almazeit: J('Putzen (Alma Atta)', 'her chain\'s clock'),
  alex: S('underworld', 'Arthur\'s lolli at Stufe 7 (1, 2); Tom\'s games were it before (`tomspiel`)'),
  tomspiel: J('Schatten', 'Tom\'s: his Logical games (2..4 on the way to his invitation, 5 a level won) and 6 in his club (the Schattenspiel)'),
  tomgeld: J('Schatten', 'Tom\'s hush money in his offer (`tom/schatint`): 1 once paid -- his 100 Rocks only the first time'),
  manint: J('Manager', 'Filo Fax\'s interview done (his job\'s rounds resumed where you left off)'),
  manrunde: J('Manager', 'his rounds done, 0..4: the letters, the walls, the floor, the price'),
  manwand: J('Manager', 'the walls\' offer taken (1 the best)'), manboden: J('Manager', 'the floor\'s offer taken (1 the best)'),
  manpreis: J('Manager', 'the cinema\'s price set, x 117.647 (1000: 8.50, the best)'),
  werbbade: J('Werbung', 'Slowgan\'s topic Badeurlaub done'), werbski: J('Werbung', 'his topic Skiurlaub done'),
  werbsegel: J('Werbung', 'his topic Segelurlaub done'),
  beruf24: J('Manager', 'McClone\'s tip (1: Jaques\'), 2 the job done'), beruf31: J('Werbung', 'Slowgan\'s tip (1: Jaques\')'),
  volongeld: J('Info-Times', 'Erika\'s pay for the texts done so far, paid at the third'),
  elo2: J('Algenautomat', 'Scotty\'s sum after the Algenpresse: the right answer\'s mark'),
  // -- shared
  money: H('money', 'Rocks'),
  kaution: H('money', 'the flat\'s deposit'),
  miete: H('money', 'the rent'),
  st: H('clock', 'the hour'), minute: H('clock', 'the minute'), sekunde: H('clock', 'the second'), tag: H('clock', 'the day'),
  muede: H('body', 'tiredness'), kalorie: H('body', 'calories'),
  etage: H('position', 'the floor'), etage1: H('position', 'the floor before'),
  gangx: H('position', 'the corridor cell, x (0 in a room)'), gangx1: H('position', 'x before'),
  gangy: H('position', 'the corridor cell, y'), gangd: H('position', 'the direction faced'),
  'gang$': H('position', 'the corridor\'s cells seen'),
  elo1: H('position', 'the lift\'s: rooms set it, the lift\'s screen and ride read it (`xaufab elo1`)'),
  'name$': H('player', 'your last name'), 'vorname$': H('player', 'your first name'),
  'beruf$': H('player', 'your job title (the quiz; Klefisch\'s Bausparer)'),
  perso: H('people', 'the walkers\' day: who is where (random each day)'),
  beruf_1: H('minigame', 'a minigame\'s parameter'), beruf_2: H('minigame', 'a minigame\'s parameter (often its time)'),
  beruf_3: H('minigame', 'a minigame\'s parameter (often its round)'),
  bback_1: H('minigame', 'a minigame\'s result (Logical\'s levels won, ours)'), bback_2: H('minigame', 'a minigame\'s result'),
  bback_3: H('minigame', 'a minigame\'s result'), bback_4: H('minigame', 'a minigame\'s result'),
  bback_5: H('minigame', 'a minigame\'s result'), break: H('minigame', 'a minigame given up (Esc)'),
  tom: H('scratch', 'a room\'s click state (2: walked up to someone)'), tom1: H('scratch', 'scratch'),
  tom2: H('scratch', 'scratch: a conversation\'s answer, often "again"'), tom3: H('scratch', 'scratch: a conversation\'s answer, often "no"'),
  tom4: H('scratch', 'scratch: often a pay'), tom5: H('scratch', 'scratch: often "yes"'),
  'multi$': H('scratch', 'scratch string'), 'multy$': H('scratch', 'scratch string'), 'multo$': H('scratch', 'scratch string'),
  'ekc$': H('scratch', 'scratch string'), 'random$': H('scratch', 'scratch string'),
  hot: H('system', 'the zone under the pointer'), 'key$': H('system', 'the key pressed'),
  mausx: H('system', 'the pointer, x'), mausy: H('system', 'the pointer, y'), 'pointers$': H('system', 'the pointer\'s shapes'),
  fade: H('system', 'the fade'), fx: H('system', 'sound effects on'), musik: H('system', 'music on'), speaker: H('system', 'the PC speaker'),
  scroll: H('system', 'scrolling'),
  algen: H('unused', 'set at the start, read by none'), fischok: H('unused', 'set at the start, read by none'),
  vasen: H('unused', 'set at the start, read by none'), distanz: H('unused', 'read by none'),
  zeit: H('unused', 'was the courier\'s and Alma Atta\'s clock: `kurzeit`, `almazeit` now'),
  ownformat: H('system', 'ours: which of our changes a save has (shared/ownvars.js)'),
  maxstand: H('system', 'ours: the story\'s step as last seen, a number made from it -- Max\'s hints once you are stuck (shared/maxhints.js)'),
  maxfort: H('system', 'ours: the game\'s minute that step was reached (tag, st, minute; -1 before the clock) -- 72 hours on, Max\'s hints'),
  'know$': H('system', 'ours (the workbench): what the player has learnt, for the planner'),
  schlaflocker: H('system', 'ours (VR\'s Optionen): Schlafen locker'),
  schalteroriginal: H('system', 'ours (VR\'s Optionen): Schalter original -- the four switches\' combinations'),
};
for (const [n, job] of Object.entries(JOBS)) VARIABLES[`beruf${n}`] ??= J(job, 'rounds done');

/** The groups and their parts, in the order the panels show them. */
export const GROUPS = ['story', 'jobs', 'shared'];
export const STORY_ORDER = ['Stufe', 'people', 'places', 'underworld'];
export const SHARED_ORDER = ['money', 'clock', 'body', 'position', 'player', 'people', 'story and jobs', 'minigame', 'scratch', 'system', 'unused'];

/** A variable's { group, part, note }; one not listed (a new one): shared, 'other'. */
export const groupOf = (name) => VARIABLES[String(name).toLowerCase()] ?? H('other', '');

/** `names` sorted into [[group, [[part, [names]]]]] in the panels' order. */
export function grouped(names) {
  const out = new Map(GROUPS.map((g) => [g, new Map()]));
  for (const n of names) {
    const { group, part } = groupOf(n);
    const parts = out.get(group);
    if (!parts.has(part)) parts.set(part, []);
    parts.get(part).push(n);
  }
  const rank = (g, p) => (g === 'shared' ? SHARED_ORDER.indexOf(p) + 1 || 99 : g === 'story' ? STORY_ORDER.indexOf(p) + 1 || 99 : 0);
  return [...out].map(([g, parts]) => [g, [...parts].sort(([a], [b]) => rank(g, a) - rank(g, b) || a.localeCompare(b))]);
}
