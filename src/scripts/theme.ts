export type ThemeMode = "light" | "dark";
export const canSwitchTheme =
  document.documentElement.hasAttribute("data-theme-switch");

export function getGiscusTheme(theme: ThemeMode): string {
  return theme === "dark" ? "catppuccin_mocha" : "catppuccin_latte";
}

function syncGiscus(theme: ThemeMode): void {
  const iframe = document.querySelector<HTMLIFrameElement>(
    "iframe.giscus-frame"
  );
  if (!iframe?.contentWindow) return;
  iframe.contentWindow.postMessage(
    { giscus: { setConfig: { theme: getGiscusTheme(theme) } } },
    "https://giscus.app"
  );
}

function currentTheme(): ThemeMode {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function syncControls(): void {
  const root = document.documentElement;
  const theme = currentTheme();
  document
    .getElementById("theme-btn")
    ?.setAttribute("aria-checked", String(theme === "dark"));
  document
    .querySelector("meta[name='theme-color']")
    ?.setAttribute(
      "content",
      getComputedStyle(root).getPropertyValue("--background").trim()
    );
  syncGiscus(theme);
}

function applyTheme(theme: ThemeMode): void {
  if (!canSwitchTheme) return;
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.classList.toggle("dark", theme === "dark");
  syncControls();
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Keep this choice for the current visit when storage is unavailable.
  }
  window.dispatchEvent(
    new CustomEvent("blog:theme-change", { detail: { theme } })
  );
}

function toggleTheme(): void {
  applyTheme(currentTheme() === "dark" ? "light" : "dark");
}

function setup(): void {
  syncControls();
  const btn = document.getElementById("theme-btn");
  btn?.removeEventListener("click", toggleTheme);
  btn?.addEventListener("click", toggleTheme);
}

const g = window as Window & { __blogThemeWired?: boolean };
if (!g.__blogThemeWired) {
  g.__blogThemeWired = true;
  window.addEventListener("blog:set-theme", event => {
    const theme = (event as CustomEvent<{ theme?: ThemeMode }>).detail?.theme;
    if (theme === "light" || theme === "dark") applyTheme(theme);
  });
  window.addEventListener("blog:toggle-theme", toggleTheme);
  document.addEventListener("astro:after-swap", setup);
  document.addEventListener("astro:before-swap", event => {
    const next = event.newDocument;
    const current = document.documentElement;
    next.documentElement.dataset.theme = current.dataset.theme;
    next.documentElement.classList.toggle(
      "dark",
      current.dataset.theme === "dark"
    );
    const color = document
      .querySelector("meta[name='theme-color']")
      ?.getAttribute("content");
    if (color) {
      next
        .querySelector("meta[name='theme-color']")
        ?.setAttribute("content", color);
    }
  });
}

setup();
