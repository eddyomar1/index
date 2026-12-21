import { end } from './cabin';

export const greeting = end + 0.2;
export const duration = 0.8;
export const lookDuration = 1.5;

export function voiceEnvelope(p: number) {
  if (p <= 0 || p >= 1) return 0;
  return Math.sin(Math.PI * p) ** 0.65 * (1 - 0.3 * p);
}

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
    // A quick rise, a rounded vowel and a short upward chirp.
    const f = 480 + 230 * (1 - Math.exp(-p * 12)) - 168 * p + 124 * p ** 6 + 5 * Math.sin(t * 36);
    phase += (2 * Math.PI * f) / rate;
    const a = voiceEnvelope(p);
    const formant = 1900 - 900 * p;
    let sample = 0;
    for (let n = 1; n <= 6; n++) {
      sample +=
        Math.sin(phase * n) *
        (0.55 / n ** 1.55 + 0.18 * Math.exp(-(((n * f - formant) / 410) ** 2)));
    }
    data[i] = sample * 0.21 * a;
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
