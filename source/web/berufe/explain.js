// What a minigame's result means, in a line: the values as the game writes
// them, and what the room script that starts it makes of them (the pay, the
// story) -- from each game's page in docs/berufe/. `explain(game, result,
// params, site)`, params the variables it was started with, site the room
// whose script started it (the tab's preset, or the room played in).

// The underworld's rooms that start a game (the others are the jobs).
export const UNDERWORLD = new Set(['02131500', '02161500', '02191403', 'unter6', 'unter7', 'unter15']);

// The pay most jobs scale by level: ×2 above 5, ×1.5 above 2.
const scaled = (base, level) => (level > 5 ? base * 2 : level > 2 ? Math.trunc(base * 3 / 2) : base);
const pay = (base, level) => `${scaled(base, level)} Rocks`;
const gaveUp = 'Given up (Esc): no pay.';

const RULES = {
  algomat: (r, p) => (r.BREAK ? gaveUp
    : `Both quotas met. Scotty pays for the quotas he set, not for how it went: `
      + `2 × ${p.BERUF_2 ?? '?'} + 5 × ${p.BBACK_2 ?? '?'} = ${2 * (p.BERUF_2 || 0) + 5 * (p.BBACK_2 || 0)} Rocks.`),

  boot: (r, p) => {
    if (Number(p.BOOT) === 1) return 'The ride down to the underworld; it writes nothing.';
    if (Number(p.BOOT) === 2) return 'The ride back up to the dock; it writes nothing.';
    const L = p.BERUF_3 || 0;
    if (r.BREAK) return `Given up at the dock with ${r.BBACK_2} item(s) still on the hull: no pay.`;
    const base = r.BBACK_1 > 5 || r.BBACK_2 > 200 ? 125 : r.BBACK_2 < 100 && r.BBACK_1 < 3 ? 250 : 180;
    return `${r.BBACK_1} hit(s) on the pipes, ${r.BBACK_2} s. Scotty: ${base === 250 ? 'best (under 100 s, under 3 hits)'
      : base === 125 ? 'poor (over 5 hits or over 200 s)' : 'middling'} -- ${pay(base, L)}.`;
  },

  robot: (r, p) => {
    if (r.BREAK) return gaveUp;
    const base = r.BBACK_2 === 0 ? 200 : r.BBACK_1 > 120 && r.BBACK_2 > 5 ? 100 : 150;
    const extra = (p.BERUF_3 || 0) - 1 > 2 ? Math.trunc(base * 3 / 2) : base;
    return `Wired in ${r.BBACK_1} s with ${r.BBACK_2} mistake(s). Elo: ${base === 200 ? 'no mistakes'
      : base === 100 ? 'slow and sloppy (over 120 s, over 5 mistakes)' : 'all right'} -- ${extra} Rocks.`;
  },

  platine: (r, p, site) => {
    // 02191403: no pay; a board with no links left is taken along (puzzle 100).
    if (UNDERWORLD.has(site)) {
      if (r.BREAK) return 'Given up (Esc): nothing happens; the soldering point can be used again.';
      return `${r.BBACK_2} link(s) left, ${r.BBACK_1} mistake(s), ${r.BBACK_3} s. The underworld's soldering point pays nothing: `
        + (r.BBACK_2 === 0 ? 'the board works and you take it along (puzzle 100).' : '"Eine unfertige Platine" -- it needs no links left.');
    }
    if (r.BREAK) return gaveUp;
    // 28400502: 100 / 75 / 50, ×2 above level 5 and then ×1.5 above 2
    // (both apply: ×3 from level 6).
    const L = p.BERUF_3 || 0;
    const [base, why] = r.BBACK_2 === 0 && r.BBACK_1 < 5 && r.BBACK_3 < 120 ? [100, 'all soldered, under 5 mistakes, under 120 s']
      : r.BBACK_2 < 4 && r.BBACK_1 < 10 && r.BBACK_3 < 180 ? [75, 'under 4 left, under 10 mistakes, under 180 s']
        : [50, 'her lowest rate'];
    let money = L > 5 ? base * 2 : base;
    if (L > 2) money = Math.trunc(money * 3 / 2);
    return `${r.BBACK_2} link(s) left, ${r.BBACK_1} mistake(s), ${r.BBACK_3} s. Zeng: ${money} Rocks (${why}).`;
  },

  algen: (r, p) => {
    if (r.BREAK) return `${gaveUp} (${r.BBACK_1} mackerel(s), ${r.BBACK_2} small fish caught.)`;
    const base = r.BBACK_1 < r.BBACK_2 || r.BBACK_1 < 3 ? 75 : r.BBACK_1 > 6 && r.BBACK_2 < 2 ? 150 : 110;
    return `${r.BBACK_1} mackerel(s) and ${r.BBACK_2} small fish caught -- Scotty wants mackerels: ${pay(base, p.BERUF_3 || 0)}.`;
  },

  lolli: (r, p) => {
    if (r.BREAK) return `${gaveUp} The job is not offered again.`;
    // 06030501: BERUF_3 is beruf5 + 5, the pay scales by beruf5; below BERUF_3 7 (one cooker) the good ones count
    // double, before her checks (the workbench's: 2 a round there, 4 on two cookers -- exportgame.py).
    const L = Number(p.BERUF_3) || 0;
    const good = L < 7 ? r.BBACK_1 * 2 : r.BBACK_1, all = L < 7 ? 2 : 4;
    const [base, why] = good < 2 ? [100, L < 7 ? 'none good' : 'under 2 good'] : r.BBACK_2 > good ? [100, 'more bad than good']
      : good > 3 && r.BBACK_2 < 2 ? [200, `all ${all}, at most 1 bad`]
        : [150, 'the middle rate'];
    return `${r.BBACK_1} good, ${r.BBACK_2} bad (2 for a burnt one). Dextra: ${pay(base, L - 5)} (${why}).`;
  },

  teppich: (r, p) => {
    if (r.BREAK) return gaveUp;
    const base = r.BBACK_1 ? (r.BBACK_2 < 80 ? 150 : 110) : 75;
    return `${r.BBACK_1 ? 'The right tiles' : 'The wrong tiles'} ordered in ${r.BBACK_2} s. Celal: ${pay(base, p.BERUF_3 || 0)}.`;
  },

  infoassi: (r, p) => {
    if (r.BREAK) return 'Ended with Esc or F2 (both set BREAK): no pay -- the job only pays when the time runs out (in VR\'s game room also its OK button).';
    // N 15 (Erika's report, the gaps) compares word by word and writes the seconds (BBACK_1); N 7 (Elo's C program)
    // line by line (C2B3 / C38A). Their pay: 35200103.par hot 29 and 28800402.par.
    if (r.BBACK_1 !== undefined) {
      const pay = r.BBACK_3 > r.BBACK_2 || r.BBACK_2 < 10 || r.BBACK_1 > 600 ? 100 : r.BBACK_3 < 4 && r.BBACK_2 > 20 ? 200 : 150;
      return `${r.BBACK_2} word(s) mended, ${r.BBACK_3} spoiled, in ${r.BBACK_1} s -- Erika pays ${pay} `
        + '(100 if more spoiled than mended, under 10 mended or over 600 s; 200 for under 4 spoiled and over 20 mended; else 150).';
    }
    const pay = r.BBACK_3 > 10 || r.BBACK_2 < 5 ? 125 : r.BBACK_3 < 2 && r.BBACK_2 > 15 ? 250 : 180;   // (one spoiled let pass: exportgame.py)
    return `${r.BBACK_2} line(s) mended (a faulty line now exactly right), ${r.BBACK_3} spoiled (a right line changed, `
      + `or a faulty one changed but still wrong) -- Elo pays ${pay} `
      + '(125 for over 10 spoiled or under 5 mended; 250 for at most 1 spoiled and over 15 mended; else 180).';
  },

  widerstand: (r, p, site) => {
    // unter15: no pay; the right ones are added to puzzle, for the board.
    if (UNDERWORLD.has(site)) {
      return `${r.BBACK_2} part(s) taken, ${r.BBACK_3} right, in ${r.BBACK_1} s. The underworld pays nothing: `
        + `you take the ${r.BBACK_3} right resistor(s) along (puzzle + ${r.BBACK_3}; the board wants 6).`;
    }
    if (r.BREAK) return gaveUp;
    // (the workbench's: the missed count as mistakes with the wrong, all found for the top -- exportgame.py)
    const wrong = r.BBACK_2 - r.BBACK_3, missed = Math.max(0, r.BBACK_4 - r.BBACK_3);
    const base = wrong + missed === 0 ? 150 : wrong + missed === 1 ? 110 : 50;
    return `${r.BBACK_2} part(s) taken, ${r.BBACK_3} right of ${r.BBACK_4}, in ${r.BBACK_1} s. Zeng: ${pay(base, p.BERUF_3 || 0)} `
      + '(all found and none wrong for the top; a wrong or a missed one is a mistake).';
  },

  gaertner: (r, p) => {
    if (r.BREAK) return `${gaveUp} The jobs end.`;
    // 06761901: BERUF_3 is 8 - beruf11, and the pay scales by beruf11. Short
    // of the best, one fewer than asked is let off when more than 2 were.
    const want = Number(p.BERUF_2) || 0;
    const [base, why] = r.BBACK_2 === want && r.BBACK_1 < 10 && r.BBACK_3 === 0 ? [100, 'all, under 10 s, none wrong']
      : r.BBACK_1 > 20 ? [50, 'over 20 s']
        : r.BBACK_2 < (want > 2 ? want - 1 : want) ? [50, `under ${want > 2 ? want - 1 : want} pulled`]
        : [75, 'the middle rate'];
    return `${r.BBACK_2} of ${want} pulled right, ${r.BBACK_3} wrong, in ${r.BBACK_1} s. `
      + `Rasta: ${pay(base, 8 - (Number(p.BERUF_3) || 0))} (${why}).`;
  },

  chemie: (r, p, site) => {
    // unter6: no pay; the right box gives the molecule (putz 1).
    if (UNDERWORLD.has(site)) {
      return `${r.BBACK_2 ? 'The right box' : 'A wrong box'} in ${r.BBACK_1} s. The molecule shelf pays nothing: `
        + (r.BBACK_2 ? 'you take the molecule along (putz 1).' : 'you get no molecule; try again.');
    }
    if (r.BREAK) return gaveUp;
    const base = !r.BBACK_2 ? 100 : r.BBACK_1 < 30 ? 200 : 150;
    return `${r.BBACK_2 ? 'The right box' : 'A wrong box'} in ${r.BBACK_1} s. Mr. Med: ${pay(base, p.BERUF_3 || 0)}.`;
  },

  schatten: (r) => {
    if (r.BREAK) return gaveUp;
    return `${r.BBACK_3} of 56 cells right (${r.BBACK_2} wrong), ${r.BBACK_4} s. Tom: ${r.BBACK_3 === 56 ? 100 : 50} Rocks.`;
  },

  maschine: (r, p) => (Number(p.BERUF_1)
    ? 'The machine was shown running; it writes nothing.'
    : 'The machine was shown standing still (BERUF_1 0, as always in the story); it writes nothing.'),

  fischer: (r) => {
    if (r.BREAK) return gaveUp;
    const base = r.BBACK_1 > r.BBACK_2 || r.BBACK_2 < 3 ? 50 : r.BBACK_2 > 6 && r.BBACK_1 < 2 ? 100 : 75;
    return `${r.BBACK_2} of the wanted kind, ${r.BBACK_1} wrong. Dora: ${base} Rocks.`;
  },

  arzt: (r, p) => {
    if (r.BREAK) return `${gaveUp} The jobs end.`;
    const L = p.BERUF_3 || 0;
    const n = [8, 12, 19, 20][Math.min(L, 3)];
    const pct = r.BBACK_2 ? Math.trunc(r.BBACK_2 * 100 / n) : 0;
    return `${r.BBACK_2} mistake(s) (unbooked or in a slot they can't make), ${pct} % of ${n}; ${r.BBACK_1} s (not counted). `
      + `Mr. Med: ${pct > 40 ? 100 : pct > 12 ? 150 : 200} Rocks.`;
  },

  vasen: (r) => {
    if (r.BREAK) return gaveUp;
    // (the workbench's: a wrong shard his 10, the right one 100 under 10 s -- exportgame.py)
    return `${r.BBACK_1 === 0 ? 'The right shard' : `A wrong shard (${r.BBACK_1})`} in ${r.BBACK_2} s. `
      + `Karl pays ${r.BBACK_1 !== 0 ? 10 : r.BBACK_2 < 10 ? 100 : 30} Rocks (100 for the right one under 10 s, 30 slower, 10 for a wrong one).`;
  },

  manager: (r, p) => {
    if (r.BREAK) return 'Given up (Esc): no money for the whole job.';
    const L = p.BERUF_3 || 0;
    if (L === 0) return 'The letters are sorted into the trays (SAVE\\M1..M3.SAV) for the next rounds.';
    if (L === 1 || L === 2) {
      return r.BBACK_1 === 1 ? `The cheapest ${L === 1 ? 'wall' : 'floor'} offer -- right.`
        : r.BBACK_1 ? `The ${r.BBACK_1}. cheapest ${L === 1 ? 'wall' : 'floor'} offer -- not the best.` : 'An offer not on the list.';
    }
    const ok = r.BBACK_1 >= 971 && r.BBACK_1 <= 1029;
    return `Price result ${r.BBACK_1} (${(r.BBACK_1 / 117.647).toFixed(2)} a ticket) -- ${ok ? 'right (8.25..8.75)' : 'off'}. `
      + 'Top pay (300) needs both cheapest offers and this.';
  },

  codes: (r) => {
    if (r.BREAK) return gaveUp;
    return `${r.BBACK_2 ? 'Solved' : 'Not solved'} in ${r.BBACK_1} s. Käpt'n Sensible: ${r.BBACK_2 ? 250 : r.BBACK_1 > 600 ? 125 : 180} Rocks.`;
  },

  hacker: (r) => {
    if (r.BREAK) return gaveUp;
    return `${r.BBACK_1 ? 'In' : 'Locked out after five wrong answers'}, ${r.BBACK_2} s. Elo: ${r.BBACK_1 ? 200 : r.BBACK_2 <= 100 ? 100 : 75} Rocks.`;
  },

  putz: (r, p) => {
    // PUTZ$ is 13 characters, 'A' + each object's number -- not for reading.
    if (!Number(p.PUTZ)) {
      return r.BREAK ? gaveUp
        : `The room is tidied. Where its ${String(r['PUTZ$'] || '').length || 13} objects stood is remembered (in PUTZ$) `
          + 'for the second visit, when you put them back. No Rocks yet: Alma pays after the second visit '
          + '(100 for under 4 mistakes, 75 under 10, else 50).';
    }
    if (r.BREAK) return `${gaveUp} (${r.BBACK_3} object(s) not put back.)`;
    return `Put back in ${r.BBACK_2} s; ${r.BBACK_1} mistake(s) -- counted from the layout alone, so nearly always 12 or 13. `
      + `Alma: ${r.BBACK_1 < 4 ? 100 : r.BBACK_1 < 10 ? 75 : 50} Rocks.`;
  },

  werbung: (r) => {
    if (r.BREAK) return gaveUp;
    return `${r.BBACK_1} hit(s), ${r.BBACK_2} miss(es). Slowgan: ${r.BBACK_1 < 3 ? 125 : r.BBACK_1 < 6 ? 180 : 250} Rocks.`;
  },

  moebel: (r, p) => {
    if (r.BREAK) return gaveUp;
    const base = !r.BBACK_2 ? 75 : r.BBACK_1 < 80 ? 150 : 110;
    return `${r.BBACK_2 ? 'The right parts' : 'Not the right parts'} in ${r.BBACK_1} s. Zsa Zsa: ${pay(base, p.BERUF_3 || 0)}.`;
  },

  lolli1: (r, p, site) => {
    // unter7: no pay; the job ends on the lolli taken off (the workbench's
    // change, lolli1.js `takeOne`): a bad one sets alex 2, a good one alex 1.
    if (UNDERWORLD.has(site)) {
      return (r.BBACK_2 > 0 ? 'A broken lolli taken: "Du nimmst einen kaputten Lollie mit" -- alex 2, what Arthur wants.'
        : r.BBACK_4 > 0 ? 'A whole lolli taken: "Du nimmst einen heilen Lollie mit" -- alex 1, Arthur will not have it.'
          : 'No lolli taken; nothing changes.') + ' The sorting desk pays nothing.';
    }
    if (r.BREAK) return `${gaveUp} (${r.BBACK_5} s were left.)`;
    // Dextra's pay as the workbench changes it (tools/exportgame.py CHANGED_CONDITIONS).
    const base = r.BBACK_1 < 200 || r.BBACK_3 > 2 || r.BBACK_4 > 5 ? 75 : r.BBACK_1 > 399 ? 150 : 110;
    return `${r.BBACK_1} good out, ${r.BBACK_2} bad taken off, ${r.BBACK_3} bad out, ${r.BBACK_4} good taken off. `
      + `Dextra: ${base} Rocks (at most 2 bad out and 5 good taken off; then 200 good out pays 110, 400 pays 150 -- `
      + 'a faster belt brings more).';
  },

  barmixer: (r, p) => {
    if (r.BREAK) return gaveUp;
    const base = !r.BBACK_2 ? 75 : r.BBACK_1 < 60 ? 150 : 110;
    return `${r.BBACK_2 ? 'The drink on the card' : 'Not the drink on the card'}, ${r.BBACK_1} s. Jaques: ${pay(base, p.BERUF_3 || 0)}.`;
  },
};

