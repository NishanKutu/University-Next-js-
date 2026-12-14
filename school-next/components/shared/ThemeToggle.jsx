"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";

const emptySubscribe = () => () => {};

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label="Toggle theme"
      onClick={() => {
        if (!mounted) return;
        setTheme(resolvedTheme === "dark" ? "light" : "dark");
      }}
      className="h-8 w-8 cursor-pointer rounded-full border border-border/60 bg-card/60 backdrop-blur-sm hover:border-amber-500/50"
    >
      <Sun className="h-4 w-4 scale-100 rotate-0 text-amber-400 transition-all dark:scale-0 dark:-rotate-90" />
      <Moon className="absolute h-4 w-4 scale-0 rotate-90 text-amber-500 transition-all dark:scale-100 dark:rotate-0" />
    </Button>
  );
}
