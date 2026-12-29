// The Notizbuch, for both pages: ROCK.EXE's notebook (unit 026E: the whole 026E:276F..28F9, its editor loop
// 026E:1E2C..276E, a line wrapped 026E:1AC2) -- 'N' wherever the game takes keys (026E:0975, the corridor
// 05FD:0B64), the text typed in, ESC to close. The pages draw it (the box grafix\loadsave.blk at (60,20), the
// title at (126,29), ten lines in the narrow font from (69,48), ten pixels apart); this is the text and its keys.
//
// Changed from the original (README): the text is kept with each save, not in the one DATA\notebook.txt for every
// game (the user's wish), the file's text (notebook.txt) a new game's; and a line's spaces kept as typed -- the
// original's reader dropped those around # < = > (its line parser, shared by every DATA file), so a note "3 = 4"
// came back "3=4". The cursor a line over the text, not a `|` in it (NOTEBOOK_CURSOR). PgUp and PgDn keep the cursor in view (the original's could leave it off the page), and
// Ctrl-Y counts as an edit (the original kept its file unchanged after only lines deleted).

/** The original's limits: a line wrapped past 180 pixels (026E:1B26, 0B4h), 98 characters a line at most (its
 *  strings' 62h), typing and Enter ignored from 168 lines (0A8h), a wrap's new lines up to 178 (026E:1BEA, 0B2h);
 *  ten lines shown, PgUp/PgDn nine. */
export const NOTEBOOK = { width: 180, maxChars: 98, typeLimit: 168, wrapLimit: 178, rows: 10, page: 9,
  box: { x: 60, y: 20 }, title: { text: 'Notizblock', x: 126, y: 29 }, text: { x: 69, y: 48, w: 184, step: 10 } };

/** The file's lines -- its count first, then each (CRLF or LF) -- every space kept; null for no text. */
export function parseNotebook(text) {
  if (typeof text !== 'string' || !text.length) return null;
  const all = text.replace(/\r\n?/g, '\n').split('\n');
  const n = parseInt(all[0], 10);
  const lines = (Number.isFinite(n) ? all.slice(1, 1 + n) : all.slice(1)).map((l) => l.slice(0, NOTEBOOK.maxChars));
  while (Number.isFinite(n) && lines.length < n) lines.push('');
  return lines.length ? lines : [''];
}

/** The lines as the original wrote its file: the count, then each line, CRLF after every one. */
export const formatNotebook = (lines) => [String(lines.length), ...lines].map((l) => l + '\r\n').join('');

/** Lines a save brought (an array of strings), else null: an old save has none. */
export const notebookFromSave = (v) =>
  Array.isArray(v) && v.length && v.every((l) => typeof l === 'string') ? v.map((l) => l.slice(0, NOTEBOOK.maxChars)) : null;

/**
 * The editor: `lines` (copied), `measure(s)` a string's width in pixels (the narrow font's: gamefont.js widthOf
 * with font.widths1). `row`, `col` the cursor (col 0 before the first character), `top` the first line shown.
 * A line ending in a space is continued on the next (the original's mark: what a wrap leaves).
 */
export class Notebook {
  constructor(lines, measure) {
    this.lines = (lines?.length ? lines : ['']).slice();
    this.measure = measure;
    this.row = 0; this.col = 0; this.top = 0;
    this.edited = false;
  }

  get line() { return this.lines[this.row]; }

