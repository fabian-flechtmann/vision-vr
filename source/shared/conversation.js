// A conversation as ROCK.EXE runs it: unit 0D4D, the loop at 0CE2.
//
// The `.cm` graph is read the way the runner reads it (see `successors` in
// tools/vision/dialogue.py): node i's five successor slots are the previous
// record's four option words and its own word 0, the header's menu for node
// 0, and the jump word is never read. One turn:
//
//   - The speaker's line is the current node. With text (length > 0) it is
//     shown and its `.vb` effect applies; text `^label` shows the label's
//     node instead, and the conversation stands there (the effect is the
//     pointer's). No text, or an empty one: nothing is shown.
//   - The player's options are its successors: one with no text entry at
//     all always, one with an entry only while its gate is open and while
//     fewer than three are taken. None: the conversation is over.
//   - An option `^label` is shown as, and becomes, the label's node (its
//     own gate decided; the target's effect applies). All of them without
//     text: the first is taken on a click. One starting with `@` is typed.
//   - The reply is the chosen line's first successor with an open gate, or
//     the last one with no text entry. None: the conversation is over.
//
// Gates are worked out once, when the file is loaded (158B): slot 0 open,
// a slot without a `v` rule closed -- gate 99 never opens -- and saying a
// line with effect slot s sets its `r` variable to 1 (0 with `not`) and
// gate s to the same, whether or not there is an `r` rule; an `a` rule adds
// its amount. A label is found depth first from node 0 (1279). `^file:label`
// goes on in another file with its rules, `^file=label` keeps these.

import { evaluateCondition } from './engine.js';
import { hintVariable } from './maxhints.js';
import { parseCondition } from '../unpack/vision/script.js';
import { JOB_FIXES } from './jobs.js';

/**
 * Fixes to the shipped conversations (README, "Changed from the original"): per file, nodes whose successors are
 * replaced -- the original's data loops there forever, the way ROCK.EXE reads it -- or, `{ to }`, whose reply is
 * another file's node (a talk cut short).
 *
 * - `random/39` (the corridor's "Agros" talk): its two last answers -- #25 and #28, Sehnit Illustroglu's -- point
 *   at each other's question, one option each, round and round; its author's exit (#31 `^hauab`) sits in a word the
 *   runner never reads. After #28 the player's goodbye is offered too, #13 `^weg` ("Dann will ich Dich nicht weiter
 *   stören."), as `random/21`, the talk it was copied from, ends.
 * - `mcclone/4orgel` (McClone at his organ): "Einen Funken Wahrheit?" (#62) is answered by #63 `^visi`, which says
 *   the player's own question "Wie ist so eine Vision?" (#44) -- from there each speaks the other's lines, one option
 *   each, for ever. McClone now answers it with his own reply to that question, #45 ("Na ja, wie gesagt, wie ein
 *   Traum..."): the roles stay, and the talk goes on to its end (#55 -> `^dann`).
 * - `random/00` (a corridor walker's talk): "Na klar, da ist schon was los." (#76) has no reply -- its successors are
 *   the empty record #75's, so the talk ends on it, where its two sister answers go on. It is answered as in
 *   `random/08`, the fuller talk this one is cut from, where the same line follows the same question: by its #96 "Und
 *   warst Du auch schon im Waldland? Oder im Pilzland?" -- that file entered there, its rules (`to`: [file, node]).
 * - `erika/volonint` (Erika at the Info-Times, Stufe 5): after "Man lernt schließlich nur durch Praxis..." her "Sehr
 *   richtig!" (#115) has one answer, #116 `^comp`, which says her own question "Moment mal, haben Sie schon einmal am
 *   Computer gearbeitet?" (#22) -- from there each speaks the other's lines (the user's). Now after "Sehr richtig!" a
 *   silent answer of ours (+0, a click), then #116: she asks it herself, and the player's answers are the player's.
 * - `scotty/ubootint` (Scotty's U-Drohne job): after "Richtig so, moin Jung, ein tiefer Zug Seeluft..." (#36) his own
 *   "Aber Du bist ja eigentlich wegen eines Jobs gekommen also..." (#37) is the player's answer, and from there each
 *   speaks the other's lines (the user's). Now a click (+0), then #37 as his: he says it, as by his other way there.
 * - `max/kohle` (Max on money): after "In der Jobvermittlung!" -- "Exakt!" (#6) a click and #8 `^and`, which has Max
 *   say the player's "Es gibt auch andere Methoden..." (#9) and the player his "Das ist Dein Problem." (#10). Now #9
 *   is the player's answer to "Exakt!", as on the other way (the user's).
 */
