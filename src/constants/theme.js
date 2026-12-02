// Swiss Brutalist Print Ink Palette for Ordenador

export const SWISS_INKS = {
  paper: '#F4F1EA',
  buff: '#EFECE6',
  sheet: '#FAF8F5',
  ink: '#111111',
  muted: '#57554F',
  vermilion: '#D9381E',
  ochre: '#D99B26',
  cobalt: '#1B4965',
  forest: '#2A6F4E',
};

// Strictly flat Swiss print inks mapped consistently to workers P0..P7
export const WORKER_COLORS = [
  '#D9381E', // P0 — Vermilion Red
  '#D99B26', // P1 — Ochre Yellow
  '#1B4965', // P2 — Cobalt Blue
  '#2A6F4E', // P3 — Forest Signal
  '#7C2D12', // P4 — Burnt Sienna
  '#374151', // P5 — Slate Charcoal
  '#9A6B16', // P6 — Raw Umber
  '#1E3A5F', // P7 — Prussian Ink
];

// Subtle archival paper tints for worker lane backgrounds (zero glassmorphism)
export const WORKER_TINTS = [
  '#F9E5E1', // P0 tint
  '#FBF1DC', // P1 tint
  '#E1EBEF', // P2 tint
  '#E1EFE7', // P3 tint
  '#F3E6E2', // P4 tint
  '#E8E9EB', // P5 tint
  '#F4ECDD', // P6 tint
  '#E2E7EF', // P7 tint
];

// Contrasting text color on top of WORKER_COLORS[i]
export const WORKER_TEXT_ON_INK = [
  '#FAF8F5', // P0
  '#111111', // P1 (ochre reads crisper with ink-black text)
  '#FAF8F5', // P2
  '#FAF8F5', // P3
  '#FAF8F5', // P4
  '#FAF8F5', // P5
  '#FAF8F5', // P6
  '#FAF8F5', // P7
];

export const DATA_DISTRIBUTIONS = [
  { id: 'random', label: 'Aleatorio Uniforme' },
  { id: 'reversed', label: 'Orden Inverso (Peor Caso)' },
  { id: 'nearlySorted', label: 'Casi Ordenado' },
  { id: 'duplicates', label: 'Alta Duplicidad' },
  { id: 'alternating', label: 'Alternado (Sierra)' },
];

export function getWorkerColor(workerId) {
  const idx = ((workerId ?? 0) % WORKER_COLORS.length + WORKER_COLORS.length) % WORKER_COLORS.length;
  return WORKER_COLORS[idx];
}

export function getWorkerTint(workerId) {
  const idx = ((workerId ?? 0) % WORKER_TINTS.length + WORKER_TINTS.length) % WORKER_TINTS.length;
  return WORKER_TINTS[idx];
}

export function getWorkerTextColor(workerId) {
  const idx = ((workerId ?? 0) % WORKER_TEXT_ON_INK.length + WORKER_TEXT_ON_INK.length) % WORKER_TEXT_ON_INK.length;
  return WORKER_TEXT_ON_INK[idx];
}
