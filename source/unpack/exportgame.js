// Ported from tools/exportgame.py, the text half: the dialogue graph, room scripts, saves, the lift's directory, the
// corridors and the story variables, as JSON under game/ (from raw/ROCKDATA, raw/DATA, raw/SAVE):
//   dialogues.json   551 conversations: nodes, text, edges, .vb rules
//   saves.json       the variable template and the save slots
//   tower.json       the Info-Lift directory: who and what is on each floor
//   levels.json      the corridor grid, one run-length encoded floor each
//   rooms.json       315 room scripts as an AST, with room coordinates
//   variables.json   every story variable and where it is read and written
//   index.json       characters, rooms by coordinate, and what is not decoded
// Replacements recorded in data/content-changes.json are applied here (each node keeps its `original_text`).
// The picture half (export_scenes, export_mega, export_erlebnis, export_credits and the packs) is exportscenes.js's,
// called where main calls it when that module is there. Dicts keyed by room or variable are Maps here: a plain
// object would put '19091201' before '00171403', and the order things are read in is the Python's.

import * as corridor from './vision/corridor.js';
import * as dialogue from './vision/dialogue.js';
import * as directory from './vision/directory.js';
import * as levels from './vision/levels.js';
import * as savegame from './vision/savegame.js';
import * as scene from './vision/scene.js';
import * as script from './vision/script.js';
import { ValueError, decode, split, strip, cmp } from './vision/gametext.js';
import { path as osPath } from './files.js';

export const UNDECODED = [
  '`.vb` rule binding is decoded (each `.cm` entry\'s trailer names the ' +
  'gate and effect slot of the next entry). Gate slot 99 is read as never ' +
  'shown (it holds `Hansi ist doof`, `dsrhk`, `MAX Intern` and Eusebia\'s ' +
  'name question, which the interview skips by its own alternative), and a ' +
  'slot with no rule as shown only when the conversation has no `.vb` ' +
  '(`elo/test2`: `Dies kommt nur, wenn keine VB geladen wurde`). Effect ' +
  'slots with no matching rule do nothing.',
  '`.cm` record[0] is a fifth option slot: all 36 nonzero values are ' +
  'well-formed node references and none of their targets is reachable as ' +
  'an ordinary option, so it is the only way in. Read as the slot for a ' +
  '`.vb`-gated choice, on the evidence of `elo/test` node 0 -> node 41 ' +
  '`Vierte Wahre Antwort darf niemals auftauchen!`. 19 of the 36 are in ' +
  'files with `.vb` rules; the other 17 are unexplained.',
  'Condition precedence: and/or are read left to right with ^ lower. ' +
  'This is the reading that makes the lift\'s main gate sensible, not an ' +
  'established fact. Every condition carries assumed_precedence: true.',
  '`.par` opcodes kill, xe, xerlebnis and the engine\'s own `x` ' +
  'commands (`xaufab`, `xsektor`, `xyinit`...) are parsed as statements ' +
  'but their semantics are unknown.',
  'Cross-dialogue `^file:label` references are recorded but not resolved ' +
  'across files in the export; the workbench follows them at runtime.',
  'Corridors: the floor plans, stairs, lift stops and Erlebniswelt exits ' +
  'are decoded (`vision/levels.py`), and which `corri01.dsc` record each ' +
  'cell holds (the second layer, rows 25..49: record + 1, ' +
  '`vision/corridor.py`) -- so the doors that run a record (the ' +
  'Schaltraum, the Dockstation, the Elektronenanalyse, the flat doors) ' +
  'lead where their script says. Each floor\'s walker scripts are exported ' +
  'as rooms (`floorEE-NN`) met anywhere on their floor. Not decoded: ' +
  'where the laser barriers stand, which cell each walker\'s 16-byte ' +
  'record puts it on, and layer values above 48, which no `corri01.dsc` ' +
  'record matches.',
  'Who speaks a `.cm` node is not in the format. Node parity looks like a ' +
  'convention but is not one: 75.7% of even option targets and 74.7% of ' +
  'odd ones have text at id+1, the same number twice. Nor is id+1 the ' +
  'reply -- in max/00 the entry points 1, 4 and 7 are the player\'s three ' +
  'answers, so node 4 is an answer and not a reply to node 3. The engine ' +
  'must decide the speaker at runtime.',
];

/** collections.Counter, as the reports use it. */
class Counter extends Map {
  constructor(init = {}) { super(Object.entries(init)); }
  get(k) { return super.get(k) || 0; }
  add(k, n = 1) { this.set(k, this.get(k) + Number(n)); }
  update(other) { for (const [k, v] of other) this.add(k, v); }
}
const own = (o, k) => o != null && Object.prototype.hasOwnProperty.call(o, k);
const condSource = (node) => (node.condition || {}).source ?? '';
/** glob.glob(dir/*suffix), the files only, sorted. */
const globFiles = (files, dir, suffix) => (files.isDir(dir) ? files.listdir(dir).filter((n) => n.endsWith(suffix)).map((n) => `${dir}/${n}`).filter((p) => files.isFile(p)) : []);
const missingOf = (changes, done) => [...changes].filter((k) => !done.has(k)).sort(cmp);

export const CHANGES_PATH = 'data/content-changes.json';

/** `{'char/name #id': replacement}` from the tracked changes file. `repo(path)` reads one of the repo's files. */
export async function loadReplacements(repo) {
  let text;
  try { text = await repo(CHANGES_PATH); } catch { return {}; }
  if (text == null) return {};
  const doc = JSON.parse(text), out = {};
  for (const [where, entry] of Object.entries(doc.changes || {})) if (own(entry, 'replacement')) out[where] = entry.replacement;
  return out;
}

export function exportDialogues(files, root, verify, replacements = null, log = () => {}) {
  replacements = replacements || {};
  const out = new Map(), report = new Counter();
  const chars = osPath.join(root, 'chars');
  const paths = (files.isDir(chars) ? files.listdir(chars) : []).flatMap((d) => globFiles(files, `${chars}/${d}`, '.cm')).sort(cmp);
  for (const p of paths) {
    let dlg, raw;
    try { [dlg, raw] = dialogue.load(files, p); } catch (exc) {
      if (!(exc instanceof ValueError)) throw exc;
      report.add('unparsed');
      log(`  skipped ${p}: ${exc.message}`);
      continue;
    }
    if (verify) {
      const e = dlg.encode();
      report.add(e.length === raw.length && e.every((b, i) => b === raw[i]) ? 'round-trip ok' : 'ROUND-TRIP FAILED');
    }
    const doc = dlg.toJson();
    if (own(CHANGED_RULES, dlg.name)) {
      const changes = CHANGED_RULES[dlg.name], done = new Set();
      for (const rule of doc.rules) {
        if (rule.kind === 'gate' && own(changes, rule.source)) {
          const nw = changes[rule.source];
          rule.original = { source: rule.source, condition: rule.condition, parsed: rule.parsed };
          rule.condition = nw;
          rule.parsed = script.parseCondition(nw);
          rule.source = `v${rule.slot} ${nw}`;
          rule.changed = true;
          done.add(rule.original.source);
        }
      }
      const missing = missingOf(Object.keys(changes), done);
      if (missing.length) throw new Error(`${dlg.name}: rules to change not found: ${missing}`);
      report.add('rules changed', done.size);
    }
    for (const node of doc.nodes) {
      const key = `${dlg.name} #${node.id}`;
      if (own(replacements, key) && own(node, 'text')) {
        node.original_text = node.text;
        // The game's own lines carry a trailing space before the forward length link; keep that shape.
        node.text = `${replacements[key]} `;
        node.replaced = true;
        report.add('replaced');
      }
    }
    out.set(dlg.name, doc);
    report.add('dialogues');
    report.add('nodes', dlg.nodes.length);
    report.add('labels', Object.keys(dlg.labels).length);
    report.add('rules', dlg.rules.length);
    report.add('unresolved refs', dlg.unresolved.length);
  }
  for (const [name, text] of Object.entries(ADDED_DIALOGUES)) {
    out.set(name, addedDialogue(name, text));
    report.add('added');
  }
  return [out, report];
}

