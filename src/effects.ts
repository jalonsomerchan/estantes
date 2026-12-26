import confetti from "canvas-confetti";
import { useStore } from "./store";
const music = new Audio("/music.mp3");
music.loop = true;
music.volume = 0.17;
let audio: AudioContext;
export function sync() {
  if (useStore.getState().settings.Música && !document.hidden)
    void music.play().catch(() => {});
  else music.pause();
}
document.addEventListener("visibilitychange", sync);
document.addEventListener("pointerdown", () => {
  sync();
  audio ??= new AudioContext();
  void audio.resume();
});
export function sound(kind = 0) {
  const s = useStore.getState().settings;
  if (s.Vibración && kind) navigator.vibrate?.(kind > 1 ? 35 : 10);
  if (!s.Efectos || !audio) return;
  const tones = [[530], [355], [660, 880, 1320], [523, 659, 784, 1046, 1568]][
    kind
  ];
  tones.forEach((hz, i) => {
    const osc = audio.createOscillator(),
      gain = audio.createGain(),
      t = audio.currentTime + i * 0.085;
    osc.frequency.setValueAtTime(hz, t);
    osc.frequency.exponentialRampToValueAtTime(
      hz * (kind < 2 ? 0.65 : 1.02),
      t + 0.09,
    );
    gain.gain.setValueAtTime(0.085, t);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      t + (kind < 2 ? 0.13 : 0.49),
    );
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + 0.5);
  });
}
export function celebrate(win: boolean, el: HTMLElement) {
  sound(win ? 3 : 2);
  if (!useStore.getState().settings.Animaciones) return;
  const r = el.getBoundingClientRect();
  if (win)
    for (const x of [0.1, 0.9])
      void confetti({
        particleCount: 115,
        spread: 90,
        angle: x < 0.5 ? 62 : 118,
        origin: { x, y: 0.75 },
        zIndex: 99,
      });
  else
    void confetti({
      origin: {
        x: (r.x + r.width / 2) / innerWidth,
        y: (r.y + r.height / 2) / innerHeight,
      },
      particleCount: 24,
      ticks: 35,
      startVelocity: 16,
      spread: 360,
      shapes: ["star"],
      colors: ["#fff", "#ffef54", "#ffad23"],
      scalar: 0.92,
    });
}
