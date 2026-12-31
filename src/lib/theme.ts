import { ref } from "vue";

export type ThemePreference = "light" | "dark" | "system";

const STORAGE_KEY = "theme";
const systemDarkQuery = window.matchMedia("(prefers-color-scheme: dark)");

function readStoredPreference(): ThemePreference {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === "light" || stored === "dark" || stored === "system"
    ? stored
    : "system";
}

const preference = ref<ThemePreference>(readStoredPreference());
const isDark = ref(false);

function applyTheme(): void {
  isDark.value =
    preference.value === "dark" ||
    (preference.value === "system" && systemDarkQuery.matches);
  document.documentElement.classList.toggle("dark", isDark.value);
}

/** Aplica o tema salvo antes do primeiro render e acompanha o sistema. */
export function initTheme(): void {
  applyTheme();
  systemDarkQuery.addEventListener("change", applyTheme);
}

export function useTheme() {
  function setPreference(next: ThemePreference): void {
    preference.value = next;
    localStorage.setItem(STORAGE_KEY, next);
    applyTheme();
  }

  return { preference, isDark, setPreference };
}
