"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { THEMES, type Theme, THEME_STORAGE_KEY } from "@/lib/theme";
import { Button } from "@/components/ui/button";
import { Sun, Moon, Laptop } from "@/components/icons";

export function ThemeToggle() {
  const t = useTranslations("theme");
  const [currentTheme, setCurrentTheme] = React.useState<Theme>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(THEME_STORAGE_KEY) as Theme;
      if (stored && THEMES.includes(stored)) {
        return stored;
      }
    }
    return "light";
  });

  const setTheme = (theme: Theme) => {
    setCurrentTheme(theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);

    let resolved = theme;
    if (theme === "system") {
      resolved = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    document.documentElement.setAttribute("data-theme", resolved);
  };

  return (
    <div
      role="radiogroup"
      aria-label={t("label")}
      className="bg-bg-panel border-border flex items-center gap-1 rounded-md border p-1"
    >
      <Button
        type="button"
        role="radio"
        aria-checked={currentTheme === "light"}
        variant={currentTheme === "light" ? "primary" : "ghost"}
        size="sm"
        onClick={() => setTheme("light")}
        className="gap-1.5"
      >
        <Sun className="size-4" />
        <span className="text-xs">{t("light")}</span>
      </Button>

      <Button
        type="button"
        role="radio"
        aria-checked={currentTheme === "dark"}
        variant={currentTheme === "dark" ? "primary" : "ghost"}
        size="sm"
        onClick={() => setTheme("dark")}
        className="gap-1.5"
      >
        <Moon className="size-4" />
        <span className="text-xs">{t("dark")}</span>
      </Button>

      <Button
        type="button"
        role="radio"
        aria-checked={currentTheme === "system"}
        variant={currentTheme === "system" ? "primary" : "ghost"}
        size="sm"
        onClick={() => setTheme("system")}
        className="gap-1.5"
      >
        <Laptop className="size-4" />
        <span className="text-xs">{t("system")}</span>
      </Button>
    </div>
  );
}