// (`tom3` set 0 by a talk's first line, slot 120 -- below)
const TOM3_CLEAR = { kind: 'set', slot: 120, variable: 'tom3', value: 0, source: 'r120 tom3 0' };
export const FIXES = {
  'random/39': { 28: [29, 13, null, null, null] },
  'mcclone/4orgel': { 62: [45, null, null, null, null] },
  'random/00': { 76: { to: ['random/08', 96] } },
  'erika/volonint': { 115: ['+0', null, null, null, null], add: [{ text: '', succ: [116, null, null, null, null] }] },
  // (talks whose script reads `tom3` after them -- `if tom3=1` / `j out`, the job turned down -- but sets it 0 only
  // sometimes before them, as 14 of the original's scripts do: their first line sets it 0 (slot 120, ours), so a 1 left
  // by another room's script does not skip what follows -- Sensible's decoding at Stufe 5 (36380600, after its `set
  // robot 6`: the story on without it), Alma Atta's third offer (29200703, from `anf`: with `se putz 2`), Scotty's U-boat
  // (05010502: his "no" still sets it 1); Erika's interview the same, below -- the user's)
  'scotty/ubootint': { 0: { effect: 120 }, 36: ['+0', null, null, null, null], add: [{ text: '', succ: [37, null, null, null, null] }], rules: [TOM3_CLEAR] },
  'sensible/sensiint': { 0: { effect: 120 }, rules: [TOM3_CLEAR] },
  'putze/putz3int': { 4: { effect: 120 }, rules: [TOM3_CLEAR] },
  'max/kohle': { 6: [9, null, null, null, null] },
  // (Erika's interview in her Redaktion, `erika/klatint`: no rules -- failed ("Rohrkrepierer", #18) or turned down ("Na
  // dann, tschüß", #24), her script's `if tom3=1 j out` never true, the puzzle started all the same; and `tom3` not set
  // before it, as the Info-Times' is. Now her greeting (#0) sets it 0, those two 1 (#18 by its jump, #12 `^rohr`: a jump's
  // effect the jump's): no puzzle, the interview again next
  // time -- `beruf21` unchanged, Klatschreporter still open (the user's))
  // (and come back for her second puzzle, from her table's explanation -- `klatint:tisch`, tools/exportgame.py
  // CHANGED_LINES: its first line (#42) resets `tom3` as her greeting does, the user's)
  'erika/klatint': { 0: { effect: 120 }, 12: { effect: 1 }, 42: { effect: 120 }, rules: [TOM3_CLEAR,
    { kind: 'set', slot: 1, variable: 'tom3', value: 1, source: 'r1 tom3' }, { kind: 'set', slot: 2, variable: 'tom3', value: 1, source: 'r2 tom3' }] },
  // (Max on the lift's first button, `max/intro`: of his three topics one, "MAX Intern" (#104), never open (gate 99) --
  // two, neither a way out (a misclick: hunting for the exit through a large tree); a third, ours, "Wo muss ich
  // hin?": his hint by the story's progress, `@maxtipp$` (shared/maxhints.js), and over -- only once you are stuck, 72
  // game hours without the story moving on (`maxhilfe` 1), the user's, 2026-12-21; and "Nichts, danke." always, after it
  // -- a fourth answer then, no longer in its place: the user's, 2026-12-31; a hint to
  // sleep (`maxschlaf`) followed, after your "...", by a second screen: where you find your flat -- the user's,
  // docs/max-hints.md)
  // (Zeng's tip at Stufe 3, `zeng/pyratip1`: his line naming Argenta Silberblick (#48) sets `puzzle` 1 -- else unused at
  // Stufe 3, Loretta's promotion sets it 0 -- so Max's hint knows you heard it: Silberblick, not Zeng again (shared/maxhints.js)
  // -- the user's; the original records nothing, Silberblick takes you either way. Reached by "Kannst Du mir noch mehr
  // über die Funktion" too, by `^mclon` (#34): a jump's effect is the pointer's, so there as well)
  // (Max's confession at Stufe 4, `max/mcort` -- he listened to your call with McClone, Ebene 6, the stairs from E7 yellow:
  // xmax plays it while `scotfrag#7`, and only the lift's way in sets `scotfrag 7` after it -- his button's xmax not, so
  // after McClone's call, still in the lift, his button played it and the next way in again. His line owning up (#4,
  // on every path) sets it now: heard once -- the user's)
  // (Max testing your equipment at the Pier, `max/introkey`: after "Gibt es noch mehr solche Gags?" the original's
  // keys -- 'S' to save, 'L' to load, 'M', 'E', ALT-X, F1, 'N' -- none of them ours. Now the menu: Escape, saving any
  // time, mid-talk too -- then the Notizbuch, his #13's line ('N' works now: shared/notebook.js), "Noch was?" (#14 said
  // anew), the menu's options and in (ours, the talk over after it) -- the user's, 2026-12-21)
  'max/introkey': {
    4: { text: 'Jede Menge, aber die Uhr ist schon am wichtigsten. Mit Escape kommst Du ins Menü, dort kannst Du jederzeit speichern. ' },
    5: { text: 'Auch mitten im Gespräch? ' },
    6: { text: 'Na klaro. Und mit "N" kannst Du Dein persönliches Notizbuch aufrufen. Wenn Dir etwas wichtig vorkommt, z.B. in Dialogen, solltest Du es einfach dort nieder-schreiben. Papier ist out... ', succ: [14, null, null, null, null] },
    14: { text: 'Noch was? ', succ: ['+0', null, null, null, null] },
    add: [{ text: 'Im Menü gibt es auch noch ein paar Optionen. Aber jetzt kannst Du endlich reinkommen... ' }],
  },
  'max/mcort': { 4: { effect: 125 }, rules: [{ kind: 'set', slot: 125, variable: 'scotfrag', value: 7, source: 'r125 scotfrag 7' }] },
  // (Rita's courier times -- the user's lines, data/content-changes.json for the ones changed: after her first job's
  // terms (#6) the real ones, a line of hers (+1, after a silent +0); back from a job, her reply by the pay -- in time
  // (`tom4` 250) the line as changed, #23 and #13, too slow (80) ours, +2 and +3 -- and back from the third the round's
  // end, #13 on, the original's never played (gate 99): now after a silent +4 from her greeting, while `kurier` is 10.
  // After her reply on a job, besides asking for the next, "Ich mach erstmal Pause" (+5, her +6): the next job kept for
  // later -- the user's. And a fourth job after the third (+7, label 3 -- Filo Fax's order for Ebene 43's album to Cool Records,
  // ours, the user's), her round's end after it, `kurier` 13 -- the job's own counter, not the story's `puzzle`: shared/ownvars.js)
  // Their times: shared/courier.js)
  'rita/kurirjob': { 0: [1, '+4', 22, null, null], 6: [ '+0', null, null, null, null], 22: [23, '+2', null, null, null], 23: { gate: 121, succ: [24, '+5', null, null, null] }, 13: { gate: 121 },
    24: [25, 26, 27, '+7', null],   // (back from the third: the fourth job's offer, +7 -- ours)
    add: [{ text: '', succ: ['+1', null, null, null, null] }, { text: 'Spaß beiseite. Wenn Du in @ritaziel$ Stunden wieder hier bist, gibt es 250 Rocks. Also schnell los... arriba, arriba... ' },
      { gate: 122, text: 'Danke, aber ich kann Dir nur 80 Rockers zahlen. Du hast @ritazeit$ statt @ritasoll$ gebraucht. ', succ: [24, '+5', null, null, null] },
      { gate: 122, text: 'Also, da hast Du Dir ja nochmal 80 Rocks verdient. @ritazeit$ statt @ritasoll$, aber immerhin. War jetzt kein schlechter Job, oder? ', succ: [14, null, null, null, null] },
      { gate: 123, text: '', succ: [13, '+3', null, null, null] },
      { text: 'Ich mach erstmal Pause. ', effect: 124, succ: ['+6', null, null, null, null] }, { text: 'Klar, ruh Dich aus. Der nächste Auftrag wartet hier auf Dich. ' },
      { gate: 125, label: '3', text: 'Einen Auftrag hab ich noch: Filo Fax in Appartment I, hier auf der 19, hat eine dringende Bestellung für Cool Records. ', succ: ['+8', null, null, null, null] },
      { text: 'Bin schon unterwegs... ', succ: [9, null, null, null, null] }],
    rules: [['tom4>100', 121], ['tom4<100', 122], ['kurier=13', 123], ['kurier=10', 125]].map(([c, slot]) => ({ kind: 'gate', slot, source: `v${slot} ${c}`,
      parsed: { groups: [[{ op: null, term: { kind: 'compare', left: c.match(/^\w+/)[0], op: c.match(/[<>=]/)[0], right: Number(c.match(/\d+$/)[0]) } }]], source: c } }))
      .concat([{ kind: 'set', slot: 124, variable: 'tom3', value: 1, source: 'r124 tom3 1' }]) },   // ("Ich mach erstmal Pause" (+5): the next job kept for later, as her "too late" -- tools/exportgame.py RITA_LATE)
  // (Rita's reminder while a job is under way, `machjob`: the fourth's too, ours -- `kurier` 11, 12)
  'rita/machjob': { 1: [2, 3, 4, '+0', null], add: [{ gate: 4, text: 'Du weißt doch: von Filo Fax in Appartment I zu Cool Records, beide hier auf der 19! ' }],
    rules: [{ kind: 'gate', slot: 4, source: 'v4 kurier=11 or kurier=12', parsed: { groups: [[{ op: null, term: { kind: 'compare', left: 'kurier', op: '=', right: 11 } }, { op: 'or', term: { kind: 'compare', left: 'kurier', op: '=', right: 12 } }]], source: 'kurier=11 or kurier=12' } }] },
  'zeng/pyratip1': { 34: { effect: 125 }, 48: { effect: 125 }, rules: [{ kind: 'set', slot: 125, variable: 'puzzle', value: 1, source: 'r125 puzzle 1' }] },
  'max/intro': { 0: [1, 104, 108, '+0', '+4'],
    add: [{ gate: 123, text: 'Wo muss ich hin? ', succ: ['+1', null, null, null, null] }, { text: 'Mal sehen... @maxtipp$ ', succ: ['+2', null, null, null, null] },
      { gate: 122, text: '... ', succ: ['+3', null, null, null, null] },
      { text: 'Wo Du wohnst findest Du wenn Du erst den Knopf mit dem Tower und dann den Knopf mit dem Haus drückst. ' },
      { text: 'Nichts, danke. ', always: true }],   // (always: a fourth past the original's three, when the hint is offered)
    rules: [['maxschlaf', 1, 122], ['maxhilfe', 1, 123]].map(([left, right, slot]) => ({ kind: 'gate', slot, source: `v${slot} ${left}=${right}`,
      parsed: { groups: [[{ op: null, term: { kind: 'compare', left, op: '=', right } }]], source: `${left}=${right}` } })) },
  // (the bed, `bett/bett`: once you said yes ("Aber natürlich, Bett!" -- its effect `tom4` 1, the bed's script's `if
  // tom4=1`, sleep), only the hours -- no way back. Ours after them, "Ich bin doch nicht müde.": `tom4` 0 again, no
  // reply, over -- awake; offered at every hour, past the original's three -- the user's)
  // (the lengths by the clock, the original's gates: 3 h from 6 to 22 (v5), 8 and 12 h from 21 to 5 (v6; 12 h its own
  // slot, 7, the same) -- from 21 to 22 all three, as shipped; with "Schlafen: Locker" too: there the bed's script only
  // keeps you from waking more tired, tools/exportgame.py BED_FLOOR -- the user's)
  'bett/bett': { 4: [5, 7, null, 9, '+0'], 9: { gate: 7 }, add: [{ text: 'Ich bin doch nicht müde. ', effect: 124, always: true }],
    rules: [{ kind: 'set', slot: 124, variable: 'tom4', value: 0, source: 'r124 tom4 0' },
      ...[[5, 'st<23 and st>5'], [6, 'st>20^st<6'], [7, 'st>20^st<6']].map(([slot, c]) => ({ kind: 'gate', slot, parsed: parseCondition(c), source: `v${slot} ${c}` }))] },
  // (Mr. Med after a round, `mrmed/arztext`: "Willst Du jetzt sofort weiter...?" while `beruf20` < 4 -- but his room's script
  // adds the round only after this talk (31801003: `add beruf20 1` past `exec dialog`), so after the fourth he offered a
  // fifth, level 4, which BERUFE.EXE has no ARZT4.DAT for: nothing played, 200 Rocks and the time. One less: after the
  // fourth "Jetzt hast Du aber lange genug denselben Job gemacht." -- the user's)
  'mrmed/arztext': { rules: [[2, 'beruf20<3 and st<22 and st>5'], [3, 'beruf20<3 and st>21^beruf20<3 and st<5'], [4, 'beruf20>2']]
    .map(([slot, c]) => ({ kind: 'gate', slot, parsed: parseCondition(c), source: `v${slot} ${c}` })) },
  // (Zsazsa's museum tour (museum.par): after each machine but the last your fourth answer -- "Null Bock auf so etwas,
  // Tschö...", "Ich verzieh' mich jetzt!" -- sets `tom5`, and the script leaves the tour there (`if tom5=1` / `j out`),
  // the machines after it unseen. Not offered: the tour is seen to its end -- the user's)
  // (Zsazsa's welcome, `zsazsa/museuint`: to "Hat Ihnen denn niemand erklärt, worum es hier geht?" your "Nicht die
  // Bohne!" gets her "Nein, wie vulgär..." -- and nothing after it: the talk over, the tour on unexplained (its record's
  // jump word, never read, back to the question). On to the explanation, as the other answer goes -- her "Also, hier im
  // Museum..." (#10) by the silent line before it (#9) -- the user's)
  'zsazsa/museuint': { 6: [9, null, null, null, null],
    // (and after the last machine -- the tour as shipped ends on Grete's verdict, Zsazsa not seen again: ours, its label
    // `ende`, started there (tools/exportgame.py ADDED_AFTER) -- her praise by the pay, `tom1`: all six right, 300, or
    // not -- the user's; no à, no ç: the game's font has only its texts' letters, umlauts, ß and é)
    add: [
      { label: 'ende', text: 'Voila, die Besucher sind gegangen. Na, mon cher, wie war Ihr erster Rundgang? ', succ: ['+1', null, null, null, null] },
      { text: 'Anstrengend! Und, wie habe ich mich geschlagen? ', succ: ['+2', '+3', null, null, null] },
      { gate: 120, text: 'Magnifique! Alle sechs Maschinen richtig erklärt -- Sie sind ein geborener Museumsführer! ', succ: ['+4', null, null, null, null] },
      { text: 'Nun ja, nicht jede Maschine hat sich gedreht, wie sie sollte. Aber für den ersten Tag... pas mal! ', succ: ['+4', null, null, null, null] },
      { text: 'Und was ist mit meinem Lohn? ', succ: ['+6', '+5', null, null, null] },
      { text: 'Den haben Sie sich verdient: @tom1  Rocks. Au revoir, und kommen Sie bald wieder! ' },   // (`@tom1 ` the pay, as Scotty's `@tom2 `)
      { gate: 121, text: 'Diesmal leider keinen einzigen Rock, mon cher. Aber Übung macht den Meister. Au revoir! ' },   // (none: `@tom1` 0 is not shown)
    ],
    rules: [{ kind: 'gate', slot: 120, source: 'v120 tom1=300', parsed: { groups: [[{ op: null, term: { kind: 'compare', left: 'tom1', op: '=', right: 300 } }]], source: 'tom1=300' } },
      { kind: 'gate', slot: 121, source: 'v121 tom1=0', parsed: { groups: [[{ op: null, term: { kind: 'compare', left: 'tom1', op: '=', right: 0 } }]], source: 'tom1=0' } }] },
  // (Grete at the last machine, the propeller (`grete/mec7`): her line on your joke run on, "...im Uhrzeigesinn
  // drehtNun, das da links oben..." -- her question broken off, then she answers it herself -- a "... " between; her
  // "Hab ich am Propeller erkannt..." (after your "Bingo") setting `tom4`, "Sag Du es mir!"'s: after the machine ran,
  // its verdict offered whatever you answered -- not now; and after her question about the motor a pause -- your
  // "..." and hers, the machine to look at behind the talk -- before the three answers. Its verdict after the right one
  // (`grete/aft7`), on your boast, "Hier riecht es plötzlich so komisch." -- "Eigenlob stinkt!", said plainly: it read
  // as the machine burning -- the user's)
  'grete/mec7': {
    4: { text: 'Wenn Du so gut Bescheid weißt, dann sag mir mal folgendes: Wenn der Propeller sich im Uhrzeigesinn dreht... Nun, das da links oben ist dann wohl das Antriebsrad. ' },
    8: { effect: null },
    10: ['+0', null, null, null, null],
    add: [{ text: '... ', succ: ['+1', null, null, null, null] }, { text: '... ', succ: [11, 14, 16, null, null] }],
  },
  'grete/aft7': { 2: { text: 'Eigenlob stinkt! ' } },
  // (Hansi at the hammer, `hansi/mec5`: to "Dann dreht sich das Antriebsrad wohl im Uhrzeigersinn, ...oder?" your "Das
  // ist nicht ganz korrekt..." set `tom2` -- the one the tour pays (`if tom2=1`) -- and your "Hey, super!" `tom3`; but
  // his verdict (`hansi/aft5`) has you wrong after the first ("Mein Fehler, wir sollten die Jobs tauschen") and right
  // after the second ("Das haben wir beide gewußt") -- clockwise right, paid for the wrong one. The two swapped -- "Hey,
  // super!" `tom2`, paid -- and his verdicts with them. And his "Und wie funktioniert das?" after your "Das ist ein
  // Hämmerwerk..." setting `tom4`, as Grete's above: not -- the user's)
  'hansi/mec5': { 7: { effect: null }, 10: { effect: 2 }, 13: { effect: 1 } },
  'hansi/aft0': { 0: [1, 3, 5, null, null] },
  'grete/aft1': { 0: [1, 3, 5, null, null] },
  'hansi/aft2': { 0: [1, 3, 5, null, null] },
  'grete/aft4': { 0: [1, 3, 5, null, null] },
  'hansi/aft5': { 0: [1, 6, 8, null, null], 1: { gate: 2 }, 6: { gate: 1 } },
  // (Scotty's sum after the Algenpresse: the right one always the middle answer -- now anywhere, the three sorted highest
  // first by the room's script (tools/exportgame.py SCOTTY_SUM: `tom3`, `tom5`, `tom1`; `tom2` the right one), each
  // answer on to his "Du kannst ja auch noch rechnen" if it is the right one -- with a bonus, `tom4` (a big brick's 5
  // Rocks), its mark `elo2` -- else to "Rechnen kannst Du also auch nicht"; the user's)
  'scotty/brikext': {
    5: [ '+0', 6, null, null, null ], 7: { text: 'Aber selbstverständlich @tom5 ! ', succ: ['+1', 18, null, null, null] }, 17: ['+2', 18, null, null, null],
    add: [120, 121, 122].map((gate) => ({ gate, effect: 123, succ: [9, null, null, null, null],
      text: 'Du kannst ja auch noch rech-nen. Solche Leute kann ich immer ge-brau-chen. Also @tom2  Rocks buche ich Dir auf Deine Karte... und @tom4  obendrauf, fürs Kopf-rechnen! ' })),
    rules: [['tom3', 120], ['tom5', 121], ['tom1', 122]].map(([v, slot]) => ({ kind: 'gate', slot, source: `v${slot} ${v}=tom2`,
      parsed: { groups: [[{ op: null, term: { kind: 'compare', left: v, op: '=', right: 'tom2' } }]], source: `${v}=tom2` } }))
      .concat([{ kind: 'set', slot: 123, variable: 'elo2', value: 1, source: 'r123 elo2' }]),
  },
  // (Tom's offer in the Schattenspielo, 27400303: its two refusals set `tom3` (`r1 tom3`), but the room's script starts
  // the job unless `tom5` is 1 (`set tom5 0` / `if tom5=1 j out`), so every ending started it -- never seen in the
  // original, whose job could not be reached at all (README.md). Now every ending but "Okidokie..." (#35, after "ich
  // versuch's einfach 'mal") sets `tom5`: the two refusals (#27, #36), and Tom walking off -- "Pfui Teufel... Mephisto"
  // (#16), "Weil ich da nicht drauf stehe" (#42), "Kinderschänder!!! Weiche von mir..." (#54), "Hilfe!... ein
  // Normaler...." (#76); the job not lost: offered again on the next click. And his hush money paid: "die Rocks
  // überweise ich sicherheitshalber trotzdem" (#22) gives the 100 Rocks it promises -- as shipped, words only -- once:
  // the talk comes again till the job is done, and a no after it paid every time (the user's). Our reply first, paying
  // and marking it (`tomgeld`, shared/ownvars.js) while it is 0; after, #22 without the Rocks in its words. The user's.)
  'tom/schatint': {
    ...Object.fromEntries([16, 27, 36, 42, 54, 76].map((n) => [n, { effect: 121 }])),
    21: ['+0', 22, null, null, null],
    22: { text: 'Alles klar. Du bist in Ordnung, @vorname$ . Aber was ich eigentlich sagen wollte... ' },
    add: [{ text: 'Alles klar, die Rocks überweise ich sicherheitshalber trotzdem. Du bist in Ordnung, @vorname$ . Aber was ich eigentlich sagen wollte... ',
      gate: 123, effect: 122, succ: [23, null, null, null, null] }],
    rules: [{ kind: 'set', slot: 121, variable: 'tom5', value: 1, source: 'r121 tom5' },
      { kind: 'award', slot: 122, variable: 'money', amount: 100, source: 'a122 money 100' },
      { kind: 'set', slot: 122, variable: 'tomgeld', value: 1, source: 'r122 tomgeld' },
      { kind: 'gate', slot: 123, source: 'v123 tomgeld=0', parsed: { groups: [[{ op: null, term: { kind: 'compare', left: 'tomgeld', op: '=', right: 0 } }]], source: 'tomgeld=0' } }],
  },
};
// (the jobs as rounds: their talks -- shared/jobs.js)
for (const [k, f] of Object.entries(JOB_FIXES)) {
  if (FIXES[k]) throw new Error(`conversation fixes: ${k} twice`);
  FIXES[k] = f;
}
const fixed = new WeakMap();
/** A file with its FIXES applied (a copy, once; the export's own untouched): `add` lines of our own after its last
 *  (`'+i'` in a successor list the i-th of them; each a player's line with no reply unless it says `succ`). */
