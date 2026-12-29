// A variable in a line's text (`@vorname$`, `@tom4`), and the space after it. In the game's text that space ends the
// name and is not shown -- `@vorname$ .` reads "Hans.", `@tom4  Rocks` (two spaces) "250 Rocks" -- and its writers
// always followed it with punctuation, a second space or the line's end. Ours eats it only then, not before a letter
// or digit: our own lines written as anyone would -- `@ritazeit$ statt` "2:12 statt" -- the user's. Every original line
// reads as before but one, which the old rule glued: mrmed/planint #2's `@nachname$ sein`, now "... sein".
export const VAR_REF = /@(\w+\$?)(?: (?![\p{L}\p{N}]))?/gu;

/** A number as the game writes it into text: at least two digits -- Str(v:2), its leading space made a 0 (026E:0E97:
 *  the conversations' `@name`, 0BB7:1486 and 046D, and a script's `se a$ b` appending one): 0 is "00", 5 "05". The
 *  scripts rely on it -- init.par tests an empty name by appending `alex` (0) and comparing with `00`, `34200300.par`
 *  `if beruf$=00` after `se beruf$ ata`. */
export function numberText(n) {
  return String(n).padStart(2, '0');
}

/** A space before , . ! ? : ; not shown -- unless that is the first of `..`: "und ..." keeps it -- and not the one
 *  ending a variable's name, which goes with the name (VAR_REF). ROCK.EXE's writers do it to a line before anything
 *  else (0BB7:1015..1059 the line said, 0BB7:01FF..0249 an answer). */
function dropSpaces(text) {
  let out = '', name = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '@') name = true;
    if (ch === ' ') {
      if (name) name = false;
      else if ('!,.:;?'.includes(text[i + 1] ?? '') && text[i + 2] !== '.') continue;
    }
    out += ch;
  }
  return out;
}

/** The speech a conversation's speaker word gives their lines (0D4D:03D6..0407, the word upper-cased, `!` dropped,
 *  0D4D:0150..01B9): 'oleg' his rolled R (DS:3C21), 'zeng' his R as L (DS:3C22), else null. Their own lines only --
 *  0BB7:0FF5, the line said -- never your answers. */
export function accentOf(speaker) {
  const s = String(speaker ?? '').replace(/^!/, '').toUpperCase();
  return s === 'OLEG' ? 'oleg' : s === 'ZENG' ? 'zeng' : null;
}

/** Oleg's: an `r` after every R or r, in the line as written, before its variables are filled in (0BB7:1062..10B7, in
 *  the pass that drops spaces) -- not inside an `@name` (to its space: 1015), not before an `r` (lower case) or after
 *  another R or r: "Brodsky" "Brrodsky", "Rita" "Rrita", "Herr" and "aberrr" as they are. */
export function rolledR(text) {
  const t = String(text ?? '');
  let out = '', name = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (ch === '@') name = true;
    else if (ch === ' ') name = false;
    out += ch;
    if (!name && ch.toUpperCase() === 'R' && t[i + 1] !== 'r' && (t[i - 1] ?? '').toUpperCase() !== 'R') out += 'r';
  }
  return out;
}

/** Zeng's: R and r drawn as L and l -- each word as it is drawn, after it was measured (0BB7:0FB7, 6 off the letter:
 *  called at 12B6, 12F7, 15A6), so the lines break as with the R; filled-in values too. A word broken at its hyphen
 *  keeps the R in its first half (12A4..12D1) -- not copied: the whole line. */
export const rToL = (line) => String(line).replace(/R/g, 'L').replace(/r/g, 'l');

/** A line's variables filled in, as ROCK.EXE's writers do (0BB7:143A..148B the line said, 0BB7:03E3..0489 an answer):
 *  `@name$` its text, `@name` its number -- at least two digits (numberText) -- a name the game's table does not have
 *  as its lookup makes it, 0 or empty (0A11:0003). `hint(name)`: ours first -- Max's hint, `@maxtipp$`
 *  (shared/maxhints.js) -- undefined for the game's. */
export function substituteVars(text, get, hint = () => undefined) {
  return dropSpaces(String(text ?? '')).replace(VAR_REF, (whole, name) => {
    const ours = hint(name);
    if (ours !== undefined) return String(ours);
    const v = get(name);
    if (name.endsWith('$')) return typeof v === 'number' ? (v ? String(v) : '') : String(v ?? '').split('@')[0].trim();
    return numberText(Math.trunc(Number(v) || 0));
  });
}
