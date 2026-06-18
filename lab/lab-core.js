/**
 * lab-core.js
 * -----------------------------------------------------------------------
 * Shared engine for the "Interactive Mathematical Art Lab" section.
 *
 * This file is intentionally independent from main.js (the curve-loader
 * gallery engine). It does not read or modify anything the gallery owns,
 * so the existing gallery keeps working exactly as before.
 *
 * Responsibilities:
 *  - build a consistent card UI for every lab module
 *    (formula box, canvas, sliders, start/stop, reset, copy code, explainer)
 *  - drive a single shared requestAnimationFrame loop and dispatch to
 *    whichever modules are currently "playing"
 *  - provide small math/DOM helpers reused by every module
 *
 * Each module (mandelbrot.js, sierpinski.js, ...) registers itself by
 * calling LabCore.registerModule(definition). See lab/README-like header
 * comment in any module file for the shape of `definition`.
 * -----------------------------------------------------------------------
 */

(function (global) {
  "use strict";

  /** All registered module definitions, in registration order. */
  const registry = [];

  /** Live module instances created once the DOM is ready. */
  const instances = [];
  let currentLanguage = document.documentElement.lang === "en" ? "en" : "tr";

  function textFor(value, lang, state) {
    if (typeof value === "function") {
      return value(state, lang);
    }
    if (value && typeof value === "object") {
      return value[lang] || value.en || value.tr || "";
    }
    return value || "";
  }

  /**
   * Registers a lab module definition. Called by each module file.
   * @param {Object} def - see individual module files for full shape.
   */
  function registerModule(def) {
    registry.push(def);
  }

  /**
   * Creates a <input type="range"> control row bound to a numeric param.
   * Calling onChange triggers a redraw of just that module (cheap),
   * not the whole lab.
   */
  function createSlider({ key, label, min, max, step, value, unit = "", onChange }) {
    const row = document.createElement("label");
    row.className = "lab-control";

    const head = document.createElement("div");
    head.className = "lab-control-head";

    const labelEl = document.createElement("span");
    labelEl.className = "lab-control-label";
    labelEl.textContent = label;

    const valueEl = document.createElement("span");
    valueEl.className = "lab-control-value";
    valueEl.textContent = `${value}${unit}`;

    head.appendChild(labelEl);
    head.appendChild(valueEl);

    const input = document.createElement("input");
    input.type = "range";
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.value = String(value);
    input.dataset.key = key;

    input.addEventListener("input", () => {
      const num = Number(input.value);
      valueEl.textContent = `${formatNumber(num, step)}${unit}`;
      onChange(num);
    });

    row.appendChild(head);
    row.appendChild(input);
    return row;
  }

  /** Formats a slider value with sensible decimal precision based on step size. */
  function formatNumber(num, step) {
    const stepStr = String(step);
    const dot = stepStr.indexOf(".");
    const decimals = dot === -1 ? 0 : stepStr.length - dot - 1;
    return decimals > 0 ? num.toFixed(decimals) : String(num);
  }

  function syncControls(controlsWrap, controls, state) {
    controlsWrap.querySelectorAll("input[type='range']").forEach((input) => {
      const key = input.dataset.key;
      input.value = String(state[key]);
      const valueEl = input.parentElement.querySelector(".lab-control-value");
      const ctrlDef = controls.find((c) => c.key === key);
      if (valueEl && ctrlDef) {
        valueEl.textContent = `${formatNumber(state[key], ctrlDef.step)}${ctrlDef.unit || ""}`;
      }
    });
  }

  function slugify(value) {
    return String(value || "math-art")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function downloadCanvas(canvas, filename) {
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    }, "image/png");
  }

  /** Copies text to the clipboard, with a graceful fallback for older browsers. */
  async function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (err) {
        /* fall through to legacy path below */
      }
    }
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      return true;
    } catch (err) {
      return false;
    }
  }

  /**
   * Builds the full card DOM for one module and wires up all standard
   * controls (start/stop, reset, copy code). Returns the instance object
   * which exposes draw()/tick() so the shared loop can drive it.
   */
  function buildCard(def) {
    const state = JSON.parse(JSON.stringify(def.defaults));
    let playing = !!def.autoplay;
    let time = 0;

    const card = document.createElement("article");
    card.className = "lab-card";
    card.id = `lab-${def.id}`;

    // ---- header -----------------------------------------------------
    const header = document.createElement("div");
    header.className = "lab-card-header";

    const titleWrap = document.createElement("div");
    const title = document.createElement("h3");
    title.className = "lab-card-title";
    title.textContent = textFor(def.title, currentLanguage, state);
    const tag = document.createElement("p");
    tag.className = "lab-card-tag";
    tag.textContent = textFor(def.tag, currentLanguage, state);
    titleWrap.appendChild(title);
    titleWrap.appendChild(tag);

    header.appendChild(titleWrap);
    card.appendChild(header);

    // ---- formula box --------------------------------------------------
    const formulaBox = document.createElement("pre");
    formulaBox.className = "lab-formula";
    formulaBox.textContent = textFor(def.formula, currentLanguage, state);
    card.appendChild(formulaBox);

    // ---- canvas stage ---------------------------------------------------
    const stage = document.createElement("div");
    stage.className = "lab-stage";
    const canvas = document.createElement("canvas");
    canvas.className = "lab-canvas";
    canvas.width = def.canvasSize || 480;
    canvas.height = def.canvasSize || 480;
    stage.appendChild(canvas);
    card.appendChild(stage);

    // ---- controls --------------------------------------------------------
    const controlsHead = document.createElement("div");
    controlsHead.className = "lab-section-head";
    const controlsLabel = document.createElement("p");
    controlsLabel.className = "lab-section-label";
    controlsLabel.textContent = currentLanguage === "tr" ? "Parametreler" : "Parameters";
    controlsHead.appendChild(controlsLabel);
    card.appendChild(controlsHead);

    const controlsWrap = document.createElement("div");
    controlsWrap.className = "lab-controls";
    card.appendChild(controlsWrap);

    const ctx = canvas.getContext("2d");
    const controls = def.controls || [];

    function redraw() {
      def.draw(ctx, state, time, canvas.width, canvas.height);
    }

    controls.forEach((c) => {
      const slider = createSlider({
        key: c.key,
        label: textFor(c.label, currentLanguage, state),
        min: c.min,
        max: c.max,
        step: c.step,
        value: state[c.key],
        unit: c.unit || "",
        onChange: (val) => {
          state[c.key] = val;
          if (def.onParamChange) def.onParamChange(state, c.key, val);
          if (!playing) redraw();
        },
      });
      controlsWrap.appendChild(slider);
    });

    let presetsLabel = null;
    let presetsWrap = null;
    if (def.presets && def.presets.length) {
      const presetsHead = document.createElement("div");
      presetsHead.className = "lab-section-head";
      presetsLabel = document.createElement("p");
      presetsLabel.className = "lab-section-label";
      presetsLabel.textContent = currentLanguage === "tr" ? "Hazır ayarlar" : "Presets";
      presetsHead.appendChild(presetsLabel);
      card.appendChild(presetsHead);

      presetsWrap = document.createElement("div");
      presetsWrap.className = "lab-presets";
      def.presets.forEach((preset) => {
        const presetBtn = document.createElement("button");
        presetBtn.type = "button";
        presetBtn.className = "lab-preset-btn";
        presetBtn.textContent = textFor(preset.label, currentLanguage, state);
        presetBtn.addEventListener("click", () => {
          Object.assign(state, JSON.parse(JSON.stringify(preset.values)));
          time = 0;
          controls.forEach((control) => {
            if (def.onParamChange && control.key in preset.values) {
              def.onParamChange(state, control.key, state[control.key]);
            }
          });
          syncControls(controlsWrap, controls, state);
          if (def.onReset) def.onReset(state);
          redraw();
        });
        presetsWrap.appendChild(presetBtn);
      });
      card.appendChild(presetsWrap);
    }

    // ---- action buttons: start/stop, reset, copy -------------------------
    const actions = document.createElement("div");
    actions.className = "lab-actions";

    const playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.className = "lab-btn lab-btn-primary";
    playBtn.textContent = playing
      ? currentLanguage === "tr" ? "Durdur" : "Stop"
      : currentLanguage === "tr" ? "Başlat" : "Start";

    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "lab-btn";
    resetBtn.textContent = currentLanguage === "tr" ? "Sıfırla" : "Reset";

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "lab-btn";
    copyBtn.textContent = currentLanguage === "tr" ? "Kodu kopyala" : "Copy code";

    const downloadBtn = document.createElement("button");
    downloadBtn.type = "button";
    downloadBtn.className = "lab-btn";
    downloadBtn.textContent = currentLanguage === "tr" ? "PNG indir" : "Download PNG";

    playBtn.addEventListener("click", () => {
      playing = !playing;
      playBtn.textContent = playing
        ? currentLanguage === "tr" ? "Durdur" : "Stop"
        : currentLanguage === "tr" ? "Başlat" : "Start";
      playBtn.classList.toggle("is-active", playing);
    });

    resetBtn.addEventListener("click", () => {
      Object.assign(state, JSON.parse(JSON.stringify(def.defaults)));
      time = 0;
      syncControls(controlsWrap, controls, state);
      if (def.onReset) def.onReset(state);
      redraw();
    });

    copyBtn.addEventListener("click", async () => {
      const code = typeof def.code === "function" ? def.code(state) : def.code;
      const ok = await copyText(code);
      const original = copyBtn.textContent;
      copyBtn.textContent = ok
        ? currentLanguage === "tr" ? "Kopyalandı!" : "Copied!"
        : currentLanguage === "tr" ? "Kopyalanamadı" : "Copy failed";
      setTimeout(() => {
        copyBtn.textContent = original;
      }, 1600);
    });

    downloadBtn.addEventListener("click", () => {
      redraw();
      downloadCanvas(canvas, `${slugify(textFor(def.title, "en", state))}.png`);
    });

    actions.appendChild(playBtn);
    actions.appendChild(resetBtn);
    actions.appendChild(copyBtn);
    actions.appendChild(downloadBtn);
    card.appendChild(actions);

    // ---- explanation -------------------------------------------------------
    const explain = document.createElement("p");
    explain.className = "lab-explain";
    explain.textContent = textFor(def.explanation, currentLanguage, state);
    card.appendChild(explain);

    redraw();

    return {
      id: def.id,
      card,
      updateLanguage(lang) {
        title.textContent = textFor(def.title, lang, state);
        tag.textContent = textFor(def.tag, lang, state);
        formulaBox.textContent = textFor(def.formula, lang, state);
        controlsLabel.textContent = lang === "tr" ? "Parametreler" : "Parameters";
        playBtn.textContent = playing
          ? lang === "tr" ? "Durdur" : "Stop"
          : lang === "tr" ? "Başlat" : "Start";
        resetBtn.textContent = lang === "tr" ? "Sıfırla" : "Reset";
        copyBtn.textContent = lang === "tr" ? "Kodu kopyala" : "Copy code";
        downloadBtn.textContent = lang === "tr" ? "PNG indir" : "Download PNG";
        explain.textContent = textFor(def.explanation, lang, state);
        controls.forEach((c) => {
          const input = controlsWrap.querySelector(`input[data-key="${c.key}"]`);
          const labelEl = input?.closest(".lab-control")?.querySelector(".lab-control-label");
          if (labelEl) labelEl.textContent = textFor(c.label, lang, state);
        });
        if (presetsLabel) {
          presetsLabel.textContent = lang === "tr" ? "Hazır ayarlar" : "Presets";
        }
        if (presetsWrap) {
          Array.from(presetsWrap.children).forEach((button, index) => {
            button.textContent = textFor(def.presets[index].label, lang, state);
          });
        }
      },
      tick(dt) {
        if (!playing) return;
        time += dt;
        redraw();
      },
    };
  }

  /** Boots the lab: builds every registered module card into #lab-gallery. */
  function init() {
    const mount = document.querySelector("#lab-gallery");
    if (!mount) return;

    registry.forEach((def) => {
      const instance = buildCard(def);
      mount.appendChild(instance.card);
      instances.push(instance);
    });

    let last = performance.now();
    function loop(now) {
      const dt = Math.min(now - last, 100); // clamp to avoid huge jumps on tab refocus
      last = now;
      instances.forEach((inst) => inst.tick(dt));
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  function setLanguage(lang) {
    currentLanguage = lang === "en" ? "en" : "tr";
    instances.forEach((inst) => inst.updateLanguage(currentLanguage));
  }

  global.LabCore = { registerModule, init, setLanguage };
})(window);