// Conditions the workbench changes on purpose (README.md, "Changed from the original"): room -> {the original's
// condition: the one played}. The node keeps the original as `original_condition` and is marked `changed`.
// (The reasons: tools/exportgame.py.)
export const CHANGED_CONDITIONS = {
  // Erika's candidates' puzzle: its first dashes six rows from 144 (REPLACED_LINES), not a seventh at 198.
  klatsch1: { 'tom1<199': 'tom1<196' },
  // Dextra's lolly shift.
  '07341903': {
    'bback_2>bback_1 or bback_1<5': 'bback_1<200 or bback_3>2 or bback_4>5',
    'bback_1>10 and bback_2<3': 'bback_1>399 and bback_3<3 and bback_4<6',
  },
  // Alma Atta's Putzkolonne -- and once only (`beruf28`, ADDED_AFTER).
  '29200703': { 'ata=4': 'ata=4 and putz#2 and beruf28=0', 'ata=1 and putz=0': 'ata=1 and putz=0 and beruf28=0' },
  friseur: { 'stufe>2 and ata=0': 'stufe>2 and ata=0 and beruf28=0' },
  // Elo's hacking job.
  '36400601': { 'tom2=1 and beruf27<8': 'tom2=1 and beruf27<9' },
  // Dextra's lollies (exec berufe 5).
  '06030501': { 'bback_2>bback_1 or bback_1<3': 'bback_2>bback_1 or bback_1<2', 'bback_1>10 and bback_2<3': 'bback_1>3 and bback_2<2' },
  // Elo's Info-Assistent (exec berufe 7).
  '28800402': { 'bback_3=0 and bback_2>15': 'bback_3<2 and bback_2>15' },
  // Nin-Ten Zeng's warehouse (Widerstände, exec berufe 9).
  '11801202': { 'bback_3=bback_2': 'bback_3=bback_2 and bback_3=bback_4', 'bback_2>1': 'bback_3>1' },
  // Tom Longplay's Schattenspiel: its middle pay, and its start.
  '27400303': { 'bback_2<5 and bback4#0': 'bback_2<5 and bback_4#0', 'alex=5 and beruf13<4': 'alex=6 and beruf13<4' },
  // Karl Krawatti's vases.
  '31601002': { 'bback_1=1': 'bback_1#0', 'bback_2<5': 'bback_2<10' },
  // Mr. Med's appointment book.
  '31801003': { 'bback_2>12': 'bback_2>0' },
  // Rita's pay (ADDED_AFTER).
  // (and the fourth, ours, `puzzle` 13: 2:10 -- groups, `^` an or)
  '16251200': { 'tom5>1': 'tom5>9000^puzzle=10 and tom5>7200^puzzle=13 and tom5>7800', 'puzzle=4 or puzzle=7 or puzzle=10': 'puzzle=4 or puzzle=7 or puzzle=10 or puzzle=13' },
  '19091201': { 'tom5>2': 'tom5>9000^puzzle=10 and tom5>7200^puzzle=13 and tom5>7800', 'puzzle=4 or puzzle=7 or puzzle=10': 'puzzle=4 or puzzle=7 or puzzle=10 or puzzle=13' },
  // Klefisch at the Arbeitsamt (E34).
  '34200300': { 'beruf3=0 or beruf11=0 or beruf28=0 and stufe=3': 'beruf3=0 or beruf11=0 or putz#2 and stufe=3' },
};

// Corridor records the workbench changes on purpose: index -> [the line after which the pointer turns forward
// (`po v` added) or null, the pointer before]. (For exportscenes.js.)
export const CHANGED_RECORDS = {
  43: [null, 'V'],   // Arthur's stairs down on E2
  44: ['pr Schaltraum', 'F'],
  45: ['pr Dockstation', 'F'],
  46: ['pr Elektonenanalyse', 'F'],
};

// Gate rules of conversations the workbench changes on purpose: conversation -> {the original's rule: the condition
// gated then}. The rule keeps the original as `original`, marked `changed`.
export const CHANGED_RULES = {
  // Elo's verdict after a hacking round.
  'elo/datenext': { 'v2 beruf27<9': 'beruf27<8' },
  // Klefisch's three jobs at Stufe 3.
  'klefisch/dreiverm': { 'v3 beruf28=0': 'putz#2' },
  // Rita's courier talk.
  'rita/kurirjob': { 'v4 puzzle=4 or puzzle=7 and zeit<100': 'puzzle=4 or puzzle=7 or puzzle=10', 'v5 puzzle=1 or zeit>99': 'puzzle=1' },
};

// Lines the workbench adds on purpose: new conversations, and `exec dialog` lines that pick one of them -- room ->
// {the original's line: [condition, the line played then]}.
export const ADDED_DIALOGUES = {
  // Rita's fourth courier job (ours, the user's): lines in turn, theirs first; `set` what the last of theirs sets.
  'robert/kurri4a': { lines: ['Da sind Sie ja! Mein Fax ist kaputt, und diese Bestellung muss heute noch zu Cool Records. Das neue Album von Ebene 43 darf ich auf keinen Fall verpassen!',
    'Ich spute mich schnell.'], set: ['puzzle', 12, 0] },
  'sensible/kurri4b': { lines: ['Was ist los?',
    'Eine eilige Bestellung von Filo Fax! Sein Fax war wohl kaputt...',
    'Ebene 43? Die gibt\'s doch gar nicht... ach so, die Band! Ich lege ihm eins zurück. Vielen Dank.'], set: ['puzzle', 13, 2] },
  // Rita after her courier round.
  'rita/fertig': 'Danke für die gute Arbeit! Mehr Aufträge habe ich aktuell nicht.',
  // Alma Atta once her Putzkolonne job is done.
  'putze/fertig': 'Jetzt hasse hier aber jenug gearbeitet. Sieh Dich doch mal nach etwas Neuem um. ' +
                  'Hier ist für Disch jetzt nix mehr zu tun.',
  // Klefisch pointing to the jobs nothing else points to.
  'klefisch/eloverm': 'Elo Eprom sucht Hilfe in der Informatik-Ecke auf Ebene 28: Roboter verdrahten und ' +
                      'Texte korrigieren. Am besten abends hingehen, von 18 bis 21 Uhr ist er dort.',
  'klefisch/karlverm': 'Karl Krawatti sucht für sein Restauratorstudio auf Ebene 31 jemanden mit einem guten ' +
                       'Auge. Es geht um antike Vasen.',
};
// The nine jobs that pause after round 5: at Stufe 8, the last, no pause -- rounds 6..9 straight on (the user's;
// tools/exportgame.py PAUSED_JOBS). Room -> its job's counter.
const PAUSED_JOBS = { '05010502': 1, '02410703': 4, '33200403': 6, '11801202': 9, '38600602': 12,
  '01800703': 19, '31601002': 22, '33400902': 32, jaques: 36 };
for (const [room, n] of Object.entries(PAUSED_JOBS)) (CHANGED_CONDITIONS[room] ??= {})[`beruf${n}=5`] = `beruf${n}=5 and stufe<8`;
// Zeng's tip at Stufe 3 only till heard (`puzzle` 1, shared/conversation.js FIXES): after it his usual lines (the user's;
// tools/exportgame.py ZENG_TIP). Room -> his tip's condition.
const ZENG_TIP = { '11800301': 'stufe=3 and robot>2 and robot<4', '11801202': 'stufe=3 and robot=3',
  '28400502': 'stufe=3 and robot=3', '36380600': 'stufe=3 and robot=3', _zeng: 'stufe=3 and robot=3', '`zeng': 'stufe=3 and robot=3' };
for (const [room, cond] of Object.entries(ZENG_TIP)) (CHANGED_CONDITIONS[room] ??= {})[cond] = `${cond} and puzzle=0`;
// Rita's owed job (RITA_LATE): her talk at its offer -- the second's (`1`) or the third's (`2`).
const RITA_OWED_TALK = [['zeit<0 and puzzle=4', 'exec dialog rita kurirjob:1'],
  ['zeit<0 and puzzle=7', 'exec dialog rita kurirjob:2'], ['zeit<0 and puzzle=10', 'exec dialog rita kurirjob:3']];
