// The jobs as rounds (the user's, 2026-12-18; README "Changed from the original"): a round counts once it is
// finished, and only then -- its door (VR's job room left by it; /web's Esc) is the round not started.
//
//   - The door: the state as the round began (shared/engine.js jobDone restores it, `break` 1), then the boss's line
//     GENERIC (`<who>/spaeter`, ours) -- no pay, no time, the round's counter as it was. As shipped Esc was "Du
//     Loser!" and, by the job, the job parked to the next Stufe, closed for good, or paid all the same.
//   - Whatever a round counts happens once it is finished: its counter, the story's step (Sensible's `robot`, Elo's
//     `puzzle`), the time. In the scripts each job's `if break` after its game becomes the door's, and what came
//     after it -- the pay, the counter, "carry on" -- its other side (roundDoor); a step done before the game is
//     moved behind it.
//   - Every round open once a job is: the nine jobs that paused after their fifth round till the next Stufe ("...
//     wenn Du eine neue Wohnung hast") go on (their park, `berufN` stufe + 100, gone; old saves unparked:
//     shared/ownvars.js migrateValues); "carry on?" offered while the job has rounds left and its hours allow
//     (their talks' gates, JOB_FIXES), else "it's late" -- or "lange genug" after the last.
//   - The pay said is the pay: the multiplier of the later rounds applied before the boss names it (Dora, Zsa Zsa,
//     Mr. Med's chemistry, Jaques named the round's base) and Dora's set before her line.
//   - Rewritten whole, as the jobs with more than one game a visit: Filo Fax's management job (four rounds, each kept
//     -- MANRUNDE, its results MANWAND / MANBODEN / MANPREIS: the pay from them, as meant, not from a `tom2` left
//     over; his interview asking about computers always), Slowgan's brainstorm (a topic a round, the ones not done
//     -- WERBBADE / WERBSKI / WERBSEGEL; the original's topic was always Skiurlaub), Erika's volunteer texts (a text a
//     round, paid at the third -- VOLONGELD), Alma Atta's two visits, Sensible's decoding, Elo's hacking (resumed
//     while the story is there).
//
// Applied with the jobs' own variables (shared/ownvars.js separateVars: after them -- Alma's names are `almaputz`
// and so on here), once, in place; the conversations' changes are JOB_FIXES (shared/conversation.js FIXES).

import { Script, parseCondition } from '../unpack/vision/script.js';

/** The boss's line on a round not started (the user's). */
export const GENERIC = 'Wenn Du jetzt keine Zeit hast, kannst Du es ja später nochmal probieren. ';

/** Our variables for the jobs: [name, its value in a new game] (shared/ownvars.js OWN_VARS). */
export const JOB_VARS = [['MANINT', 0], ['MANRUNDE', 0], ['MANWAND', 0], ['MANBODEN', 0], ['MANPREIS', 0],
  ['WERBBADE', 0], ['WERBSKI', 0], ['WERBSEGEL', 0], ['VOLONGELD', 0]];

/** The nine jobs that paused after round 5 as shipped (room -> its counter): every round open now. */
export const PAUSED = { '05010502': 1, '02410703': 4, '33200403': 6, '11801202': 9, '38600602': 12, '01800703': 19,
  '31601002': 22, '33400902': 32, jaques: 36 };

const parse = (text) => new Script('jobs', text).toJson().body;
const mark = (nodes, line) => nodes.map((n) => ({ ...n, line: line ?? n.line, added: true, ...(n.then ? { then: mark(n.then, line) } : {}), ...(n.else ? { else: mark(n.else, line) } : {}) }));
const src = (n) => String(n?.source ?? '').trim().toLowerCase();
const cond = (n) => String(n?.condition?.source ?? '').trim().toLowerCase();
const isExec = (n, num) => n?.op === 'exec' && String(n.args?.[0]).toLowerCase() === 'berufe' && Number(n.args?.[1]) === num;
const isBreakIf = (n) => n?.op === 'if' && /^break(=1)?$/.test(cond(n).replace(/\s+/g, ''));
const isTime = (n) => n?.op === 'time';
const isLabel = (n) => n?.op === ':label' || n?.kind === 'label';
const assigned = (n) => (n?.kind === 'assign' ? String(n.variable).toLowerCase() : null);
// (what a round counts: moved behind its game -- its counter, the story's steps, the body's)
const COUNTS = /^(beruf\d+|robot|maxplo|puzzle|kalorie|money)$/;
const counts = (n) => (assigned(n) ? COUNTS.test(assigned(n)) : n?.op === 'if' && !n.else?.length && (n.then ?? []).every(counts));
const writesTom4 = (n) => assigned(n) === 'tom4' || (n?.op === 'if' && [...(n.then ?? []), ...(n.else ?? [])].some(writesTom4));
const isTalk = (n) => n?.op === 'exec' && String(n.args?.[0]).toLowerCase() === 'dialog';
const clone = (x) => JSON.parse(JSON.stringify(x));

