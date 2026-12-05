"use client";

import { useEffect, useState } from "react";

const KEY = "measurenote-theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    setTheme(current);
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(KEY, next);
    setTheme(next);
  }

  return (
    <button type="button" className="btn btn-ghost" onClick={toggle}>
      {theme === "dark" ? "White paper" : "Clay night"}
    </button>
  );
}