export const CHANGED_LINES = {
  // (Rita's fourth job, ours: Filo Fax hands over, Sensible takes -- ADDED_DIALOGUES; her `fertig` after it, 13 -> 14)
  '19151700': { 'exec dialog ROBERT random': ['stufe=4 and puzzle=11', 'exec dialog robert kurri4a'] },
  '19341200': { 'exec welt _sensibl': ['stufe=4 and puzzle=12', 'exec dialog sensible kurri4b'] },
  // Erika's Redaktion: her second puzzle come back for -- her interview from her table's explanation, not all again.
  '35201100': { 'exec dialog erika klatint': ['beruf21=1', 'exec dialog erika klatint:tisch'] },
  '16251200': { 'exec dialog rita machjob': ['puzzle>13', 'exec dialog rita fertig'], 'exec dialog rita kurirjob': RITA_OWED_TALK },
  '19091201': { 'exec dialog rita machjob': ['puzzle>13', 'exec dialog rita fertig'], 'exec dialog rita kurirjob': RITA_OWED_TALK },
  '29200703': { 'exec dialog putze auf': [['beruf28=2', 'exec dialog putze fertig'], ['putz=2 and ata=4', 'exec dialog putze fertig']] },
  '34200300': { 'exec dialog klefisch keinverm': [
    ['stufe>3 and beruf2<5 or beruf7=0', 'exec dialog klefisch eloverm'],
    ['stufe>4 and beruf22<9', 'exec dialog klefisch karlverm']] },
};

// Text the workbench changes in the lift's Zeitung: the original's text -> the one shown. (For exportscenes.js.)
export const NEWS_REPLACED = {
  'Melden Sie sich bei Melissa Bolschewik im Möbel Design Studio Ebene 33.':
    'Melden Sie sich bei Zsa Zsa Bolschewik im Möbel Design Studio Ebene 33.',
};

// Lines the workbench replaces inside an `if` of a room's script: room -> [[the if's condition, the original's line
// in it], the line played]. The node keeps the original as `original_source` and is marked `changed`.
export const REPLACED_LINES = {
  // Max's button after his explosion: under "Außer Betrieb." his hint, `@maxtipp$` (vr/main.js fills it in).
  aufzug: [[['stufe>5^puzzle>2 and stufe=5', 'pr'], 'pr Außer Betrieb.#@maxtipp$']],
  // Zsazsa's museum tour: a right answer at the propeller paid nothing.
  museum: [[['tom2=1', 'set beruf_2 1'], 'add tom1 50']],
  // Elo's Info-Assistent: 2 minutes, not 5.
  '28800402': [[['tom3=1', 'set beruf_2 300'], 'set beruf_2 120']],
  // Rocky freed: the ending's 2000 calories earned "Ziemlich satt" on its own -- 1000, the body held from there on.
  rockboes: [[["multi$='TUORESAL'", 'set kalorie 2000'], 'set kalorie 1000']],
  // Tom's invitation: one Logical level won (BBACK_1, ours: web/arcade/logical.js), not any three games.
  spielo: [[['alex>1 and alex<5', 'add alex 1'], 'if bback_1>0\nset alex 5\nen']],
  // Dextra's lollies: the good ones doubled before her checks now (ADDED_AFTER), not here again.
  '06030501': [[['beruf_3<7', 'mul bback_1 2'], 'mul bback_1 1']],
  // Erika's whisky puzzle: a field round to "?" again after Malt (the candidates': ADDED_AFTER).
  klatsch0: ['', '1', '2', '3', '4', '5'].map((n) => [[`tom${n}>3`, `se tom${n} 1`], `se tom${n} 0`]),
  // ... and the candidates' first dashes at the rows a click writes, 144 + 9 a row, not 3 pixels lower (CHANGED_CONDITIONS).
  klatsch1: [[['init', 'se tom1 147'], 'se tom1 144'],
    // ... and its clues: one solution, reached a clue at a time (as shipped eight tables fit them) -- hot8 and hot15, which
    // repeated others, two to combine; Anton's "entweder ... oder" (he is both) said so it does not mislead.
    [['hot8', 'pr Wer von den Bewerbern ledig ist, ist nicht#auch gleichzeitig jung und besitzt Berufserfahrung.'], 'pr Von Anton und Carlo ist nur einer#mindestens 1,80 m groß.'],
    [['hot12', 'pr Anton Artiste ist entweder ledig#oder er ist mind. 1,80 groß.'], 'pr Anton Artiste ist nicht sowohl verheiratet#als auch unter 1,80 m groß.'],
    [['hot15', 'pr Wer die Ausbildung vorweisen kann, der spricht#nicht gleichzeitig fließend Englisch'], 'pr Bernd Bleistift ist nicht zugleich'],
    [['hot15', 'pr und ist dabei noch über 1,80 m groß.'], 'pr ledig und mindestens 1,80 m groß.']],
};
const pairKey = (cond, line) => `${cond}\0${line}`;

export function replaceLines(nodes, changes, done) {
  for (const node of nodes) {
    if (node.op !== 'if') continue;
    const cond = strip(condSource(node));
    (node.then || []).forEach((n, i) => {
      const key = pairKey(cond, strip(n.source ?? ''));
      if (changes.has(key) && n.op !== 'if') {
        const to = changes.get(key);
        node.then[i] = to.includes('\n')   // (a block, `if` .. `en` in it: one statement, read as the game reads a script)
          ? { ...added(new script.Script('changed', to).body[0].toJson(), n.line ?? null), original_source: n.source ?? null, changed: true }
          : { ...new script.Statement(n.line ?? null, to).toJson(), original_source: n.source ?? null, changed: true };
        done.add(key);
      }
    });
    replaceLines(node.then || [], changes, done);
    replaceLines(node.else || [], changes, done);
  }
}

// Rita's courier jobs (ADDED_AFTER): when one is taken, in seconds -- after `set zeit st`; and, back at her desk,
// the seconds since (`tom5`), after the desk's own count, which it replaces.
const TAKEN_AT = ['set zeit tag', 'mul zeit 24', 'add zeit st', 'mul zeit 60', 'add zeit minute',
  'mul zeit 60', 'add zeit sekunde'];   // (no register borrowed: `tom5` is the time it took -- the courier's `kurdauer`)
const SINCE_TAKEN = ['set tom5 tag', 'mul tom5 24', 'add tom5 st', 'mul tom5 60', 'add tom5 minute',
  'mul tom5 60', 'add tom5 sekunde', 'sub tom5 zeit'];
// ... and back late (after 21, before 6) from the first or the second: she pays and says it is too late -- her desk
// gave the next job all the same, its clock running from then. Now no job then: `puzzle` back and `zeit` -1, the job
// owed; at her desk next, not paid again and her talk at its offer (tools/exportgame.py RITA_LATE) -- also when you say
// you take a break first (`tom3` 1, shared/conversation.js FIXES; cleared after).
const RITA_LATE = 'if puzzle=5 or puzzle=8 or puzzle=11\nif st>21 or st<6 or tom3=1\nif tom4>0\nsub puzzle 1\nen\nen\nen\nset tom3 0';
const RITA_OWED = 'if zeit<0\nset tom4 0\nen';
const RITA_DUE = ['if puzzle=4\nset zeit -1\nen', 'if puzzle=7\nset zeit -1\nen', 'if puzzle=10\nset zeit -1\nen'];

// Scotty's sum (ADDED_AFTER, 04200501): `tom2` the right one; the misses two of R + 10, + 7, + 4, + 3, - 3, - 4,
// - 7, - 10, then sorted: `tom3` the highest, `tom5` the middle, `tom1` the lowest; `tom4` the bonus.
const SCOTTY_MISSES = [10, 7, 4, 3, -3, -4, -7, -10];

/** The miss at entry `tom` into `out`. */
function scottyMiss(out) {
  const lines = [`set ${out} tom2`];
  SCOTTY_MISSES.forEach((o, i) => lines.push(`if tom=${i}`, `${o > 0 ? 'add' : 'sub'} ${out} ${Math.abs(o)}`, 'en'));
  return lines;
}

const SCOTTY_SUM = ['random tom 8', ...scottyMiss('tom1'),
  'random tom4 7', 'add tom tom4', 'add tom 1', 'if tom>7', 'sub tom 8', 'en', ...scottyMiss('tom3'),
  'set tom5 tom2',
  'if tom1>tom5', 'set tom4 tom1', 'set tom1 tom5', 'set tom5 tom4', 'en',
  'if tom5>tom3', 'set tom4 tom5', 'set tom5 tom3', 'set tom3 tom4', 'en',
  'if tom1>tom5', 'set tom4 tom1', 'set tom1 tom5', 'set tom5 tom4', 'en',
  'set tom4 5', 'set elo2 0', 'set tom 0'].join('\n');
const SCOTTY_BONUS = ['if elo2=1', 'add money tom4', 'en', 'set elo2 0'].join('\n');

