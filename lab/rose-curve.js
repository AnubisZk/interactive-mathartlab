/**
 * rose-curve.js
 * -----------------------------------------------------------------------
 * Rose curves are defined in polar coordinates by
 *   r(θ) = A cos(k θ)
 * then converted to Cartesian with x = r cos θ, y = r sin θ.
 *
 * The integer k controls the petal count:
 *  - if k is odd, the rose has k petals
 *  - if k is even, the rose has 2k petals
 * Non-integer k values produce curves that never quite close, filling
 * in denser and denser petal patterns — a nice segue into irrational
 * numbers and density arguments.
 * -----------------------------------------------------------------------
 */

(function () {
  "use strict";

  function draw(ctx, state, time, width, height) {
    ctx.fillStyle = "#05050a";
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const scale = (Math.min(width, height) * 0.42) / state.amplitude;
    const speed = state.animationSpeed || 1;
    const kPulse = Math.sin(time * 0.00045 * speed);
    const ampPulse = Math.sin(time * 0.0011 * speed + 1.2);
    const k = state.animateK ? Math.max(0.5, Math.min(12, state.k + kPulse * 1.5)) : state.k;
    const amplitude = state.animateAmplitude
      ? state.amplitude * (0.78 + ((ampPulse + 1) / 2) * 0.32)
      : state.amplitude;

    const rotation = state.animate ? time * 0.00025 : 0;

    ctx.strokeStyle = "#ff8fd4";
    ctx.lineWidth = 2;
    ctx.beginPath();
    const steps = 1400;
    // Petals can take multiple full turns to close for rational-but-
    // non-integer k; sweeping 4π keeps the demo robust for most values.
    const sweep = Math.PI * 4;
    for (let i = 0; i <= steps; i++) {
      const theta = (i / steps) * sweep;
      const r = amplitude * Math.cos(k * theta) * scale;
      const x = cx + r * Math.cos(theta + rotation);
      const y = cy + r * Math.sin(theta + rotation);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const CODE = (state) => `// Rose curve in polar form: r(theta) = A * cos(k * theta)
function rosePoint(theta, A = 150, k = ${state.k}) {
  const r = A * Math.cos(k * theta);
  return {
    x: r * Math.cos(theta),
    y: r * Math.sin(theta),
  };
}
// k odd -> k petals; k even -> 2k petals.`;

  window.LabCore.registerModule({
    id: "rose",
    title: { tr: "Gül Eğrileri", en: "Rose Curves" },
    tag: { tr: "Polar Koordinatlar", en: "Polar Coordinates" },
    formula: {
      tr: "Formül:\nr = a cos(kθ)\n\nk tek ise:\nyaprak sayısı = k\n\nk çift ise:\nyaprak sayısı = 2k\n\nx = r cos θ,  y = r sin θ",
      en: "Formula:\nr = a cos(kθ)\n\nIf k is odd:\nnumber of petals = k\n\nIf k is even:\nnumber of petals = 2k\n\nx = r cos θ,  y = r sin θ",
    },
    canvasSize: 480,
    autoplay: false,
    defaults: { k: 5, amplitude: 1, animate: 1, animateK: 1, animateAmplitude: 1, animationSpeed: 1 },
    controls: [
      { key: "k", label: { tr: "Yaprak sabiti k", en: "Petal constant k" }, min: 0.5, max: 12, step: 0.5 },
      { key: "amplitude", label: { tr: "Genlik a", en: "Amplitude a" }, min: 0.4, max: 1.6, step: 0.05 },
      { key: "animateK", label: { tr: "k animasyonu (1=açık)", en: "Animate k (1=on)" }, min: 0, max: 1, step: 1 },
      { key: "animateAmplitude", label: { tr: "Genlik animasyonu (1=açık)", en: "Animate amplitude (1=on)" }, min: 0, max: 1, step: 1 },
      { key: "animationSpeed", label: { tr: "Animasyon hızı", en: "Animation speed" }, min: 0.2, max: 3, step: 0.1 },
      { key: "animate", label: { tr: "Yavaş dönüş (1=açık)", en: "Slow rotation (1=on)" }, min: 0, max: 1, step: 1 },
    ],
    presets: [
      { label: { tr: "5 yaprak", en: "5 petals" }, values: { k: 5, amplitude: 1, animate: 1, animateK: 0, animateAmplitude: 1, animationSpeed: 1 } },
      { label: { tr: "8 yaprak kuralı", en: "8-petal rule" }, values: { k: 4, amplitude: 1.08, animate: 1, animateK: 0, animateAmplitude: 0, animationSpeed: 1 } },
      { label: { tr: "Canlı parametre", en: "Living parameter" }, values: { k: 6, amplitude: 1, animate: 1, animateK: 1, animateAmplitude: 1, animationSpeed: 1.6 } },
    ],
    draw,
    code: CODE,
    explanation: {
      tr: "Bu eğri x ve y ile doğrudan değil, açıya bağlı bir uzaklık olan r ile kurulur. r = a cos(kθ) çizildiğinde tam sayı k değerleri temiz çiçek formları üretir: k tekse yaprak sayısı k, k çiftse 2k olur. k animasyonunu açınca parametrenin küçük değişimlerinin şekli nasıl dönüştürdüğünü canlı görebilirsin.",
      en: "Instead of x and y, this curve is built from r, a distance that depends on the angle θ. Set r = a cos(kθ) and whole-number k values give clean flower shapes: odd k gives k petals, even k gives 2k petals. Turn on the k animation to watch small parameter changes reshape the curve in real time.",
    },
  });
})();
