import { useSettingsStore } from "../stores/settings-store";
import { useEffect } from "react";

export function useTheme() {
  const { settings } = useSettingsStore();

  useEffect(() => {
    const root = document.documentElement;
    const { theme, accentColor, fontSize } = settings.appearance;

    // Apply theme
    if (theme === "dark") {
      root.classList.add("dark");
      root.classList.remove("light");
    } else if (theme === "light") {
      root.classList.add("light");
      root.classList.remove("dark");
    } else {
      // System theme
      root.classList.remove("dark", "light");
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;
      root.classList.add(prefersDark ? "dark" : "light");
    }

    // Apply accent color
    if (accentColor) {
      root.style.setProperty("--accent-color", accentColor);
      // Convert hex to HSL for better color variations
      const hex = accentColor.replace("#", "");
      const r = parseInt(hex.substr(0, 2), 16);
      const g = parseInt(hex.substr(2, 2), 16);
      const b = parseInt(hex.substr(4, 2), 16);

      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const diff = max - min;
      const sum = max + min;

      let h = 0;
      let s = 0;
      const l = sum / 510;

      if (diff !== 0) {
        s = l < 0.5 ? diff / sum : diff / (510 - sum);

        switch (max) {
          case r:
            h = ((g - b) / diff) * 60;
            break;
          case g:
            h = ((b - r) / diff + 2) * 60;
            break;
          case b:
            h = ((r - g) / diff + 4) * 60;
            break;
        }
      }

      if (h < 0) h += 360;

      root.style.setProperty("--accent-h", h.toString());
      root.style.setProperty("--accent-s", (s * 100).toString() + "%");
      root.style.setProperty("--accent-l", (l * 100).toString() + "%");
    }

    // Apply font size
    switch (fontSize) {
      case "small":
        root.style.setProperty("--font-size-base", "14px");
        break;
      case "large":
        root.style.setProperty("--font-size-base", "18px");
        break;
      default:
        root.style.setProperty("--font-size-base", "16px");
        break;
    }

    // Apply compact mode
    if (settings.appearance.compactMode) {
      root.classList.add("compact-mode");
    } else {
      root.classList.remove("compact-mode");
    }

    // Apply animations setting
    if (!settings.appearance.animations) {
      root.classList.add("reduce-motion");
    } else {
      root.classList.remove("reduce-motion");
    }
  }, [settings.appearance]);

  // Listen for system theme changes
  useEffect(() => {
    if (settings.appearance.theme === "system") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

      const handleChange = () => {
        const root = document.documentElement;
        root.classList.remove("dark", "light");
        root.classList.add(mediaQuery.matches ? "dark" : "light");
      };

      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }
  }, [settings.appearance.theme]);
}