/** In each list under `nodes`: a boss's line before the pay is set (`tom4`) put after it -- the line names it. */
function payBeforeTalk(nodes) {
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    if (n?.then) payBeforeTalk(n.then);
    if (n?.else) payBeforeTalk(n.else);
  }
  const talk = nodes.findIndex(isTalk);
  if (talk < 0) return;
  let last = -1;
  nodes.forEach((n, i) => { if (i > talk && writesTom4(n)) last = i; });
  if (last > talk) { const [t] = nodes.splice(talk, 1); nodes.splice(last, 0, t); }
}
/** The multiplier after the tiers (`if berufN>5 mul tom4 2 ...`) into each tier, after its pay -- before its line. */
function multiplierIntoTiers(list) {
  for (let i = 1; i < list.length; i++) {
    const m = list[i], tiers = list[i - 1];
    if (!(m?.op === 'if' && /^beruf\d+>5$/.test(cond(m)) && writesTom4(m) && tiers?.op === 'if')) continue;
    const lists = [];
    const find = (nodes) => {
      if (nodes.some((n) => assigned(n) === 'tom4')) lists.push(nodes);
      for (const n of nodes) if (n?.op === 'if') { if (n.then) find(n.then); if (n.else) find(n.else); }
    };
    find(tiers.then ?? []); find(tiers.else ?? []);
    for (const nodes of lists) nodes.splice(nodes.findIndex((n) => assigned(n) === 'tom4') + 1, 0, clone(m));
    list.splice(i, 1);
    return;
  }
}

/**
 * The round of `exec berufe num` at `list[i]` made one that counts when finished: its `if break` the door's -- the
 * boss's GENERIC line -- the `time` before it and everything after it (to a label) its other side, a step counted
 * before the game (back to its `:label`) behind it, the park after round 5 gone, the pay before the boss's line.
 * Returns the boss or null (no `if break` after it: rewritten whole, or nothing to do).
 */
function roundDoor(list, i, num, talks) {
  const j = list.findIndex((n, k) => k > i && isBreakIf(n));
  if (j < 0) return null;
  const B = list[j];
  let who = null, mirror = '';
  const find = (nodes) => { for (const n of nodes ?? []) { if (isTalk(n) && !who) { who = String(n.args[1]).replace('!', '').toLowerCase(); mirror = n.args[3] ? ` ${n.args[3]}` : ''; } find(n.then); find(n.else); } };
  find(B.then);
  if (!who) return null;
  const line = B.line;
  B.then = mark(parse(`exec dialog ${who} spaeter${mirror}`), line);
  B.else = B.else ?? [];
  // (the time before it)
  const times = [];
  for (let k = j - 1; k > i; k--) if (isTime(list[k])) times.unshift(...list.splice(k, 1));
  // (after it: to a label -- the park after round 5 left out)
  const at = list.indexOf(B);
  let end = at + 1;
  while (end < list.length && !isLabel(list[end])) end++;
  const after = list.splice(at + 1, end - at - 1).filter((n) => !(n.op === 'if' && /^beruf\d+=5/.test(cond(n)) && (n.then ?? []).some((x) => assigned(x) && /^beruf\d+$/.test(assigned(x)))));
  // (before the game, back to its label: what the round counts)
  const before = [];
  for (let k = list.indexOf(B) - 1; k >= 0 && !isLabel(list[k]); k--) {
    if (k < list.findIndex((n) => isExec(n, num)) && counts(list[k])) before.unshift(...list.splice(k, 1));
  }
  B.else.unshift(...before, ...times);
  B.else.push(...after);
  multiplierIntoTiers(B.else);
  payBeforeTalk(B.else);
  talks.add(who);
  return who;
}

