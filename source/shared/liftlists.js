// The lift's lists, for both pages (web/app.js, vr/liftscreen.js): which shaft `xsektor` settles on, the directory's
// entries (the lift's, a floor's, the Telefonbuch) with your flat's name, and the Zeitung laid out -- the game's rules
// (ROCK.EXE's addresses at each), drawn by each page its own way.
import { widthOf } from './gamefont.js';
import { CP437_PRINTABLE } from './cp437.js';

const SHAFT_BIT = { 20: 8, 40: 4, 60: 2, 80: 1 };
/** The shaft `xsektor` settles on (0EC8:57BB): from `gangx1` (one on with argument 20) the
 *  first of 20, 40, 60, 80, round, the lift has on `etage1` (DS:03E0); null if none. */
export function sectorShaft(tower, etage1, gangx1, arg) {
  const mask = tower?.shafts?.[etage1] ?? 15;
  let shaft = Number(gangx1) || 0;
  if (Number(arg) === 20) shaft += 20;
  for (let k = 0; k < 5; k += 1) {
    if (!SHAFT_BIT[shaft]) { shaft = 20; continue; }
    if (mask & SHAFT_BIT[shaft]) return shaft;
    shaft = shaft === 80 ? 20 : shaft + 20;
  }
  return null;
}
/** The directory's entries a list shows (0EC8:1C80), in `book`'s (tower.json, yellow.dat's)
 *  order: mode 1 the lift's directory (its `lift` not '0'), 2 the floor's (`etage`), 3 the Telefonbuch (`phone` not
 *  '0') -- those always listed (`listed` empty) and those whose condition holds in the game's state (`stufe=4`, its
 *  `listedParsed`), not those never listed ('0'). Your own flat among them (`$`, by your Stufe: E5's at 2 .. E40's
 *  past 7 -- the user's): its name yours (entryName). `get` the state's, `holds(condition)` whether a condition holds in
 *  it (shared/engine.js evaluateCondition, the page's). */
export function dirEntries(book, mode, etage, get = () => 0, font = null, holds = () => false) {
  const shown = (d) => !d.listed || (d.listed !== '0' && d.listedParsed && Boolean(holds(d.listedParsed)));
  // (a floor's list (mode 2) without the Telefonbuch's keypad line, `# Nummer wählen`: its record has floor 1 -- a default
  // never changed -- so E1's plan listed it, as the original's 0EC8:1C80 does, which tests only the floor there
  // (1D4E..1D6A); not a place -- E1 has Nova Robotics there -- the user's)
  return (book ?? []).filter((d) => shown(d) && (mode === 1 ? d.lift !== '0' : mode === 3 ? d.phone !== '0' : d.etage === etage && !String(d.name).startsWith('#')))
    .map((d) => (String(d.name).startsWith('$') ? { ...d, name: entryName(get, font), flat: true } : d));   // (flat: yours -- vr/main.js the house button)
}
/** Your flat's name as the lists write it (0EC8:1BE5..1C76, 008D:083B): `VORNAME$`, a space
 *  and `NAME$`; the first name alone when both are wider than 91 pixels in font 1 -- the original's 76 raised to its
 *  own widest entry, "Ricky`s Privatdetek.": the list has the room, "Admiral Aardvark" (81) was cut to its first name,
 *  the user's. */