function withFixes(key, d) {
  const f = FIXES[key];
  if (!f || !d) return d;
  if (!fixed.has(d)) {
    const base = d.nodes.length, at = (w) => (typeof w === 'string' && w.startsWith('+') ? base + Number(w.slice(1)) : w);
    // (a line's: its successors; or `{ to }` another file's line; or `{ text, succ }` its words and successors)
    const nodes = d.nodes.map((n) => { const x = f[n.id]; if (!x) return n; if (Array.isArray(x)) return { ...n, succ: x.map(at), fixed: true };
      if (x.to) return { ...n, to: x.to, fixed: true };
      const o = { ...n, ...(x.text !== undefined ? { text: x.text, len: x.text.length } : {}), ...(x.succ ? { succ: x.succ.map(at) } : {}), fixed: true };
      for (const k of ['effect', 'gate']) if (k in x) { if (x[k] === null) delete o[k]; else o[k] = x[k]; }   // (its effect or gate another -- null: none)
      if (x.label) o.label = x.label;   // (a label of ours on it: a line to start at -- Slowgan's question, shared/jobs.js)
      return o; });
    // (ours: a gate and an effect slot if they say -- `rules` of ours for them, after the file's)
    (f.add || []).forEach((x, i) => nodes.push({ id: base + i, entry: true, text: x.text, len: x.text.length, succ: (x.succ || [null, null, null, null, null]).map(at), ...(x.gate ? { gate: x.gate } : {}), ...(x.effect ? { effect: x.effect } : {}), ...(x.always ? { always: true } : {}), ...(x.label ? { label: x.label } : {}), fixed: true }));
    fixed.set(d, { ...d, nodes, ...(f.rules ? { rules: [...(d.rules || []), ...f.rules] } : {}) });
  }
  return fixed.get(d);
}