// Lines the workbench adds after a line of a room's script: room -> {the original's line: the line put after it},
// marked `added`.
// Who a room shows, by its scene's .vb -- room -> {condition: as changed} (tools/exportgame.py CHANGED_PRESENCE): Rita at
// the Kurierdienst at a courier step `... and zeit<100`, read left to right -- the hour in the original, always under
// 100; ours seconds, never: out of hours she was gone. The test dropped, as it always came out.
const CHANGED_PRESENCE = {
  '19091201': { 'st>5 and st<18^stufe=2 and robot=3^tom=1 or tom=4 or tom=7 or tom=10 and zeit<100 and stufe=4':
    'st>5 and st<18^stufe=2 and robot=3^tom=1 or tom=4 or tom=7 or tom=10 or tom=13 and stufe=4' },
  // (Rita's fourth job, ours: Filo Fax and Sensible there while their step is due)
  '19151700': { 'perso = 1': 'perso = 1^stufe=4 and puzzle=11' },
  '19341200': { 'st>11 and st<18': 'st>11 and st<18^stufe=4 and puzzle=12' },
};
export const ADDED_AFTER = {
  // Logical's levels won (REPLACED_LINES spielo): 0 before the game, not a job's left over.
  spielo: { 'time 0 1 12 34': 'set bback_1 0' },
  // Erika's candidates' puzzle: a field round j, n and back to "-" (the whiskies: REPLACED_LINES).
  klatsch1: { ...Object.fromEntries(['multi$', 'multo$', 'multy$'].map((v) => [`array ${v} mausy key$ key$`, 'se ekc$ key$'])),
    "se key$ 'j'": ["if ekc$='n'", "se key$ '-'", 'en'].join('\n') },
  // Alma Atta's job once only: `beruf28` 2 done, 1 turned down (CHANGED_CONDITIONS).
  '29200703': { ':loser': 'set beruf28 2', 'set putz 2': ['if beruf28=0', 'set beruf28 1', 'en'].join('\n'), 'se putz 2': 'set beruf28 1' },
  // Zsazsa's museum tour: she sees you off after the last machine (`zsazsa/museuint:ende`, shared/conversation.js FIXES).
  // And the door to the technical department the forward arrow while the job is open.
  museum: { 'exec dialog grete aft7 m': 'exec dialog zsazsa museuint:ende',
    'DEF 0 NNUFFFNfFFFFFNNNNFNNFNNFNuNNNNNNNNNNN': ['if beruf17=0 and stufe>1', 'def 5 V', 'en'].join('\n') },
  // Rita's courier round: taken at the second, counted in seconds on the return.
  '19091201': { 'set zeit st': [...TAKEN_AT, ...RITA_DUE], 'add tom5 tom4': SINCE_TAKEN,
    'add puzzle 1': RITA_LATE, 'set tom4 80': RITA_OWED, 'set tom4 250': RITA_OWED },
  '16251200': { 'set zeit st': [...TAKEN_AT, ...RITA_DUE], 'sub tom5 zeit': SINCE_TAKEN,
    'add puzzle 1': RITA_LATE, 'set tom4 80': RITA_OWED, 'set tom4 250': RITA_OWED },
  // The underworld's sorting desk: which lolli you take.
  unter7: {
    'set alex 2': 'pr Du nimmst einen#kaputten Lollie mit',
    'set alex 1': 'pr Du nimmst einen#heilen Lollie mit',
  },
  // Scotty's sum after the Algenpresse.
  '04200501': { 'sub tom1 bback_2': SCOTTY_SUM, 'exec dialog scotty brikext m': SCOTTY_BONUS },
  // Zeng's pay: the missed in `tom1`, the mistakes, wrong and missed, in `bback_3`.
  '11801202': { 'sub bback_2 bback_3': ['se tom1 bback_4', 'sub tom1 bback_3', 'if tom1<0', 'se tom1 0', 'en',
    'se bback_3 bback_2', 'add bback_3 tom1'].join('\n') },
  // Dextra's lolli rounds: 30 s, 35 for the first on each number of cookers; the good ones doubled before her checks.
  '06030501': { 'add beruf_3 5': ['set beruf_2 30', 'if beruf_3=5', 'set beruf_2 35', 'en', 'if beruf_3=7', 'set beruf_2 35', 'en'].join('\n'),
    'time 0 4 07 23': ['if beruf5<2', 'mul bback_1 2', 'en'].join('\n') },
};// The beds with "Schlafen: Locker" (`schlaflocker` 1, VR only): the original's sleep, never more tired than you went to bed
// -- `tom4` keeps MUEDE as you lay down, after the bed's add at least that plus the hours (the user's; tools/exportgame.py
// BED_FLOOR).
const BED_FLOOR = Object.fromEntries([[8, 3], [22, 8], [32, 12]].map(([add, hours]) => [`add muede ${add}`,
  ['if schlaflocker=1', `add tom4 ${hours}`, 'if muede<tom4', 'set muede tom4', 'en', 'en'].join('\n')]));
for (const bed of ['spiel11', 'spiel22', 'spiel32', 'spiel43', 'spiel53', 'spiel64']) ADDED_AFTER[bed] = { 'fade out 5': 'set tom4 muede', ...BED_FLOOR };


/** A parsed statement of ours (and what is in it), marked `added`, at the line it follows. */
function added(j, line) {
  j = { ...j, line, added: true };
  for (const k of ['then', 'else']) if (own(j, k)) j[k] = j[k].map((n) => added(n, line));
  return j;
}

export function addAfter(nodes, changes, done) {
  const out = [];
  for (const node of nodes) {
    out.push(node);
    const src = strip(node.source ?? '');
    if (own(changes, src) && node.op !== 'if') {
      for (const line of Array.isArray(changes[src]) ? changes[src] : [changes[src]]) {
        if (line.includes('\n')) {   // (a block, `if` .. `en` in it: read as the game reads a script, at the line's number)
          for (const n of new script.Script('added', line).body) out.push(added(n.toJson(), node.line ?? null));
          continue;
        }
        out.push({ ...new script.Statement(node.line ?? null, line).toJson(), added: true });
      }
      done.add(src);
    }
    for (const k of ['then', 'else']) if (node.op === 'if' && own(node, k)) node[k] = addAfter(node[k], changes, done);
  }
  return out;
}

// The underworld's switches, simplified on purpose: each switch powers one thing, on when it is on, and says what
// it powers and what it did. Unless `schalteroriginal` is 1 (VR's Optionen, "Schalter: Original" --
// shared/maxhints.js OURS): the original's combinations and labels then -- each check its line kept, the condition
// saying both (tools/exportgame.py ORIGINAL_ON, ORIGINAL_OFF).
const ORIGINAL_ON = 'schalteroriginal=1', ORIGINAL_OFF = 'schalteroriginal#1';
export const SWITCHES = {   // position -> [the switch, what it powers; null: nothing]
  1: ['Notstromschalter I', 'Lollisortierpult'],
  2: ['Türstromschalter I', 'Tür zum Lollilager'],
  3: ['Notstromschalter II', 'Molekularanalyse'],
  4: ['Türstromschalter II', 'Türen in Level U2'],
  5: ['Notstromschalter III', 'Lötstelle'],
  6: ['Türstromschalter III', 'Türen im Koordinationssektor'],
  7: ['Notstromschalter IV', null],
  8: ['Türstromschalter IV', 'Türen in Level U4'],
};
export const SWITCH_ROOMS = ['schalt', 'schaltx', 'schalty', 'schaltz', '00171403'];
// room -> {handler: the one position it now checks, for '+'}
export const POWERED = {
  unter7: { hot8: 1 },                    // the lolli sorting desk
  unter6: { hot22: 3 },                   // the molecular analyser
  '02191403': { hot12: 5 },               // the soldering station
  '03111503': { hot3: 2 },                // Aufenthaltsraum -> the lolli room
  '02131500': { hot20: 4 },               // the Dockstation's right door
  '02161500': { hot20: 4 },               // the dock's second entrance, its right door
  strom: { init: 4 },                     // into the Dockstation from the far side
  '02101402': { hot6: 4 },                // Seismologiezentrale -> unter31
  '01141402': { hot3: 6, hot4: 6 },       // Koordinationssektor -> unter121, unter10
  '00171403': { hot30: 8 },               // Schaltraum IV's room -> unter142
  unter9: { hot3: 8, hot4: 8 },           // -> unter121, unter10
};
const LASER_READ = /^array laser\$ (\d+) multi\$ multi\$$/i;
const LASER_SET = /^array laser\$ (\d+) multi\$ '([+-])'$/i;

