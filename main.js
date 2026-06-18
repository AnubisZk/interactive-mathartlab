const SVG_NS = "http://www.w3.org/2000/svg";
const gallery = document.querySelector("#gallery");
const viewerModal = document.querySelector("#viewer-modal");
const viewerBackdrop = document.querySelector("#viewer-backdrop");
const viewer = document.querySelector("#viewer");
const viewerGroup = document.querySelector("#viewer-group");
const viewerPath = document.querySelector("#viewer-path");
const viewerTitle = document.querySelector("#viewer-title");
const viewerTag = document.querySelector("#viewer-tag");
const viewerDesc = document.querySelector("#viewer-desc");
const viewerControls = document.querySelector("#viewer-controls");
const viewerFormula = document.querySelector("#viewer-formula");
const viewerCode = document.querySelector("#viewer-code code");
const viewerCopy = document.querySelector("#viewer-copy");
const viewerDownload = document.querySelector("#viewer-download");
const viewerClose = document.querySelector("#viewer-close");
const viewerReset = document.querySelector("#viewer-reset");
const langEnButton = document.querySelector("#lang-en");
const langTrButton = document.querySelector("#lang-tr");
const heroEyebrow = document.querySelector("#hero-eyebrow");
const heroTitle = document.querySelector("#hero-title");
const labEyebrow = document.querySelector("#lab-eyebrow");
const labTitle = document.querySelector("#lab-title");
const labSubtitle = document.querySelector("#lab-subtitle");
const viewerControlsLabel = document.querySelector("#viewer-controls-label");
const viewerFormulaLabel = document.querySelector("#viewer-formula-label");
const viewerCodeLabel = document.querySelector("#viewer-code-label");
let openAnimationFrame = 0;
let currentLanguage = "tr";

const UI_TEXT = {
  en: {
    heroEyebrow: "Mathematical Curve Motion",
    heroTitle: "Interactive Mathematical Art Lab",
    galleryLabel: "Mathematical curve animation gallery",
    controls: "Controls",
    formula: "Formula",
    code: "Code",
    download: "Download",
    downloaded: "Downloaded",
    downloadFailed: "Failed",
    reset: "Reset",
    copy: "Copy",
    copied: "Copied",
    copyFailed: "Failed",
    close: "Close",
    ariaOpen: "Open enlarged preview and code for",
    labEyebrow: "Interactive Mathematical Art Lab",
    labTitle: "Explore the math behind the art",
    labSubtitle:
      "Seven hands-on modules for fractals, chaos, and wave math. Drag parameters, start or stop the animation, and copy the mathematical idea as code.",
  },
  tr: {
    heroEyebrow: "Matematiksel Eğri Hareketi",
    heroTitle: "Interactive Mathematical Art Lab",
    galleryLabel: "Matematiksel eğri animasyon galerisi",
    controls: "Kontroller",
    formula: "Formül",
    code: "Kod",
    download: "İndir",
    downloaded: "İndirildi",
    downloadFailed: "Başarısız",
    reset: "Sıfırla",
    copy: "Kopyala",
    copied: "Kopyalandı",
    copyFailed: "Başarısız",
    close: "Kapat",
    ariaOpen: "Büyütülmüş önizlemeyi ve kodu aç:",
    labEyebrow: "Interactive Mathematical Art Lab",
    labTitle: "Sanatın arkasındaki matematiği keşfet",
    labSubtitle:
      "Fraktallar, kaos ve dalga matematiği için yedi etkileşimli modül. Parametreleri sürükle, animasyonu başlat/durdur ve matematiksel fikri kod olarak kopyala.",
  },
};

const CONTROL_DEFS = [
  { key: "particleCount", labelEn: "Particles", labelTr: "Parçacık", min: 24, max: 140, step: 1 },
  { key: "trailSpan", labelEn: "Trail", labelTr: "İz", min: 0.12, max: 0.68, step: 0.01 },
  { key: "durationMs", labelEn: "Loop", labelTr: "Döngü", min: 2400, max: 12000, step: 100 },
  { key: "pulseDurationMs", labelEn: "Pulse", labelTr: "Nabız", min: 1800, max: 10000, step: 100 },
  { key: "rotationDurationMs", labelEn: "Rotate", labelTr: "Dönüş", min: 6000, max: 60000, step: 500 },
  { key: "strokeWidth", labelEn: "Stroke", labelTr: "Çizgi", min: 2.5, max: 7.5, step: 0.1 },
];

