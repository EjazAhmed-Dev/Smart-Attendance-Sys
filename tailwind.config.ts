import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/app/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
    './src/lib/**/*.{ts,tsx}',
    './src/hooks/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        background: '#0f172a',
        panel: '#1e293b',
        cyan: '#06b6d4',
        success: '#10b981',
        error: '#ef4444'
      },
      boxShadow: {
        glass: '0 24px 80px rgba(2, 6, 23, 0.5)'
      },
      backgroundImage: {
        'mesh-glow': 'radial-gradient(circle at top, rgba(6,182,212,0.18), transparent 38%), radial-gradient(circle at bottom right, rgba(16,185,129,0.12), transparent 32%)'
      }
    }
  },
  plugins: []
};

export default config;