/** The five-character label a `^label` names (the runner compares five). */
export function label5(text) {
  return String(text || '').replace(/[\x00-\x1f]/g, '').trim().toLowerCase().slice(0, 5).trim();
}

/** The text a node shows: '' for none or an empty entry. */
export function textOf(d, i) {
  const n = d?.nodes?.[i];
  return n && n.entry && n.len !== 0 && typeof n.text === 'string' ? n.text : '';
}

/** `{ file, keep, label }` for a `^` line, file null for one in this file. */
export function pointerOf(d, i) {
  const t = textOf(d, i);
  if (!t.startsWith('^')) return null;
  const tag = t.slice(1).replace(/[\x00-\x1f]/g, '').trim();
  const m = /^(.*?)([:=])(.*)$/.exec(tag);
  if (m) return { file: m[1].trim().toLowerCase(), keep: m[2] === '=', label: label5(m[3]) };
  return { file: null, keep: true, label: label5(tag) };
}

/** 1279: the first node labelled `label`, depth first from node 0. */
export function findLabel(d, label) {
  const want = label5(label);
  const seen = new Set();
  const stack = [0];
  while (stack.length) {
    const i = stack.pop();
    if (i === null || i === undefined || seen.has(i) || !d.nodes[i]) continue;
    seen.add(i);
    if (label5(d.nodes[i].label) === want) return i;
    const succ = d.nodes[i].succ || [];
    for (let k = succ.length - 1; k >= 0; k -= 1) if (succ[k] !== null) stack.push(succ[k]);
  }
  // (a label of ours on a line of ours, reached from nothing but itself: FIXES `add`, `label`)
  const ours = d.nodes.findIndex((n) => n.fixed && n.label && label5(n.label) === want);
  return ours >= 0 ? ours : null;
}