// The pay tiers, one line each, in the order the room script tries them -- the first that holds is paid (the
// same rules as RULES, set out for a list: VR's game room, the user's). `payouts(game, result, params, site)`:
// { who, lines: [{ pay, when, on }] } -- `pay` the Rocks at this level, `on` the one this result gets -- or null
// (a game that pays nothing here: the Maschinen, the Manager's rounds, the underworld's, the Putzen's first visit).
const T = (pay, when, test) => ({ pay, when, test });
const scaleNote = (L) => (L > 5 ? ' (x2 at this level)' : L > 2 ? ' (x1.5 at this level)' : '');
const PAYS = {
  algomat: (r, p) => ({ who: 'Scotty', tiers: [T(2 * (p.BERUF_2 || 0) + 5 * (p.BBACK_2 || 0), `both quotas met: 2 x ${p.BERUF_2 ?? '?'} + 5 x ${p.BBACK_2 ?? '?'}`, () => true)] }),
  boot: (r, p) => (Number(p.BOOT) ? null : { who: 'Scotty', scale: p.BERUF_3 || 0, tiers: [
    T(125, 'over 5 hits or over 200 s', () => r.BBACK_1 > 5 || r.BBACK_2 > 200),
    T(250, 'under 100 s and under 3 hits', () => r.BBACK_2 < 100 && r.BBACK_1 < 3),
    T(180, 'otherwise', () => true)] }),
  robot: (r, p) => ({ who: 'Elo', mult: (p.BERUF_3 || 0) - 1 > 2 ? 1.5 : 1, tiers: [
    T(200, 'no mistakes', () => r.BBACK_2 === 0),
    T(100, 'over 120 s and over 5 mistakes', () => r.BBACK_1 > 120 && r.BBACK_2 > 5),
    T(150, 'otherwise', () => true)] }),
  platine: (r, p, site) => (UNDERWORLD.has(site) ? null : { who: 'Zeng', platine: p.BERUF_3 || 0, tiers: [
    T(100, 'all soldered, under 5 mistakes, under 120 s', () => r.BBACK_2 === 0 && r.BBACK_1 < 5 && r.BBACK_3 < 120),
    T(75, 'under 4 links left, under 10 mistakes, under 180 s', () => r.BBACK_2 < 4 && r.BBACK_1 < 10 && r.BBACK_3 < 180),
    T(50, 'otherwise', () => true)] }),
  algen: (r, p) => ({ who: 'Scotty', scale: p.BERUF_3 || 0, tiers: [
    T(75, 'fewer mackerels than small fish, or under 3 mackerels', () => r.BBACK_1 < r.BBACK_2 || r.BBACK_1 < 3),
    T(150, 'over 6 mackerels and under 2 small fish', () => r.BBACK_1 > 6 && r.BBACK_2 < 2),
    T(110, 'otherwise', () => true)] }),
  lolli: (r, p) => {
    const L = Number(p.BERUF_3) || 0, good = L < 7 ? r.BBACK_1 * 2 : r.BBACK_1, all = L < 7 ? 2 : 4;
    return { who: 'Dextra', scale: L - 5, tiers: [
      T(100, L < 7 ? 'none good' : 'under 2 good', () => good < 2),
      T(100, 'more bad than good', () => r.BBACK_2 > good),
      T(200, `all ${all} good, at most 1 bad`, () => good > 3 && r.BBACK_2 < 2),
      T(150, 'otherwise', () => true)] };
  },
  teppich: (r, p) => ({ who: 'Celal', scale: p.BERUF_3 || 0, tiers: [
    T(75, 'the wrong tiles', () => !r.BBACK_1),
    T(150, 'the right tiles, under 80 s', () => r.BBACK_2 < 80),
    T(110, 'the right tiles, 80 s or more', () => true)] }),
  infoassi: (r) => (r.BBACK_1 !== undefined ? { who: 'Erika', tiers: [
    T(100, 'more words spoiled than mended, under 10 mended, or over 600 s', () => r.BBACK_3 > r.BBACK_2 || r.BBACK_2 < 10 || r.BBACK_1 > 600),
    T(200, 'under 4 spoiled and over 20 mended', () => r.BBACK_3 < 4 && r.BBACK_2 > 20),
    T(150, 'otherwise', () => true)] } : { who: 'Elo', tiers: [
    T(125, 'over 10 lines spoiled or under 5 mended', () => r.BBACK_3 > 10 || r.BBACK_2 < 5),
    T(250, 'at most 1 line spoiled and over 15 mended', () => r.BBACK_3 < 2 && r.BBACK_2 > 15),
    T(180, 'otherwise', () => true)] }),
  widerstand: (r, p, site) => (UNDERWORLD.has(site) ? null : { who: 'Zeng', scale: p.BERUF_3 || 0, tiers: [
    T(150, `all ${r.BBACK_4} found, none wrong`, () => r.BBACK_2 === r.BBACK_3 && r.BBACK_3 === r.BBACK_4),
    T(110, 'one mistake: a wrong part, or one missed', () => r.BBACK_2 - r.BBACK_3 + Math.max(0, r.BBACK_4 - r.BBACK_3) === 1),
    T(50, 'more mistakes', () => true)] }),
  gaertner: (r, p) => {
    const want = Number(p.BERUF_2) || 0, least = want > 2 ? want - 1 : want;
    return { who: 'Rasta', scale: 8 - (Number(p.BERUF_3) || 0), tiers: [
      T(100, `all ${want} pulled, under 10 s, none wrong`, () => r.BBACK_2 === want && r.BBACK_1 < 10 && r.BBACK_3 === 0),
      T(50, 'over 20 s', () => r.BBACK_1 > 20),
      ...(least > 0 ? [T(50, `under ${least} pulled`, () => r.BBACK_2 < least)] : []),   // (none asked for: no such line)
      T(75, 'otherwise', () => true)] };
  },
  chemie: (r, p, site) => (UNDERWORLD.has(site) ? null : { who: 'Mr. Med', scale: p.BERUF_3 || 0, tiers: [
    T(100, 'a wrong box', () => !r.BBACK_2),
    T(200, 'the right box, under 30 s', () => r.BBACK_1 < 30),
    T(150, 'the right box, 30 s or more', () => true)] }),
  schatten: (r) => ({ who: 'Tom', tiers: [T(100, 'all 56 cells right', () => r.BBACK_3 === 56), T(50, 'otherwise', () => true)] }),
  fischer: (r) => ({ who: 'Dora', tiers: [
    T(50, 'more wrong than wanted, or under 3 wanted', () => r.BBACK_1 > r.BBACK_2 || r.BBACK_2 < 3),
    T(100, 'over 6 wanted and under 2 wrong', () => r.BBACK_2 > 6 && r.BBACK_1 < 2),
    T(75, 'otherwise', () => true)] }),
  arzt: (r, p) => {
    const n = [8, 12, 19, 20][Math.min(p.BERUF_3 || 0, 3)], pct = r.BBACK_2 ? Math.trunc(r.BBACK_2 * 100 / n) : 0;
    return { who: 'Mr. Med', tiers: [
      T(100, `mistakes over 40 % of ${n} (now ${pct} %)`, () => pct > 40),
      T(150, `over 12 % (now ${pct} %)`, () => pct > 12),
      T(200, 'otherwise', () => true)] };
  },
  vasen: (r) => ({ who: 'Karl', tiers: [T(10, 'a wrong shard', () => r.BBACK_1 !== 0), T(100, 'the right shard, under 10 s', () => r.BBACK_2 < 10),
    T(30, 'the right shard, 10 s or more', () => true)] }),
  codes: (r) => ({ who: "Käpt'n Sensible", tiers: [
    T(250, 'solved', () => r.BBACK_2), T(125, 'not solved, over 600 s', () => r.BBACK_1 > 600), T(180, 'not solved', () => true)] }),
  hacker: (r) => ({ who: 'Elo', tiers: [
    T(200, 'in', () => r.BBACK_1), T(100, 'locked out within 100 s', () => r.BBACK_2 <= 100), T(75, 'locked out after 100 s', () => true)] }),
  putz: (r, p) => (!Number(p.PUTZ) ? null : { who: 'Alma', tiers: [
    T(100, 'under 4 mistakes', () => r.BBACK_1 < 4), T(75, 'under 10 mistakes', () => r.BBACK_1 < 10), T(50, 'otherwise', () => true)] }),
  werbung: (r) => ({ who: 'Slowgan', tiers: [
    T(125, 'under 3 hits', () => r.BBACK_1 < 3), T(180, 'under 6 hits', () => r.BBACK_1 < 6), T(250, 'otherwise', () => true)] }),
  moebel: (r, p) => ({ who: 'Zsa Zsa', scale: p.BERUF_3 || 0, tiers: [
    T(75, 'not the right parts', () => !r.BBACK_2), T(150, 'the right parts, under 80 s', () => r.BBACK_1 < 80),
    T(110, 'the right parts, 80 s or more', () => true)] }),
  lolli1: (r, p, site) => (UNDERWORLD.has(site) ? null : { who: 'Dextra', tiers: [
    T(75, 'under 200 good out, over 2 bad out, or over 5 good taken off', () => r.BBACK_1 < 200 || r.BBACK_3 > 2 || r.BBACK_4 > 5),
    T(150, 'over 399 good out', () => r.BBACK_1 > 399), T(110, 'otherwise', () => true)] }),
  barmixer: (r, p) => ({ who: 'Jaques', scale: p.BERUF_3 || 0, tiers: [
    T(75, 'not the drink on the card', () => !r.BBACK_2), T(150, 'the drink, under 60 s', () => r.BBACK_1 < 60),
    T(110, 'the drink, 60 s or more', () => true)] }),
};