/** Each statement list under `nodes` (and theirs). */
function eachList(nodes, fn) {
  fn(nodes);
  for (const n of nodes ?? []) { if (n?.then) eachList(n.then, fn); if (n?.else) eachList(n.else, fn); }
}
/** The `if` at `line` in `nodes` (any depth) replaced by `text`'s statements. */
function replaceAt(nodes, line, text) {
  let done = false;
  eachList(nodes, (list) => {
    if (done) return;
    const k = list.findIndex((n) => n?.op === 'if' && n.line === line);
    if (k < 0) return;
    const was = list[k];
    list.splice(k, 1, ...mark(parse(text), line).map((n, x) => (x === 0 ? { ...n, changed: true, original_source: was.source } : n)));
    done = true;
  });
  return done;
}

// The jobs that are a round each (room -> its games): the generic rewrite.
const ROUNDS = { '01800703': [19], '02410703': [4], '05010502': [1], '11801202': [9], '33200403': [6], '31601002': [22],
  '33400902': [32], '38600602': [12], jaques: [36], '06030501': [5], '06761901': [11], '07341903': [35], '27400303': [13],
  '28400502': [3], '28800402': [2, 7], '31801003': [20], '04200501': [0] };

// Rewritten whole: room -> [[the `if`'s line, its script]]. (Alma's names as shared/ownvars.js gives them.)
const PRES = {
  filo: 'grafix\nsong load rfwohnen 213\nsong play\nPIC GRAFIX\\RACH024.MIX\nHOT GRAFIX\\RACH024.HOT\nki 30',
  erika: 'song load rfwohnen 213\nsong play\ngrafix\npic grafix\\raum035.mix\nhot grafix\\rach035.hot\nki 29',
  alma: 'grafix\nsong load rfwohnen 213\nsong play\nPIC GRAFIX\\wohnch03.MIX\nHOT GRAFIX\\wohnch03.HOT\nki 26',
  sensible: 'song load rfwohnen 213\nsong play\ngrafix\npic grafix\\rach042.mix\nhot grafix\\rach042.hot\nki 34',
  elo: 'song load rfwohnen 213\nsong play\ngrafix\npic grafix\\rach018.mix\nhot grafix\\rach018.hot\nkill 32',
};
const WHOLE = {
  // Filo Fax (Rockfellow's office): four rounds -- the letters, the walls, the floor, the price -- each kept; his
  // interview once (MANINT), after a pause where you left off; paid at the end from the rounds' results.
  '35801100': [[30, `if beruf24=1
se tom3 0
if manint=0
exec dialog robert managint
el
if manrunde=0
exec dialog robert manweiter:0
en
if manrunde=1
exec dialog robert manweiter:1
en
if manrunde=2
exec dialog robert manweiter:2
en
if manrunde=3
exec dialog robert manweiter:3
en
en
if tom3=1
j out
en
set manint 1
:manrunde
set tom2 0
set beruf_3 manrunde
song wait
grafix
exec berufe 24
${PRES.filo}
if break
exec dialog robert spaeter
el
time 0 0 46 51
if manrunde=1
set manwand bback_1
en
if manrunde=2
set manboden bback_1
en
if manrunde=3
set manpreis bback_1
en
add manrunde 1
if manrunde<4
exec dialog robert manrunde
if tom2=1
j manrunde
en
el
set tom3 manwand
add tom3 manboden
if manpreis>1000
set tom2 manpreis
sub tom2 1000
el
set tom2 1000
sub tom2 manpreis
en
if manwand=1 and manboden=1 and tom2<30
set tom4 300
exec dialog robert managext:3
el
if manwand=0 or manboden=0 or tom3=8 or tom2>100
set tom4 200
exec dialog robert managext:1
el
set tom4 250
exec dialog robert managext:2
en
en
add money tom4
set beruf24 2
en
en
el
exec dialog robert random
en`]],
  // Slowgan (the agency): a topic a round, the ones not done; "carry on" back to his question.
  '37400802': [[50, `if beruf31>0 and werbbade=0^beruf31>0 and werbski=0^beruf31>0 and werbsegel=0
se tom3 0
se beruf_3 0
if werbbade=0 and werbski=0 and werbsegel=0
exec dialog slowgan werbeint
el
exec dialog slowgan werbeint:holo
en
if tom3=1
:nochmal
set beruf_2 120
song wait
grafix
exec berufe 31
grafix
song load rfwohnen 213
song play
PIC GRAFIX\\agentur.PIC
if break
exec dialog slowgan spaeter
el
time 0 3 56 59
se tom2 0
if beruf_3=0
set werbbade 1
en
if beruf_3=1
set werbski 1
en
if beruf_3=2
set werbsegel 1
en
if bback_1<3
se tom4 125
exec dialog slowgan werbeext:1
el
if bback_1<6
se tom4 180
exec dialog slowgan werbeext:2
el
se tom4 250
exec dialog slowgan werbeext:3
en
en
add money tom4
if tom2=1
se tom3 0
se beruf_3 0
exec dialog slowgan werbeint:holo
if tom3=1
j nochmal
en
en
en
en
el
exec dialog slowgan random
en`]],
  // Erika at the Info-Times (Stufe 5): a text a round; paid together at the third, as shipped (VOLONGELD the texts
  // done so far); the Info-Assistent's own button hands a text in (BREAK 0: shared/engine.js HAND_IN).
  '35200103': [[31, `if stufe=5 and beruf15<3 and robot=2
se tom3 0
if beruf15=0
exec dialog erika volonint
el
exec dialog erika volonweiter
en
if tom3=1
j out
en
:anfang
set tom2 0
set beruf_3 beruf15
se tom3 0
song wait
grafix
exec berufe 15
${PRES.erika}
if break
exec dialog erika spaeter
el
if bback_3>bback_2 or bback_2<10 or bback_1>600
se tom3 100
el
if bback_3<4 and bback_2>20
se tom3 200
el
se tom3 150
en
en
add volongeld tom3
add beruf15 1
time 0 1 40 27
if beruf15<3
exec dialog erika volonrunde
if tom2=1
j anfang
en
el
set tom4 volongeld
exec dialog erika volonext
add money volongeld
set volongeld 0
en
en
el
exec dialog erika random
en`]],
  // Alma Atta's Putzkolonne: her two visits, each a round (the door at the first: her appointment still open, `almaata`
  // 1 -- her lateness, 2 or 3, worked out again when you come back)
  '29200703': [[57, `if almaata=1 and almaputz=0 and beruf28=0
set tom5 st
sub tom5 almazeit
if tom5=1
set almaata 2
el
if tom5=0
set almaata 1
el
set almaata 3
en
en
se tom3 0
exec dialog putze putz2int
if tom3=1
set almaputz 2
if beruf28=0
set beruf28 1
en
j out
en
song wait
grafix
exec berufe 28
${PRES.alma}
if break
set almaata 1
exec dialog putze spaeter
el
set almaputz 1
exec dialog putze putz3int:jump
en
el
if almaata=4 and almaputz#2 and beruf28=0
exec dialog putze putz3int:anf
if tom3=1
se almaputz 2
set beruf28 1
j out
en
grafix
song wait
exec berufe 28
${PRES.alma}
if break
exec dialog putze spaeter
el
set beruf28 2
set almaputz 2
if bback_1<4
set tom4 100
exec dialog putze putzext:3
add money 100
el
if bback_1<10
set tom4 75
exec dialog putze putzext:2
add money 75
el
set tom4 50
exec dialog putze putzext:1
add money 50
en
en
en
el
if beruf28=2
exec dialog putze fertig
el
if almaputz=2 and almaata=4
exec dialog putze fertig
el
exec dialog putze auf
en
en
en
en`]],
  // Sensible: her decoding at Stufe 5 (two codes, one round) and Stufe 6 -- the story on (`robot`) once done.
  '36380600': [[46, `if stufe=5 and robot=5
exec dialog sensible sensiint
if tom3=1
j out
en
set tom2 1
song wait
grafix
set beruf_3 0
exec berufe 25
if break
${PRES.sensible}
exec dialog sensible spaeter
el
set beruf_3 2
exec berufe 25
${PRES.sensible}
if break
exec dialog sensible spaeter
el
set robot 6
set maxplo 10
time 0 3 01 23
if bback_2=0 and bback_1>600
se tom4 125
el
if bback_2=0
se tom4 180
el
se tom4 250
en
en
exec dialog sensible horch1ex
add money tom4
time 0 6 07 23
en
en
el
if stufe=6 and robot=2
exec dialog sensible horch2in
set tom2 1
grafix
song wait
set beruf_3 1
exec berufe 25
${PRES.sensible}
if break
exec dialog sensible spaeter
el
set robot 3
if bback_2=0 and bback_1>600
se tom4 125
el
if bback_2=0
se tom4 180
el
se tom4 250
en
en
exec dialog sensible horch2ex
add money tom4
en
el
exec welt _sensibl
en
en`]],
  // Jaques' tip after a meal (his `poisson`): the first, while neither job is known, by a coin -- McClone's (Filo Fax)
  // or Slowgan's (the agency); tails gave nothing as shipped (its test `tom5=1` where tom5 is 0), so Slowgan's came
  // only after McClone's (the user's); McClone not while the story holds him (shared/whereabouts.js) -- it was all of
  // Stufe 4, his hiding over at the organ
  jaques: [[172, `if beruf24=0 and mcclonewo=0 and beruf31=0
random tom5 2
if tom5=1
exec dialog mcclone mtip
set beruf24 1
el
exec dialog slowgan stip
set beruf31 1
en
el
if beruf24=0 and mcclonewo=0
exec dialog mcclone mtip
set beruf24 1
en
if beruf31=0
exec dialog slowgan stip
set beruf31 1
en
en`]],
  // Elo's hacking (Stufe 5): the story's step (`puzzle` 2) once a round is done; its rounds resumed while it is there
  // (asked first, elo/datenweiter, as Filo Fax and Erika ask)
  '36400601': [[35, `if stufe=5 and puzzle=1 and robot=9^stufe=5 and puzzle=2 and robot=9 and beruf27<8
se tom3 0
if puzzle=1
se beruf27 0
exec dialog elo for-hint
el
exec dialog elo datenweiter m
en
if tom3=1
j out
en
:anfang
set tom2 0
set tom3 0
set beruf_3 beruf27
song wait
grafix
exec berufe 27
${PRES.elo}
if break
exec dialog elo spaeter m
el
set puzzle 2
time 0 1 07 23
if bback_1=0 and bback_2>100
se tom4 75
exec dialog elo datenext:1 m
el
if bback_1=1
se tom4 200
exec dialog elo datenext:3 m
el
se tom4 100
exec dialog elo datenext:2 m
en
en
add beruf27 1
add money tom4
if tom2=1 and beruf27<9
j anfang
en
en
el
exec dialog elo random
en`]],
};
// Whose GENERIC line there is: the bosses of all of them (the rooms and the conversations come separately).
const BOSSES = ['dora', 'scotty', 'celal', 'zeng', 'karl', 'zsazsa', 'mrmed', 'jaques', 'dextra', 'rasta', 'tom', 'elo',
  'robert', 'slowgan', 'erika', 'putze', 'sensible'];