const curves = [
  {
    name: "Original Thinking",
    tag: "Custom Rose Trail",
    descriptionEn: "The base circle is carved by a sevenfold cosine term, so the trail blooms into a rotating seven-petal ring.",
    descriptionTr: "Temel çember yedi katlı kosinüs terimiyle oyulur; iz, dönen yedi yapraklı bir halkaya dönüşür.",
    baseRadius: 7,
    detailAmplitude: 3,
    petalCount: 7,
    curveScale: 3.9,
    controls: [
      { key: "baseRadius", labelEn: "Base radius", labelTr: "Taban yarıçapı", min: 4, max: 10, step: 0.1 },
      { key: "detailAmplitude", labelEn: "Detail", labelTr: "Detay", min: 1, max: 5, step: 0.1 },
      { key: "petalCount", labelEn: "Petals", labelTr: "Yaprak", min: 3, max: 12, step: 1 },
      { key: "curveScale", labelEn: "Scale", labelTr: "Ölçek", min: 2.5, max: 5.5, step: 0.1 },
    ],
    formula(config) {
      return [
        `x(t) = 50 + (${config.baseRadius.toFixed(1)} cos t - ${config.detailAmplitude.toFixed(1)}s cos ${Math.round(config.petalCount)}t) * ${config.curveScale.toFixed(1)}`,
        `y(t) = 50 + (${config.baseRadius.toFixed(1)} sin t - ${config.detailAmplitude.toFixed(1)}s sin ${Math.round(config.petalCount)}t) * ${config.curveScale.toFixed(1)}`,
        "s = detailScale(time)",
      ].join("\n");
    },
    rotate: true,
    particleCount: 64,
    trailSpan: 0.38,
    durationMs: 4600,
    rotationDurationMs: 28000,
    pulseDurationMs: 4200,
    strokeWidth: 5.5,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const petals = Math.round(config.petalCount);
      const x = config.baseRadius * Math.cos(t) - config.detailAmplitude * detailScale * Math.cos(petals * t);
      const y = config.baseRadius * Math.sin(t) - config.detailAmplitude * detailScale * Math.sin(petals * t);
      return {
        x: 50 + x * config.curveScale,
        y: 50 + y * config.curveScale,
      };
    },
  },
  {
    name: "Thinking Five",
    tag: "Custom Rose Trail",
    descriptionEn: "Replacing the sevenfold term with a fivefold term reduces the inner loops, giving the curve a cleaner five-petal rhythm.",
    descriptionTr: "Yedi katlı terimi beş katlı terimle değiştirmek iç döngüleri azaltır ve eğriye daha sade beş yapraklı bir ritim verir.",
    baseRadius: 7,
    detailAmplitude: 3,
    petalCount: 5,
    curveScale: 3.9,
    controls: [
      { key: "baseRadius", labelEn: "Base radius", labelTr: "Taban yarıçapı", min: 4, max: 10, step: 0.1 },
      { key: "detailAmplitude", labelEn: "Detail", labelTr: "Detay", min: 1, max: 5, step: 0.1 },
      { key: "petalCount", labelEn: "Petals", labelTr: "Yaprak", min: 3, max: 12, step: 1 },
      { key: "curveScale", labelEn: "Scale", labelTr: "Ölçek", min: 2.5, max: 5.5, step: 0.1 },
    ],
    formula(config) {
      return [
        `x(t) = 50 + (${config.baseRadius.toFixed(1)} cos t - ${config.detailAmplitude.toFixed(1)}s cos ${Math.round(config.petalCount)}t) * ${config.curveScale.toFixed(1)}`,
        `y(t) = 50 + (${config.baseRadius.toFixed(1)} sin t - ${config.detailAmplitude.toFixed(1)}s sin ${Math.round(config.petalCount)}t) * ${config.curveScale.toFixed(1)}`,
        "s = detailScale(time)",
      ].join("\n");
    },
    rotate: true,
    particleCount: 62,
    trailSpan: 0.38,
    durationMs: 4600,
    rotationDurationMs: 28000,
    pulseDurationMs: 4200,
    strokeWidth: 5.5,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const petals = Math.round(config.petalCount);
      const x = config.baseRadius * Math.cos(t) - config.detailAmplitude * detailScale * Math.cos(petals * t);
      const y = config.baseRadius * Math.sin(t) - config.detailAmplitude * detailScale * Math.sin(petals * t);
      return {
        x: 50 + x * config.curveScale,
        y: 50 + y * config.curveScale,
      };
    },
  },
  {
    name: "Thinking Nine",
    tag: "Custom Rose Trail",
    descriptionEn: "A ninefold term packs more inner turns into the same orbit, so the floral ring feels denser and more finely braided.",
    descriptionTr: "Dokuz katlı terim aynı yörüngeye daha fazla iç dönüş sığdırır; halka daha yoğun ve ince örülmüş görünür.",
    baseRadius: 7,
    detailAmplitude: 3,
    petalCount: 9,
    curveScale: 3.9,
    controls: [
      { key: "baseRadius", labelEn: "Base radius", labelTr: "Taban yarıçapı", min: 4, max: 10, step: 0.1 },
      { key: "detailAmplitude", labelEn: "Detail", labelTr: "Detay", min: 1, max: 5, step: 0.1 },
      { key: "petalCount", labelEn: "Petals", labelTr: "Yaprak", min: 3, max: 12, step: 1 },
      { key: "curveScale", labelEn: "Scale", labelTr: "Ölçek", min: 2.5, max: 5.5, step: 0.1 },
    ],
    formula(config) {
      return [
        `x(t) = 50 + (${config.baseRadius.toFixed(1)} cos t - ${config.detailAmplitude.toFixed(1)}s cos ${Math.round(config.petalCount)}t) * ${config.curveScale.toFixed(1)}`,
        `y(t) = 50 + (${config.baseRadius.toFixed(1)} sin t - ${config.detailAmplitude.toFixed(1)}s sin ${Math.round(config.petalCount)}t) * ${config.curveScale.toFixed(1)}`,
        "s = detailScale(time)",
      ].join("\n");
    },
    rotate: true,
    particleCount: 68,
    trailSpan: 0.39,
    durationMs: 4700,
    rotationDurationMs: 30000,
    pulseDurationMs: 4200,
    strokeWidth: 5.5,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const petals = Math.round(config.petalCount);
      const x = config.baseRadius * Math.cos(t) - config.detailAmplitude * detailScale * Math.cos(petals * t);
      const y = config.baseRadius * Math.sin(t) - config.detailAmplitude * detailScale * Math.sin(petals * t);
      return {
        x: 50 + x * config.curveScale,
        y: 50 + y * config.curveScale,
      };
    },
  },
  {
    name: "Rose Orbit",
    tag: "r = cos(kθ)",
    descriptionEn: "The radius expands and contracts with cos(7t), so the orbit breathes into repeated petals while staying anchored to a circle.",
    descriptionTr: "Yarıçap cos(7t) ile genişleyip daralır; yörünge çembere bağlı kalırken tekrarlanan yapraklar gibi nefes alır.",
    orbitRadius: 7,
    detailAmplitude: 2.7,
    petalCount: 7,
    curveScale: 3.9,
    controls: [
      { key: "orbitRadius", labelEn: "Base radius", labelTr: "Taban yarıçapı", min: 4, max: 10, step: 0.1 },
      { key: "detailAmplitude", labelEn: "Detail", labelTr: "Detay", min: 1, max: 5, step: 0.1 },
      { key: "petalCount", labelEn: "k", labelTr: "k", min: 3, max: 12, step: 1 },
      { key: "curveScale", labelEn: "Scale", labelTr: "Ölçek", min: 2.5, max: 5.5, step: 0.1 },
    ],
    formula(config) {
      return [
        `r(t) = ${config.orbitRadius.toFixed(1)} - ${config.detailAmplitude.toFixed(1)}s cos(${Math.round(config.petalCount)}t)`,
        `x(t) = 50 + cos t · r(t) · ${config.curveScale.toFixed(1)}`,
        `y(t) = 50 + sin t · r(t) · ${config.curveScale.toFixed(1)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 72,
    trailSpan: 0.42,
    durationMs: 5200,
    rotationDurationMs: 28000,
    pulseDurationMs: 4600,
    strokeWidth: 5.2,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const k = Math.round(config.petalCount);
      const r = config.orbitRadius - config.detailAmplitude * detailScale * Math.cos(k * t);
      return {
        x: 50 + Math.cos(t) * r * config.curveScale,
        y: 50 + Math.sin(t) * r * config.curveScale,
      };
    },
  },
  {
    name: "Rose Curve",
    tag: "r = a cos(kθ)",
    descriptionEn: "Using r = a cos(5t) creates five evenly spaced lobes, and the breathing multiplier gently swells each petal in and out.",
    descriptionTr: "r = a cos(5t) beş eş aralıklı lob üretir; nefes çarpanı her yaprağı yumuşakça büyütüp küçültür.",
    roseA: 9.2,
    roseABoost: 0.6,
    roseBreathBase: 0.72,
    roseBreathBoost: 0.28,
    roseK: 5,
    roseScale: 3.25,
    controls: [
      { key: "roseA", labelEn: "a", labelTr: "a", min: 5, max: 14, step: 0.1 },
      { key: "roseABoost", labelEn: "a boost", labelTr: "a artışı", min: 0, max: 2, step: 0.05 },
      { key: "roseBreathBase", labelEn: "Base pulse", labelTr: "Taban nabzı", min: 0.3, max: 1.2, step: 0.01 },
      { key: "roseBreathBoost", labelEn: "Pulse boost", labelTr: "Nabız artışı", min: 0, max: 0.8, step: 0.01 },
      { key: "roseK", labelEn: "k", labelTr: "k", min: 2, max: 10, step: 1 },
      { key: "roseScale", labelEn: "Scale", labelTr: "Ölçek", min: 2, max: 5, step: 0.05 },
    ],
    formula(config) {
      return [
        `r(t) = (${config.roseA.toFixed(1)} + ${config.roseABoost.toFixed(2)}s)(${config.roseBreathBase.toFixed(2)} + ${config.roseBreathBoost.toFixed(2)}s) cos(${Math.round(config.roseK)}t)`,
        `x(t) = 50 + cos t · r(t) · ${config.roseScale.toFixed(2)}`,
        `y(t) = 50 + sin t · r(t) · ${config.roseScale.toFixed(2)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 78,
    trailSpan: 0.32,
    durationMs: 5400,
    rotationDurationMs: 28000,
    pulseDurationMs: 4600,
    strokeWidth: 4.5,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const a = config.roseA + detailScale * config.roseABoost;
      const k = Math.round(config.roseK);
      const r = a * (config.roseBreathBase + detailScale * config.roseBreathBoost) * Math.cos(k * t);
      return {
        x: 50 + Math.cos(t) * r * config.roseScale,
        y: 50 + Math.sin(t) * r * config.roseScale,
      };
    },
  },
  {
    name: "Rose Two",
    tag: "r = a cos(2θ)",
    descriptionEn: "With k = 2, the cosine radius forms broad opposing petals, and the breathing factor makes the center pulse like the original.",
    descriptionTr: "k = 2 iken kosinüs yarıçapı karşılıklı geniş yapraklar oluşturur; nefes etkisi merkezi orijinal animasyon gibi titreştirir.",
    roseA: 9.2,
    roseABoost: 0.6,
    roseBreathBase: 0.72,
    roseBreathBoost: 0.28,
    roseScale: 3.25,
    controls: [
      { key: "roseA", labelEn: "a", labelTr: "a", min: 5, max: 14, step: 0.1 },
      { key: "roseABoost", labelEn: "a boost", labelTr: "a artışı", min: 0, max: 2, step: 0.05 },
      { key: "roseBreathBase", labelEn: "Base pulse", labelTr: "Taban nabzı", min: 0.3, max: 1.2, step: 0.01 },
      { key: "roseBreathBoost", labelEn: "Pulse boost", labelTr: "Nabız artışı", min: 0, max: 0.8, step: 0.01 },
      { key: "roseScale", labelEn: "Scale", labelTr: "Ölçek", min: 2, max: 5, step: 0.05 },
    ],
    formula(config) {
      return [
        `r(t) = (${config.roseA.toFixed(1)} + ${config.roseABoost.toFixed(2)}s)(${config.roseBreathBase.toFixed(2)} + ${config.roseBreathBoost.toFixed(2)}s) cos(2t)`,
        `x(t) = 50 + cos t · r(t) · ${config.roseScale.toFixed(2)}`,
        `y(t) = 50 + sin t · r(t) · ${config.roseScale.toFixed(2)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 74,
    trailSpan: 0.3,
    durationMs: 5200,
    rotationDurationMs: 28000,
    pulseDurationMs: 4300,
    strokeWidth: 4.6,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const a = config.roseA + detailScale * config.roseABoost;
      const r = a * (config.roseBreathBase + detailScale * config.roseBreathBoost) * Math.cos(2 * t);
      return {
        x: 50 + Math.cos(t) * r * config.roseScale,
        y: 50 + Math.sin(t) * r * config.roseScale,
      };
    },
  },
  {
    name: "Rose Three",
    tag: "r = a cos(3θ)",
    descriptionEn: "With k = 3, the curve resolves into three rotating petals, and the inner breathing keeps the motion from feeling mathematically rigid.",
    descriptionTr: "k = 3 iken eğri üç dönen yaprağa oturur; iç nefes hareketin katı bir çizim gibi hissetmesini engeller.",
    roseA: 9.2,
    roseABoost: 0.6,
    roseBreathBase: 0.72,
    roseBreathBoost: 0.28,
    roseScale: 3.25,
    controls: [
      { key: "roseA", labelEn: "a", labelTr: "a", min: 5, max: 14, step: 0.1 },
      { key: "roseABoost", labelEn: "a boost", labelTr: "a artışı", min: 0, max: 2, step: 0.05 },
      { key: "roseBreathBase", labelEn: "Base pulse", labelTr: "Taban nabzı", min: 0.3, max: 1.2, step: 0.01 },
      { key: "roseBreathBoost", labelEn: "Pulse boost", labelTr: "Nabız artışı", min: 0, max: 0.8, step: 0.01 },
      { key: "roseScale", labelEn: "Scale", labelTr: "Ölçek", min: 2, max: 5, step: 0.05 },
    ],
    formula(config) {
      return [
        `r(t) = (${config.roseA.toFixed(1)} + ${config.roseABoost.toFixed(2)}s)(${config.roseBreathBase.toFixed(2)} + ${config.roseBreathBoost.toFixed(2)}s) cos(3t)`,
        `x(t) = 50 + cos t · r(t) · ${config.roseScale.toFixed(2)}`,
        `y(t) = 50 + sin t · r(t) · ${config.roseScale.toFixed(2)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 76,
    trailSpan: 0.31,
    durationMs: 5300,
    rotationDurationMs: 28000,
    pulseDurationMs: 4400,
    strokeWidth: 4.6,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const a = config.roseA + detailScale * config.roseABoost;
      const r = a * (config.roseBreathBase + detailScale * config.roseBreathBoost) * Math.cos(3 * t);
      return {
        x: 50 + Math.cos(t) * r * config.roseScale,
        y: 50 + Math.sin(t) * r * config.roseScale,
      };
    },
  },
  {
    name: "Rose Four",
    tag: "r = a cos(4θ)",
    descriptionEn: "With k = 4, the petals settle into a balanced cross-like rose, and the breathing core adds the same soft pulse as the original loader.",
    descriptionTr: "k = 4 iken yapraklar dengeli, haç biçimli bir gül eğrisine yerleşir; merkezdeki nefes yumuşak nabız ekler.",
    roseA: 9.2,
    roseABoost: 0.6,
    roseBreathBase: 0.72,
    roseBreathBoost: 0.28,
    roseScale: 3.25,
    controls: [
      { key: "roseA", labelEn: "a", labelTr: "a", min: 5, max: 14, step: 0.1 },
      { key: "roseABoost", labelEn: "a boost", labelTr: "a artışı", min: 0, max: 2, step: 0.05 },
      { key: "roseBreathBase", labelEn: "Base pulse", labelTr: "Taban nabzı", min: 0.3, max: 1.2, step: 0.01 },
      { key: "roseBreathBoost", labelEn: "Pulse boost", labelTr: "Nabız artışı", min: 0, max: 0.8, step: 0.01 },
      { key: "roseScale", labelEn: "Scale", labelTr: "Ölçek", min: 2, max: 5, step: 0.05 },
    ],
    formula(config) {
      return [
        `r(t) = (${config.roseA.toFixed(1)} + ${config.roseABoost.toFixed(2)}s)(${config.roseBreathBase.toFixed(2)} + ${config.roseBreathBoost.toFixed(2)}s) cos(4t)`,
        `x(t) = 50 + cos t · r(t) · ${config.roseScale.toFixed(2)}`,
        `y(t) = 50 + sin t · r(t) · ${config.roseScale.toFixed(2)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 78,
    trailSpan: 0.32,
    durationMs: 5400,
    rotationDurationMs: 28000,
    pulseDurationMs: 4500,
    strokeWidth: 4.6,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const a = config.roseA + detailScale * config.roseABoost;
      const r = a * (config.roseBreathBase + detailScale * config.roseBreathBoost) * Math.cos(4 * t);
      return {
        x: 50 + Math.cos(t) * r * config.roseScale,
        y: 50 + Math.sin(t) * r * config.roseScale,
      };
    },
  },
  {
    name: "Lissajous Drift",
    tag: "x = sin(at), y = sin(bt)",
    descriptionEn: "Different sine frequencies on x and y make the path cross itself repeatedly, producing the woven feel of an oscilloscope trace.",
    descriptionTr: "x ve y eksenlerindeki farklı sinüs frekansları yolu tekrar tekrar kesiştirir; sonuç osiloskop izi gibi örülmüş görünür.",
    lissajousAmp: 24,
    lissajousAmpBoost: 6,
    lissajousAX: 3,
    lissajousBY: 4,
    lissajousPhase: 1.57,
    lissajousYScale: 0.92,
    controls: [
      { key: "lissajousAmp", labelEn: "Amplitude", labelTr: "Genlik", min: 8, max: 36, step: 0.5 },
      { key: "lissajousAmpBoost", labelEn: "Amp pulse", labelTr: "Genlik nabzı", min: 0, max: 12, step: 0.1 },
      { key: "lissajousAX", labelEn: "a", labelTr: "a", min: 1, max: 8, step: 1 },
      { key: "lissajousBY", labelEn: "b", labelTr: "b", min: 1, max: 8, step: 1 },
      { key: "lissajousYScale", labelEn: "Y scale", labelTr: "Y ölçeği", min: 0.4, max: 1.4, step: 0.01 },
    ],
    formula(config) {
      return [
        `A = ${config.lissajousAmp.toFixed(1)} + ${config.lissajousAmpBoost.toFixed(1)}s`,
        `x(t) = 50 + sin(${Math.round(config.lissajousAX)}t + ${config.lissajousPhase.toFixed(2)}) · A`,
        `y(t) = 50 + sin(${Math.round(config.lissajousBY)}t) · ${config.lissajousYScale.toFixed(2)}A`,
      ].join("\n");
    },
    rotate: false,
    particleCount: 68,
    trailSpan: 0.34,
    durationMs: 6000,
    rotationDurationMs: 36000,
    pulseDurationMs: 5400,
    strokeWidth: 4.7,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const amp = config.lissajousAmp + detailScale * config.lissajousAmpBoost;
      return {
        x: 50 + Math.sin(Math.round(config.lissajousAX) * t + config.lissajousPhase) * amp,
        y: 50 + Math.sin(Math.round(config.lissajousBY) * t) * (amp * config.lissajousYScale),
      };
    },
  },
  {
    name: "Lemniscate Bloom",
    tag: "Bernoulli Lemniscate",
    descriptionEn: "The 1 + sin²t denominator pinches the center while preserving two lobes, so the curve naturally reads as a breathing infinity sign.",
    descriptionTr: "1 + sin²t paydası merkezi sıkıştırır ve iki lobu korur; eğri doğal olarak nefes alan sonsuzluk işaretine dönüşür.",
    lemniscateA: 20,
    lemniscateBoost: 7,
    controls: [
      { key: "lemniscateA", labelEn: "a", labelTr: "a", min: 8, max: 30, step: 0.5 },
      { key: "lemniscateBoost", labelEn: "Pulse", labelTr: "Nabız", min: 0, max: 12, step: 0.1 },
    ],
    formula(config) {
      return [
        `a = ${config.lemniscateA.toFixed(1)} + ${config.lemniscateBoost.toFixed(1)}s`,
        "x(t) = 50 + a cos t / (1 + sin² t)",
        "y(t) = 50 + a sin t cos t / (1 + sin² t)",
      ].join("\n");
    },
    rotate: false,
    particleCount: 70,
    trailSpan: 0.4,
    durationMs: 5600,
    rotationDurationMs: 34000,
    pulseDurationMs: 5000,
    strokeWidth: 4.8,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const scale = config.lemniscateA + detailScale * config.lemniscateBoost;
      const denom = 1 + Math.sin(t) ** 2;
      return {
        x: 50 + (scale * Math.cos(t)) / denom,
        y: 50 + (scale * Math.sin(t) * Math.cos(t)) / denom,
      };
    },
  },
  {
    name: "Hypotrochoid Loop",
    tag: "Inner Spirograph",
    descriptionEn: "The rolling-circle terms create nested turns and offsets, so the path feels like a compact spirograph traced by a machine.",
    descriptionTr: "Yuvarlanan çember terimleri iç içe dönüşler ve kaymalar üretir; yol, makineyle çizilmiş kompakt bir spirograf gibi görünür.",
    spiroR: 8.2,
    spiror: 2.7,
    spirorBoost: 0.45,
    spirod: 4.8,
    spirodBoost: 1.2,
    spiroScale: 3.05,
    controls: [
      { key: "spiroR", labelEn: "R", labelTr: "R", min: 4, max: 12, step: 0.1 },
      { key: "spiror", labelEn: "r", labelTr: "r", min: 1, max: 5, step: 0.1 },
      { key: "spirod", labelEn: "d", labelTr: "d", min: 1, max: 8, step: 0.1 },
      { key: "spiroScale", labelEn: "Scale", labelTr: "Ölçek", min: 1.5, max: 4.5, step: 0.05 },
    ],
    formula(config) {
      return [
        `x(t) = 50 + ((R-r) cos t + d cos((R-r)t/r)) · ${config.spiroScale.toFixed(2)}`,
        `y(t) = 50 + ((R-r) sin t - d sin((R-r)t/r)) · ${config.spiroScale.toFixed(2)}`,
        `R = ${config.spiroR.toFixed(1)}, r = ${config.spiror.toFixed(1)} + ${config.spirorBoost.toFixed(2)}s, d = ${config.spirod.toFixed(1)} + ${config.spirodBoost.toFixed(1)}s`,
      ].join("\n");
    },
    rotate: false,
    particleCount: 82,
    trailSpan: 0.46,
    durationMs: 7600,
    rotationDurationMs: 42000,
    pulseDurationMs: 6200,
    strokeWidth: 4.6,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const r = config.spiror + detailScale * config.spirorBoost;
      const d = config.spirod + detailScale * config.spirodBoost;
      const x = (config.spiroR - r) * Math.cos(t) + d * Math.cos(((config.spiroR - r) / r) * t);
      const y = (config.spiroR - r) * Math.sin(t) - d * Math.sin(((config.spiroR - r) / r) * t);
      return {
        x: 50 + x * config.spiroScale,
        y: 50 + y * config.spiroScale,
      };
    },
  },
  {
    name: "Three-Petal Spiral",
    tag: "R = 3, r = 1, d = 3",
    descriptionEn: "This rolling-circle setup resolves into three large looping petals, all breathing together like a compact spiral flower.",
    descriptionTr: "Bu yuvarlanan çember düzeni üç büyük döngü yaprağına ayrılır; hepsi kompakt bir spiral çiçek gibi birlikte nefes alır.",
    spiralR: 3,
    spiralr: 1,
    spirald: 3,
    spiralScale: 2.2,
    spiralBreath: 0.45,
    controls: [
      { key: "spiralR", labelEn: "R", labelTr: "R", min: 2, max: 8, step: 1 },
      { key: "spiralr", labelEn: "r", labelTr: "r", min: 1, max: 3, step: 0.1 },
      { key: "spirald", labelEn: "d", labelTr: "d", min: 1, max: 5, step: 0.1 },
      { key: "spiralScale", labelEn: "Scale", labelTr: "Ölçek", min: 1.2, max: 3.5, step: 0.05 },
      { key: "spiralBreath", labelEn: "Pulse", labelTr: "Nabız", min: 0, max: 1, step: 0.05 },
    ],
    formula(config) {
      return [
        "u(t) = ((R-r) cos t + d cos((R-r)t/r), (R-r) sin t - d sin((R-r)t/r))",
        `m(t) = ${config.spiralScale.toFixed(2)} + ${config.spiralBreath.toFixed(2)}s`,
        "(x, y) = 50 + u(t) · m(t)",
        `R = ${config.spiralR.toFixed(1)}, r = ${config.spiralr.toFixed(1)}, d = ${config.spirald.toFixed(1)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 82,
    trailSpan: 0.34,
    durationMs: 4600,
    rotationDurationMs: 28000,
    pulseDurationMs: 4200,
    strokeWidth: 4.4,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const d = config.spirald + detailScale * 0.25;
      const baseX = (config.spiralR - config.spiralr) * Math.cos(t) + d * Math.cos(((config.spiralR - config.spiralr) / config.spiralr) * t);
      const baseY = (config.spiralR - config.spiralr) * Math.sin(t) - d * Math.sin(((config.spiralR - config.spiralr) / config.spiralr) * t);
      const scale = config.spiralScale + detailScale * config.spiralBreath;
      return {
        x: 50 + baseX * scale,
        y: 50 + baseY * scale,
      };
    },
  },
  {
    name: "Four-Petal Spiral",
    tag: "R = 4, r = 1, d = 3",
    descriptionEn: "With R = 4, the rolling-circle path settles into four looping petals, rotating and breathing as one ring.",
    descriptionTr: "R = 4 iken yuvarlanan çember yolu dört döngü yaprağına oturur; tek halka gibi döner ve nefes alır.",
    spiralR: 4,
    spiralr: 1,
    spirald: 3,
    spiralScale: 2.2,
    spiralBreath: 0.45,
    controls: [
      { key: "spiralR", labelEn: "R", labelTr: "R", min: 2, max: 8, step: 1 },
      { key: "spiralr", labelEn: "r", labelTr: "r", min: 1, max: 3, step: 0.1 },
      { key: "spirald", labelEn: "d", labelTr: "d", min: 1, max: 5, step: 0.1 },
      { key: "spiralScale", labelEn: "Scale", labelTr: "Ölçek", min: 1.2, max: 3.5, step: 0.05 },
      { key: "spiralBreath", labelEn: "Pulse", labelTr: "Nabız", min: 0, max: 1, step: 0.05 },
    ],
    formula(config) {
      return [
        "u(t) = ((R-r) cos t + d cos((R-r)t/r), (R-r) sin t - d sin((R-r)t/r))",
        `m(t) = ${config.spiralScale.toFixed(2)} + ${config.spiralBreath.toFixed(2)}s`,
        "(x, y) = 50 + u(t) · m(t)",
        `R = ${config.spiralR.toFixed(1)}, r = ${config.spiralr.toFixed(1)}, d = ${config.spirald.toFixed(1)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 84,
    trailSpan: 0.34,
    durationMs: 4600,
    rotationDurationMs: 28000,
    pulseDurationMs: 4200,
    strokeWidth: 4.4,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const d = config.spirald + detailScale * 0.25;
      const baseX = (config.spiralR - config.spiralr) * Math.cos(t) + d * Math.cos(((config.spiralR - config.spiralr) / config.spiralr) * t);
      const baseY = (config.spiralR - config.spiralr) * Math.sin(t) - d * Math.sin(((config.spiralR - config.spiralr) / config.spiralr) * t);
      const scale = config.spiralScale + detailScale * config.spiralBreath;
      return {
        x: 50 + baseX * scale,
        y: 50 + baseY * scale,
      };
    },
  },
  {
    name: "Five-Petal Spiral",
    tag: "R = 5, r = 1, d = 3",
    descriptionEn: "With R = 5, the loop count increases to five petals, giving the spiral flower a denser and more ornate rhythm.",
    descriptionTr: "R = 5 iken döngü sayısı beş yaprağa çıkar; spiral çiçek daha yoğun ve süslü bir ritim kazanır.",
    spiralR: 5,
    spiralr: 1,
    spirald: 3,
    spiralScale: 2.2,
    spiralBreath: 0.45,
    controls: [
      { key: "spiralR", labelEn: "R", labelTr: "R", min: 2, max: 8, step: 1 },
      { key: "spiralr", labelEn: "r", labelTr: "r", min: 1, max: 3, step: 0.1 },
      { key: "spirald", labelEn: "d", labelTr: "d", min: 1, max: 5, step: 0.1 },
      { key: "spiralScale", labelEn: "Scale", labelTr: "Ölçek", min: 1.2, max: 3.5, step: 0.05 },
      { key: "spiralBreath", labelEn: "Pulse", labelTr: "Nabız", min: 0, max: 1, step: 0.05 },
    ],
    formula(config) {
      return [
        "u(t) = ((R-r) cos t + d cos((R-r)t/r), (R-r) sin t - d sin((R-r)t/r))",
        `m(t) = ${config.spiralScale.toFixed(2)} + ${config.spiralBreath.toFixed(2)}s`,
        "(x, y) = 50 + u(t) · m(t)",
        `R = ${config.spiralR.toFixed(1)}, r = ${config.spiralr.toFixed(1)}, d = ${config.spirald.toFixed(1)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 85,
    trailSpan: 0.34,
    durationMs: 4600,
    rotationDurationMs: 28000,
    pulseDurationMs: 4200,
    strokeWidth: 4.4,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const d = config.spirald + detailScale * 0.25;
      const baseX = (config.spiralR - config.spiralr) * Math.cos(t) + d * Math.cos(((config.spiralR - config.spiralr) / config.spiralr) * t);
      const baseY = (config.spiralR - config.spiralr) * Math.sin(t) - d * Math.sin(((config.spiralR - config.spiralr) / config.spiralr) * t);
      const scale = config.spiralScale + detailScale * config.spiralBreath;
      return {
        x: 50 + baseX * scale,
        y: 50 + baseY * scale,
      };
    },
  },
  {
    name: "Six-Petal Spiral",
    tag: "R = 6, r = 1, d = 3",
    descriptionEn: "The rolling-circle path splits into six petals, and the whole ring breathes in one unified pulse like the original loader.",
    descriptionTr: "Yuvarlanan çember yolu altı yaprağa ayrılır; tüm halka orijinal yükleyici gibi birleşik bir nabızla nefes alır.",
    spiralR: 6,
    spiralr: 1,
    spirald: 3,
    spiralScale: 2.2,
    spiralBreath: 0.45,
    controls: [
      { key: "spiralR", labelEn: "R", labelTr: "R", min: 2, max: 8, step: 1 },
      { key: "spiralr", labelEn: "r", labelTr: "r", min: 1, max: 3, step: 0.1 },
      { key: "spirald", labelEn: "d", labelTr: "d", min: 1, max: 5, step: 0.1 },
      { key: "spiralScale", labelEn: "Scale", labelTr: "Ölçek", min: 1.2, max: 3.5, step: 0.05 },
      { key: "spiralBreath", labelEn: "Pulse", labelTr: "Nabız", min: 0, max: 1, step: 0.05 },
    ],
    formula(config) {
      return [
        "u(t) = ((R-r) cos t + d cos((R-r)t/r), (R-r) sin t - d sin((R-r)t/r))",
        `m(t) = ${config.spiralScale.toFixed(2)} + ${config.spiralBreath.toFixed(2)}s`,
        "(x, y) = 50 + u(t) · m(t)",
        `R = ${config.spiralR.toFixed(1)}, r = ${config.spiralr.toFixed(1)}, d = ${config.spirald.toFixed(1)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 86,
    trailSpan: 0.34,
    durationMs: 4600,
    rotationDurationMs: 28000,
    pulseDurationMs: 4200,
    strokeWidth: 4.4,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const d = config.spirald + detailScale * 0.25;
      const baseX = (config.spiralR - config.spiralr) * Math.cos(t) + d * Math.cos(((config.spiralR - config.spiralr) / config.spiralr) * t);
      const baseY = (config.spiralR - config.spiralr) * Math.sin(t) - d * Math.sin(((config.spiralR - config.spiralr) / config.spiralr) * t);
      const scale = config.spiralScale + detailScale * config.spiralBreath;
      return {
        x: 50 + baseX * scale,
        y: 50 + baseY * scale,
      };
    },
  },
  {
    name: "Butterfly Phase",
    tag: "Butterfly Curve",
    descriptionEn: "Exponential and high-frequency cosine terms stretch the wings unevenly, giving the path its unmistakably fluttering butterfly shape.",
    descriptionTr: "Üstel ve yüksek frekanslı kosinüs terimleri kanatları eşitsiz gerer; yol belirgin şekilde çırpınan kelebek formu alır.",
    butterflyTurns: 12,
    butterflyScale: 4.6,
    butterflyPulse: 0.45,
    butterflyCosWeight: 2,
    butterflyPower: 5,
    controls: [
      { key: "butterflyTurns", labelEn: "Turns", labelTr: "Tur", min: 6, max: 18, step: 0.5 },
      { key: "butterflyScale", labelEn: "Scale", labelTr: "Ölçek", min: 2.5, max: 7, step: 0.05 },
      { key: "butterflyPulse", labelEn: "Pulse", labelTr: "Nabız", min: 0, max: 1.2, step: 0.01 },
      { key: "butterflyCosWeight", labelEn: "Cos weight", labelTr: "Kosinüs ağırlığı", min: 0.5, max: 4, step: 0.05 },
      { key: "butterflyPower", labelEn: "Power", labelTr: "Kuvvet", min: 2, max: 8, step: 1 },
    ],
    formula(config) {
      return [
        `u = ${config.butterflyTurns.toFixed(1)}t`,
        `B(u) = e^{cos u} - ${config.butterflyCosWeight.toFixed(2)} cos 4u - sin^${Math.round(config.butterflyPower)}(u/12)`,
        `x(t) = 50 + sin u · B(u) · (${config.butterflyScale.toFixed(2)} + ${config.butterflyPulse.toFixed(2)}s)`,
        `y(t) = 50 + cos u · B(u) · (${config.butterflyScale.toFixed(2)} + ${config.butterflyPulse.toFixed(2)}s)`,
      ].join("\n");
    },
    rotate: false,
    particleCount: 88,
    trailSpan: 0.32,
    durationMs: 9000,
    rotationDurationMs: 50000,
    pulseDurationMs: 7000,
    strokeWidth: 4.4,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * config.butterflyTurns;
      const s =
        Math.exp(Math.cos(t)) -
        config.butterflyCosWeight * Math.cos(4 * t) -
        Math.sin(t / 12) ** Math.round(config.butterflyPower);
      const scale = config.butterflyScale + detailScale * config.butterflyPulse;
      return {
        x: 50 + Math.sin(t) * s * scale,
        y: 50 + Math.cos(t) * s * scale,
      };
    },
  },
  {
    name: "Cardioid Glow",
    tag: "Cardioid",
    descriptionEn: "Because r = a(1 - cos t) collapses to zero at one side and swells on the other, the curve reads like a soft pulsing heart wave.",
    descriptionTr: "r = a(1 - cos t) bir yanda sıfıra kapanıp diğer yanda şiştiği için eğri yumuşak atan bir kalp dalgası gibi okunur.",
    cardioidA: 8.4,
    cardioidPulse: 0.8,
    cardioidScale: 2.15,
    controls: [
      { key: "cardioidA", labelEn: "a", labelTr: "a", min: 4, max: 14, step: 0.1 },
      { key: "cardioidPulse", labelEn: "Pulse", labelTr: "Nabız", min: 0, max: 2, step: 0.05 },
      { key: "cardioidScale", labelEn: "Scale", labelTr: "Ölçek", min: 1, max: 3.5, step: 0.05 },
    ],
    formula(config) {
      return [
        `a = ${config.cardioidA.toFixed(1)} + ${config.cardioidPulse.toFixed(2)}s`,
        "r(t) = a(1 - cos t)",
        `x(t) = 50 + cos t · r(t) · ${config.cardioidScale.toFixed(2)}`,
        `y(t) = 50 + sin t · r(t) · ${config.cardioidScale.toFixed(2)}`,
      ].join("\n");
    },
    rotate: false,
    particleCount: 72,
    trailSpan: 0.36,
    durationMs: 6200,
    rotationDurationMs: 36000,
    pulseDurationMs: 5200,
    strokeWidth: 4.9,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const a = config.cardioidA + detailScale * config.cardioidPulse;
      const r = a * (1 - Math.cos(t));
      return {
        x: 50 + Math.cos(t) * r * config.cardioidScale,
        y: 50 + Math.sin(t) * r * config.cardioidScale,
      };
    },
  },
  {
    name: "Cardioid Heart",
    tag: "r = a(1 + cosθ)",
    descriptionEn: "Starting from r = a(1 + cos t) and rotating the coordinates turns the textbook cardioid into a more legible upright heart.",
    descriptionTr: "r = a(1 + cos t) ile başlayıp koordinatları döndürmek klasik kardiyoidi daha okunaklı dik bir kalbe çevirir.",
    cardioidA: 8.8,
    cardioidPulse: 0.8,
    cardioidScale: 2.15,
    controls: [
      { key: "cardioidA", labelEn: "a", labelTr: "a", min: 4, max: 14, step: 0.1 },
      { key: "cardioidPulse", labelEn: "Pulse", labelTr: "Nabız", min: 0, max: 2, step: 0.05 },
      { key: "cardioidScale", labelEn: "Scale", labelTr: "Ölçek", min: 1, max: 3.5, step: 0.05 },
    ],
    formula(config) {
      return [
        `a = ${config.cardioidA.toFixed(1)} + ${config.cardioidPulse.toFixed(2)}s`,
        "r(t) = a(1 + cos t)",
        "x'(t) = -sin t · r(t)",
        `y'(t) = -cos t · r(t), m = ${config.cardioidScale.toFixed(2)}`,
      ].join("\n");
    },
    rotate: false,
    particleCount: 74,
    trailSpan: 0.36,
    durationMs: 6200,
    rotationDurationMs: 36000,
    pulseDurationMs: 5200,
    strokeWidth: 4.9,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const a = config.cardioidA + detailScale * config.cardioidPulse;
      const r = a * (1 + Math.cos(t));
      const baseX = Math.cos(t) * r;
      const baseY = Math.sin(t) * r;
      return {
        x: 50 - baseY * config.cardioidScale,
        y: 50 - baseX * config.cardioidScale,
      };
    },
  },
  {
    name: "Heart Wave",
    tag: "f(x) Heart Wave",
    descriptionEn: "The x^(2/3) envelope supplies the heart outline, while sin(bπx) fills its interior with adjustable horizontal ripples.",
    descriptionTr: "x^(2/3) zarfı kalp dış çizgisini verir; sin(bπx) içini ayarlanabilir yatay dalgalarla doldurur.",
    heartWaveB: 6.4,
    heartWaveRoot: 3.3,
    heartWaveAmp: 0.9,
    heartWaveScaleX: 23.2,
    heartWaveScaleY: 24.5,
    controls: [
      { key: "heartWaveB", labelEn: "b", labelTr: "b", min: 2, max: 12, step: 0.1 },
      { key: "heartWaveRoot", labelEn: "Root span", labelTr: "Kök aralığı", min: 2.2, max: 4.2, step: 0.05 },
      { key: "heartWaveAmp", labelEn: "Wave amp", labelTr: "Dalga genliği", min: 0.3, max: 1.6, step: 0.05 },
      { key: "heartWaveScaleX", labelEn: "X scale", labelTr: "X ölçeği", min: 14, max: 30, step: 0.1 },
      { key: "heartWaveScaleY", labelEn: "Y scale", labelTr: "Y ölçeği", min: 14, max: 34, step: 0.1 },
    ],
    formula(config) {
      return [
        `f(x) = |x|^(2/3) + ${config.heartWaveAmp.toFixed(2)}√(${config.heartWaveRoot.toFixed(2)} - x²) sin(${config.heartWaveB.toFixed(1)}πx)`,
        `screenX = 50 + x · ${config.heartWaveScaleX.toFixed(1)}`,
        `screenY = 18 + (1.75 - f(x))(${config.heartWaveScaleY.toFixed(1)} + 1.5s)`,
      ].join("\n");
    },
    rotate: false,
    particleCount: 104,
    trailSpan: 0.18,
    durationMs: 8400,
    rotationDurationMs: 22000,
    pulseDurationMs: 5600,
    strokeWidth: 3.9,
    point(progress, detailScale, config) {
      const xLimit = Math.sqrt(config.heartWaveRoot);
      const x = -xLimit + progress * xLimit * 2;
      const safeRoot = Math.max(0, config.heartWaveRoot - x * x);
      const b = config.heartWaveB;
      const wave = config.heartWaveAmp * Math.sqrt(safeRoot) * Math.sin(b * Math.PI * x);
      const curve = Math.pow(Math.abs(x), 2 / 3);
      const y = curve + wave;
      const scaleX = config.heartWaveScaleX;
      const scaleY = config.heartWaveScaleY + detailScale * 1.5;

      return {
        x: 50 + x * scaleX,
        y: 18 + (1.75 - y) * scaleY,
      };
    },
  },
  {
    name: "Spiral Search",
    tag: "Archimedean Spiral",
    descriptionEn: "A fast-growing angle combined with a cosine-modulated radius creates a spiral that opens out and closes cleanly back into itself.",
    descriptionTr: "Hızla büyüyen açı, kosinüsle modüle edilen yarıçapla birleşince dışa açılıp temizce içine kapanan bir spiral oluşturur.",
    searchTurns: 4,
    searchBaseRadius: 8,
    searchRadiusAmp: 8.5,
    searchPulse: 2.4,
    searchScale: 1,
    controls: [
      { key: "searchTurns", labelEn: "Turns", labelTr: "Tur", min: 2, max: 8, step: 0.1 },
      { key: "searchBaseRadius", labelEn: "Base radius", labelTr: "Taban yarıçapı", min: 2, max: 16, step: 0.1 },
      { key: "searchRadiusAmp", labelEn: "Radius amp", labelTr: "Yarıçap genliği", min: 2, max: 16, step: 0.1 },
      { key: "searchPulse", labelEn: "Pulse", labelTr: "Nabız", min: 0, max: 6, step: 0.1 },
      { key: "searchScale", labelEn: "Scale", labelTr: "Ölçek", min: 0.5, max: 1.8, step: 0.05 },
    ],
    formula(config) {
      return [
        `θ(t) = ${config.searchTurns.toFixed(1)}t`,
        `r(t) = ${config.searchBaseRadius.toFixed(1)} + (1 - cos t)(${config.searchRadiusAmp.toFixed(1)} + ${config.searchPulse.toFixed(1)}s)`,
        `x(t) = 50 + cos θ · r(t) · ${config.searchScale.toFixed(2)}`,
        `y(t) = 50 + sin θ · r(t) · ${config.searchScale.toFixed(2)}`,
      ].join("\n");
    },
    rotate: false,
    particleCount: 86,
    trailSpan: 0.28,
    durationMs: 7800,
    rotationDurationMs: 44000,
    pulseDurationMs: 6800,
    strokeWidth: 4.3,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const angle = t * config.searchTurns;
      const radius =
        config.searchBaseRadius +
        (1 - Math.cos(t)) * (config.searchRadiusAmp + detailScale * config.searchPulse);
      return {
        x: 50 + Math.cos(angle) * radius * config.searchScale,
        y: 50 + Math.sin(angle) * radius * config.searchScale,
      };
    },
  },
  {
    name: "Fourier Flow",
    tag: "Fourier Curve",
    descriptionEn: "Several sine and cosine components interfere with one another, so the shape keeps mutating like a living waveform.",
    descriptionTr: "Birden çok sinüs ve kosinüs bileşeni birbirine karışır; şekil canlı bir dalga formu gibi sürekli dönüşür.",
    fourierX1: 17,
    fourierX3: 7.5,
    fourierX5: 3.2,
    fourierY1: 15,
    fourierY2: 8.2,
    fourierY4: 4.2,
    fourierMixBase: 1,
    fourierMixPulse: 0.16,
    controls: [
      { key: "fourierX1", labelEn: "x cos1", labelTr: "x cos1", min: 4, max: 24, step: 0.1 },
      { key: "fourierX3", labelEn: "x cos3", labelTr: "x cos3", min: 0, max: 14, step: 0.1 },
      { key: "fourierX5", labelEn: "x sin5", labelTr: "x sin5", min: 0, max: 10, step: 0.1 },
      { key: "fourierY1", labelEn: "y sin1", labelTr: "y sin1", min: 4, max: 24, step: 0.1 },
      { key: "fourierY2", labelEn: "y sin2", labelTr: "y sin2", min: 0, max: 14, step: 0.1 },
      { key: "fourierY4", labelEn: "y cos4", labelTr: "y cos4", min: 0, max: 10, step: 0.1 },
      { key: "fourierMixPulse", labelEn: "Mix pulse", labelTr: "Karışım nabzı", min: 0, max: 0.8, step: 0.01 },
    ],
    formula(config) {
      return [
        `x(t) = 50 + ${config.fourierX1.toFixed(1)} cos t + ${config.fourierX3.toFixed(1)} cos(3t + 0.6m) + ${config.fourierX5.toFixed(1)} sin(5t - 0.4)`,
        `y(t) = 50 + ${config.fourierY1.toFixed(1)} sin t + ${config.fourierY2.toFixed(1)} sin(2t + 0.25) - ${config.fourierY4.toFixed(1)} cos(4t - 0.5m)`,
        `m = ${config.fourierMixBase.toFixed(2)} + ${config.fourierMixPulse.toFixed(2)}s`,
      ].join("\n");
    },
    rotate: false,
    particleCount: 92,
    trailSpan: 0.31,
    durationMs: 8400,
    rotationDurationMs: 44000,
    pulseDurationMs: 6800,
    strokeWidth: 4.2,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const mix = config.fourierMixBase + detailScale * config.fourierMixPulse;
      const x =
        config.fourierX1 * Math.cos(t) +
        config.fourierX3 * Math.cos(3 * t + 0.6 * mix) +
        config.fourierX5 * Math.sin(5 * t - 0.4);
      const y =
        config.fourierY1 * Math.sin(t) +
        config.fourierY2 * Math.sin(2 * t + 0.25) -
        config.fourierY4 * Math.cos(4 * t - 0.5 * mix);
      return {
        x: 50 + x,
        y: 50 + y,
      };
    },
  },
];

function normalizeProgress(progress) {
  return ((progress % 1) + 1) % 1;
}

function createCard(config) {
  const article = document.createElement("article");
  article.className = "curve-card";
  article.tabIndex = 0;
  article.setAttribute("role", "button");

  article.innerHTML = `
    <div class="curve-frame"></div>
    <div class="curve-meta">
      <h2 class="curve-title">${config.name}</h2>
      <span class="curve-tag">${config.tag}</span>
    </div>
    <p class="curve-desc"></p>
  `;

  const frame = article.querySelector(".curve-frame");
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "curve-svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("fill", "none");
  svg.setAttribute("aria-hidden", "true");

  const group = document.createElementNS(SVG_NS, "g");
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", String(config.strokeWidth));
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  path.setAttribute("opacity", "0.1");

  group.appendChild(path);
  svg.appendChild(group);
  frame.appendChild(svg);

  const particles = Array.from({ length: config.particleCount }, () => {
    const circle = document.createElementNS(SVG_NS, "circle");
    circle.setAttribute("fill", "currentColor");
    group.appendChild(circle);
    return circle;
  });

  return {
    article,
    config,
    group,
    path,
    particles,
    startTime: performance.now(),
    phaseOffset: Math.random(),
  };
}

function getDescription(config) {
  return currentLanguage === "tr" ? config.descriptionTr : config.descriptionEn;
}

function applyLanguage() {
  const ui = UI_TEXT[currentLanguage];
  document.documentElement.lang = currentLanguage === "tr" ? "tr" : "en";
  heroEyebrow.textContent = ui.heroEyebrow;
  heroTitle.textContent = ui.heroTitle;
  labEyebrow.textContent = ui.labEyebrow;
  labTitle.textContent = ui.labTitle;
  labSubtitle.textContent = ui.labSubtitle;
  gallery.setAttribute("aria-label", ui.galleryLabel);
  viewerControlsLabel.textContent = ui.controls;
  viewerFormulaLabel.textContent = ui.formula;
  viewerCodeLabel.textContent = ui.code;
  viewerDownload.textContent = ui.download;
  viewerReset.textContent = ui.reset;
  viewerCopy.textContent = ui.copy;
  viewerClose.textContent = ui.close;
  langTrButton.classList.toggle("is-active", currentLanguage === "tr");
  langEnButton.classList.toggle("is-active", currentLanguage === "en");

  instances.forEach((instance) => {
    const desc = instance.article.querySelector(".curve-desc");
    if (desc) {
      desc.textContent = getDescription(instance.config);
    }
    instance.article.setAttribute(
      "aria-label",
      currentLanguage === "tr"
        ? `${ui.ariaOpen}${instance.config.name}`
        : `${ui.ariaOpen} ${instance.config.name}`
    );
  });

  if (activeInstance) {
    viewerDesc.textContent = getDescription(activeInstance.config);
  }

  if (window.LabCore?.setLanguage) {
    window.LabCore.setLanguage(currentLanguage);
  }

  window.dispatchEvent(
    new CustomEvent("mathLabLanguageChange", {
      detail: { language: currentLanguage },
    })
  );
}

function buildPath(config, detailScale, steps = 480) {
  return Array.from({ length: steps + 1 }, (_, index) => {
    const point = config.point(index / steps, detailScale, config);
    return `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`;
  }).join(" ");
}

function getParticle(config, index, progress, detailScale) {
  const tailOffset = index / (config.particleCount - 1);
  const point = config.point(
    normalizeProgress(progress - tailOffset * config.trailSpan),
    detailScale,
    config
  );
  const fade = Math.pow(1 - tailOffset, 0.56);

  return {
    x: point.x,
    y: point.y,
    radius: 0.9 + fade * 2.7,
    opacity: 0.04 + fade * 0.96,
  };
}

function getDetailScale(time, config, phaseOffset) {
  const pulseProgress =
    ((time + phaseOffset * config.pulseDurationMs) % config.pulseDurationMs) /
    config.pulseDurationMs;
  const pulseAngle = pulseProgress * Math.PI * 2;
  return 0.52 + ((Math.sin(pulseAngle + 0.55) + 1) / 2) * 0.48;
}

function getRotation(time, config, phaseOffset) {
  if (!config.rotate) {
    return 0;
  }

  return -(
    ((time + phaseOffset * config.rotationDurationMs) % config.rotationDurationMs) /
    config.rotationDurationMs
  ) * 360;
}

const instances = curves.map((config) => {
  const instance = createCard(config);
  gallery.appendChild(instance.article);
  return instance;
});

const viewerParticles = Array.from({ length: 120 }, () => {
  const circle = document.createElementNS(SVG_NS, "circle");
  circle.setAttribute("fill", "currentColor");
  viewerGroup.appendChild(circle);
  return circle;
});

let activeInstance = null;
let activeViewerConfig = null;

function formatControlValue(key, value) {
  if (key.endsWith("Ms")) {
    return `${(value / 1000).toFixed(1)}s`;
  }

  if (
    key === "trailSpan" ||
    key === "strokeWidth" ||
    !Number.isInteger(value)
  ) {
    return Number(value).toFixed(2);
  }

  return `${Math.round(value)}`;
}

function createViewerConfig(config) {
  return {
    ...config,
    point: config.point,
    formula: config.formula,
  };
}

function renderControls(config) {
  viewerControls.innerHTML = "";

  const controls = [...CONTROL_DEFS, ...(config.controls ?? [])];

  controls.forEach((control) => {
    const wrap = document.createElement("label");
    wrap.className = "viewer-control";
    wrap.innerHTML = `
      <div class="viewer-control-head">
        <span class="viewer-control-label">${currentLanguage === "tr" ? control.labelTr : control.labelEn}</span>
        <span class="viewer-control-value" data-value-key="${control.key}">
          ${formatControlValue(control.key, config[control.key])}
        </span>
      </div>
      <input
        type="range"
        min="${control.min}"
        max="${control.max}"
        step="${control.step}"
        value="${config[control.key]}"
        data-key="${control.key}"
      />
    `;
    viewerControls.appendChild(wrap);
  });
}

function formatFormula(config) {
  if (typeof config.formula === "function") {
    return config.formula(config);
  }

  return config.formula;
}

function syncViewerMeta(config) {
  viewerFormula.textContent = formatFormula(config);
  viewerCode.textContent = formatCurveCode(config);
  viewerPath.setAttribute("stroke-width", String(config.strokeWidth));
  renderControls(config);
}

function serializeCurveValue(value) {
  return JSON.stringify(value);
}

function formatCurveRuntimeObject(config) {
  const formulaSource =
    typeof config.formula === "function"
      ? config.formula.toString()
      : `formula: () => ${serializeCurveValue(config.formula)}`;
  const pointSource = config.point.toString();
  const orderedKeys = [
    "name",
    "tag",
    "rotate",
    "particleCount",
    "trailSpan",
    "durationMs",
    "rotationDurationMs",
    "pulseDurationMs",
    "strokeWidth",
  ];
  const skipKeys = new Set([
    ...orderedKeys,
    "descriptionEn",
    "descriptionTr",
    "controls",
    "formula",
    "point",
  ]);
  const dynamicKeys = Object.keys(config).filter((key) => !skipKeys.has(key));
  const scalarKeys = [...orderedKeys, ...dynamicKeys].filter((key) => key in config);
  const scalarLines = scalarKeys.map((key) => `  ${key}: ${serializeCurveValue(config[key])},`);

  return [
    `const config = {`,
    ...scalarLines,
    typeof config.formula === "function"
      ? `  ${formulaSource},`
      : `  ${formulaSource},`,
    `  ${pointSource},`,
    `};`,
  ].join("\n");
}

function formatCurveCode(config) {
  const runtimeObject = formatCurveRuntimeObject(config);

  return [
    "<!doctype html>",
    '<html lang="en">',
    "<head>",
    '  <meta charset="utf-8" />',
    '  <meta name="viewport" content="width=device-width, initial-scale=1" />',
    `  <title>${config.name}</title>`,
    "  <style>",
    "    :root { color-scheme: dark; }",
    "    * { box-sizing: border-box; }",
    "    body {",
    "      margin: 0;",
    "      min-height: 100vh;",
    "      display: grid;",
    "      place-items: center;",
    "      background: #050505;",
    "      color: #f5f5f5;",
    "      font-family: Inter, system-ui, sans-serif;",
    "    }",
    "    .demo {",
    "      display: grid;",
    "      gap: 20px;",
    "      justify-items: center;",
    "      padding: 32px;",
    "    }",
    "    .frame {",
    "      width: min(72vmin, 420px);",
    "      aspect-ratio: 1;",
    "      display: grid;",
    "      place-items: center;",
    "    }",
    "    svg {",
    "      width: 100%;",
    "      height: 100%;",
    "      overflow: visible;",
    "    }",
    "    .meta {",
    "      display: grid;",
    "      gap: 6px;",
    "      text-align: center;",
    "    }",
    "    .title {",
    "      font-size: 22px;",
    "      font-weight: 700;",
    "    }",
    "    .tag {",
    "      font-size: 13px;",
    "      letter-spacing: 0.18em;",
    "      text-transform: uppercase;",
    "      color: rgba(255,255,255,0.58);",
    "    }",
    "    .formula {",
      "      max-width: min(92vw, 720px);",
      "      padding: 14px 16px;",
      "      border: 1px solid rgba(255,255,255,0.1);",
      "      border-radius: 14px;",
      "      background: rgba(255,255,255,0.03);",
      "      color: rgba(255,255,255,0.82);",
      "      font: 13px/1.6 ui-monospace, SFMono-Regular, Menlo, monospace;",
      "      white-space: pre-wrap;",
    "    }",
    "    .back-link {",
    "      display: inline-flex;",
    "      align-items: center;",
    "      justify-content: center;",
    "      padding: 10px 16px;",
    "      border-radius: 999px;",
    "      border: 1px solid rgba(255,255,255,0.14);",
    "      background: rgba(255,255,255,0.04);",
    "      color: #fff;",
    "      text-decoration: none;",
    "      font-size: 13px;",
    "      line-height: 1;",
    "      transition: background 180ms ease, border-color 180ms ease, transform 180ms ease;",
    "    }",
    "    .back-link:hover {",
    "      background: rgba(255,255,255,0.08);",
    "      border-color: rgba(255,255,255,0.22);",
    "      transform: translateY(-1px);",
    "    }",
    "  </style>",
    "</head>",
    "<body>",
    '  <div class="demo">',
    '    <div class="frame">',
    '      <svg viewBox="0 0 100 100" fill="none" aria-hidden="true">',
    '        <g id="group">',
    '          <path id="path" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" opacity="0.1"></path>',
    "        </g>",
    "      </svg>",
    "    </div>",
    '    <div class="meta">',
    `      <div class="title">${config.name}</div>`,
    `      <div class="tag">${config.tag}</div>`,
    "    </div>",
    '    <pre class="formula" id="formula"></pre>',
    '    <a class="back-link" href="https://interactive-mathematical-artlab.netlify.app/" target="_blank" rel="noreferrer">View All</a>',
    "  </div>",
    "  <script>",
    "    const SVG_NS = 'http://www.w3.org/2000/svg';",
    `    ${runtimeObject}`,
    "    const group = document.querySelector('#group');",
    "    const path = document.querySelector('#path');",
    "    const formula = document.querySelector('#formula');",
    "    path.setAttribute('stroke-width', String(config.strokeWidth));",
    "    formula.textContent = typeof config.formula === 'function' ? config.formula(config) : config.formula;",
    "    const particles = Array.from({ length: config.particleCount }, () => {",
    "      const circle = document.createElementNS(SVG_NS, 'circle');",
    "      circle.setAttribute('fill', 'currentColor');",
    "      group.appendChild(circle);",
    "      return circle;",
    "    });",
    "    function normalizeProgress(progress) {",
    "      return ((progress % 1) + 1) % 1;",
    "    }",
    "    function getDetailScale(time) {",
    "      const pulseProgress = (time % config.pulseDurationMs) / config.pulseDurationMs;",
    "      const pulseAngle = pulseProgress * Math.PI * 2;",
    "      return 0.52 + ((Math.sin(pulseAngle + 0.55) + 1) / 2) * 0.48;",
    "    }",
    "    function getRotation(time) {",
    "      if (!config.rotate) return 0;",
    "      return -((time % config.rotationDurationMs) / config.rotationDurationMs) * 360;",
    "    }",
    "    function buildPath(detailScale, steps = 480) {",
    "      return Array.from({ length: steps + 1 }, (_, index) => {",
    "        const point = config.point(index / steps, detailScale, config);",
    "        return `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`;",
    "      }).join(' ');",
    "    }",
    "    function getParticle(index, progress, detailScale) {",
    "      const tailOffset = index / (config.particleCount - 1);",
    "      const point = config.point(normalizeProgress(progress - tailOffset * config.trailSpan), detailScale, config);",
    "      const fade = Math.pow(1 - tailOffset, 0.56);",
    "      return {",
    "        x: point.x,",
    "        y: point.y,",
    "        radius: 0.9 + fade * 2.7,",
    "        opacity: 0.04 + fade * 0.96,",
    "      };",
    "    }",
    "    const startedAt = performance.now();",
    "    function render(now) {",
    "      const time = now - startedAt;",
    "      const progress = (time % config.durationMs) / config.durationMs;",
    "      const detailScale = getDetailScale(time);",
    "      group.setAttribute('transform', `rotate(${getRotation(time)} 50 50)`);",
    "      path.setAttribute('d', buildPath(detailScale));",
    "      particles.forEach((node, index) => {",
    "        const particle = getParticle(index, progress, detailScale);",
    "        node.setAttribute('cx', particle.x.toFixed(2));",
    "        node.setAttribute('cy', particle.y.toFixed(2));",
    "        node.setAttribute('r', particle.radius.toFixed(2));",
    "        node.setAttribute('opacity', particle.opacity.toFixed(3));",
    "      });",
    "      requestAnimationFrame(render);",
    "    }",
    "    requestAnimationFrame(render);",
    "  </script>",
    "</body>",
    "</html>",
  ].join("\n");
}

function setActiveInstance(instance) {
  activeInstance = instance;
  document.body.classList.add("modal-open");
  if (openAnimationFrame) {
    cancelAnimationFrame(openAnimationFrame);
    openAnimationFrame = 0;
  }
  const rect = instance.article.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const modalWidth = Math.min(1200, vw - 32);
  const modalHeight = Math.min(vh - 32, vw <= 640 ? vh - 24 : vh - 32);
  const targetLeft = (vw - modalWidth) / 2;
  const targetTop = (vh - modalHeight) / 2;
  const scaleX = Math.max(0.18, rect.width / modalWidth);
  const scaleY = Math.max(0.18, rect.height / modalHeight);
  viewer.style.setProperty("--viewer-translate-x", `${rect.left - targetLeft}px`);
  viewer.style.setProperty("--viewer-translate-y", `${rect.top - targetTop}px`);
  viewer.style.setProperty("--viewer-scale", `${Math.min(scaleX, scaleY)}`);
  viewerModal.classList.remove("is-open");
  viewerModal.classList.add("is-entering");
  viewerModal.setAttribute("aria-hidden", "false");
  viewerTitle.textContent = instance.config.name;
  viewerTag.textContent = instance.config.tag;
  viewerDesc.textContent = getDescription(instance.config);
  activeViewerConfig = createViewerConfig(instance.config);
  syncViewerMeta(activeViewerConfig);

  instances.forEach((item) => {
    item.article.classList.toggle("is-active", item === instance);
    item.article.setAttribute("aria-pressed", item === instance ? "true" : "false");
  });

  openAnimationFrame = requestAnimationFrame(() => {
    openAnimationFrame = requestAnimationFrame(() => {
      viewerModal.classList.add("is-open");
      viewerModal.classList.remove("is-entering");
      openAnimationFrame = 0;
    });
  });
}

function clearActiveInstance() {
  activeInstance = null;
  document.body.classList.remove("modal-open");
  if (openAnimationFrame) {
    cancelAnimationFrame(openAnimationFrame);
    openAnimationFrame = 0;
  }
  viewerModal.classList.remove("is-open");
  viewerModal.classList.remove("is-entering");
  viewerModal.setAttribute("aria-hidden", "true");
  instances.forEach((item) => {
    item.article.classList.remove("is-active");
    item.article.setAttribute("aria-pressed", "false");
  });
  viewerTitle.textContent = "";
  viewerTag.textContent = "";
  viewerDesc.textContent = "";
  viewerControls.innerHTML = "";
  viewerFormula.textContent = "";
  viewerCode.textContent = "";
  viewerPath.setAttribute("d", "");
  activeViewerConfig = null;
}

instances.forEach((instance) => {
  const open = () => setActiveInstance(instance);
  instance.article.addEventListener("click", open);
  instance.article.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      open();
    }
  });
});

viewerClose.addEventListener("click", () => {
  clearActiveInstance();
});

viewerCopy.addEventListener("click", async () => {
  if (!activeInstance || !activeViewerConfig) {
    return;
  }

  const textToCopy = [
    `${activeViewerConfig.name}`,
    "",
    "Formula",
    formatFormula(activeViewerConfig),
    "",
    "Code",
    formatCurveCode(activeViewerConfig),
  ].join("\n");

  try {
    await navigator.clipboard.writeText(textToCopy);
      viewerCopy.textContent = UI_TEXT[currentLanguage].copied;
      window.setTimeout(() => {
      viewerCopy.textContent = UI_TEXT[currentLanguage].copy;
    }, 1400);
  } catch (_error) {
    viewerCopy.textContent = UI_TEXT[currentLanguage].copyFailed;
    window.setTimeout(() => {
      viewerCopy.textContent = UI_TEXT[currentLanguage].copy;
    }, 1400);
  }
});

viewerDownload.addEventListener("click", () => {
  if (!activeViewerConfig) {
    return;
  }

  try {
    const html = formatCurveCode(activeViewerConfig);
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    const slug = activeViewerConfig.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    anchor.href = url;
    anchor.download = `${slug || "curve-demo"}.html`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);

    viewerDownload.textContent = UI_TEXT[currentLanguage].downloaded;
    window.setTimeout(() => {
      viewerDownload.textContent = UI_TEXT[currentLanguage].download;
    }, 1400);
  } catch (_error) {
    viewerDownload.textContent = UI_TEXT[currentLanguage].downloadFailed;
    window.setTimeout(() => {
      viewerDownload.textContent = UI_TEXT[currentLanguage].download;
    }, 1400);
  }
});

