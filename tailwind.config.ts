import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg0: 'var(--bg-0)',
        bg1: 'var(--bg-1)',
        bg2: 'var(--bg-2)',
        cyan: 'var(--neon-cyan)',
        nblue: 'var(--neon-blue)',
        ngreen: 'var(--neon-green)',
        namber: 'var(--neon-amber)',
        nred: 'var(--neon-red)',
        text0: 'var(--text-0)',
        text1: 'var(--text-1)',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'Sora', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        glass: 'var(--radius)',
      },
      boxShadow: {
        glow: 'var(--glow-cyan)',
      },
    },
  },
  plugins: [],
} satisfies Config;
