// The page's FXDRIVER (vr/opldriver.js) in an AudioWorklet: the page's messages at the frame they arrive, two
// outputs -- the music's voices, the effects' -- and `{ stopped: true }` back when a song ends (`song out`/`wait`'s
// fade at its last, or its order list over).
import { Fxdriver } from './opldriver.js';

class OplProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.driver = new Fxdriver(sampleRate);
    this.driver.onStopped = () => this.port.postMessage({ stopped: true });
    this.port.onmessage = (e) => this.driver.post(e.data, currentFrame);
  }
  process(_inputs, outputs) {
    const music = outputs[0][0], fx = outputs[1][0];
    this.driver.block(music, fx, currentFrame, music.length);
    return true;
  }
}
registerProcessor('opl', OplProcessor);
