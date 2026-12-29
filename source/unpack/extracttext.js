// Ported from tools/extract.py convert_text: each text resource of raw/ written under text/ in the shape it has.
// Only .par, .vb, .dsc and the real .txt files are prose; .mix is a resource list and .cm a record table with
// dialogue appended, so those are parsed or split rather than poured through a codec.

import * as gametext from './vision/gametext.js';

export async function convertText(out, ctx, raw = 'raw', dest = 'text') {
  ctx.log('== text');
  const kinds = new Map(), count = (k) => kinds.set(k, (kinds.get(k) || 0) + 1);
  let lines = 0;
  const dirs = [...out.walk(raw)];
  for (const [d, [dirpath, , files]] of dirs.entries()) {
    const rel = dirpath === raw ? '' : dirpath.slice(raw.length + 1);
    const outdir = rel ? `${dest}/${rel}` : dest;
    for (const fn of files) {
      const ext = fn.slice(fn.lastIndexOf('.') + 1).toLowerCase();
      const data = gametext.load(out, `${dirpath}/${fn}`, ext);
      if (data === null) continue;
      const write = (suffix, text) => out.write(`${outdir}/${fn}${suffix}`, text);
      if (ext === 'cm') {
        const found = gametext.strings(data);
        lines += found.length;
        write('.lines.txt', `${found.join('\n')}\n`);
        out.write(`${outdir}/${fn}.bin`, data);
        count('dialogue');
      } else if (ext === 'mix') {
        write('.txt', gametext.mixText(data));
        count('scene list');
      } else if (ext === 'dsc') {
        write('.txt', gametext.dscText(data));
        count('hotspot script');
      } else if (ext === 'par' || ext === 'vb') {
        write('.txt', gametext.scriptText(data));
        count('script');
      } else if (gametext.isText(data)) {
        write('.txt', gametext.decode(data));
        count('plain text');
      } else count('binary, left in raw/');
    }
    ctx.progress((d + 1) / dirs.length);
  }
  for (const [k, v] of [...kinds].sort((a, b) => b[1] - a[1])) ctx.log(`   ${String(v).padStart(5)} ${k}`);
  ctx.log(`   ${lines} dialogue strings recovered`);
}