const nodesOf = (text) => new script.Script('switches', text).toJson().body;

/** A chain of `array laser$ k multi$ multi$` / `if multi$='x'` checks made one: the if for `pos` tests for '+',
 *  the others give way to what they held (true: their else not reached) -- each its original condition still, with
 *  `schalteroriginal` 1. */
function oneSwitch(nodes, pos, done) {
  const out = [];
  let i = 0;
  while (i < nodes.length) {
    const n = nodes[i];
    const m = LASER_READ.exec(strip(n.source ?? ''));
    const nxt = i + 1 < nodes.length ? nodes[i + 1] : null;
    if (m && nxt && nxt.op === 'if' && condSource(nxt).includes('multi$')) {
      const was = strip(condSource(nxt)), mine = parseInt(m[1], 10) === pos;
      const cond = mine ? `multi$='+' and ${ORIGINAL_OFF} ^ ${was} and ${ORIGINAL_ON}` : `${ORIGINAL_OFF} ^ ${was}`;
      nxt.original_condition = nxt.condition;
      nxt.condition = script.parseCondition(cond);
      nxt.original_source = nxt.source ?? null;
      nxt.source = `if ${cond}`;
      nxt.changed = true;
      nxt.then = oneSwitch(nxt.then || [], pos, done);
      nxt.else = oneSwitch(nxt.else || [], pos, done);
      out.push(n, nxt);
      if (mine) done.add(pos);
      i += 2;
      continue;
    }
    if (n.op === 'if') {
      n.then = oneSwitch(n.then || [], pos, done);
      n.else = oneSwitch(n.else || [], pos, done);
    }
    out.push(n);
    i += 1;
  }
  return out;
}

/** In a Schaltraum: the first click's label says what the switch powers and how it stands; the second click's
 *  toggle says what it did. */
function switchRoom(nodes) {
  const out = [];
  for (const n of nodes) {
    const src = n.op === 'if' ? strip(condSource(n)).toLowerCase() : '';
    const els = n.else || [];
    const m = src === 'cnt1' && els.length ? LASER_READ.exec(strip(els[0].source ?? '')) : null;
    if (m) {
      const [name, what] = SWITCHES[parseInt(m[1], 10)];
      const label = `${name}#${what || 'Nicht angeschlossen'}#Zur Zeit:`;
      n.original_then = n.then;
      const ours = nodesOf(`if ${ORIGINAL_OFF}\narray laser$ ${m[1]} multi$ multi$\nif multi$='+'\npr ${label} Ein\nel\npr ${label} Aus\nen\nen\n`);
      ours[0].else = n.then;   // (Original: its own label)
      n.then = ours;
      n.changed = true;
    }
    const set = LASER_SET.exec(strip(n.source ?? ''));
    out.push(n);
    if (set) {
      const [, what] = SWITCHES[parseInt(set[1], 10)];
      const state = set[2] === '+' ? 'eingeschaltet' : 'ausgeschaltet';
      const text = what ? `${what} ${state}` : 'Nichts passiert';
      out.push(...nodesOf(`if ${ORIGINAL_OFF}\npr ${text}\nen\n`).map((x) => ({ ...x, added: true })));
    }
    if (n.op === 'if') {
      n.then = switchRoom(n.then || []);
      n.else = switchRoom(n.else || []);
    }
  }
  return out;
}

function simplifySwitches(name, body, report) {
  if (SWITCH_ROOMS.includes(name)) {
    body.splice(0, body.length, ...switchRoom(body));
    report.add('switch rooms simplified');
  }
  for (const [handler, pos] of Object.entries(own(POWERED, name) ? POWERED[name] : {})) {
    const top = body.filter((n) => n.op === 'if' && strip(condSource(n)).toLowerCase() === handler);
    if (!top.length) throw new Error(`${name}: ${handler} not found for the switches`);
    const done = new Set();
    for (const n of top) n.then = oneSwitch(n.then || [], pos, done);
    if (!done.has(pos)) throw new Error(`${name} ${handler}: no check of switch ${pos}`);
    report.add('switch checks simplified');
  }
}

/** A one-line conversation, in the shape `Dialogue.toJson` gives. */
function addedDialogue(name, text) {
  // (one line -- or `{ lines, set: [variable, value, line] }`, lines in turn, each to the next: tools/exportgame.py added_dialogue)
  const spec = typeof text === 'string' ? { lines: [text] } : text;
  const lines = spec.lines.map((t) => t + ' ');   // the game's lines end in a space (see exportDialogues)
  const nodes = lines.map((t, i) => ({ entry: true, id: i, len: t.length, succ: [i + 1 < lines.length ? i + 1 : null, null, null, null, null], text: t }));   // (len: its cp850 bytes, one a character)
  const rules = [];
  if (spec.set) { const [variable, value, at] = spec.set; nodes[at].effect = 1; rules.push({ kind: 'set', slot: 1, variable, value, source: `r1 ${variable} ${value}` }); }
  return { entry_points: [0], labels: {}, menu: [], name, nodes, opening: 0, rule_source: '', rules, unresolved_references: [], added: true };
}

function changeLines(nodes, changes, done) {
  nodes.forEach((node, i) => {
    const src = strip(node.source ?? '');
    if (node.op === 'exec' && own(changes, src)) {
      // [condition, line], or a list of them tried in turn -- the original's line the last `else`.
      const alts = Array.isArray(changes[src][0]) ? changes[src] : [changes[src]];
      let out = node;
      for (const [cond, line] of [...alts].reverse()) {
        out = { op: 'if', line: node.line ?? null, source: `if ${cond}`, condition: script.parseCondition(cond), changed: true,
          then: [{ op: 'exec', kind: 'control', line: node.line ?? null, source: line, args: split(line).slice(1), changed: true }],
          else: [out] };
      }
      nodes[i] = out;
      done.add(src);
    }
    for (const k of ['then', 'else']) if (node.op === 'if' && nodes[i] === node) changeLines(node[k] || [], changes, done);
  });
}

function changeConditions(name, nodes, changes, done) {
  for (const node of nodes) {
    if (node.op === 'if') {
      const src = strip(condSource(node));
      if (own(changes, src)) {
        node.original_condition = node.condition;
        node.condition = script.parseCondition(changes[src]);
        node.changed = true;
        done.add(src);
      }
      changeConditions(name, node.then || [], changes, done);
      changeConditions(name, node.else || [], changes, done);
    }
  }
}

export function exportRooms(files, root, verify) {
  const out = new Map(), report = new Counter();
  for (const p of globFiles(files, osPath.join(root, 'data'), '.par')) {
    const scr = script.load(files, p);
    if (verify) {
      const keep = scr.sourceLines().filter((l) => { const w = split(l)[0].toLowerCase(); return !script.BLOCK_ELSE.has(w) && !script.BLOCK_CLOSE.has(w); });
      const got = scr.emittedLines().map(([, t]) => t);
      report.add(keep.length === got.length && keep.every((l, i) => l === got[i]) ? 'lines ok' : 'LINES LOST');
    }
    const room = scr.toJson();
    out.set(scr.name, room);
    const apply = (table, fn, what, rep) => {
      if (!own(table, scr.name)) return;
      const changes = table[scr.name], done = new Set();
      fn(changes, done);
      const missing = missingOf(Object.keys(changes), done);
      if (missing.length) throw new Error(`${scr.name}: ${what} not found: ${missing}`);
      report.add(rep, done.size);
    };
    apply(CHANGED_CONDITIONS, (changes, done) => changeConditions(scr.name, room.body, changes, done), 'conditions to change', 'conditions changed');
    simplifySwitches(scr.name, room.body, report);
    apply(ADDED_AFTER, (changes, done) => { room.body = addAfter(room.body, changes, done); }, 'lines to add after', 'lines added');
    if (own(REPLACED_LINES, scr.name)) {
      const changes = new Map(REPLACED_LINES[scr.name].map(([[c, l], v]) => [pairKey(c, l), v])), done = new Set();
      replaceLines(room.body, changes, done);
      const missing = missingOf(changes.keys(), done);
      if (missing.length) throw new Error(`${scr.name}: lines to replace not found: ${missing}`);
      report.add('lines replaced', done.size);
    }
    apply(CHANGED_LINES, (changes, done) => changeLines(room.body, changes, done), 'lines to change', 'lines changed');
    const scenes = initScenes(room);
    if (scenes.length === 1) {
      const drawn = scene.presence(files, osPath.join(root, 'grafix'), scenes[0]);
      if (drawn.length) {
        for (const cel of drawn) {
          const to = CHANGED_PRESENCE[scr.name]?.[cel.condition];
          if (to !== undefined) { cel.original = cel.condition; cel.condition = to; report.add('presence changed'); }
          cel.parsed = script.parseCondition(cel.condition);
        }
        room.presence = { scene: scenes[0], cels: drawn };
        report.add('with presence');
      }
    } else if (scenes.length > 1) report.add('several scenes, presence skipped');
    report.add('rooms');
    report.add('with coordinates', scr.coordinates !== null);
    report.add('unbalanced', !!scr.unbalanced);
  }
  return [out, report];
}

