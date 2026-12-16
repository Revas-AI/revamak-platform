"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Sun, Moon, Monitor } from "lucide-react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center gap-1 p-1 bg-night-line/50 rounded-sm">
        <div className="w-7 h-7" />
        <div className="w-7 h-7" />
        <div className="w-7 h-7" />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1 p-1 bg-night-line/50 rounded-sm">
      <button
        onClick={() => setTheme("light")}
        className={`p-1.5 rounded-sm transition-colors ${
          theme === "light"
            ? "bg-night-line text-ember"
            : "text-on-night-muted hover:text-on-night"
        }`}
        title="Light mode"
      >
        <Sun size={16} strokeWidth={1.75} />
      </button>
      <button
        onClick={() => setTheme("dark")}
        className={`p-1.5 rounded-sm transition-colors ${
          theme === "dark"
            ? "bg-night-line text-ember"
            : "text-on-night-muted hover:text-on-night"
        }`}
        title="Dark mode"
      >
        <Moon size={16} strokeWidth={1.75} />
      </button>
      <button
        onClick={() => setTheme("system")}
        className={`p-1.5 rounded-sm transition-colors ${
          theme === "system"
            ? "bg-night-line text-ember"
            : "text-on-night-muted hover:text-on-night"
        }`}
        title="System preference"
      >
        <Monitor size={16} strokeWidth={1.75} />
      </button>
    </div>
  );
}