langEnButton.addEventListener("click", () => {
  currentLanguage = "en";
  applyLanguage();
  if (activeViewerConfig) {
    renderControls(activeViewerConfig);
  }
});

langTrButton.addEventListener("click", () => {
  currentLanguage = "tr";
  applyLanguage();
  if (activeViewerConfig) {
    renderControls(activeViewerConfig);
  }
});

viewerReset.addEventListener("click", () => {
  if (!activeInstance) {
    return;
  }

  activeViewerConfig = createViewerConfig(activeInstance.config);
  syncViewerMeta(activeViewerConfig);
});

viewerControls.addEventListener("input", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement) || !activeViewerConfig) {
    return;
  }

  const { key } = target.dataset;
  if (!key) {
    return;
  }

  const nextValue = key === "particleCount"
    ? Math.round(Number(target.value))
    : Number(target.value);

  activeViewerConfig[key] = nextValue;

  const valueEl = viewerControls.querySelector(`[data-value-key="${key}"]`);
  if (valueEl) {
    valueEl.textContent = formatControlValue(key, nextValue);
  }

  viewerFormula.textContent = formatFormula(activeViewerConfig);
  viewerCode.textContent = formatCurveCode(activeViewerConfig);
  viewerPath.setAttribute("stroke-width", String(activeViewerConfig.strokeWidth));
});

