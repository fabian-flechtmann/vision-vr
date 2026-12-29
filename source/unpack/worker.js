// The unpacking's worker (store.js unpackAndKeep): the picked zip read (zip.js), unpacked (index.js), kept in the Cache
// Storage (store.js keep) -- here, not sent back to the page. Tells its progress: the unpacking 0..0.9, keeping the rest.

import { Files } from './files.js';
import { unpack } from './index.js';
import { keep } from './store.js';
import { unzip } from './zip.js';

self.onmessage = async ({ data }) => {
  try {
    const t0 = performance.now(), game = new Files();
    postMessage({ progress: 0, what: 'zip' });
    for (const [p, bytes] of Object.entries(await unzip(await data.zip.arrayBuffer()))) game.write(p, bytes);
    let what = '';
    const out = await unpack(game, { log: (s) => { if (s.startsWith('== ')) what = s.slice(3); }, progress: (f) => postMessage({ progress: 0.9 * f, what }) });
    const t1 = performance.now();
    postMessage({ progress: 0.9, what: 'keep' });
    await keep(out, (f) => postMessage({ progress: 0.9 + 0.1 * f, what: 'keep' }));
    postMessage({ done: { files: out.map.size, ms: Math.round(performance.now() - t0), unpackMs: Math.round(t1 - t0), keepMs: Math.round(performance.now() - t1) } });
  } catch (e) {
    postMessage({ error: String(e?.stack || e) });
  }
};
