import React, { useCallback, useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

const STORAGE_KEY = 'biogy-theme';
const META_COLORS = { light: '#f8f8f3', dark: '#0e1412' };

const readSaved = () => {
  try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
};

const currentTheme = () => (
  typeof document !== 'undefined' && document.documentElement.classList.contains('dark') ? 'dark' : 'light'
);

function applyTheme(theme, { animate = true } = {}) {
  const root = document.documentElement;
  if (animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) root.classList.add('theme-transition');
  root.classList.toggle('dark', theme === 'dark');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META_COLORS[theme]);
  if (animate) window.setTimeout(() => root.classList.remove('theme-transition'), 650);
}

export function useTheme() {
  const [theme, setTheme] = useState(currentTheme);

  // Sans choix enregistré, on suit le réglage jour/nuit de l'appareil.
  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!media) return undefined;
    const onChange = (event) => {
      if (readSaved()) return;
      const next = event.matches ? 'dark' : 'light';
      applyTheme(next);
      setTheme(next);
    };
    media.addEventListener?.('change', onChange);
    return () => media.removeEventListener?.('change', onChange);
  }, []);

  const toggle = useCallback(() => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem(STORAGE_KEY, next); } catch { /* navigation privée */ }
    setTheme(next);
  }, []);

  return { theme, toggle };
}

export default function ThemeToggle({ className = '' }) {
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Passer en mode jour' : 'Passer en mode nuit'}
      title={dark ? 'Mode jour' : 'Mode nuit'}
      className={`header-icon ${className}`}
    >
      {dark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
    </button>
  );
}
