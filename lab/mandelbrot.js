/**
 * mandelbrot.js
 * -----------------------------------------------------------------------
 * The Mandelbrot set: all complex numbers c for which the sequence
 *   z(0) = 0
 *   z(n+1) = z(n)^2 + c
 * stays bounded (does not run off to infinity) as n -> infinity.
 *
 * We never need calculus here, just repeated complex multiplication.
 * Per-pixel we map (x, y) on screen to a complex number c, iterate the
 * formula a fixed number of times, and color the pixel by *how fast*
 * it escaped (or black if it never did within maxIterations).
 * -----------------------------------------------------------------------
 */

(function () {
  "use strict";

  function draw(ctx, state) {
    const { width, height } = ctx.canvas;
    const { zoom, maxIterations, centerX, centerY } = state;
    const image = ctx.createImageData(width, height);
    const data = image.data;

    const scale = 3.2 / zoom; // width of the view window in the complex plane

    for (let py = 0; py < height; py++) {
      const ci = (py / height - 0.5) * scale + centerY;
      for (let px = 0; px < width; px++) {
        const cr = (px / width - 0.5) * scale + centerX;

        // Iterate z = z^2 + c, tracking escape speed.
        let zr = 0;
        let zi = 0;
        let n = 0;
        while (zr * zr + zi * zi <= 4 && n < maxIterations) {
          const nzr = zr * zr - zi * zi + cr;
          const nzi = 2 * zr * zi + ci;
          zr = nzr;
          zi = nzi;
          n++;
        }

        const idx = (py * width + px) * 4;
        if (n === maxIterations) {
          // Point stayed bounded: part of the Mandelbrot set itself.
          data[idx] = 6;
          data[idx + 1] = 6;
          data[idx + 2] = 14;
        } else {
          // Escaped: color by escape speed for the classic banded look.
          const t = n / maxIterations;
          const hue = 200 + t * 160; // cyan -> magenta sweep
          const [r, g, b] = hslToRgb(hue, 0.85, 0.18 + t * 0.55);
          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
        }
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  /** Minimal HSL -> RGB conversion (0-255 channels) for fractal coloring. */
  function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h * 6) % 2) - 1));
    const m = l - c / 2;
    let r, g, b;
    if (h < 1 / 6) [r, g, b] = [c, x, 0];
    else if (h < 2 / 6) [r, g, b] = [x, c, 0];
    else if (h < 3 / 6) [r, g, b] = [0, c, x];
    else if (h < 4 / 6) [r, g, b] = [0, x, c];
    else if (h < 5 / 6) [r, g, b] = [x, 0, c];
    else [r, g, b] = [c, 0, x];
    return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
  }

  const CODE = (state) => `// Mandelbrot set — z(n+1) = z(n)^2 + c
function mandelbrotIterations(cr, ci, maxIterations = ${state.maxIterations}) {
  let zr = 0, zi = 0, n = 0;
  while (zr * zr + zi * zi <= 4 && n < maxIterations) {
    const nzr = zr * zr - zi * zi + cr;
    const nzi = 2 * zr * zi + ci;
    zr = nzr; zi = nzi; n++;
  }
  return n; // n === maxIterations means "stayed bounded" (in the set)
}`;

  window.LabCore.registerModule({
    id: "mandelbrot",
    title: { tr: "Mandelbrot Fraktalı", en: "Mandelbrot Fractal" },
    tag: { tr: "Karmaşık Dinamikler", en: "Complex Dynamics" },
    formula: {
      tr: "z(0) = 0\nz(n+1) = z(n)^2 + c\n|z(n)| sınırlı kalıyorsa c noktasını çiz",
      en: "z(0) = 0\nz(n+1) = z(n)^2 + c\nPlot c where |z(n)| stays bounded",
    },
    canvasSize: 480,
    autoplay: false,
    defaults: { zoom: 1, maxIterations: 80, centerX: -0.5, centerY: 0 },
    controls: [
      { key: "zoom", label: { tr: "Yakınlaştırma", en: "Zoom" }, min: 1, max: 40, step: 0.5 },
      { key: "maxIterations", label: { tr: "Detay (iterasyon)", en: "Detail (iterations)" }, min: 20, max: 250, step: 5 },
      { key: "centerX", label: { tr: "X kaydır", en: "Pan X" }, min: -2, max: 1, step: 0.02 },
      { key: "centerY", label: { tr: "Y kaydır", en: "Pan Y" }, min: -1.2, max: 1.2, step: 0.02 },
    ],
    presets: [
      { label: { tr: "Klasik görünüm", en: "Classic view" }, values: { zoom: 1, maxIterations: 80, centerX: -0.5, centerY: 0 } },
      { label: { tr: "Sınır detayı", en: "Boundary detail" }, values: { zoom: 12, maxIterations: 160, centerX: -0.74, centerY: 0.12 } },
      { label: { tr: "Derin yakınlaşma", en: "Deep zoom" }, values: { zoom: 32, maxIterations: 220, centerX: -0.16, centerY: 1.04 } },
    ],
    draw,
    code: CODE,
    explanation: {
      tr: "Her piksel karmaşık bir c sayısıdır. z = z² + c işlemini z = 0'dan başlayarak tekrarlarız ve noktanın kaçıp kaçmadığını izleriz. Kaçmayan noktalar siyah Mandelbrot kümesini, çevresindeki renkler ise yakın noktaların ne kadar hızlı kaçtığını gösterir.",
      en: "Each pixel is a complex number c. We repeat z = z² + c starting from z = 0 and watch whether it explodes outward or stays trapped. Points that stay trapped form the black Mandelbrot set; the colors around it show how quickly nearby points escaped.",
    },
  });
})();