export class Conversation {
  /**
   * `dialogues` the export's, `key` `who/name`, `state` the engine's;
   * `fileKey(name)` names the conversation a `^name:label` reaches, `log`
   * receives what happens (lines said, variables set, files entered).
   */
  constructor({ dialogues, key, state, fileKey, log = () => {} }) {
    this.dialogues = dialogues;
    this.state = state;
    this.fileKey = fileKey || ((name) => `${key.split('/')[0]}/${name}`);
    this.log = log;
    this.load(key, true);
    this.ended = false;
    this.options = [];
    this.npc = null;
  }

  load(key, rules) {
    this.key = key;
    this.d = withFixes(key, this.dialogues[key]);
    if (!rules) return;
    this.rulesKey = key;                   // (whose rules the gates are: snapshot)
    this.gates = new Uint8Array(128);
    this.gates[0] = 1;
    this.sets = {};
    this.awards = {};
    const scope = { handler: 'dialog', keys: new Set(), get: (v) => hintVariable(v, (n) => this.state.get(n)) ?? this.state.get(v) };   // (ours too: Max's `maxschlaf`, shared/maxhints.js)
    for (const r of this.d.rules || []) {
      if (r.kind === 'gate') this.gates[r.slot & 127] = evaluateCondition(r.parsed, scope) ? 1 : 0;
      else if (r.kind === 'set') this.sets[r.slot] = r;
      else if (r.kind === 'award') this.awards[r.slot] = r;
    }
  }

