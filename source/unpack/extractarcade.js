// The games hall's programs: GAMES\*.EXE unpacked (LZEXE 0.91, vision/lzexe.js) into arcade/bin/<game>.img, the
// load image at segment 0, and arcade/games.json (each game's program, title, hot spot, registers, high score).
// Ported from tools/extractarcade.py.

import { path } from './files.js';
import * as lzexe from './vision/lzexe.js';

// The hall's hot spots (spielo.par) and what it says on a first click.
const GAMES = {
  rocktris: ['ROCKTRIS', 6, 'Rocktris', 'Rocktris spielt man mit dem Zehnerblock.'],
  rockout: ['ROCKOUT', 7, 'RockOut', 'RockOut, der Klassiker'],
  rockinv: ['ROCKINV', 2, 'RockInvaders', 'RockInvaders, echt Spacig'],
  rockman: ['ROCKMAN', 3, 'RockMan', 'RockMan! Mit der Tastatur Spielen.'],
  logical: ['LOG', 5, 'Logical', 'Der LOGICAL-Automat von Rainbow Arts.'],
};

/** The DS the start-up sets: `mov dx, imm16; mov ds, dx` (BA lo hi 8E DA). */
export function startDs(u) {
  const at = u.cs * 16 + u.ip, code = u.image.subarray(at, at + 64);
  let i = -1;
  for (let k = 0; k + 1 < code.length; k++) if (code[k] === 0x8e && code[k + 1] === 0xda) { i = k; break; }
  if (i >= 3 && code[i - 3] === 0xba) return code[i - 2] | (code[i - 1] << 8);
  return null;
}

const ascii = (b) => { let s = ''; for (const c of b) s += c < 0x80 ? String.fromCharCode(c) : '�'; return s; };
const hex4 = (v) => (v === null ? 'None' : v.toString(16).padStart(4, '0'));

export async function extractArcade(game, out, ctx) {
  const { log } = ctx;
  const src = game.listdir('').find((n) => n.toUpperCase() === 'GAMES');
  if (src === undefined || !game.isDir(src)) { log('   arcade: no GAMES folder, skipped'); return; }
  const dest = 'arcade';
  const names = Object.fromEntries(game.listdir(src).map((n) => [n.toUpperCase(), n]));
  const table = {};
  for (const [key, [prog, hot, title, says]] of Object.entries(GAMES)) {
    const exe = names[`${prog}.EXE`];
    if (!exe) { log(`   arcade: ${prog}.EXE missing`); continue; }
    const u = lzexe.unpack(game.read(path.join(src, exe)));
    out.write(path.join(dest, 'bin', `${key}.img`), u.image);
    const scr = names[`${prog}.SCR`];
    const score = scr ? ascii(game.read(path.join(src, scr))) : null;
    table[key] = {
      program: prog, title, hot, says,
      cs: u.cs, ip: u.ip, ss: u.ss, sp: u.sp, ds: startDs(u),
      relocs: u.relocs.length, image: u.image.length,
      score, scoreFile: scr ? `${prog}.SCR` : null,
    };
    log(`   arcade: ${key.padEnd(9)} ${String(u.image.length).padStart(6)} bytes, DS ${hex4(table[key].ds)}${score ? `, high score ${score}` : ''}`);
  }
  out.writeJSON(path.join(dest, 'games.json'), { games: table, note: "image: the load module at segment 0; ds: the start-up's DS" }, 1);
}
