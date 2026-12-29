// The game's font, as ROCK.EXE's text routine sets it (008D:109C), for both pages: scenes.json's `font` -- its glyphs
// on the sheets, font 1's own widths (`widths1`) -- placed, measured, drawn and wrapped. (The conversations' line and
// answers are wrapped their own way: shared/writer.js.)

/** A space in font 0: 6 pixels on (a glyph's advance is its width less one: neighbours share their black edge). */
export const SPACE = 6;

/** A character's glyph: the backtick the apostrophe's -- ROCK.EXE's table (DS:01DD) gives both 0DA0: "Was gibt`s?",
 *  "Ricky`s Privatdetek." -- an unknown one the `?`. */
export const glyphOf = (font, ch) => font.glyphs[ch === '`' ? "'" : ch] || font.glyphs[ch.toUpperCase()] || font.glyphs['?'];

/** Each glyph of `line` placed from `x`: `each(glyph, x, w)`, the glyph drawn `w` wide -- font 1's own width with
 *  `widths` (its table), else its own -- the next a pixel back; a space 6 (font 1: its table's, less one); a soft
 *  hyphen nothing. Returns the x after it. */
export function layGlyphs(font, line, x, widths, each) {
  for (const raw of line) {
    const ch = raw === '`' ? "'" : raw;
    if (ch === ' ') { x += widths ? (widths[' '] ?? 4) - 1 : SPACE; continue; }
    if (ch === '­') continue;
    const g = glyphOf(font, ch);
    if (!g) continue;
    const w = widths?.[ch] ?? g[2];
    each(g, x, w);
    x += w - 1;
  }
  return x;
}

/** A line's width in pixels (its first column on: `layGlyphs` from 1). */
export const widthOf = (font, line, widths = null) => layGlyphs(font, line, 1, widths, () => {});

/** A line drawn on `ctx` from `sheet` (one of the font's, a colour each) at (x, y); returns where the next glyph would go. */
export const drawText = (ctx, font, sheet, line, x, y, widths = null) =>
  layGlyphs(font, line, x, widths, (g, gx, w) => ctx.drawImage(sheet, g[0], g[1], w, g[3], gx, y, w, g[3]));

/** `text` wrapped to `limit` pixels -- a room's printed text, a title: at the spaces, a word that does not fit broken at
 *  its last hyphenation point that still does (a `-` between two lower-case letters -- "natür-lich" -- shown only
 *  there), else whole on the next line; `\n` a new line (an empty one too). Nothing for no text. */
export function wrapText(font, text, limit) {
  const soft = (t) => String(t).replace(/(?<=[a-zäöüß])-(?=[a-zäöüß])/g, '­');
  const width = (l) => widthOf(font, l);
  if (!String(text ?? '').trim()) return [];
  const out = [];
  for (const part of String(text).split('\n')) {
    let line = '';
    for (let word of soft(part).split(/\s+/).filter(Boolean)) {
      for (;;) {
        const next = line ? `${line} ${word}` : word;
        if (width(next) <= limit) { line = next; break; }
        const cuts = [...word.matchAll(/­/g)].map((m) => m.index).reverse();
        const cut = cuts.find((i) => width(`${line ? `${line} ` : ''}${word.slice(0, i)}-`) <= limit);
        if (cut !== undefined) { out.push(`${line ? `${line} ` : ''}${word.slice(0, cut)}-`); word = word.slice(cut + 1); line = ''; continue; }
        if (line) { out.push(line); line = ''; continue; }
        line = word; break;                 // (longer than the line: as it is)
      }
    }
    out.push(line);
  }
  return out.map((l) => l.replace(/­/g, ''));
}
