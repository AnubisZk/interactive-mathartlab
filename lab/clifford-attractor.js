/**
 * clifford-attractor.js
 * -----------------------------------------------------------------------
 * The Clifford attractor is a 2D discrete dynamical system (a "strange
 * attractor"): a simple iterated formula whose long-term trajectory
 * traces an intricate, never-repeating shape.
 *
 *   x(n+1) = sin(a·y(n)) + c·cos(a·x(n))
 *   y(n+1) = sin(b·x(n)) + d·cos(b·y(n))
 *
 * We picked Clifford over the (3D) Lorenz attractor because it renders
 * beautifully and fast on a plain 2D canvas with no extra libraries,
 * while still demonstrating the same core idea: deterministic chaos and
 * sensitive dependence on parameters.
 * -----------------------------------------------------------------------
 */

(function () {
  "use strict";

  function reset(state) {
    state._x = 0.1;
    state._y = 0.0;
    state._count = 0;
  }

  function draw(ctx, state, time, width, height) {
    if (state._x === undefined) reset(state);

    if (state._count === 0) {
      ctx.fillStyle = "#05050a";
      ctx.fillRect(0, 0, width, height);
    }

    const { a, b, c, d, pointsPerFrame } = state;
    const scale = Math.min(width, height) / 4.4;
    const cx = width / 2;
    const cy = height / 2;

    const steps = Math.round(pointsPerFrame);
    for (let i = 0; i < steps; i++) {
      const nx = Math.sin(a * state._y) + c * Math.cos(a * state._x);
      const ny = Math.sin(b * state._x) + d * Math.cos(b * state._y);
      state._x = nx;
      state._y = ny;
      state._count++;

      const px = cx + nx * scale;
      const py = cy + ny * scale;
      const hue = (state._count * 0.3) % 360;
      ctx.fillStyle = `hsla(${hue}, 85%, 65%, 0.55)`;
      ctx.fillRect(px, py, 1.1, 1.1);
    }
  }

  const CODE = (state) => `// Clifford strange attractor
// x(n+1) = sin(a*y) + c*cos(a*x)
// y(n+1) = sin(b*x) + d*cos(b*y)
let x = 0.1, y = 0.0;
const a = ${state.a.toFixed(2)}, b = ${state.b.toFixed(2)}, c = ${state.c.toFixed(2)}, d = ${state.d.toFixed(2)};

function step() {
  const nx = Math.sin(a * y) + c * Math.cos(a * x);
  const ny = Math.sin(b * x) + d * Math.cos(b * y);
  x = nx; y = ny;
  plotPixel(x, y); // millions of iterations reveal the attractor's shape
}`;

  window.LabCore.registerModule({
    id: "clifford",
    title: { tr: "Clifford Kaos Çekeri", en: "Clifford Chaos Attractor" },
    tag: { tr: "Dinamik Sistemler", en: "Dynamical Systems" },
    formula: {
      tr: "x(n+1) = sin(a·y) + c·cos(a·x)\ny(n+1) = sin(b·x) + d·cos(b·y)",
      en: "x(n+1) = sin(a·y) + c·cos(a·x)\ny(n+1) = sin(b·x) + d·cos(b·y)",
    },
    canvasSize: 480,
    autoplay: true,
    defaults: { a: -1.4, b: 1.6, c: 1.0, d: 0.7, pointsPerFrame: 200 },
    controls: [
      { key: "a", label: "a", min: -3, max: 3, step: 0.05 },
      { key: "b", label: "b", min: -3, max: 3, step: 0.05 },
      { key: "c", label: "c", min: -3, max: 3, step: 0.05 },
      { key: "d", label: "d", min: -3, max: 3, step: 0.05 },
      { key: "pointsPerFrame", label: { tr: "Kare başına nokta", en: "Points per frame" }, min: 20, max: 600, step: 10 },
    ],
    presets: [
      { label: { tr: "Klasik akış", en: "Classic flow" }, values: { a: -1.4, b: 1.6, c: 1.0, d: 0.7, pointsPerFrame: 200 } },
      { label: { tr: "Yoğun girdap", en: "Dense vortex" }, values: { a: -1.8, b: 1.7, c: 0.8, d: 1.2, pointsPerFrame: 360 } },
      { label: { tr: "İnce kanatlar", en: "Fine wings" }, values: { a: 1.5, b: -1.8, c: 1.6, d: 0.9, pointsPerFrame: 260 } },
    ],
    draw,
    onReset: reset,
    code: CODE,
    explanation: {
      tr: "Bu bir garip çekerdir: küçük bir formül tekrar tekrar uygulanır ve her çıktı bir sonraki girdiye dönüşür. Rastgelelik yoktur ama uzun vadeli yol ne tekrar eder ne de durulur. a, b, c veya d değerindeki küçük bir oynama bile deseni yeniden düzenler.",
      en: "This is a strange attractor: a tiny formula applied over and over, feeding each output back in as the next input. No randomness is involved, yet the long-run path never repeats or settles down. Nudge a, b, c, or d slightly and the whole pattern reorganizes.",
    },
  });
})();