  open(i) {
    const n = this.d.nodes[i];
    return !n?.entry || Boolean(this.gates[(n.gate || 0) & 127]);
  }

  /** A line said: its effect slot (0D91 / 0F69). */
  effect(i) {
    const n = this.d.nodes[i];
    if (!n?.entry) return;
    const s = (n.effect || 0) & 127;
    const r = this.sets[s];
    const value = r ? r.value : 1;
    if (r?.variable) {
      const was = this.state.get(r.variable);
      this.state.set(r.variable, value);
      this.log({ kind: 'assign', variable: r.variable, from: was, to: value, source: r.source, key: this.key, node: i });
    }
    this.gates[s] = value;
    const a = this.awards[s];
    if (a?.variable && Number.isFinite(a.amount)) {
      const was = Number(this.state.get(a.variable)) || 0;
      this.state.set(a.variable, was + a.amount);
      this.log({ kind: 'assign', variable: a.variable, from: was, to: was + a.amount, source: a.source, key: this.key, node: i });
    }
  }

  /** Where a `^` line leads, entering another file if it says so: the node. */
  follow(i) {
    const p = pointerOf(this.d, i);
    if (!p) return i;
    if (p.file !== null) {
      const key = this.fileKey(p.file);
      if (!this.dialogues[key]) return i;
      this.load(key, !p.keep);
      this.log({ kind: 'dialogue-jump', to: `${key}:${p.label}` });
    }
    const j = findLabel(this.d, p.label);
    return j === null ? (p.file !== null ? 0 : i) : j;
  }

