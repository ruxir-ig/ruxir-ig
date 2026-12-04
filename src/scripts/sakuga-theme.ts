/**
 * The two palettes used across the site's Sakuga VFX controls.
 *
 * `--sk-*` CSS variables are set in tokens.css (Ink) and sakuga.css (Original).
 * The drawn effects live on a canvas, so their colours have to be set on the
 * mutable `window.SakugaFX.P` object instead. Keep the two in sync here.
 */

type EffectPalette = {
  fill: string;
  shade: string;
  line: string;
  ink: string;
  accent: string;
  sfx: [string, string];
};

export type SakugaTheme = 'ink' | 'original';

const PALETTES: Record<SakugaTheme, EffectPalette> = {
  ink: {
    fill: '#f6f1e6',
    shade: '#848d99',
    line: '#080c13',
    ink: '#080c13',
    // Matches --sk-acc in tokens.css so canvas marks and CSS focus rings agree.
    accent: '#e8a95d',
    sfx: ['#f6f1e6', '#080c13'],
  },
  original: {
    fill: '#ffffff',
    shade: '#b8b3ff',
    line: '#5a4fd8',
    ink: '#1d1a4a',
    accent: '#ff5fa8',
    sfx: ['#1d1a4a', '#ffffff'],
  },
};

interface SakugaRuntime {
  P?: EffectPalette;
}

export function applySakugaPalette(theme: SakugaTheme): void {
  const P = (window as Window & { SakugaFX?: SakugaRuntime }).SakugaFX?.P;
  if (!P) return;
  const palette = PALETTES[theme];
  P.fill = palette.fill;
  P.shade = palette.shade;
  P.line = palette.line;
  P.ink = palette.ink;
  P.accent = palette.accent;
  P.sfx = [...palette.sfx];
}
