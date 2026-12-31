// The corridor kit's port (vr/corridorkit.js, blender/corridor.py in JavaScript) at work off the page's thread: an
// opening's cut made (`cut`: a kind of side), or the cuts others made taken in (`cuts`) and each variant asked for
// built (`jobs`) -- its parts, one mesh per material each (bake.py's export) -- and sent back, its arrays transferred.
// One kit to a worker: its caches (the cuts, the treated pieces) shared by all it builds.
import { buildVariant, cutOf, takeCut, meshPrint } from './corridorkit.js';

onmessage = ({ data }) => {
  // (a cut that fails said so -- uncaught, nothing came back and the page's load waited for it for good)
  if (data.cut) { try { postMessage({ cut: cutOf(data.cut) }); } catch (e) { postMessage({ cut: null, error: String(e?.stack || e) }); } return; }
  for (const c of data.cuts ?? []) takeCut(c);
  for (const [key, spec] of data.jobs) {
    try {
      const t0 = performance.now(), parts = buildVariant(spec), ms = performance.now() - t0, transfer = [];
      for (const mats of Object.values(parts)) for (const m of Object.values(mats)) m.print = meshPrint(m), transfer.push(m.positions.buffer, m.normals.buffer, m.uvs.buffer, m.indices.buffer);
      postMessage({ key, parts, ms }, transfer);   // (ms: its build, here -- vr.baked.portTiming)
    } catch (e) { postMessage({ key, error: String(e?.stack || e) }); }
  }
  postMessage({ done: true, first: !data.jobs.length });   // (first: the cuts taken in, nothing built -- ready for work)
};
