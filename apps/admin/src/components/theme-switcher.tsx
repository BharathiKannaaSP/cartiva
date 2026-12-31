'use client';

import { Button } from '@cartiva/ui/components/button';
import { useTheme } from 'next-themes';
import { useSyncExternalStore } from 'react';

const appearances = [
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
  { label: 'System', value: 'system' },
] as const;

const subscribe = () => () => undefined;
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function ThemeSwitcher() {
  const { theme, setTheme, forcedTheme } = useTheme();

  const mounted = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  return (
    <div
      role="group"
      aria-label="Appearance"
      className="inline-flex gap-1 rounded-lg border bg-muted p-1"
    >
      {appearances.map(({ label, value }) => (
        <Button
          key={value}
          type="button"
          variant="ghost"
          size="sm"
          disabled={!mounted || Boolean(forcedTheme)}
          aria-pressed={mounted && (forcedTheme ?? theme) === value}
          onClick={() => setTheme(value)}
          className="text-muted-foreground enabled:hover:text-foreground disabled:cursor-not-allowed aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm"
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
