import { studies } from './studies';

/** Four pictures are quadrants of one sheet. The switchboard is its own file. */
const quadrant = (position: string) => `url(/visuals/pune-postcards.avif) ${position}/201% 201%`;
const artwork = {
  laptop: quadrant('0% 0%'),
  computer: quadrant('100% 0%'),
  bird: quadrant('0% 100%'),
  typewriter: quadrant('100% 100%'),
  switchboard: 'url(/visuals/pune-switchboard.avif) center/cover',
};
export const art = (name: keyof typeof artwork) => `--art:${artwork[name]}`;

export interface Postcard {
  id: string;
  title: string;
  note: string;
  path: string;
  /** Three pictures make a split postcard. */
  art: keyof typeof artwork | (keyof typeof artwork)[];
}

/** The homepage. */
export const home: Postcard[] = [
  { id: 'projects', title: 'Projects', path: '/projects/', art: ['computer', 'typewriter', 'laptop'],
    note: 'Keyword search let 15 weak profiles into the top 100. Candis let in none.' },
  { id: 'work', title: 'Work', path: '/work/', art: 'switchboard',
    note: 'I built one API for running AI models across multiple GPU providers at In2peta.' },
  { id: 'about', title: 'About me', path: '/about/', art: 'bird',
    note: 'A little hello from Pune. Curious about something I built? Write back!' },
];

const cards = {
  candis: { art: 'typewriter', note: 'I stuffed 500 profiles with AI keywords. Keyword search let 15 into the top 100. Candis let in none.' },
  hydrous: { art: 'laptop', note: 'I swapped my Dell for a MacBook in March. Ask about January and the answer is still the Dell.' },
  sar: { art: 'computer', note: 'Radar images come in gray. I trained a model to guess the colors of the land.' },
} as const;

/** The Projects page. */
export const projects: Postcard[] = studies.map(({ id, title, path }) => ({ id, title, path, ...cards[id] }));

/** One stamp each, in this order. */
export const mail = [...home, ...projects];