/** The `.mix` scenes a room's `IF INIT` draws, as lower-case stems (the picture whose `.vb` says who is there).
 *  A room that picks between several in INIT is reported, not guessed at. */
export function initScenes(room) {
  const found = [];
  const walk = (nodes, inside) => {
    for (const node of nodes) {
      if (node.op === 'if') {
        const here = inside || strip(condSource(node)).toLowerCase() === 'init';
        walk(node.then || [], here);
        walk(node.else || [], here);
      } else if (inside && node.op === 'pic' && node.args?.length) {
        const name = node.args[0].replace(/\\/g, '/').split('/').pop().toLowerCase();
        const dot = name.lastIndexOf('.');
        const stem = dot < 0 ? '' : name.slice(0, dot), ext = name.slice(dot + 1);
        if (ext === 'mix' && !found.includes(stem)) found.push(stem);
      }
    }
  };
  walk(room.body || [], false);
  return found;
}

/** The variable template, plus whatever save slots were extracted (a missing `rockvar.new` reported). */
export function exportSaves(files, assets, verify, log = () => {}) {
  const raw = osPath.join(assets, 'raw');
  const tplPath = osPath.join(raw, 'rockvar.new');
  if (!files.isFile(tplPath)) {
    log('  no rockvar.new in raw/; re-run `make extract` for saves');
    return [null, new Counter({ missing_template: 1 })];
  }
  const template = savegame.loadTemplate(files, tplPath);
  const report = new Counter({ variables: template.length });
  const out = { template: template.map((v) => ({ name: v.name, width: v.width, string: v.isString })), slots: {} };
  const candidates = globFiles(files, osPath.join(raw, 'SAVE'), '').filter((p) => osPath.basename(p).startsWith('stand.'));
  candidates.push(...[osPath.join(raw, 'rockvar.dat'), tplPath].filter((p) => files.isFile(p)));
  for (const p of candidates) {
    const data = files.read(p);
    let game;
    try { game = new savegame.Savegame(template, data); } catch (exc) {
      if (!(exc instanceof ValueError)) throw exc;
      report.add('unreadable');
      log(`  ${osPath.basename(p)}: ${exc.message}`);
      continue;
    }
    if (verify) {
      const e = game.encode();
      report.add(e.length === data.length && e.every((b, i) => b === data[i]) ? 'round-trip ok' : 'ROUND-TRIP FAILED');
    }
    out.slots[osPath.basename(p)] = game.toJson();
    report.add('slots');
  }
  return [out, report];
}

// Directory records the workbench adds (README.md, "Changed from the original"): a record's room -> the rooms a copy
// of it is added for, right after it, each with its plan pixel. E18's second way into the Erlebniswelt (48/16) has no
// record: its door had no name and the lift's plan and terminals did not list it; now as its twin at 41/9.
export const ADDED_ENTRIES = {
  '18410901': [['18481601', 50, 104]],   // (its plan pixel: vr/terminalmap.js point(48, 16), the records' offset)
};

// Directory records whose plan pixel the workbench moves (README.md, "Changed from the original"): room -> [x, y]. E35's
// Infotimes (door 20/1, the inner ring) stood out at the edge, where Erika's Redaktion's door is (20/11), and the
// Redaktion near the plan's middle: each where its door is.
export const CHANGED_PLAN = {
  '35200103': [76, 76],
  '35201100': [76, 65],
};

function addedEntries(entries) {
  const out = [];
  for (const e of entries) {
    if (CHANGED_PLAN[e.room]) [e.x, e.y] = CHANGED_PLAN[e.room];
    out.push(e);
    for (const [room, x, y] of ADDED_ENTRIES[e.room] ?? []) {
      const copy = new directory.Entry(e.etage, x, y, e.unknown, e.code, e.fields.map((f) => (f === e.room ? room : f)));
      copy.listed = e.listed ?? null;
      copy.raw = (e.raw || []).map((f) => (f === e.room ? room : f));
      out.push(copy);
    }
  }
  return out;
}

/** The Info-Lift directory, grouped by floor. */
export function exportTower(files, assets, log = () => {}) {
  const p = directory.find(files, assets);
  if (!p) {
    log('  no data/yellow.dat; re-run `make extract` for the directory');
    return [null, new Counter({ missing_directory: 1 })];
  }
  const entries = addedEntries(directory.load(files, p));
  const report = new Counter({ entries: entries.length });
  const floors = {};
  // Every record in file order, for the lift's directory and Telefonbuch, with what each list asks of it.
  const book = [];
  for (const e of entries) {
    const raw = e.raw || [];
    const f = (k) => (raw.length > k ? raw[k] : '');
    const entry = { etage: e.etage, name: e.name, code: e.code, plan: { x: e.x, y: e.y }, unknown: e.unknown, room: e.room,
      listed: f(1), lift: f(3), phone: f(4), call: f(5) || null };
    if (f(1) && f(1) !== '0') entry.listedParsed = script.parseCondition(f(1));
    book.push(entry);
  }
  for (const [etage, group] of [...directory.byFloor(entries)].sort((a, b) => a[0] - b[0])) {
    floors[etage] = group.map((e) => ({ ...e.toJson(), ...(e.listed ? { listed: e.listed, listedParsed: script.parseCondition(e.listed) } : {}) }));
    report.add('with a room', group.filter((e) => e.room).length);
    report.add('time-gated', group.filter((e) => e.condition).length);
  }
  // For the lift's videophone: each condition parsed, and the one entry with a code but no occupant that names
  // one -- `GeheimnummerMcClo`, McClone's secret number.
  const all = Object.keys(floors).sort((a, b) => a - b).flatMap((k) => floors[k]);
  const named = all.filter((e) => e.occupant);
  for (const entry of all) {
    if (entry.condition) entry.parsed = script.parseCondition(entry.condition);
    if (entry.code && !entry.occupant) {
      for (const other of named) {
        const surname = split(other.name).pop();
        if (surname.length >= 5 && entry.name.toLowerCase().includes(surname.slice(0, 5).toLowerCase())) {
          entry.occupant = other.occupant;
          entry.occupant_source = `name, after ${other.name}`;
          report.add('occupant from name');
          break;
        }
      }
    }
  }
  // What Max says when asked (`xmax`, 0EC8:5717): data\maxvb.dat, a line count and then condition / conversation
  // pairs, the first that holds played as `exec dialog !max <name>`.
  const maxvb = [];
  const vb = osPath.join(osPath.dirname(p), 'maxvb.dat');
  if (files.isFile(vb)) {
    const lines = decode(files.read(vb)).split('\r\n');
    const count = lines.length && /^\d+$/.test(strip(lines[0])) ? parseInt(strip(lines[0]), 10) : 0;
    const conds = lines.slice(1, 1 + count).filter((_, i) => i % 2 === 0), names = lines.slice(2, 2 + count).filter((_, i) => i % 2 === 0);
    for (let i = 0; i < Math.min(conds.length, names.length); i++) {
      maxvb.push({ condition: script.parseCondition(strip(conds[i])), dialogue: strip(names[i]).toLowerCase() });
    }
  }
  return [{ floors, book, max: maxvb, homes: directory.homes(entries),
    note: 'Plan x/y are pixels on the lift floor plan. The ' +
          'corridor layout and its staircases are drawn by the ' +
          'engine and are not in the data.' }, report];
}