  /** A key (a KeyboardEvent's `key` and `ctrlKey`): true if it was the notebook's, 'close' for ESC. */
  key({ key, ctrlKey = false }) {
    const L = this.lines;
    if (key === 'Escape') return 'close';
    if (ctrlKey && (key === 'y' || key === 'Y')) {          // Ctrl-Y: the line deleted, the only one emptied
      if (L.length > 1) L.splice(this.row, 1); else L[0] = '';
      this.row = Math.min(this.row, L.length - 1); this.col = 0;
      return this.done(true);
    }
    if (ctrlKey) return false;
    switch (key) {
      case 'ArrowLeft':
        if (this.col > 0) this.col--; else if (this.row > 0) { this.row--; this.col = this.line.length; }
        return this.done();
      case 'ArrowRight':
        if (this.col < this.line.length) this.col++; else if (this.row < L.length - 1) { this.row++; this.col = 0; }
        return this.done();
      case 'ArrowUp': return this.moveTo(this.row - 1);
      case 'ArrowDown': return this.moveTo(this.row + 1);
      case 'PageUp': this.top -= NOTEBOOK.page; return this.moveTo(this.row - NOTEBOOK.page);
      case 'PageDown': this.top += NOTEBOOK.page; return this.moveTo(this.row + NOTEBOOK.page);
      case 'Home': this.col = 0; return this.done();
      case 'End': this.col = this.line.length; return this.done();
      case 'Enter': {
        if (L.length >= NOTEBOOK.typeLimit) return true;
        const line = this.line;
        const before = line.slice(0, this.col).replace(/ +$/, ''), rest = line.slice(this.col);
        L[this.row] = before;
        if (line.endsWith(' ') && this.row < L.length - 1) {  // a continued line: the rest goes on the next
          L[this.row + 1] = rest + L[this.row + 1];
          this.wrap(this.row + 1);
        } else L.splice(this.row + 1, 0, rest);
        this.row++; this.col = 0;
        return this.done(true);
      }
      case 'Backspace':
        if (this.col > 0) {
          L[this.row] = this.line.slice(0, this.col - 1) + this.line.slice(this.col); this.col--;
        } else if (this.row > 0) {                               // at the start: joined onto the line before
          const prev = L[this.row - 1];
          L[this.row - 1] = prev + this.line; L.splice(this.row, 1);
          this.row--; this.col = prev.length;
          this.wrap(this.row);
        } else return true;
        return this.done(true);
      case 'Delete':
        if (this.col < this.line.length) L[this.row] = this.line.slice(0, this.col) + this.line.slice(this.col + 1);
        else if (this.row < L.length - 1) {                      // at the end: the next line pulled up
          L[this.row] += L[this.row + 1]; L.splice(this.row + 1, 1);
          this.wrap(this.row);
        } else return true;
        return this.done(true);
    }
    if (typeof key !== 'string' || [...key].length !== 1 || key < ' ') return false;
    if (L.length >= NOTEBOOK.typeLimit || this.line.length >= NOTEBOOK.maxChars) return true;
    L[this.row] = this.line.slice(0, this.col) + key + this.line.slice(this.col);
    this.col += key.length;
    this.wrap(this.row);
    return this.done(true);
  }

  /** The cursor to line `r` (clamped) at the pixel column it had (026E: Up/Down keep x). */
  moveTo(r) {
    const x = this.measure(this.line.slice(0, this.col));
    this.row = Math.max(0, Math.min(this.lines.length - 1, r));
    const line = this.line;
    let c = 0;
    while (c < line.length && this.measure(line.slice(0, c + 1)) <= x) c++;
    this.col = c;
    return this.done();
  }

  /** Line `i` wrapped while too wide (026E:1AC2): broken after its last space that leaves the part before it under
   *  180 pixels -- the space kept at the end, the mark of a continued line -- else (no space, or none early enough)
   *  cut after the last character that fits; the rest put before the next line if this one was continued, else on
   *  a new line of its own; the next then wrapped in turn. The cursor stays with its character. */
  wrap(i) {
    const L = this.lines, { width, maxChars, wrapLimit } = NOTEBOOK;
    while (i < L.length && (this.measure(L[i]) > width || L[i].length > maxChars)) {
      const line = L[i];
      let cut = -1;
      for (let s = line.lastIndexOf(' '); s > 0; s = line.lastIndexOf(' ', s - 1)) {
        if (s + 1 <= maxChars && this.measure(line.slice(0, s)) < width && s + 1 < line.length) { cut = s + 1; break; }
      }
      if (cut < 0) {
        cut = 1;
        while (cut < line.length && cut < maxChars && this.measure(line.slice(0, cut + 1)) <= width) cut++;
      }
      const first = line.slice(0, cut), rest = line.slice(cut);
      L[i] = first;
      const onto = line.endsWith(' ') && i < L.length - 1 || L.length >= wrapLimit && i < L.length - 1;
      if (onto) L[i + 1] = rest + L[i + 1];
      else { L.splice(i + 1, 0, rest); if (this.row > i) this.row++; }
      if (this.row === i && this.col > cut) { this.row = i + 1; this.col -= cut; }
      i++;
    }
  }

