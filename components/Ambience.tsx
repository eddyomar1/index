import { useEffect, useRef, useState } from 'react';

// A quiet pentatonic loop. Schedule each chime against the audio clock.
function playLoop(context: AudioContext) {
  const notes = [220, 329.63, 493.88, 587.33, 440, 329.63, 293.66, 164.81];
  const schedule = () => {
    const start = context.currentTime;
    notes.forEach((frequency, index) => {
      const voice = context.createOscillator();
      const volume = context.createGain();
      const time = start + index * 1.5;
      voice.frequency.value = frequency;
      volume.gain.setValueAtTime(0, time);
      volume.gain.linearRampToValueAtTime(0.045, time + 0.35);
      volume.gain.exponentialRampToValueAtTime(0.0001, time + 5);
      voice.connect(volume).connect(context.destination);
      voice.start(time);
      voice.stop(time + 5);
    });
  };
  schedule();
  return window.setInterval(schedule, notes.length * 1500);
}

export default function Ambience() {
  const sound = useRef<AudioContext | null>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const context = sound.current;
    if (!playing || !context) return;
    const timer = playLoop(context);
    const pause = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener('visibilitychange', pause);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', pause);
      void context.close();
      sound.current = null;
    };
  }, [playing]);
  function toggle() {
    if (playing) {
      setPlaying(false);
      return;
    }
    try {
      sound.current = new AudioContext();
      setPlaying(true);
    } catch {
      setFailed(true);
    }
  }
  return (
    <button
      type="button"
      className="ambience"
      disabled={failed}
      onClick={toggle}
      aria-label="Sonido ambiental"
      aria-pressed={playing}
    >
      <span aria-hidden="true">
        {[7, 14, 20, 11, 16, 6].map((height, index) => (
          <i key={height} style={{ height, animationDelay: index * -0.17 + 's' }} />
        ))}
      </span>
      {failed ? 'Sin audio' : playing ? 'Sonido on' : 'Sonido off'}
    </button>
  );
}
