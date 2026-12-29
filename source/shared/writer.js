// The line said in a conversation as ROCK.EXE's writer puts it on the picture (0BB7:0FF5..), for both pages (web/app.js
// drawLine, vr/dialogue.js): its lines and where they stand, and how far it is written at a time -- and how both it and
// the answers are wrapped, each its own way (wrapSaid, wrapAnswer). Written out letter by
// letter, eight lines a second, the mouth moving meanwhile. A paragraph -- `\` in the text -- is a pause and a gap: at
// it the writer lets the mouth close (its animation run to its rest) and waits 8 retraces more, then goes on 14 pixels
// lower instead of 10 (0BB7:133D..1394).

const TICK = 1000 / 70;
export const LINE = 10, PARAGRAPH = 14;

/** `paragraphs` each its wrapped lines (at most `max` lines in all); `ticks` the mouth's step (its `sprech`'s, 11 if
 *  none): { lines: [{ text, y }] (y from the first line's), total letters, breaks (letters written before each pause),
 *  pauseMs, ms (written out, the pauses included) }. */
export function layLine(paragraphs, { ticks = 11, max = 10 } = {}) {
  const lines = [], breaks = [];
  let y = 0, letters = 0;
  paragraphs.forEach((para, p) => {
    if (p && lines.length && lines.length < max) { breaks.push(letters); y += PARAGRAPH - LINE; }
    for (const text of para) {
      if (lines.length >= max) return;
      lines.push({ text, y }); y += LINE; letters += text.length;
    }
  });
  // (the mouth closing: one of its steps at most -- where its animation stands then is not known here -- and the
  // 8 retraces after it)
  const pauseMs = (ticks + 8) * TICK, writeMs = lines.length ? Math.max(100, 125 * lines.length) : 0;
  return { lines, total: letters, breaks, pauseMs, writeMs, ms: writeMs + breaks.length * pauseMs };
}

/** How far `L` (layLine's) is written `t` ms after it began: { shown letters, talking (the mouth moving: writing, not
 *  in a pause) }. */
export function writtenAt(L, t) {
  if (!L.total) return { shown: 0, talking: false };
  const rate = L.total / L.writeMs;
  let left = t;
  for (const b of L.breaks) {
    const at = b / rate;
    if (left < at) break;
    if (left < at + L.pauseMs) return { shown: b, talking: false };
    left -= L.pauseMs;
  }
  const shown = Math.min(L.total, Math.floor(left * rate));
  return { shown, talking: shown < L.total };
}

/** The line said wrapped to `limit` pixels as the writer does (0BB7:150C..1547 a word's letters, 11FE..12F2 its end):
 *  at the spaces; a `-` before a..z is no letter, not written; the first `-` of a word, either kind, is the one place
 *  it may be broken -- a word that does not fit on the line is broken there if the part before it and a `-` fit
 *  (the drawn one's rest after it, the other's from the letter after it); else it goes to the next line whole.
 *  `width(text)` a line's pixels. */
export function wrapSaid(text, limit, width) {
  const out = [];
  let line = '';
  for (const raw of String(text).split(/\s+/).filter(Boolean)) {
    let word = '', cut = -1, drawn = false;
    for (let i = 0; i < raw.length; i++) {
      if (raw[i] === '-') {
        const hidden = /[a-z]/.test(raw[i + 1] ?? '');
        if (cut < 0) { cut = word.length; drawn = !hidden; }
        if (hidden) continue;
      }
      word += raw[i];
    }
    const next = line ? `${line} ${word}` : word;
    if (width(next) <= limit) { line = next; continue; }
    const part = cut > 0 ? `${line ? `${line} ` : ''}${word.slice(0, cut)}-` : null;
    if (part && width(part) <= limit) { out.push(part); line = word.slice(drawn ? cut + 1 : cut); continue; }
    if (line) out.push(line);
    line = word;
  }
  if (line) out.push(line);
  return out;
}

/** An answer wrapped to `limit` pixels as the game lays them out (0BB7:01FF..0274, 02FD..0604): every `-` before a..z
 *  gone first -- "Konto-stand" reads "Kontostand" -- then at the last space that fits, no word ever broken. */
export function wrapAnswer(text, limit, width) {
  const out = [];
  let line = '';
  for (const word of String(text).replace(/-(?=[a-z])/g, '').split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (width(next) <= limit || !line) { line = next; continue; }
    out.push(line);
    line = word;
  }
  if (line) out.push(line);
  return out;
}