export function entryName(get, font) {
  const first = String(get('vorname$') || ''), last = String(get('name$') || ''), both = `${first} ${last}`.trim();
  const width = font ? widthOf(font, both, font.widths1) : 0;
  return width > 91 ? first : both;
}
// The Zeitung (`xzinit`, `xzhoch`, `xzrunter`; 0EC8:2D42, 2727, 2442; drawn by web/app.js drawNews, vr/liftscreen.js):
// data\news.<stufe> laid out in a 200-pixel column of 10-pixel lines, nine of them shown at (13, 43). Its bytes: `ⁿ`
// body text in font 1, `²` headlines in font 0, `^` a line's end, `# <condition>` a paragraph if it holds -- else up
// to the next `#` left out -- `~ name l|r w h` newspics.gra's picture at the left or right, the text beside it.
export const NEWS_INDENT = '\x80';
export const newsWidths = (font) => ({
  0: (ch) => (ch === ' ' ? 7 : ch === NEWS_INDENT ? 5 : (font.glyphs[ch] || font.glyphs['?'])[2]),
  1: (ch) => (ch === NEWS_INDENT ? 5 : font.widths1[ch] ?? 6),
});
/** News file `n` laid out as 2D42 does: its lines, CR-separated, and how many; `holds(condition)` as dirEntries'. */
export function newsLayout(scenes, n, holds = () => false) {
  const src = scenes?.news?.texts?.[n], font = scenes?.font;
  if (!src || !font) return null;
  const conds = src.conditions || {};
  const W = newsWidths(font), text = src.text;
  const printable = (ch) => (ch >= ' ' && ch <= '\x7f') || CP437_PRINTABLE.includes(ch) || ch === NEWS_INDENT;
  let out = '', buf = '', width = 0, limit = 200, picW = 0, picLeft = true, picLines = 0, count = 0;
  let fontCh = '\0', table = 1, lineTable = 0;
  const measure = (str, t) => {
    let w = 0;
    for (const ch of str) {
      if (ch === 'ß') w += 7;
      else if (ch === 'ⁿ') t = 1;
      else if (ch === '²') t = 0;
      else if (printable(ch)) w += W[t](ch) - 1;
    }
    return { w: w & 255, t };
  };
  const indent = () => (picW > 0 && picLeft ? NEWS_INDENT.repeat(Math.floor(picW / 4)) : '');
  const flush = () => {
    count += 1;
    if (picLines > 0) picLines -= 1;
    if (buf === '' || buf === '²' || buf === 'ⁿ') {
      out += '\r';
      width = 0;
      if (picW > 0 && picLeft) { buf += indent(); width = picW & 255; }
    } else if (!buf.includes(' ')) {
      // (one word longer than the line: out it goes, its last character carried over)
      out += `${buf.slice(0, -1)}\r`;
      const first = buf[0], carried = buf[buf.length - 1];
      buf = fontCh + indent() + carried;
      width = picW > 0 && picLeft ? picW & 255 : 0;
      const m = measure(first, lineTable);
      width = (width + m.w) & 255;
      lineTable = m.t;
    } else {
      // (up to the last space; all of it when the line is ended early)
      for (;;) {
        while (buf.includes(' ')) { out += buf[0]; buf = buf.slice(1); }
        if (width < limit && buf.length) { out += buf[0]; buf = buf.slice(1); continue; }
        break;
      }
      out = `${out.slice(0, -1)}\r`;
      buf = fontCh + indent() + buf;
      const m = measure(buf, lineTable);
      width = m.w;
      lineTable = m.t;
    }
    if (picLines === 0) { picW = 0; limit = 200; }
  };
  let pos = 0;
  const restOfLine = () => { let line = ''; while (pos < text.length && text[pos] !== '\r') line += text[pos++]; return line; };
  while (pos < text.length) {
    const ch = text[pos++];
    if (ch === '#') {
      const cond = restOfLine().trim();
      if (conds[cond] && holds(conds[cond])) { pos += 1; flush(); flush(); }
      else while (pos < text.length && text[pos] !== '#') pos += 1;
    } else if (ch === '^') {
      flush(); pos += 1;
    } else if (ch === '~') {
      const words = restOfLine().trim().split(/\s+/);
      pos += 1;
      const name = (words[0] || '') + String(words[1] || '').charAt(0).toUpperCase();
      picLeft = name.endsWith('L');
      picW = Number(words[2]) || 0;
      limit = picLeft ? 200 : 200 - picW;
      let h = (Number(words[3]) || 0) + 10;
      if (h % 10) h += 10;
      picLines = Math.floor(h / 10);
      flush();
      buf = `~${name}${buf}`;
      if (picW === 255) { limit = 200; count += picLines; out += '\r'.repeat(picLines); picLines = 0; }
    } else if (ch === 'ß' || (ch >= '\r' && printable(ch)) || (ch >= '\r' && ch < ' ')) {
      const c = ch < ' ' ? ' ' : ch;
      buf += c;
      width = (width + (c === 'ß' ? 7 : W[table](c) - 1)) & 255;
      if (width > limit) flush();
    } else if (ch === 'ⁿ' || ch === '²') {
      fontCh = ch; buf += ch; table = ch === 'ⁿ' ? 1 : 0;
    }
  }
  flush();
  return { out, count };
}