/** Every statement in a room script whose op is in `want`, in order. */
function statements(room, want) {
  const out = [];
  const walk = (nodes) => {
    for (const node of nodes) {
      if (want.has(node.op)) out.push(node);
      walk(node.then || []);
      walk(node.else || []);
    }
  };
  walk(room.body || []);
  return out;
}

// (doors named by hand, over every rung: the dock's second door, E2 16/15 -- tools/exportgame.py RENAMED_DOORS)
export const RENAMED_DOORS = { '02161500': 'Dockstation' };
/** A human name for a door, and where it came from: by hand (RENAMED_DOORS), the lift directory, the room's own
 *  description, what it navigates to, the background it loads, else its file name. */
export function doorLabel(name, room, directoryNames, directoryCodes = null) {
  if (RENAMED_DOORS[name]) return [RENAMED_DOORS[name], 'renamed'];
  if (directoryNames.has(name)) return [directoryNames.get(name)[0], 'directory'];
  // A directory record without a room id, its code (etage*100 + gangx) this door's: Zsa Zsa Bolschewik's (4120), the
  // one with a door -- her room, 41200400, would else be "Eine Tür...", its first `pr`.
  const coords = room.coordinates;
  if (directoryCodes && coords && directoryCodes.has(coords.etage * 100 + coords.gangx)) return [directoryCodes.get(coords.etage * 100 + coords.gangx), 'directory code'];
  for (const node of statements(room, new Set(['pr']))) if (node.args?.length) return [node.args.join(' '), 'description'];
  for (const node of statements(room, new Set(['load', 'lo']))) {
    const args = (node.args || []).filter((a) => a.toLowerCase() !== 'welt');
    if (args.length && args[0].toLowerCase() !== 'gang') return [`Zur ${args[0]}`, 'navigation'];
  }
  for (const node of statements(room, new Set(['pic']))) {
    if (node.args?.length) {
      const stem = node.args[0].replace(/\\/g, '/').split('/').pop();
      const dot = stem.lastIndexOf('.');
      return [dot < 0 ? stem : stem.slice(0, dot), 'graphics'];
    }
  }
  return [name, 'filename'];
}

const WALKER_RE = /(?<![\p{L}\p{N}_])exec (dialog|welt)(?![\p{L}\p{N}_])/iu;
const pad2 = (n) => String(n).padStart(2, '0');

/** The corridor grid, with the door coordinates folded in. `rooms` (a Map) gains the floors' walker rooms. */
export function exportLevels(files, assets, rooms, tower, log = () => {}) {
  const p = osPath.join(assets, 'raw', 'DATA', 'levels.dat');
  if (!files.isFile(p)) {
    log('  no DATA/levels.dat; re-run `make extract` for the corridors');
    return [null, new Counter({ missing_levels: 1 })];
  }
  const floors = levels.load(files, p);
  const report = new Counter({ floors: floors.length });

  // The people walking each floor: the scripts in each floor's tail are what clicking someone in the corridor runs.
  // Exported as rooms of their own, met anywhere on their floor; scripts that run neither a conversation nor a
  // walker are left out.
  const walkerRooms = new Map();
  for (const f of floors) {
    f.scripts.forEach((text, i) => {
      if (!WALKER_RE.test(text)) return;
      const name = `floor${pad2(f.etage)}-${pad2(i)}`;
      const scr = new script.Script(name, `if hot1\n${text.replace(/\^/g, '\n')}\nen`);
      const room = scr.toJson();
      Object.assign(room, { floor: f.etage, walker: true, source: text });
      rooms.set(name, room);
      const key = `${f.etage}\0${text}`;
      if (!walkerRooms.has(key)) walkerRooms.set(key, name);
      report.add('floor walkers');
    });
  }
  // And who walks where: the room each one's click and bump run, and the condition it sets off under.
  const walkerLists = new Map();
  for (const f of floors) {
    const outList = [];
    for (const w of f.walkers) {
      let cond = null;
      if (w.cond) cond = new script.Script(`floor${pad2(f.etage)}-cond`, w.cond.replace(/\^/g, '\n')).toJson().body ?? null;
      outList.push({ path: w.path, speed: w.speed, swap: w.swap, person: w.person,
        click: w.click ? walkerRooms.get(`${f.etage}\0${w.click}`) ?? null : null,
        bump: w.bump ? walkerRooms.get(`${f.etage}\0${w.bump}`) ?? null : null,
        cond, condSource: w.cond });
      report.add('walkers');
    }
    walkerLists.set(f.etage, outList);
  }

  // Doors come from the room scripts' own names (the only place the facing is recorded); names from the lift
  // directory where it has one, with the fallbacks in doorLabel.
  const directoryNames = new Map(), directoryCodes = new Map();
  for (const group of Object.values((tower || {}).floors || {})) {
    for (const entry of group) {
      if (entry.room) {
        if (!directoryNames.has(entry.room)) directoryNames.set(entry.room, []);
        directoryNames.get(entry.room).push(entry.name);
      } else if (entry.code && !directoryCodes.has(entry.code)) directoryCodes.set(entry.code, entry.name);
    }
  }
  const doors = new Map();
  const doorsAt = (key) => { if (!doors.has(key)) doors.set(key, []); return doors.get(key); };
  for (const [name, room] of [...rooms].sort((a, b) => cmp(a[0], b[0]))) {
    const coords = room.coordinates;
    if (!coords) continue;
    const [label, source] = doorLabel(name, room, directoryNames, directoryCodes);
    const key = `${coords.etage}/${coords.gangx}/${coords.gangy}`;
    doorsAt(key).push({ gangd: coords.gangd, room: name, label, label_source: source });
    report.add(`label from ${source}`);
  }

  // A door whose cell carries a `corri01.dsc` record runs the record's script, not the room its coordinates name.
  const dscPath = osPath.join(assets, 'raw', 'ROCKDATA', 'grafix', 'corri01.dsc');
  const records = files.isFile(dscPath) ? corridor.records(files.read(dscPath)) : [];
  const byEtage = new Map(floors.map((f) => [f.etage, f]));
  // gangd: the side of the standing cell the door is on.
  const step = new Map([[0, [0, 1]], [1, [0, -1]], [2, [-1, 0]], [3, [1, 0]]]);
  const side = [...step].map(([k, v]) => [v, k]);
  const taken = new Set();
  const target = (n) => (n !== null && n !== undefined && n < records.length ? corridor.loads(records[n].script) : null);
  for (const [key, entries] of doors) {
    const [etage, gx, gy] = key.split('/').map(Number);
    for (const entry of entries) {
      const [dx, dy] = step.get(entry.gangd) || [0, 0];
      taken.add(`${etage}/${gx + dx}/${gy + dy}`);
      const floor = byEtage.get(etage);
      const n = floor ? corridor.recordAt(floor.cells, levels.WIDTH, gx + dx, gy + dy) : null;
      const via = target(n);
      if (via) {
        Object.assign(entry, { record: n, via });
        report.add('door through a record');
      }
    }
  }
  // Doors with a record and no room file at all (the Schaltraum on E3).
  for (const floor of floors) {
    for (let i = 0; i < levels.WIDTH * corridor.LAYER; i++) {
      if (floor.cells[i] !== levels.DOOR) continue;
      const x = (i % levels.WIDTH) + 1, y = Math.floor(i / levels.WIDTH);
      if (taken.has(`${floor.etage}/${x}/${y}`)) continue;
      const n = corridor.recordAt(floor.cells, levels.WIDTH, x, y);
      const via = target(n);
      if (!via) continue;
      for (const [[dx, dy], d] of side) {
        const sx = x - dx, sy = y - dy;
        if (sy >= 0 && sy < corridor.LAYER && sx >= 1 && sx <= levels.WIDTH && floor.cells[sy * levels.WIDTH + sx - 1] === levels.CORRIDOR) {
          const label = /pr ([^^]+)/.exec(records[n].script);
          doorsAt(`${floor.etage}/${sx}/${sy}`).push({ gangd: d, room: null, record: n, via, label: label ? label[1] : via, label_source: 'corri01.dsc' });
          report.add('door only a record');
          break;
        }
      }
    }
  }

  const out = { width: levels.WIDTH, height: levels.HEIGHT,
    used_rows: [levels.USED_ROWS.start, levels.USED_ROWS.stop - 1],
    sectors: levels.SECTORS,
    values: { corridor: levels.CORRIDOR, open: levels.OPEN, padding: levels.SOLID,
      stairs: [levels.STAIRS.start, levels.STAIRS.stop - 1], door: levels.DOOR },
    doors: Object.fromEntries([...doors].sort((a, b) => cmp(a[0], b[0]))),
    floors: floors.map((f) => ({ ...f.toJson(), walkers: walkerLists.get(f.etage) || [] })),
    note: 'runs are (count, value) pairs expanding to 4000 cells; ' +
          'index with col = gangx - 1, row = gangy' };
  for (const f of floors) {
    report.add('cells', f.cells.length);
    report.add('scripts', f.scripts.length);
    let walkable = 0;
    for (let y = levels.USED_ROWS.start; y < levels.USED_ROWS.stop; y++) for (let x = 1; x <= levels.WIDTH; x++) if (f.walkable(x, y)) walkable++;
    report.add('walkable', walkable);
  }
  report.set('doors', [...doors.values()].reduce((s, v) => s + v.length, 0));
  return [out, report];
}

