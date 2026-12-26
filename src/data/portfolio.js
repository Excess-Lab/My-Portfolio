/**
 * Single source of truth for portfolio content.
 * Edit profile, products, cases, and contacts here.
 */

export const PROFILE = {
  name: 'Makar Kabanov',
  // Drop your portrait into public/avatar.jpg (or .png/.webp).
  photo: 'avatar.jpg',
  bio: 'Middle product designer focused on thoughtful AI integration, interfaces, and interactive code prototypes.',
  experienceLabel: 'Experience',
  experience:
    'Interned as a Product Designer at Sber, building an internal gamified team product. Shipping independent AI products since 2023, previously at Aiva Studio.',
};

/**
 * Products — horizontal row right below the header.
 * icon: path to image/video in public/, { dark, light } pair, or null for monogram badge.
 */
export const PRODUCTS = [
  {
    id: 'glassy',
    title: 'Glassy',
    description: 'WebGL2 refractive liquid glass web component',
    icon: 'products/glassy.png',
    url: 'https://glass.makark.ru/docs/',
  },
  {
    id: 'notes',
    title: '<notes>',
    description: 'Local-first markdown notes, voice dictation, tasks & MCP',
    icon: {
      dark: 'products/notes-dark.png',
      light: 'products/notes-light.png',
    },
    url: 'https://notes.makark.ru/en/',
  },
  {
    id: 'sense',
    title: 'Sense',
    description: 'Deterministic WebGL2 & Web Audio engine in TypeScript',
    icon: 'products/sense.png',
    url: 'https://sense.makark.ru/',
  },
];

/**
 * Cases feed — 2-column grid with no section heading (clean templates).
 * media: path to image (jpg/png/webp) or looping video (mp4/webm/mov) in public/.
 */
export const CASES = [
  {
    id: 'case-1',
    media: null,
    placeholderLabel: 'Case 01',
    caption:
      'Case 01 template — image or looping video goes here with a short caption underneath.',
    aspect: '16 / 10',
    url: '',
  },
  {
    id: 'case-2',
    media: null,
    placeholderLabel: 'Case 02',
    caption:
      'Case 02 template — compact two-column rhythm that keeps the feed scannable.',
    aspect: '16 / 10',
    url: '',
  },
  {
    id: 'case-3',
    media: null,
    placeholderLabel: 'Case 03',
    caption:
      'Case 03 template — drop media into public/cases/ and add the path in src/data/portfolio.js.',
    aspect: '16 / 10',
    url: '',
  },
  {
    id: 'case-4',
    media: null,
    placeholderLabel: 'Case 04',
    caption:
      'Case 04 template — add a URL to make the entire card clickable.',
    aspect: '16 / 10',
    url: '',
  },
];

export const CONTACTS = {
  buttonLabel: 'Contact',
  modalTitle: 'Contact',
  email: 'kabanov.makap@ya.ru',
  links: [
    { id: 'telegram', label: 'Telegram', handle: '@KabanovMakap', url: 'https://t.me/KabanovMakap' },
    { id: 'github', label: 'GitHub', handle: '@sharyzadizain', url: 'https://github.com/sharyzadizain' },
    { id: 'tj', label: 'T—J', handle: 't-j.ru', url: 'https://t-j.ru/user3342414/#article' },
    { id: 'vc', label: 'vc.ru', handle: 'vc.ru', url: 'https://vc.ru/id6031405' },
  ],
};

export function isVideo(src) {
  return typeof src === 'string' && /\.(mp4|webm|mov)$/i.test(src);
}
