/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        paper: '#F4F1EA',
        buff: '#EFECE6',
        sheet: '#FAF8F5',
        ink: '#111111',
        'ink-muted': '#57554F',
        vermilion: '#D9381E',
        ochre: '#D99B26',
        cobalt: '#1B4965',
        forest: '#2A6F4E',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      boxShadow: {
        brutal: '2px 2px 0px #111111',
        'brutal-md': '3px 3px 0px #111111',
        'brutal-lg': '4px 4px 0px #111111',
      },
      borderRadius: {
        none: '0px',
      },
    },
  },
  plugins: [],
};