// Our conversations: one line each, or a line and two answers (`yes` sets `tom2` 1 / `later` `tom3` 1 by `set`).
const line = (text) => ({ text });
function dialogueOf(key, nodes, rules = []) {
  return { added: true, entry_points: [0], labels: {}, menu: [], name: key, opening: 0, rule_source: '', unresolved_references: [], rules,
    nodes: nodes.map((x, id) => ({ entry: true, id, len: x.text.length, text: x.text, succ: [...(x.succ ?? []), null, null, null, null, null].slice(0, 5),
      ...(x.effect ? { effect: x.effect } : {}), ...(x.gate ? { gate: x.gate } : {}), ...(x.label !== undefined ? { label: x.label, fixed: true } : {}) })) };
}
const setRule = (slot, variable) => ({ kind: 'set', slot, variable, value: 1, source: `r${slot} ${variable}` });
/** A question with a yes (`tom2` 1) and a no -- or, `later`, a yes and a later (`tom3` 1). */
function question(key, asks, yes, no, { later = false, labels = null } = {}) {
  const qs = labels ? asks : [asks];
  const base = qs.length;
  return dialogueOf(key, [...qs.map((text, i) => ({ text, succ: [base, base + 1], ...(labels ? { label: labels[i] } : {}) })),
    { text: yes, ...(later ? {} : { effect: 1 }) }, { text: no, ...(later ? { effect: 1 } : {}) }],
  [setRule(1, later ? 'tom3' : 'tom2')]);
}
const ADDED_TALKS = {
  'robert/manweiter': question('robert/manweiter', [
    'Ah, da sind Sie ja wieder. Machen wir weiter mit dem Sortieren der Briefe? ',
    'Ah, da sind Sie ja wieder. Machen wir weiter mit den Angeboten für die Wände? ',
    'Ah, da sind Sie ja wieder. Machen wir weiter mit den Angeboten für den Fußboden? ',
    'Ah, da sind Sie ja wieder. Machen wir weiter mit dem Eintrittspreis für das Kino? '],
  'Gerne, fangen wir an. ', 'Grade nicht, ein andermal. ', { later: true, labels: ['0', '1', '2', '3'] }),
  'robert/manrunde': question('robert/manrunde', 'Nun gut, das war aber noch nicht die ganze Arbeit. Wollen Sie gleich weitermachen? ',
    'Ja! Je schneller ich fertig bin, desto besser. ', 'Nee... Ich komme später wieder. Tschüß... '),
  'erika/volonweiter': question('erika/volonweiter', 'Da sind Sie ja wieder. Machen wir mit dem nächsten Text weiter? ',
    'Gerne. ', 'Grade nicht, ein andermal. ', { later: true }),
  'elo/datenweiter': question('elo/datenweiter', 'Ach, Du bist es. Willst Du weiter Systeme hacken? ',
    'Na klar. ', 'Grade nicht, ein andermal. ', { later: true }),
  'erika/volonrunde': question('erika/volonrunde', 'Gut, der Text ist fertig. Wollen Sie gleich den nächsten machen? ',
    'Ja, gleich weiter. ', 'Nee... Ich komme später wieder. '),
};

