/**
 * fourier-series.js
 * -----------------------------------------------------------------------
 * A Fourier series approximates a periodic wave (here, a square wave) by
 * summing rotating circles ("epicycles") of decreasing radius:
 *
 *   square_wave(t) ≈ Σ (4 / (n·π)) · sin(n·ω·t),   n = 1, 3, 5, 7, ...
 *
 * Each term is one spinning circle attached to the tip of the previous
 * one. As you add more circles (harmonics), the traced y-value snaps
 * closer to a perfect square wave. This is the same mathematics behind
 * audio synthesis and JPEG/MP3 compression.
 * -----------------------------------------------------------------------
 */

(function () {
  "use strict";

  const MAX_TRAIL = 600;

  function reset(state) {
    state._trail = [];
    state._t = 0;
  }

  function draw(ctx, state, time, width, height) {
    if (!state._trail) state._trail = [];
    const trail = state._trail;
    ctx.fillStyle = "#05050a";
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.28;
    const cy = height * 0.5;
    const baseRadius = Math.min(width, height) * 0.16;

    state._t = (state._t || 0) + 0.012 * state.speed;
    const t = state._t;

    let x = cx;
    let y = cy;

    ctx.lineWidth = 1;
    for (let i = 0; i < state.harmonics; i++) {
      const n = 2 * i + 1; // only odd harmonics build a square wave
      const radius = (baseRadius * 4) / (n * Math.PI);
      const prevX = x;
      const prevY = y;
      x += radius * Math.cos(n * t);
      y += radius * Math.sin(n * t);

      ctx.strokeStyle = `hsla(${190 + i * 12}, 80%, 65%, 0.55)`;
      ctx.beginPath();
      ctx.arc(prevX, prevY, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(prevX, prevY);
      ctx.lineTo(x, y);
      ctx.stroke();
    }

    // Horizontal line from the final epicycle tip out to the drawing trace.
    const traceX = width * 0.62;
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(traceX, y);
    ctx.stroke();

    trail.unshift(y);
    if (trail.length > MAX_TRAIL) trail.pop();

    ctx.strokeStyle = "#ffd35c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    trail.forEach((val, i) => {
      const px = traceX + i * 0.7;
      if (i === 0) ctx.moveTo(px, val);
      else ctx.lineTo(px, val);
    });
    ctx.stroke();

    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  const CODE = (state) => `// Fourier series approximation of a square wave
// square(t) ≈ sum of (4 / (n*pi)) * sin(n*t) for odd n = 1,3,5,7,...
let t = 0;
function step(harmonics = ${state.harmonics}) {
  let x = 0, y = 0;
  for (let i = 0; i < harmonics; i++) {
    const n = 2 * i + 1;          // odd harmonics only
    const radius = (4 / (n * Math.PI));
    x += radius * Math.cos(n * t);
    y += radius * Math.sin(n * t); // y is the drawn waveform value
  }
  t += 0.012;
  return y;
}`;

  window.LabCore.registerModule({
    id: "fourier",
    title: { tr: "Fourier Serisi Çizimi", en: "Fourier Series Drawing" },
    tag: { tr: "Sinyal Ayrıştırma", en: "Signal Decomposition" },
    formula: {
      tr: "kare(t) ≈ Σ (4 / (nπ)) sin(nωt), n = 1, 3, 5, 7, ...",
      en: "square(t) ≈ Σ (4 / (nπ)) sin(nωt), n = 1, 3, 5, 7, ...",
    },
    canvasSize: 480,
    autoplay: true,
    defaults: { harmonics: 6, speed: 1 },
    controls: [
      { key: "harmonics", label: { tr: "Harmonikler (çemberler)", en: "Harmonics (circles)" }, min: 1, max: 24, step: 1 },
      { key: "speed", label: { tr: "Hız", en: "Speed" }, min: 0.2, max: 3, step: 0.1 },
    ],
    presets: [
      { label: { tr: "Tek çember", en: "One circle" }, values: { harmonics: 1, speed: 0.8 } },
      { label: { tr: "Kare dalgaya yaklaş", en: "Square wave" }, values: { harmonics: 9, speed: 1 } },
      { label: { tr: "Keskin seri", en: "Sharp series" }, values: { harmonics: 21, speed: 1.6 } },
    ],
    draw,
    onReset: reset,
    code: CODE,
    explanation: {
      tr: "Tekrarlayan her dalga, farklı frekans ve büyüklükteki basit sinüs dalgaları toplanarak yeniden kurulabilir. Burada her dönen çember bir sinüs terimidir; çemberleri uç uca bağlayıp son ucun yüksekliğini izlemek birleşik dalgayı çizer.",
      en: "Any repeating wave can be rebuilt by adding simple sine waves of different frequencies and sizes. Here, each spinning circle is one sine term; chain them tip-to-tip and track the last tip to draw the combined wave.",
    },
  });
})();