  /** What an option shows without going there: `{ key, node }`. */
  peek(i) {
    const p = pointerOf(this.d, i);
    if (!p) return { key: this.key, node: i };
    const key = p.file !== null ? this.fileKey(p.file) : this.key;
    const d = withFixes(key, this.dialogues[key]);
    if (!d) return { key: this.key, node: i };
    const j = findLabel(d, p.label);
    return { key, node: j === null ? (p.file !== null ? 0 : i) : j };
  }

  /** Where it stands, as plain data (a game saved mid-conversation): the file and the one whose rules it runs on, the
   *  gates, the line and the options shown, over or not. */
  snapshot() {
    return { key: this.key, rulesKey: this.rulesKey ?? this.key, gates: [...(this.gates || [])], cur: this.cur,
             npc: this.npc, options: this.options, ended: this.ended, why: this.why ?? null };
  }

  /** Back where a snapshot left it: the rules' file loaded (its sets and awards), the gates as they were, the file it
   *  had gone on to, the line and the options. */
  restore(s) {
    this.load(s.rulesKey || s.key, true);
    if (Array.isArray(s.gates) && s.gates.length) this.gates = Uint8Array.from(s.gates);
    if (s.key !== this.key) this.load(s.key, false);
    this.cur = s.cur; this.npc = s.npc ?? null; this.options = s.options ?? []; this.ended = Boolean(s.ended); this.why = s.why ?? undefined;
    return this;
  }

