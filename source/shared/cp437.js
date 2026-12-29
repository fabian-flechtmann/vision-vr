// Code page 437, the game's characters: its upper half as text, both ways.

/** Code page 437's upper half, 80h..FFh. */
export const CP437_HI = 'ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢£¥₧ƒáíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■ ';

/** The upper half's letters the game's writers print (80h..9Fh: the accented ones, ¢ £ ¥ ₧ ƒ). */
export const CP437_PRINTABLE = CP437_HI.slice(0, 32);

/** Code page 437 bytes as a JS string. */
export function text(b) {
  return Array.from(b, (c) => (c < 0x80 ? String.fromCharCode(c) : CP437_HI[c - 0x80])).join('');
}

/** One character in code page 437 (the game's), null if it has none. */
export const cp437 = (ch) => {
  const c = ch.codePointAt(0);
  if (c < 0x80) return c;
  const i = CP437_HI.indexOf(ch);
  return i < 0 ? null : 0x80 + i;
};
