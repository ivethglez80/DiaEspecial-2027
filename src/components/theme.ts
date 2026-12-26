export const themes = ["light", "dark", "system"] as const;
export type Theme = (typeof themes)[number];

export const THEME_KEY = "theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

/** Corre en el <head>, antes de pintar, para que no haya parpadeo. */
export const themeScript = `(function(){var t;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("${DARK_QUERY}").matches?"dark":"light";document.documentElement.dataset.theme=t})()`;

const listeners = new Set<() => void>();
// Respaldo por si el navegador bloquea localStorage.
let memory: Theme = "system";

export function getTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "light" || saved === "dark" ? saved : "system";
  } catch {
    return memory;
  }
}

export function applyTheme() {
  const theme = getTheme();
  document.documentElement.dataset.theme =
    theme === "system"
      ? matchMedia(DARK_QUERY).matches
        ? "dark"
        : "light"
      : theme;
}

function refresh() {
  applyTheme();
  listeners.forEach((notify) => notify());
}

export function setTheme(theme: Theme) {
  memory = theme;
  try {
    if (theme === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Sin localStorage el tema dura hasta recargar.
  }
  refresh();
}

/** Reacciona a este control, a otras pestañas y al cambio del sistema. */
export function subscribeTheme(notify: () => void) {
  const media = matchMedia(DARK_QUERY);
  listeners.add(notify);
  window.addEventListener("storage", refresh);
  media.addEventListener("change", refresh);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", refresh);
    media.removeEventListener("change", refresh);
  };
}
