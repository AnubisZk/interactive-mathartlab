/**
 * sierpinski.js
 * -----------------------------------------------------------------------
 * The Sierpinski Triangle, drawn with the "chaos game":
 *   1. Pick three corner points of a triangle.
 *   2. Start at a random point.
 *   3. Repeatedly jump halfway toward a randomly chosen corner, and plot
 *      the new point.
 * Astonishingly, this purely random process converges on a perfectly
 * self-similar fractal triangle. It's a great demo of order emerging
 * from randomness.
 *
 * We animate it by plotting a batch of new points every frame so
 * students can watch the fractal "grow" out of noise.
 * -----------------------------------------------------------------------
 */

(function () {
  "use strict";

  function getCorners(size) {
    const margin = size * 0.06;
    const h = size - margin * 2;
    return [
      { x: size / 2, y: margin },
      { x: margin, y: margin + h },
      { x: size - margin, y: margin + h },
    ];
  }

  function clear(ctx, state, width, height) {
    const corners = getCorners(width);
    state._corners = corners;
    ctx.fillStyle = "#05050a";
    ctx.fillRect(0, 0, width, height);
    state._point = { x: corners[0].x, y: corners[0].y };
    state._plotted = 0;
  }

  /** Called by lab-core when the user presses the Reset button. */
  function reset(state) {
    state._needsClear = true;
  }

  function draw(ctx, state, time, width, height) {
    if (!state._point || state._plotted === undefined || state._needsClear) {
      clear(ctx, state, width, height);
      state._needsClear = false;
    }

    const pointsPerFrame = Math.round(state.pointsPerFrame);
    const corners = state._corners;
    for (let i = 0; i < pointsPerFrame; i++) {
      const target = corners[Math.floor(Math.random() * 3)];
      state._point = {
        x: (state._point.x + target.x) / 2,
        y: (state._point.y + target.y) / 2,
      };
      const hue = 280 + (state._plotted % 600) / 600 * 80;
      ctx.fillStyle = `hsl(${hue}, 80%, 65%)`;
      ctx.fillRect(state._point.x, state._point.y, 1.4, 1.4);
      state._plotted++;
    }
  }

  const CODE = (state) => `// Sierpinski Triangle via the "chaos game"
const corners = [{x: 240, y: 20}, {x: 20, y: 440}, {x: 460, y: 440}];
let point = corners[0];

function step() {
  const target = corners[Math.floor(Math.random() * 3)];
  point = {
    x: (point.x + target.x) / 2,
    y: (point.y + target.y) / 2,
  };
  plotPixel(point.x, point.y); // each step plots one fractal pixel
}
// Repeating step() thousands of times draws the full triangle.`;

  window.LabCore.registerModule({
    id: "sierpinski",
    title: { tr: "Sierpinski Üçgeni", en: "Sierpinski Triangle" },
    tag: { tr: "Kaos Oyunu / IFS", en: "Chaos Game / IFS" },
    formula: {
      tr: "P(n+1) = orta_nokta(P(n), rastgele köşe)\nSonsuza kadar tekrarla",
      en: "P(n+1) = midpoint(P(n), random corner)\nRepeat forever",
    },
    canvasSize: 480,
    autoplay: true,
    defaults: { pointsPerFrame: 8 },
    controls: [
      {
        key: "pointsPerFrame",
        label: { tr: "Kare başına nokta", en: "Points per frame" },
        min: 1,
        max: 60,
        step: 1,
      },
    ],
    presets: [
      { label: { tr: "Yavaş keşif", en: "Slow reveal" }, values: { pointsPerFrame: 3 } },
      { label: { tr: "Dengeli", en: "Balanced" }, values: { pointsPerFrame: 12 } },
      { label: { tr: "Hızlı dolum", en: "Fast fill" }, values: { pointsPerFrame: 45 } },
    ],
    draw,
    onReset: reset,
    code: CODE,
    explanation: {
      tr: "Üç köşe seç ve herhangi bir noktadan başla. Her adımda rastgele bir köşeye doğru yarı yola zıpla ve noktayı işaretle. Doğrudan fraktal çizilmiyor; yine de binlerce rastgele adım her seferinde aynı iç içe üçgen desenine yakınsar.",
      en: "Pick three corners. Start anywhere. Each step, jump halfway toward a randomly chosen corner and mark the dot. There is no fractal formula being drawn directly, yet thousands of random jumps converge on the same triangle-within-triangle pattern every time.",
    },
  });
})();
