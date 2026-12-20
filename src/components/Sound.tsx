import { createContext, useContext, useEffect, useRef } from "react";
import type { Story } from "../data/site-content";

type Cue = "paper" | "gift" | "star" | "photo" | "open";
type Engine = {
  ctx: AudioContext;
  noise: AudioBuffer;
  master: GainNode;
  wind: GainNode;
};
const Sound = createContext<(type: Cue) => void>(() => {});
export const useCue = () => useContext(Sound);

// Filter a single reusable noise bed for changing wind and short paper sounds.
function createEngine(volume: number): Engine {
  const ctx = new AudioContext();
  const master = ctx.createGain(),
    wind = ctx.createGain();
  master.gain.value = volume;
  master.connect(ctx.destination);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource(),
    low = ctx.createBiquadFilter();
  source.buffer = noise;
  source.loop = true;
  low.frequency.value = 490;
  const lfo = ctx.createOscillator(),
    sweep = ctx.createGain();
  lfo.frequency.value = 0.095;
  sweep.gain.value = 205;
  lfo.connect(sweep).connect(low.frequency);
  wind.gain.value = 0;
  source.connect(low).connect(wind).connect(master);
  source.start();
  lfo.start();
  return { ctx, noise, master, wind };
}
function playCue({ ctx, noise, master }: Engine, type: Cue) {
  const now = ctx.currentTime;
  if (type === "paper" || type === "gift") {
    for (const offset of [0, 0.19]) {
      const n = ctx.createBufferSource(),
        g = ctx.createGain(),
        filter = ctx.createBiquadFilter();
      n.buffer = noise;
      filter.type = "bandpass";
      filter.frequency.value = type === "paper" ? 1700 : 900;
      n.connect(filter).connect(g).connect(master);
      const t = now + offset;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.29);
      n.start(t);
      n.stop(t + 0.3);
    }
  }
  const notes = {
    photo: [783.99],
    paper: [],
    gift: [523, 659, 784, 1046],
    open: [392, 523, 659],
    star: [1046, 1318, 1568],
  }[type];
  notes.forEach((hz, i) => {
    const tone = ctx.createOscillator(),
      g = ctx.createGain();
    const t = now + i * 0.095 + (type === "gift" ? 0.25 : 0);
    tone.frequency.value = hz;
    tone.connect(g).connect(master);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.075, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
    tone.start(t);
    tone.stop(t + 1.25);
  });
}
export function Soundscape({
  track,
  children,
}: {
  track?: Story["music"];
  children: React.ReactNode;
}) {
  const audio = useRef<HTMLAudioElement>(null),
    engine = useRef<Engine | null>(null);
  const started = useRef(false);
  function resume() {
    if (!started.current) return;
    const a = audio.current;
    if (a && a.paused) {
      a.volume = 0.55;
      // Mobile browsers may require another gesture after an async password check.
      void a.play().catch(() => {});
    }
  }
  useEffect(() => {
    resume();
    document.addEventListener("click", resume);
    document.addEventListener("keydown", resume);
    function visible() {
      if (!document.hidden) resume();
    }
    document.addEventListener("visibilitychange", visible);
    return () => {
      document.removeEventListener("click", resume);
      document.removeEventListener("keydown", resume);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [track?.path]);
  useEffect(
    () => () => {
      engine.current?.ctx.close();
      engine.current = null;
    },
    [],
  );
  function cue(type: Cue) {
    if (type === "open") {
      started.current = true;
      resume();
    }
    if (!started.current || !track || (!track.effects && !track.breeze)) return;
    try {
      if (!engine.current) {
        engine.current = createEngine(0.55);
        if (track.breeze)
          engine.current.wind.gain.setTargetAtTime(
            0.32,
            engine.current.ctx.currentTime,
            0.25,
          );
      }
      const e = engine.current;
      void e.ctx.resume().catch(() => {});
      if (track.effects) playCue(e, type);
    } catch {
      /* Music is independent of optional Web Audio support. */
    }
  }
  return (
    <Sound.Provider value={cue}>
      {track && (
        <audio ref={audio} hidden preload="metadata" loop src={track.path} />
      )}
      {children}
    </Sound.Provider>
  );
}
