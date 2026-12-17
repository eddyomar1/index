import { useEffect, useRef, useState } from 'react';

// International Morse timings and symbols: ITU-R M.1677-1.
const alphabet: Record<string, string> = {
  A: '.-',
  B: '-...',
  C: '-.-.',
  D: '-..',
  E: '.',
  F: '..-.',
  G: '--.',
  H: '....',
  I: '..',
  J: '.---',
  K: '-.-',
  L: '.-..',
  M: '--',
  N: '-.',
  Ñ: '--.--',
  O: '---',
  P: '.--.',
  Q: '--.-',
  R: '.-.',
  S: '...',
  T: '-',
  U: '..-',
  V: '...-',
  W: '.--',
  X: '-..-',
  Y: '-.--',
  Z: '--..',
  '0': '-----',
  '1': '.----',
  '2': '..---',
  '3': '...--',
  '4': '....-',
  '5': '.....',
  '6': '-....',
  '7': '--...',
  '8': '---..',
  '9': '----.',
  '.': '.-.-.-',
  ',': '--..--',
  '?': '..--..',
  '/': '-..-.',
};

function translate(text: string) {
  let skipped = false;
  const words = text
    .normalize('NFC')
    .toLocaleUpperCase('es')
    .trim()
    .split(/\s+/u)
    .map((word) =>
      Array.from(word).flatMap((character) => {
        const unaccented = character.normalize('NFD').replace(/\p{M}/gu, '');
        const code = alphabet[character] ?? alphabet[unaccented];
        if (code) return [code];
        skipped = true;
        return [];
      }),
    )
    .filter((word) => word.length);
  return { words, skipped };
}

function scheduleMorse(context: AudioContext, words: string[][], onEnd: () => void) {
  const unit = 0.075;
  const oscillator = context.createOscillator();
  const volume = context.createGain();
  const start = context.currentTime + 0.02;
  let time = start;

  oscillator.frequency.value = 650;
  volume.gain.value = 0;
  oscillator.connect(volume).connect(context.destination);

  words.forEach((word, wordIndex) => {
    if (wordIndex) time += 7 * unit;
    word.forEach((letter, letterIndex) => {
      if (letterIndex) time += 3 * unit;
      Array.from(letter).forEach((symbol, symbolIndex) => {
        if (symbolIndex) time += unit;
        const end = time + (symbol === '.' ? unit : 3 * unit);
        volume.gain.setValueAtTime(0, time);
        volume.gain.linearRampToValueAtTime(0.12, time + 0.005);
        volume.gain.setValueAtTime(0.12, end - 0.005);
        volume.gain.linearRampToValueAtTime(0, end);
        time = end;
      });
    });
  });

  oscillator.onended = onEnd;
  oscillator.start(start);
  oscillator.stop(time);
}

export default function MorseLab() {
  const [text, setText] = useState('SOS');
  const [playing, setPlaying] = useState(false);
  const [feedback, setFeedback] = useState('');
  const audioRef = useRef<AudioContext | null>(null);
  const { words, skipped } = translate(text);
  const output = words.map((word) => word.join(' ')).join(' / ');

  useEffect(
    () => () => {
      const context = audioRef.current;
      audioRef.current = null;
      if (context) void context.close().catch(() => undefined);
    },
    [],
  );

  const stop = (message: string) => {
    const context = audioRef.current;
    audioRef.current = null;
    if (context) void context.close().catch(() => undefined);
    setPlaying(false);
    setFeedback(message);
  };

  const play = async () => {
    if (!words.length || audioRef.current) return;
    if (typeof window.AudioContext !== 'function') {
      setFeedback('Este navegador no admite la reproducción de audio.');
      return;
    }

    let context: AudioContext | undefined;
    try {
      context = new AudioContext();
      audioRef.current = context;
      setPlaying(true);
      setFeedback('Reproduciendo el mensaje.');
      await context.resume();
      if (audioRef.current !== context) return;
      scheduleMorse(context, words, () => {
        if (audioRef.current === context) stop('Reproducción terminada.');
      });
    } catch {
      if (!context || audioRef.current === context) stop('No se pudo reproducir el sonido.');
    }
  };

  return (
    <article className="morse-console" aria-labelledby="morse-title">
      <div>
        <h3 className="text-2xl font-black" id="morse-title">
          Traductor Morse
        </h3>
        <p className="mt-2 leading-7 text-slate-300">
          Escribe un mensaje y escucha sus puntos y rayas.
        </p>
      </div>
      <div className="morse-fields">
        <div>
          <label htmlFor="morse-input">Tu mensaje</label>
          <input
            id="morse-input"
            type="text"
            value={text}
            maxLength={48}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => {
              stop('');
              setText(event.target.value);
            }}
          />
        </div>
        <div>
          <p id="morse-output-label">Código Morse</p>
          <output aria-labelledby="morse-output-label" aria-live="off" htmlFor="morse-input">
            {output || 'Aquí aparecerá el mensaje.'}
          </output>
        </div>
      </div>
      {skipped ? (
        <p className="text-sm text-amber-200">Se omitieron los caracteres sin traducción.</p>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        <button
          className="button-primary"
          type="button"
          disabled={!output}
          onClick={() => {
            if (playing) stop('Reproducción detenida.');
            else void play();
          }}
        >
          {playing ? 'Detener audio' : 'Escuchar Morse'}
        </button>
        <p className="text-sm text-slate-300" role="status">
          {feedback}
        </p>
      </div>
    </article>
  );
}