// What the game wrote, in words: a line (VR's game room's result, at its top -- the user's). `facts(game, result,
// params)`, or null.
const yes = (v, a, b) => (v ? a : b);
const FACTS = {
  algomat: (r, p) => `both quotas: ${p.BERUF_2 ?? '?'} small and ${p.BBACK_2 ?? '?'} big bricks`,
  boot: (r) => `${r.BBACK_1} hit(s) on the pipes, ${r.BBACK_2} s`,
  robot: (r) => `${r.BBACK_2} mistake(s), ${r.BBACK_1} s`,
  platine: (r) => `${r.BBACK_2} link(s) left, ${r.BBACK_1} mistake(s), ${r.BBACK_3} s`,
  algen: (r) => `${r.BBACK_1} mackerel(s), ${r.BBACK_2} small fish`,
  lolli: (r) => `${r.BBACK_1} good, ${r.BBACK_2} bad`,
  teppich: (r) => `${yes(r.BBACK_1, 'the right tiles', 'the wrong tiles')}, ${r.BBACK_2} s`,
  infoassi: (r) => (r.BBACK_1 !== undefined ? `${r.BBACK_2} word(s) mended, ${r.BBACK_3} spoiled, ${r.BBACK_1} s`
    : `${r.BBACK_2} line(s) mended, ${r.BBACK_3} spoiled`),
  widerstand: (r) => `${r.BBACK_2} part(s) taken, ${r.BBACK_3} of ${r.BBACK_4 ?? '?'} right, ${r.BBACK_2 - r.BBACK_3} wrong, ${r.BBACK_1} s`,
  gaertner: (r, p) => `${r.BBACK_2} of ${p.BERUF_2 ?? '?'} pulled, ${r.BBACK_3} wrong, ${r.BBACK_1} s`,
  chemie: (r) => `${yes(r.BBACK_2, 'the right box', 'a wrong box')}, ${r.BBACK_1} s`,
  schatten: (r) => `${r.BBACK_3} of 56 cells right, ${r.BBACK_2} wrong, ${r.BBACK_4} s`,
  maschine: () => 'nothing written',
  fischer: (r) => `${r.BBACK_2} of the wanted kind, ${r.BBACK_1} wrong`,
  arzt: (r) => `${r.BBACK_2} mistake(s), ${r.BBACK_1} s`,
  vasen: (r) => `${yes(r.BBACK_1 === 0, 'the right shard', 'a wrong shard')}, ${r.BBACK_2} s`,
  manager: (r, p) => ((p.BERUF_3 || 0) === 0 ? 'the letters sorted' : (p.BERUF_3 || 0) < 3 ? `offer ${r.BBACK_1} of the list (1 the cheapest)` : `price result ${r.BBACK_1}`),
  codes: (r) => `${yes(r.BBACK_2, 'solved', 'not solved')}, ${r.BBACK_1} s`,
  hacker: (r) => `${yes(r.BBACK_1, 'in', 'locked out')}, ${r.BBACK_2} s`,
  putz: (r, p) => (!Number(p.PUTZ) ? 'the room tidied' : `${r.BBACK_1} mistake(s), ${r.BBACK_2} s`),
  werbung: (r) => `${r.BBACK_1} hit(s), ${r.BBACK_2} miss(es)`,
  moebel: (r) => `${yes(r.BBACK_2, 'the right parts', 'not the right parts')}, ${r.BBACK_1} s`,
  lolli1: (r) => `${r.BBACK_1} good out, ${r.BBACK_2} bad taken off, ${r.BBACK_3} bad out, ${r.BBACK_4} good taken off`,
  barmixer: (r) => `${yes(r.BBACK_2, 'the drink on the card', 'not the drink on the card')}, ${r.BBACK_1} s`,
};
export function facts(game, result, params = {}) {
  const f = FACTS[game];
  if (!f || !result || result.error) return null;
  if (!Object.keys(result).length) return 'nothing written (the game quit at once)';
  try { const t = f(result, params); return result.BREAK ? `given up -- ${t}` : t; } catch { return null; }
}