viewerBackdrop.addEventListener("click", () => {
  clearActiveInstance();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && activeInstance) {
    clearActiveInstance();
  }
});

function renderInstance(instance, now) {
  const time = now - instance.startTime;
  const { config, group, path, particles, phaseOffset } = instance;
  const progress =
    ((time + phaseOffset * config.durationMs) % config.durationMs) / config.durationMs;
  const detailScale = getDetailScale(time, config, phaseOffset);
  const rotation = getRotation(time, config, phaseOffset);

  group.setAttribute("transform", `rotate(${rotation} 50 50)`);
  path.setAttribute("d", buildPath(config, detailScale));

  particles.forEach((node, index) => {
    const particle = getParticle(config, index, progress, detailScale);
    node.setAttribute("cx", particle.x.toFixed(2));
    node.setAttribute("cy", particle.y.toFixed(2));
    node.setAttribute("r", particle.radius.toFixed(2));
    node.setAttribute("opacity", particle.opacity.toFixed(3));
  });
}

function renderViewer(now) {
  if (!activeInstance) {
    return;
  }

  const time = now - activeInstance.startTime;
  const { phaseOffset } = activeInstance;
  const config = activeViewerConfig ?? activeInstance.config;
  const progress =
    ((time + phaseOffset * config.durationMs) % config.durationMs) / config.durationMs;
  const detailScale = getDetailScale(time, config, phaseOffset);
  const rotation = getRotation(time, config, phaseOffset);

  viewerGroup.setAttribute("transform", `rotate(${rotation} 50 50)`);
  viewerPath.setAttribute("d", buildPath(config, detailScale));

  viewerParticles.forEach((node, index) => {
    if (index >= config.particleCount) {
      node.setAttribute("opacity", "0");
      return;
    }

    const particle = getParticle(config, index, progress, detailScale);
    node.setAttribute("cx", particle.x.toFixed(2));
    node.setAttribute("cy", particle.y.toFixed(2));
    node.setAttribute("r", (particle.radius * 1.35).toFixed(2));
    node.setAttribute("opacity", Math.min(1, particle.opacity + 0.04).toFixed(3));
  });
}

function tick(now) {
  instances.forEach((instance) => renderInstance(instance, now));
  renderViewer(now);
  window.requestAnimationFrame(tick);
}

instances.forEach((instance) => renderInstance(instance, performance.now()));
applyLanguage();
window.requestAnimationFrame(tick);
