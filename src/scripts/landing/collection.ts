import { stamps } from '../../data/stamps';

const key = 'pune.postcards.v3';
/** One stamp for each postcard in `mail`, data/postcards.ts. */
const count = 6;
/** `ids` are this visitor's stamps in postcard order. `found` holds the positions they have turned over, oldest first. */
type Collection = { ids: number[]; found: number[] };
let memory: Collection | undefined;

export function collection(): Collection {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (Array.isArray(saved?.ids) && saved.ids.length === count &&
        new Set(saved.ids).size === count && saved.ids.every((id:number) => stamps.some(s=>s.id===id))) {
      return { ids: saved.ids, found: Array.isArray(saved.found) ? saved.found : [] };
    }
  } catch { /* Storage can be disabled. Keep the viewer usable. */ }
  if (memory) return memory;
  const pool = stamps.map(s => s.id);
  const ids = Array.from({ length: count }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  return save({ids, found: []});
}
function save(state: Collection) {
  memory = state;
  try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* In-memory only. */ }
  return state;
}
/** Unlocks a stamp in the album. */
export function find(position: number) {
  const state = collection();
  if (state.found.includes(position)) return;
  state.found.push(position);
  save(state);
  dispatchEvent(new Event('stampfound'));
}
