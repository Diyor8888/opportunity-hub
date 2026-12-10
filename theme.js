// Тёмная и светлая тема с запоминанием выбора
(function () {
  const root = document.documentElement;

  // Какая тема у телефона или компьютера
  function systemTheme() {
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  }

  // Что человек выбрал раньше (если хранилище недоступно, берём тему системы)
  function savedTheme() {
    try {
      return localStorage.getItem("theme");
    } catch (e) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem("theme", theme);
    } catch (e) {}
  }

  // Применяет тему. Солнце и луну рисует CSS (theme-button.css)
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.setAttribute("aria-checked", theme === "dark" ? "true" : "false");
    }
  }

  // Ставим тему сразу, чтобы страница не мигала белым
  applyTheme(savedTheme() || systemTheme());

  // Когда страница загрузилась, оживляем кнопку
  document.addEventListener("DOMContentLoaded", function () {
    const btn = document.getElementById("theme-toggle");
    if (!btn) return;

    applyTheme(root.getAttribute("data-theme"));

    btn.addEventListener("click", function () {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      saveTheme(next);
    });
  });
})();