export function payouts(game, result, params = {}, site = null) {
  const f = PAYS[game];
  if (!f || !result || result.error || !Object.keys(result).length) return null;
  let P;
  try { P = f(result, params, site); } catch { return null; }
  if (!P) return null;
  const at = (base) => {
    if (P.scale !== undefined) return scaled(base, P.scale);
    if (P.mult) return Math.trunc(base * P.mult);
    if (P.platine !== undefined) { let m = P.platine > 5 ? base * 2 : base; if (P.platine > 2) m = Math.trunc(m * 3 / 2); return m; }
    return base;
  };
  const note = P.scale !== undefined ? scaleNote(P.scale) : P.mult > 1 ? ' (x1.5 at this level)' : P.platine > 2 ? ` (x${P.platine > 5 ? 3 : 1.5} at this level)` : '';
  let hit = Boolean(result.BREAK);
  const lines = [{ pay: 0, when: 'given up (Esc: BREAK)', on: hit }];
  for (const t of P.tiers) { const on = !hit && Boolean(t.test()); if (on) hit = true; lines.push({ pay: at(t.pay), when: t.when + (note && t.pay ? note : ''), on }); }
  return { who: P.who, lines };
}

/** A line on what the result means, or null for a game without a rule. */
export function explain(game, result, params = {}, site = null) {
  const rule = RULES[game];
  if (!rule || !result || result.error) return null;
  if (!Object.keys(result).length) return 'The game quit before writing anything (a level or file it has not got).';
  try {
    return rule(result, params, site);
  } catch {
    return null;
  }
}

