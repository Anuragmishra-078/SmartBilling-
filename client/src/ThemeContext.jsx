import { createContext, useContext, useEffect, useState } from 'react';

// Ready-made colours the user can pick from. The first one is the default.
export const PRESETS = [
  { name: 'Ledger green', color: '#14634b' },
  { name: 'Ink blue', color: '#1d4ed8' },
  { name: 'Teal', color: '#0f766e' },
  { name: 'Plum', color: '#6d28d9' },
  { name: 'Rose', color: '#9f1239' },
  { name: 'Saffron', color: '#c2410c' },
  { name: 'Slate', color: '#334155' },
];
export const DEFAULT_COLOR = PRESETS[0].color;

const STORAGE_KEY = 'billbook-theme-color';
const isHex = (v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb) => '#' + rgb.map((n) => Math.round(n).toString(16).padStart(2, '0')).join('');
// amount 0..1 moves the colour towards the target (black or white)
const mix = (hex, target, amount) => toHex(toRgb(hex).map((c) => c + (target - c) * amount));

const luminance = (hex) => {
  const [r, g, b] = toRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// Darken a colour until it is readable as text on white
const readableOnWhite = (hex) => {
  let out = hex;
  for (let i = 0; i < 10 && contrast(out, '#ffffff') < 4.5; i++) out = mix(out, 0, 0.15);
  return out;
};

function applyTheme(color) {
  const root = document.documentElement.style;
  root.setProperty('--accent', color);
  root.setProperty('--accent-dark', mix(color, 0, 0.22));
  root.setProperty('--accent-soft', mix(color, 255, 0.9));
  root.setProperty('--accent-text', readableOnWhite(color));
  // white text on dark colours, dark text on light ones
  root.setProperty('--on-accent', contrast(color, '#ffffff') >= 3.5 ? '#ffffff' : '#1b2430');

  // keep the browser tab icon in the same colour
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='7' fill='${color}'/>` +
    `<path d='M9 6h10l5 5v15a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z' fill='white'/>` +
    `<path d='M19 6l5 5h-4a1 1 0 0 1-1-1z' fill='${color}' fill-opacity='.35'/>` +
    `<rect x='11' y='15' width='10' height='2' rx='1' fill='${color}'/><rect x='11' y='19' width='10' height='2' rx='1' fill='${color}'/>` +
    `<rect x='11' y='23' width='6' height='2' rx='1' fill='${color}'/></svg>`;
  let link = document.querySelector('link[rel="icon"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.type = 'image/svg+xml';
  link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const readSaved = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return isHex(saved) ? saved : DEFAULT_COLOR;
  } catch {
    return DEFAULT_COLOR;
  }
};

const ThemeContext = createContext(null);
export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }) {
  const [color, setColorState] = useState(readSaved);

  useEffect(() => {
    applyTheme(color);
  }, [color]);

  const setColor = (next) => {
    if (!isHex(next)) return;
    setColorState(next.toLowerCase());
    try {
      localStorage.setItem(STORAGE_KEY, next.toLowerCase());
    } catch {
      /* storage can be blocked; the colour still works for this visit */
    }
  };

  const reset = () => {
    setColorState(DEFAULT_COLOR);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  };

  return <ThemeContext.Provider value={{ color, setColor, reset }}>{children}</ThemeContext.Provider>;
}