/** The jobs as rounds, in the game's data (`{ rooms, dialogues }`), in place -- once (shared/ownvars.js). */
export function reworkJobs(rooms, D) {
  const talks = new Set(), report = [];
  if (rooms) {
    for (const [room, nums] of Object.entries(ROUNDS)) {
      const R = rooms[room];
      if (!R) continue;
      for (const num of nums) {
        let who = null;
        eachList(R.body, (list) => { const i = list.findIndex((n) => isExec(n, num)); if (i >= 0 && !who) who = roundDoor(list, i, num, talks); });
        if (!who) report.push(`${room}: berufe ${num} not reworked`);
        else if (!BOSSES.includes(who)) report.push(`${room}: ${who} has no GENERIC line`);
      }
    }
    for (const [room, changes] of Object.entries(WHOLE)) for (const [at, text] of changes) if (rooms[room] && !replaceAt(rooms[room].body, at, text)) report.push(`${room}: line ${at} not found`);
    // (Dextra's sorting desk: `tom3` 0 before her talk, as for the others -- a "no" elsewhere skipped her job, the
    // user's; and her greeting by whether you cooked her lollies: JOB_FIXES)
    const dex = rooms['07341903'];
    if (dex) eachList(dex.body, (list) => {
      const k = list.findIndex((n) => isTalk(n) && src(n) === 'exec dialog dextra sortint');
      if (k >= 0 && !list[k].added) list.splice(k, 1, ...mark(parse('se tom3 0\nif beruf5>0\nexec dialog dextra sortint\nel\nexec dialog dextra sortint:neu\nen'), list[k].line));
    });
  }
  if (D) {
    for (const who of BOSSES) if (!D[`${who}/spaeter`]) D[`${who}/spaeter`] = dialogueOf(`${who}/spaeter`, [line(GENERIC)]);
    for (const [key, d] of Object.entries(ADDED_TALKS)) if (!D[key]) D[key] = d;
  }
  return report;
}