// What each variable a game reads means for it (the tab's form).
const PARAMS = {
  algomat: { BERUF_2: 'bricks of one load wanted (a quota)', BBACK_2: 'bricks of three loads wanted (a quota)' },
  boot: { BERUF_3: 'level 0..8 (which items on the hull)', BOOT: '0 the job, 1 the ride down, 2 the ride up' },
  robot: { BERUF_3: 'level 0..5 (which maze)' },
  platine: { BERUF_3: 'level 0..8 (which board)' },
  algen: { BERUF_2: 'seconds the game lasts', BERUF_3: 'level 0..8 (how fast the fish swim and the pipe pulls)' },
  lolli: { BERUF_2: 'seconds the game lasts (about)', BERUF_3: 'level: 0-2 one cooker, 3-5 with a thermometer, 6-8 two cookers',
           ALGEN: 'games played so far (the 10th brings a visitor)' },
  teppich: { BERUF_3: 'level: 0-2 a 3x3 carpet, 3-8 a 4x4 one' },
  infoassi: { BERUF_2: 'seconds (the C source, N 7)', BERUF_3: 'which text (the gaps, N 15)' },
  widerstand: { BERUF_2: 'how many copies to find (1..24)', BERUF_3: 'kind: 0-2 keys, 3-5 chips, 6-8 resistors' },
  gaertner: { BERUF_2: 'how many of the kind to pull', BERUF_3: 'level (which kinds grow)' },
  chemie: { BERUF_3: 'level 0..8 (which molecule)' },
  schatten: { BERUF_3: 'figure 0..3' },
  maschine: { BERUF_1: 'run it at all (0: shown still)', BERUF_2: '0 forward, 1 backward, 2 still', BERUF_3: 'machine 0..8' },
  fischer: { BERUF_2: 'seconds the game lasts', BERUF_3: 'level 0..8 (which fish)' },
  arzt: { BERUF_3: 'level 0..3 (which patients)' },
  vasen: { BERUF_3: 'level 0..8 (how many shards)', VASEN: 'the vases shown so far (a bit each)' },
  manager: { BERUF_3: 'round: 0 sort the letters, 1 the walls, 2 the floor, 3 the price' },
  codes: { BERUF_3: 'which rhyme 0..2' },
  hacker: { BERUF_3: 'level (which login)' },
  putz: { PUTZ: '0 the first visit (tidy up), else the second (put back)', 'PUTZ$': 'the room as left on the first visit' },
  werbung: { BERUF_2: 'seconds' },
  moebel: { BERUF_3: 'which piece of furniture 0..8' },
  lolli1: { BERUF_2: 'seconds the game lasts' },
  barmixer: { BERUF_3: 'which drink 0..8' },
};

