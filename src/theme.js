const root = document.documentElement;
const browserColor = document.querySelector('meta[name="theme-color"]');

function show(theme) {
  root.dataset.theme = theme;
  browserColor.content = getComputedStyle(root).getPropertyValue("--sky").trim();
}

function savedTheme() {
  try {
    return localStorage.getItem("theme") === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

function save(theme) {
  try {
    localStorage.setItem("theme", theme);
  } catch {
    return;
  }
}

show(savedTheme());
addEventListener("storage", () => show(savedTheme()));
addEventListener("pageshow", ({ persisted }) => persisted && show(savedTheme()));
document.addEventListener("click", ({ target }) => {
  if (!target.closest(".theme")) return;
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  show(theme);
  save(theme);
});