  /** Begin at node 0, or at a label (`exec dialog who name:label`). */
  start(label = null) {
    this.cur = 0;
    if (label) {
      const j = findLabel(this.d, label);
      if (j !== null) this.cur = j;
    }
    return this.turn();
  }

  turn() {
    const n = this.cur;
    this.npc = null;
    if (textOf(this.d, n)) {
      this.effect(n);
      const shown = this.follow(n);
      this.cur = shown;
      const text = textOf(this.d, shown);
      this.npc = { key: this.key, node: shown, text };
      this.log({ kind: 'said', npc: true, key: this.key, node: shown, text });
    }
    const opts = [];
    for (const w of this.d.nodes[this.cur]?.succ || []) {
      if (w === null || !this.d.nodes[w]) continue;
      if (!this.d.nodes[w].entry || this.d.nodes[w].always) opts.push(w);   // (ours `always`: past the three -- FIXES)
      else if (this.open(w) && opts.length < 3) opts.push(w);
    }
    this.options = opts.map((w) => {
      const at = this.peek(w);
      return { slot: w, ...at, text: textOf(withFixes(at.key, this.dialogues[at.key]), at.node) };
    });
    if (!opts.length) this.end('no options');
    return this;
  }

  /** All the options are without text: the first is taken on a click. */
  get silent() {
    return this.options.length > 0 && this.options.every((o) => !o.text);
  }

  /** The option asking for typed input, if any: its variable. */
  get asks() {
    const o = this.options.find((x) => x.text.trim().startsWith('@'));
    const m = o && /^@(\w+\$?)/.exec(o.text.trim());
    return m ? m[1] : null;
  }

  /** The player says option `slot` (a node id from `options`). */
  pick(slot) {
    if (this.ended) return this;
    this.npc = null;
    const o = this.options.find((x) => x.slot === slot) || this.options[0];
    if (!o) return this.end('no options');
    const p = this.follow(o.slot);
    if (this.d.nodes[p]?.entry) this.effect(p);
    const text = textOf(this.d, p);
    if (text) this.log({ kind: 'said', npc: false, key: this.key, node: p, text });
    const to = this.d.nodes[p]?.to;   // (FIXES: its reply another file's line -- that file entered, with its rules)
    if (to && this.dialogues[to[0]]) { this.load(to[0], true); this.log({ kind: 'dialogue-jump', to: `${to[0]}#${to[1]}` }); this.cur = to[1]; return this.turn(); }
    let reply = null;
    for (const w of this.d.nodes[p]?.succ || []) {
      if (w === null || !this.d.nodes[w]) continue;
      if (!this.d.nodes[w].entry) reply = w;
      else if (reply === null && this.open(w)) reply = w;
    }
    if (reply === null) return this.end('no reply');
    this.cur = reply;
    return this.turn();
  }

  end(why) {
    this.ended = true;
    this.options = [];
    this.why = why;
    return this;
  }
}
