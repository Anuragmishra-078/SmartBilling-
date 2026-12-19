import { useEffect, useRef, useState } from 'react';
import { PRESETS, DEFAULT_COLOR, useTheme } from '../ThemeContext.jsx';

export default function ThemePicker() {
  const { color, setColor, reset } = useTheme();
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (box.current && !box.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="theme-picker" ref={box}>
      <button
        type="button"
        className="theme-toggle"
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="Change theme colour"
        onClick={() => setOpen(!open)}
      >
        <span className="swatch swatch-current" style={{ background: color }} />
        <span className="theme-toggle-text">Theme</span>
      </button>

      {open && (
        <div className="theme-popover" role="group" aria-label="Theme colour">
          <p className="theme-title">Theme colour</p>
          <div className="swatch-grid">
            {PRESETS.map((p) => (
              <button
                key={p.color}
                type="button"
                className={`swatch swatch-btn${p.color === color ? ' selected' : ''}`}
                style={{ background: p.color }}
                aria-label={p.name}
                aria-pressed={p.color === color}
                title={p.name}
                onClick={() => setColor(p.color)}
              />
            ))}
          </div>
          <label className="theme-custom">
            Custom colour
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
          </label>
          {color !== DEFAULT_COLOR && (
            <button type="button" className="btn  theme-reset" onClick={reset}>
              Back to default
            </button>
          )}
        </div>
      )}
    </div>
  );
}
