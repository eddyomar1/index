import { end } from './cabin';

export const greeting = end + 0.2;
export const duration = 2;

// Sweep the pitch and two vocal resonances from a nasal "mi" to an open "au".
export function createMeow() {
  const context = new AudioContext();
  const rate = context.sampleRate;
  const buffer = context.createBuffer(1, duration * rate, rate);
  const data = buffer.getChannelData(0);
  let phase = 0;
  for (let i = 0; i < data.length; i++) {
    const t = i / rate,
      p = t / duration;
    const f = 430 + 275 * (1 - Math.exp(-t * 9)) - 352 * p ** 1.6 + 8 * Math.sin(t * 39);
    phase += (2 * Math.PI * f) / rate;
    const a = Math.sin(Math.PI * p);
    const formant = 2200 - 1350 * p;
    let sample = 0;
    for (let n = 1; n <= 8; n++) {
      sample +=
        Math.sin(phase * n) * (0.48 / n + 0.3 * Math.exp(-(((n * f - formant) / 410) ** 2)));
    }
    data[i] = sample * 0.19 * Math.min(1, t * 16) * a ** 0.55;
  }
  let voice: AudioBufferSourceNode | undefined;
  function stop() {
    voice?.stop();
    voice?.disconnect();
    voice = undefined;
  }
  function sync(time: number) {
    const offset = time - greeting;
    if (offset < 0 || offset >= duration) {
      stop();
      return;
    }
    if (voice) return;
    voice = context.createBufferSource();
    voice.buffer = buffer;
    voice.connect(context.destination);
    voice.start(0, offset);
  }
  return {
    sync,
    stop,
    close() {
      stop();
      void context.close();
    },
  };
}
