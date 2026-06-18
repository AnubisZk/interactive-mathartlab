/**
 * lab-theme.js
 * -----------------------------------------------------------------------
 * Tiny, self-contained dark/light toggle for the Math Art Lab section.
 * Stores the preference in localStorage so it persists across visits.
 * Does not touch the existing gallery's dark-only theme.
 * -----------------------------------------------------------------------
 */

(function () {
  "use strict";

  const STORAGE_KEY = "math-art-lab-theme";
  const toggleBtn = document.querySelector("#lab-theme-toggle");
  let currentLanguage = document.documentElement.lang === "en" ? "en" : "tr";

  function apply(theme) {
    document.documentElement.setAttribute("data-lab-theme", theme);
    if (toggleBtn) {
      if (currentLanguage === "tr") {
        toggleBtn.textContent = theme === "light" ? "Koyu temaya geç" : "Açık temaya geç";
      } else {
        toggleBtn.textContent = theme === "light" ? "Switch to dark" : "Switch to light";
      }
    }
  }

  function getStored() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (err) {
      return null;
    }
  }

  function setStored(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (err) {
      /* localStorage unavailable (e.g. private mode); ignore silently */
    }
  }

  const initial = getStored() || "dark";
  apply(initial);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-lab-theme") || "dark";
      const next = current === "dark" ? "light" : "dark";
      apply(next);
      setStored(next);
    });
  }

  window.addEventListener("mathLabLanguageChange", (event) => {
    currentLanguage = event.detail?.language === "en" ? "en" : "tr";
    apply(document.documentElement.getAttribute("data-lab-theme") || initial);
  });
})();