  /** After a key: the view keeping the cursor on the page. */
  done(edit = false) {
    if (edit) this.edited = true;
    const { rows } = NOTEBOOK, n = this.lines.length;
    this.col = Math.min(this.col, this.line.length);
    this.top = Math.max(0, Math.min(this.top, n - rows));
    if (this.row < this.top) this.top = this.row;
    if (this.row >= this.top + rows) this.top = this.row - rows + 1;
    return true;
  }

  /** The lines shown: `{ text, row, cursor }` -- `cursor` the column of the `|` on the cursor's line, else -1. */
  view() {
    const out = [];
    for (let k = 0; k < NOTEBOOK.rows; k++) {
      const r = this.top + k;
      if (r >= this.lines.length) break;
      out.push({ text: this.lines[r], row: r, cursor: r === this.row ? this.col : -1 });
    }
    return out;
  }
}

/** The original's colours while the notebook is open (026E:305E sets 248..255): the box's three greys -- its
 *  picture's three reds by brightness, shadow, face, light -- and the text's. */
export const NOTEBOOK_COLOURS = { shadow: [81, 81, 81], face: [162, 162, 162], light: [243, 243, 243] };

/** grafix\loadsave.blk's pixels (an ImageData's `data`, RGBA) in the box's greys, in place: its reds by brightness. */
export function greyBox(data) {
  const reds = [...new Set(Array.from({ length: data.length / 4 }, (_, i) => data[4 * i]))].sort((a, b) => a - b);
  const to = [NOTEBOOK_COLOURS.shadow, NOTEBOOK_COLOURS.face, NOTEBOOK_COLOURS.light];
  const of = (r) => to[Math.min(2, Math.round(reds.indexOf(r) * 2 / Math.max(1, reds.length - 1)))];
  for (let i = 0; i < data.length; i += 4) { const c = of(data[i]); data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; data[i + 3] = 255; }
  return data;
}

/** The cursor over its line (ours -- the original put a `|` in the line, which pushed the rest of it on, and font 1's
 *  is hollow, its middle an entry the notebook does not set: the user's): a line a pixel wide, black, the strip's
 *  height, on the column the characters either side share (their edge). */
export const NOTEBOOK_CURSOR = { colour: '#000', w: 1, h: 10 };

/** The notebook drawn on `g` with its box's top left at (ox, oy), in game pixels (the caller scales): `box` the grey
 *  box (greyBox), `title` the font's white sheet, `text` its narrow yellow one ('1gelb'); `drawText` gamefont.js's.
 *  Each line's strip filled first (026E: colour 250), the cursor over its line (NOTEBOOK_CURSOR, never blinking). */
export function drawNotebook(g, nb, font, { box, title, text }, drawText, ox = 0, oy = 0) {
  const { box: B, title: T, text: X } = NOTEBOOK;
  if (box) g.drawImage(box, ox, oy);
  if (title && font) drawText(g, font, title, T.text, ox + T.x - B.x, oy + T.y - B.y);
  const [r, gr, b] = NOTEBOOK_COLOURS.face;
  let at = null;
  nb.view().forEach((l, k) => {
    const x = ox + X.x - B.x, y = oy + X.y - B.y + k * X.step;
    g.fillStyle = `rgb(${r}, ${gr}, ${b})`;
    g.fillRect(x, y, X.w, X.step);
    if (!text || !font) return;
    if (l.cursor < 0) { drawText(g, font, text, l.text, x, y, font.widths1); return; }
    // (the line in two parts, the second where the first ends: the same as in one -- and where the cursor goes)
    const cx = drawText(g, font, text, l.text.slice(0, l.cursor), x, y, font.widths1);
    drawText(g, font, text, l.text.slice(l.cursor), cx, y, font.widths1);
    at = { x: cx, y };
  });
  if (at) {   // (only where the text is drawn: /web's text layer)
    const C = NOTEBOOK_CURSOR;
    g.fillStyle = C.colour;
    g.fillRect(at.x, at.y, C.w, C.h);
  }
}
