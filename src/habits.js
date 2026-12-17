// Ten fixed habits. kind decides the mechanics; viz decides the picture.
export const HABITS = [
  {
    id: 'refresco', kind: 'since', viz: 'soda', n: 'Sin refresco',
    lead: 'Cada día sin refresco, una botella llena se suma a la fila de bolos.',
    relapse: 'Tomé refresco',
    theme: { bg: '#2b0710', ink: '#ffe9ec', soft: '#f3a7b2', accent: '#ff5468' },
  },
  {
    id: 'dulce', kind: 'since', viz: 'jar', n: 'Sin dulce',
    lead: 'Cada día sin dulce guarda un caramelo en el frasco.',
    relapse: 'Comí dulce',
    theme: { bg: '#320a2c', ink: '#ffeaf7', soft: '#f0a8d6', accent: '#ff6fc2' },
  },
  {
    id: 'sano', kind: 'since', viz: 'plant', n: 'Comiendo sano',
    lead: 'Tu planta crece con cada día sin comida chatarra.',
    relapse: 'Comí chatarra',
    theme: { bg: '#0b2514', ink: '#eafbe6', soft: '#9fd49a', accent: '#7be06a' },
  },
  {
    id: 'entreno', kind: 'timer', viz: 'barbell', n: 'Entrenando',
    lead: 'Cada 5 horas de entreno cargas un disco en la barra.',
    theme: { bg: '#2a1404', ink: '#fff1e4', soft: '#f0b98a', accent: '#ff8a1f' },
  },
  {
    id: 'agua', kind: 'count', viz: 'water', n: 'Agua', unit: 'vasos', unit1: 'vaso', goal: 8, step: 1,
    lead: 'Un toque por cada vaso de 250 ml.',
    theme: { bg: '#04213f', ink: '#e6f5ff', soft: '#8cc9f0', accent: '#45c2ff' },
  },
  {
    id: 'dormir', kind: 'check', viz: 'sky', n: 'Dormir temprano',
    q: '¿Anoche te dormiste antes de las 11?',
    lead: 'Cada noche que duermes temprano se enciende una estrella.',
    theme: { bg: '#100d36', ink: '#efeaff', soft: '#b3a8ec', accent: '#c7b6ff' },
  },
  {
    id: 'caminar', kind: 'check', viz: 'steps', n: 'Caminar', goal: 4000, step: 500,
    lead: 'Cada día que cumples deja huellas en el camino.',
    theme: { bg: '#262106', ink: '#fbf6dc', soft: '#d8cb7f', accent: '#e9d54f' },
  },
  {
    id: 'frutas', kind: 'count', viz: 'bowl', n: 'Frutas y verduras', unit: 'porciones', unit1: 'porción', goal: 5, step: 1,
    lead: 'Una porción es lo que cabe en tu mano.',
    theme: { bg: '#3a1404', ink: '#fff0e3', soft: '#f2b085', accent: '#ff8f3a' },
  },
];

// Quit-timer milestones, in days. The soda bottle fills from one to the next.
export const MILESTONES = [1, 3, 7, 14, 30, 60, 90, 180, 365, 730];