// The gates of "carry on?" after a round (slot 2), "come back with a new flat" (3: never now), "lange genug" (4: after
// the last round) and "it's late" (5: else) -- the counter as the boss talks, before the round is added.
const gate = (slot, c) => ({ kind: 'gate', slot, parsed: parseCondition(c), source: `v${slot} ${c}`, condition: c });
const rounds = (v, last, hours = 'st<22 and st>5') => [gate(2, `${v}<${last} and ${hours}`), gate(3, `${v}<0`), gate(4, `${v}=${last}`), gate(5, `${v}<${last}`)];
const PAUSED_TALKS = { 'celal/archiext': 'beruf6', 'dora/zuchtext': 'beruf19', 'jaques/mixerext': 'beruf36', 'karl/restext': 'beruf22',
  'mrmed/chemiext': 'beruf12', 'scotty/fischext': 'beruf4', 'scotty/ubootext': 'beruf1', 'zeng/lagerext': 'beruf9', 'zsazsa/mobelext': 'beruf32' };

/** The conversations' changes for the jobs (shared/conversation.js FIXES, merged). */
export const JOB_FIXES = {
  ...Object.fromEntries(Object.entries(PAUSED_TALKS).map(([k, v]) => [k, { rules: [setRule(1, 'tom2'), ...rounds(v, 8)] }])),
  // (the jobs that end: their last round "lange genug", not "come back with a new flat" -- nothing reopened them;
  // Zeng's soldering three rounds, not a fourth after the third if played on at once)
  'elo/robotext': { rules: rounds('beruf2', 4) },
  'dextra/backext': { rules: rounds('beruf5', 4) },
  'zeng/loetext': { rules: rounds('beruf3', 2) },
  // (Filo Fax's interview: the professor's name or good connections, he asks about computers either way -- one of the
  // computer jobs done (Elo's two, his hacking, Erika's texts): yes, else go and get some; before, "Aber natürlich"
  // ended the talk -- its two answers gated on rules the file does not have -- and McClone's name skipped the question)
  'robert/managint': { 4: { text: 'Ahh, Sie kennen den Professor, sehr schön. Dann wollen wir mal sehen: Haben Sie schon an Computern gearbeitet? ', succ: [29, 36, null, null, null] },
    6: { label: 'los' }, 10: { label: 'pro' },   // (their labels found though the professor's way no longer passes them)
    rules: [gate(1, 'beruf2>0 or beruf7>0 or beruf27>0 or beruf15>0'), gate(2, 'beruf2=0 and beruf7=0 and beruf27=0 and beruf15=0')] },
  // (his verdict: the job done -- no "carry on?" copied from Mr. Med's, gated on his job's counter; between his
  // rounds it is robert/manrunde's)
  'robert/managext': { 4: [null, null, null, null, null], 6: [null, null, null, null, null], 8: [null, null, null, null, null] },
  // (Slowgan: his topics the ones not done -- his question (its own label, `holo`) to come back to, and a "not today")
  'slowgan/werbeint': { 32: { label: 'holo', succ: [33, 47, 49, '+0', null] }, 33: { gate: 6 }, 47: { gate: 7 }, 49: { gate: 8 },
    add: [{ text: 'Grade nicht, ein andermal. ', always: true }],
    rules: [gate(6, 'werbbade=0'), gate(7, 'werbski=0'), gate(8, 'werbsegel=0')] },
  'slowgan/werbeext': { rules: [gate(2, 'werbbade=0 and st>8 and st<12^werbski=0 and st>8 and st<12^werbsegel=0 and st>8 and st<12'),
    gate(4, 'werbbade=1 and werbski=1 and werbsegel=1'), gate(5, 'stufe>0')] },
  // (Dextra at her sorting desk: "back again? it was fun last time" once you cooked her lollies; else she says who she is)
  'dextra/sortint': { add: [{ label: 'neu', text: 'Hallo, ich bin Dextra Green. Ich hätte da einen Job für Dich: Es geht um unsere Energie-Lollies. Damit sie auch ihre volle Kraft beim Lutschen entfalten können, müssen die Lollies 2.ter Wahl zur Wiederverwertung aussortiert werden... ', succ: [7, null, null, null, null] }] },
};