const VAR_WORD = /[A-Za-z_$][\p{L}\p{N}_$]*/gu;

/** Every variable, with the sites that read and write it: a Map, sorted. */
export function collectVariables(dialogues, rooms) {
  const vars = new Map();
  const v = (name) => { let e = vars.get(name); if (!e) { e = { reads: [], writes: [], rules: [] }; vars.set(name, e); } return e; };

  const walk = (nodes, room) => {
    for (const n of nodes) {
      if (n.op === 'if') {
        for (const group of n.condition.groups) {
          for (const entry of group) {
            const term = entry.term;
            const name = term.left || term.name;
            if (name) v(name).reads.push({ room, line: n.line });
            const right = term.right;
            if (typeof right === 'string') v(right.toLowerCase()).reads.push({ room, line: n.line });
          }
        }
        walk(n.then || [], room);
        walk(n.else || [], room);
      } else if (n.kind === 'assign' && n.variable) {
        v(n.variable).writes.push({ room, line: n.line, action: n.action, value: own(n, 'value') ? n.value : null });
      }
    }
  };

  for (const [name, room] of rooms) walk(room.body, name);
  for (const [name, dlg] of dialogues) {
    for (const rule of dlg.rules) {
      const tgt = rule.variable;
      if (tgt) v(tgt).rules.push({ dialogue: name, ...rule });
      else if (rule.kind === 'gate') {
        for (const word of (rule.condition ?? '').match(VAR_WORD) || []) {
          const low = word.toLowerCase();
          if (low !== 'and' && low !== 'or' && low !== 'not') v(low).rules.push({ dialogue: name, ...rule });
        }
      }
    }
  }
  return new Map([...vars].sort((a, b) => cmp(a[0], b[0])));
}

export function buildIndex(dialogues, rooms, variables) {
  const chars = new Map();
  for (const name of dialogues.keys()) {
    const s = name.indexOf('/'), who = s < 0 ? name : name.slice(0, s), what = s < 0 ? '' : name.slice(s + 1);
    if (!chars.has(who)) chars.set(who, []);
    chars.get(who).push(what);
  }
  const byCoord = [];
  for (const [name, room] of rooms) if (room.coordinates) byCoord.push([name, room.coordinates]);
  return {
    characters: Object.fromEntries([...chars].sort((a, b) => cmp(a[0], b[0])).map(([k, l]) => [k, [...l].sort(cmp)])),
    rooms_by_coordinate: Object.fromEntries(byCoord.sort((a, b) => cmp(a[0], b[0]))),
    variables: [...variables.keys()].sort(cmp),
    counts: { dialogues: dialogues.size, rooms: rooms.size, variables: variables.size },
    undecoded: UNDECODED,
  };
}

/** json.dump(obj, ensure_ascii=False) + '\n' (a Map as an object). Not the Python's indent=1 and sort_keys: the
 *  layout is only cosmetic, and on a headset sorting every object of rooms.json costs seconds, the indent half the
 *  size again. Returns the size in bytes. */
export function write(files, p, obj) {
  const text = `${JSON.stringify(obj instanceof Map ? Object.fromEntries(obj) : obj)}\n`;
  files.write(p, text);
  return files.size(p);
}

/** main: game/*.json from raw/ (an assets tree as `files`, at its root). */
export async function exportGame(out, ctx, { verify = false } = {}) {
  const log = ctx.log || (() => {});
  const assets = '';
  const root = osPath.join(assets, 'raw', 'ROCKDATA');
  if (!out.isDir(root)) { log(`No extracted data at ${root}. Run \`make extract\` first.`); return 1; }
  const outdir = osPath.join(assets, 'game');
  const progress = ctx.progress || (() => {});

  const replacements = await loadReplacements(ctx.repo);
  const [dialogues, drep] = exportDialogues(out, root, verify, replacements, log);
  progress(0.3);
  const replaced = new Set();
  for (const [k, v] of dialogues) for (const n of v.nodes) if (n.replaced) replaced.add(`${k} #${n.id}`);
  for (const where of Object.keys(replacements).filter((w) => !replaced.has(w)).sort(cmp)) log(`  decision for ${where} matched no node`);
  const [rooms, rrep] = exportRooms(out, root, verify);
  progress(0.55);
  const [saves, srep] = exportSaves(out, assets, verify, log);
  const [tower, trep] = exportTower(out, assets, log);
  const [lvl, lrep] = exportLevels(out, assets, rooms, tower, log);
  progress(0.7);
  // The picture half (exportscenes.js): export_scenes, export_mega, export_erlebnis, export_credits, the packs -- each
  // `(files, ctx, assets, ...)` as below; `rooms` a Map (name -> room), as the Python's dict.
  const scenes = await import('./exportscenes.js');
  let pics = null, prep = new Counter();
  {
    [pics, prep] = await scenes.exportScenes(out, ctx, assets, rooms);
    if (pics != null) {
      let mrep;
      [pics.mega, mrep] = await scenes.exportMega(out, ctx, assets, rooms);
      pics.erlebnis = await scenes.exportErlebnis(out, ctx, assets);
      await scenes.exportCredits(out, ctx, assets);   // (scenes/credits.png: the intro's credits, vr/main.js)
      prep.update(mrep || []);
    }
  }
  const variables = collectVariables(dialogues, rooms);
  const index = buildIndex(dialogues, rooms, variables);
  progress(0.85);

  const products = [['dialogues', dialogues], ['rooms', rooms], ['variables', variables], ['index', index]];
  if (saves != null) products.push(['saves', saves]);
  if (tower != null) products.push(['tower', tower]);
  if (lvl != null) products.push(['levels', lvl]);
  if (pics != null) products.push(['scenes', pics]);
  for (const [name, obj] of products) {
    const size = write(out, osPath.join(outdir, `${name}.json`), obj);
    log(`  ${`${name}.json`.padEnd(16)} ${String(Math.round(size / 1024)).padStart(8)} KiB`);
  }
  {
    // (the room pictures in one file, for the VR page's first load: tools/packrooms.py)
    const packed = pics != null ? await scenes.packRooms(out, ctx, outdir) : null;
    // (and the dreams', visions', terminal's pixels in one binary file: tools/packmega.py)
    const mpacked = await scenes.packMega(out, ctx, outdir);
    if (mpacked) log(`  mega.pack        ${String(Math.round(mpacked[1] / 1024)).padStart(8)} KiB, ${mpacked[0]} files`);
    // (and the first load's other pictures in one file: tools/packimages.py -- after rooms.pack, whose it leaves out)
    const ipacked = packed ? await scenes.packImages(out, ctx, outdir) : null;
    if (packed) log(`  rooms.pack       ${String(Math.round(packed[1] / 1024)).padStart(8)} KiB, ${packed[0]} pictures`);
    if (ipacked) log(`  images.pack      ${String(Math.round(ipacked[1] / 1024)).padStart(8)} KiB, ${ipacked[0]} pictures`);
  }

  for (const [label, rep] of [['dialogues', drep], ['rooms', rrep], ['saves', srep], ['tower', trep], ['levels', lrep], ['scenes', prep]]) {
    log(`${label}: ${[...rep].sort((a, b) => cmp(a[0], b[0])).map(([k, v]) => `${k} ${v}`).join(', ')}`);
  }
  const failed = drep.get('ROUND-TRIP FAILED') + rrep.get('LINES LOST') + srep.get('ROUND-TRIP FAILED');
  if (failed) log(`${failed} files did not verify`);
  progress(1);
  return failed ? 1 : 0;
}
