/**
 * lissajous.js
 * -----------------------------------------------------------------------
 * Lissajous curves trace the path of a point oscillating independently
 * on the x and y axes with different frequencies and a phase offset:
 *
 *   x(t) = A sin(a t + δ)
 *   y(t) = B sin(b t)
 *
 * The ratio a:b controls how many "lobes" the curve has; the phase δ
 * controls how open or pinched the pattern looks. These are the patterns
 * classically shown on oscilloscopes when two audio signals are fed into
 * the x and y inputs.
 * -----------------------------------------------------------------------
 */

(function () {
  "use strict";

  function draw(ctx, state, time, width, height) {
    ctx.fillStyle = "#05050a";
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) * 0.4;
    const { freqA, freqB, phase } = state;

    const phaseAnim = state.animatePhase ? phase + time * 0.0006 : phase;

    ctx.strokeStyle = "#7cf5d4";
    ctx.lineWidth = 2;
    ctx.beginPath();
    const steps = 1000;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const x = cx + radius * Math.sin(freqA * t + phaseAnim);
      const y = cy + radius * Math.sin(freqB * t);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Moving tracer dot to make the parametric motion visible.
    const tt = (time * 0.0009) % (Math.PI * 2);
    const tx = cx + radius * Math.sin(freqA * tt + phaseAnim);
    const ty = cy + radius * Math.sin(freqB * tt);
    ctx.fillStyle = "#ffd35c";
    ctx.beginPath();
    ctx.arc(tx, ty, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  const CODE = (state) => `// Lissajous curve
// x(t) = A * sin(a*t + phase)
// y(t) = B * sin(b*t)
function lissajousPoint(t, A = 150, B = 150) {
  const a = ${state.freqA};
  const b = ${state.freqB};
  const phase = ${state.phase.toFixed(2)};
  return {
    x: A * Math.sin(a * t + phase),
    y: B * Math.sin(b * t),
  };
}`;

  window.LabCore.registerModule({
    id: "lissajous",
    title: { tr: "Lissajous Eğrileri", en: "Lissajous Curves" },
    tag: { tr: "Parametrik Hareket", en: "Parametric Motion" },
    formula: {
      tr: "x(t) = A sin(a·t + δ)\ny(t) = B sin(b·t)",
      en: "x(t) = A sin(a·t + δ)\ny(t) = B sin(b·t)",
    },
    canvasSize: 480,
    autoplay: true,
    defaults: { freqA: 3, freqB: 2, phase: 1.57, animatePhase: 0 },
    controls: [
      { key: "freqA", label: { tr: "Frekans a", en: "Frequency a" }, min: 1, max: 9, step: 1 },
      { key: "freqB", label: { tr: "Frekans b", en: "Frequency b" }, min: 1, max: 9, step: 1 },
      { key: "phase", label: { tr: "Faz δ (radyan)", en: "Phase δ (radians)" }, min: 0, max: 6.28, step: 0.05 },
      { key: "animatePhase", label: { tr: "Fazı canlandır (1=açık)", en: "Animate phase (1=on)" }, min: 0, max: 1, step: 1 },
    ],
    presets: [
      { label: { tr: "Sekiz şekli", en: "Figure eight" }, values: { freqA: 1, freqB: 2, phase: 1.57, animatePhase: 0 } },
      { label: { tr: "3:2 dokuma", en: "3:2 weave" }, values: { freqA: 3, freqB: 2, phase: 1.57, animatePhase: 0 } },
      { label: { tr: "Canlı faz", en: "Living phase" }, values: { freqA: 5, freqB: 4, phase: 0.85, animatePhase: 1 } },
    ],
    draw,
    code: CODE,
    explanation: {
      tr: "Bir noktanın x ve y koordinatlarını aynı anda iki bağımsız sinüs dalgası sürer. a:b frekans oranı 3:2 gibi basit bir kesirse yol temiz bir döngüye kapanır. Faz δ değiştikçe desen döner, sıkışır ve yeniden şekillenir.",
      en: "Two independent sine waves drive the x and y coordinates of a point at the same time. When the frequency ratio a:b is a simple fraction, the path closes into a neat repeating loop. Changing phase δ rotates and reshapes the pattern.",
    },
  });
})();