// Where a variable picks one of a few things, their names.
const VALUES = {
  boot: { BOOT: { 0: 'the job', 1: 'the ride down', 2: 'the ride up' } },
  maschine: { BERUF_2: { 0: 'forward', 1: 'backward', 2: 'still' } },
  manager: { BERUF_3: { 0: 'sort the letters', 1: 'the walls', 2: 'the floor', 3: 'the price' } },
  putz: { PUTZ: { 0: 'first visit' } },
};

/** The name of a value where the variable picks one (`BOOT 2` "the ride up"). */
export const valueName = (game, name, value) => VALUES[game]?.[name]?.[value] || '';

/** What variable `name` means for `game`, or ''. */
export const paramMeaning = (game, name) => PARAMS[game]?.[name] || '';

/**
 * A room script's value for a variable in words: `80`; `rnd(7)+5` (the
 * script's `random v 7`, `add v 5`) is "5..11, random"; `beruf4` is a job
 * counter -- how often the job was done -- shown with what it holds now.
 */
export function describeValue(expr, get) {
  const parts = String(expr).split(/(?=[+-])/).map((p) => p.trim()).filter(Boolean);
  let lo = 0;
  let hi = 0;
  let random = false;
  let named = false;
  const words = parts.map((p, k) => {
    const sign = p.startsWith('-') ? -1 : 1;
    const t = p.replace(/^[+-]/, '');
    const op = k === 0 ? (sign < 0 ? '−' : '') : sign < 0 ? ' − ' : ' + ';
    const rnd = /^rnd\((\d+)\)$/.exec(t);
    if (rnd) {
      random = true;
      const n = Number(rnd[1]) - 1;
      if (sign > 0) hi += n; else lo -= n;
      return `${op}random 0..${n}`;
    }
    if (/^\d+$/.test(t)) { lo += sign * Number(t); hi += sign * Number(t); return `${op}${t}`; }
    named = true;
    const now = Number(get(t)) || 0;
    lo += sign * now;
    hi += sign * now;
    return `${op}${t} (${/^beruf\d+$/.test(t) ? 'times this job was done, ' : ''}now ${now})`;
  });
  const range = lo === hi ? String(lo) : `${lo}..${hi}`;
  if (!named && !random) return range;
  if (!named) return `${range}, random`;
  return `${words.join('')} = ${range}`;
}
