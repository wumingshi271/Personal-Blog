function syncControls(): void {
  const root = document.documentElement;
  document
    .getElementById("theme-btn")
    ?.setAttribute("aria-checked", String(root.dataset.theme === "dark"));
  document
    .querySelector("meta[name='theme-color']")
    ?.setAttribute("content", getComputedStyle(root).getPropertyValue("--background").trim());
}

function toggleTheme(): void {
  const root = document.documentElement;
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = theme;
  root.classList.toggle("dark", theme === "dark");
  syncControls();
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Keep this choice for the current visit when storage is unavailable.
  }
}

function setup(): void {
  syncControls();
  document.getElementById("theme-btn")?.addEventListener("click", toggleTheme);
}

setup();
document.addEventListener("astro:after-swap", setup);

document.addEventListener("astro:before-swap", event => {
  const next = event.newDocument;
  const current = document.documentElement;
  next.documentElement.dataset.theme = current.dataset.theme;
  next.documentElement.classList.toggle("dark", current.dataset.theme === "dark");
  const color = document.querySelector("meta[name='theme-color']")?.getAttribute("content");
  if (color) next.querySelector("meta[name='theme-color']")?.setAttribute("content", color);
});
