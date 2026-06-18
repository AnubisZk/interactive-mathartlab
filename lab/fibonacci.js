/**
 * fibonacci-spiral.js
 * -----------------------------------------------------------------------
 * Draws squares whose side lengths follow the Fibonacci sequence
 *   F(0)=0, F(1)=1, F(n) = F(n-1) + F(n-2)  -> 1,1,2,3,5,8,13,21,...
 * Each new square is attached to the previous two combined, rotating
 * 90 degrees each step. A quarter-circle arc drawn inside each square
 * traces out the golden spiral approximation.
 *
 * As n grows, F(n)/F(n-1) approaches the golden ratio φ ≈ 1.618.
 * -----------------------------------------------------------------------
 */

(function () {
  "use strict";

  function fibSequence(count) {
    const seq = [1, 1];
    while (seq.length < count) seq.push(seq[seq.length - 1] + seq[seq.length - 2]);
    return seq;
  }

  function draw(ctx, state, time, width, height) {
    ctx.fillStyle = "#05050a";
    ctx.fillRect(0, 0, width, height);

    const seq = fibSequence(state.terms);
    const unit = Math.min(width, height) / (seq[seq.length - 1] * 2.05);

    // Growth animation: reveal one extra square as `time` advances.
    const growth = state.animate ? Math.min(seq.length, 1 + (time / 700) % (seq.length + 2)) : seq.length;
    const visibleCount = Math.max(1, Math.floor(growth));

    // Start the first square centered-ish on the canvas, then walk outward.
    let boxX = width / 2 - unit * 0.5;
    let boxY = height / 2 - unit * 0.5;
    let direction = 0; // 0=right, 1=down, 2=left, 3=up
    const arcs = [];

    for (let i = 0; i < visibleCount; i++) {
      const side = seq[i] * unit;
      let rectX = boxX;
      let rectY = boxY;

      if (direction === 2) rectX = boxX - side;
      if (direction === 3) rectY = boxY - side;

      ctx.strokeStyle = `hsl(${40 + i * 18}, 80%, 60%)`;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(rectX, rectY, side, side);
      arcs.push({ x: rectX, y: rectY, side, direction });

      // Move the anchor point to the far edge of the square just drawn,
      // ready for the next (larger) square to attach there.
      if (direction === 0) { boxX = rectX + side; boxY = rectY; }
      else if (direction === 1) { boxX = rectX; boxY = rectY + side; }
      else if (direction === 2) { boxX = rectX; boxY = rectY; }
      else { boxX = rectX; boxY = rectY; }

      direction = (direction + 1) % 4;
    }

    // Draw the connecting golden spiral arcs through each square.
    ctx.strokeStyle = "#ffd35c";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    arcs.forEach((sq) => {
      const r = sq.side;
      let cx, cy, start, end;
      if (sq.direction === 0) {
        cx = sq.x; cy = sq.y + r; start = -Math.PI / 2; end = 0;
      } else if (sq.direction === 1) {
        cx = sq.x; cy = sq.y; start = 0; end = Math.PI / 2;
      } else if (sq.direction === 2) {
        cx = sq.x + r; cy = sq.y; start = Math.PI / 2; end = Math.PI;
      } else {
        cx = sq.x + r; cy = sq.y + r; start = Math.PI; end = (3 * Math.PI) / 2;
      }
      ctx.arc(cx, cy, r, start, end);
    });
    ctx.stroke();
  }

  const CODE = (state) => `// Fibonacci sequence: F(n) = F(n-1) + F(n-2)
function fibSequence(count) {
  const seq = [1, 1];
  while (seq.length < count) {
    seq.push(seq[seq.length - 1] + seq[seq.length - 2]);
  }
  return seq;
}
// seq[i] becomes the side length of square i.
// A quarter-circle arc inscribed in each square approximates
// the golden spiral, since F(n)/F(n-1) -> phi ≈ 1.618...`;

  window.LabCore.registerModule({
    id: "fibonacci",
    title: { tr: "Fibonacci Spirali", en: "Fibonacci Spiral" },
    tag: { tr: "Sayı Teorisi / Geometri", en: "Number Theory / Geometry" },
    formula: {
      tr: "F(n) = F(n-1) + F(n-2)\nF(n) / F(n-1) -> φ ≈ 1.618...",
      en: "F(n) = F(n-1) + F(n-2)\nF(n) / F(n-1) -> φ ≈ 1.618...",
    },
    canvasSize: 480,
    autoplay: true,
    defaults: { terms: 10, animate: 1 },
    controls: [
      { key: "terms", label: { tr: "Kare sayısı", en: "Number of squares" }, min: 4, max: 14, step: 1 },
      { key: "animate", label: { tr: "Büyümeyi canlandır (1=açık)", en: "Animate growth (1=on)" }, min: 0, max: 1, step: 1 },
    ],
    presets: [
      { label: { tr: "Temel spiral", en: "Simple spiral" }, values: { terms: 8, animate: 1 } },
      { label: { tr: "Altın oran", en: "Golden ratio" }, values: { terms: 11, animate: 1 } },
      { label: { tr: "Poster çizimi", en: "Poster drawing" }, values: { terms: 14, animate: 0 } },
    ],
    draw,
    code: CODE,
    explanation: {
      tr: "Her karenin kenarı önceki iki kenarın toplamıdır: Fibonacci dizisi. Kareleri kenar kenara yerleştirip her adımda çeyrek tur döndürünce içlerinden geçen çeyrek çemberler altın spirali izler. Kareler büyüdükçe ardışık kenar oranı φ değerine yaklaşır.",
      en: "Each square's side is the sum of the previous two: the Fibonacci sequence. Stack the squares edge to edge, rotating a quarter turn each time, and a quarter-circle arc through each one traces the golden spiral. As the squares get larger, consecutive side ratios approach φ.",
    },
  });
})();
