import { collection } from './collection';
import { stamps } from '../../data/stamps';
import { reduced } from './motion';

const book = document.querySelector<HTMLDialogElement>('.album-book')!;
const cover = document.querySelector<HTMLButtonElement>('[data-album-open]');
const viewer = document.querySelector<HTMLDialogElement>('.viewer')!;
const stage = viewer.querySelector<HTMLElement>('.stage')!;
const specimen = viewer.querySelector<HTMLElement>('.specimen')!;
type Stamp = typeof stamps[number];
function print(holder: Element, stamp: Stamp) {
  if (holder.querySelector('img')?.dataset.id === String(stamp.id)) return;
  const paper = document.createElement('span');
  paper.className = 'stamp-print';
  paper.style.setProperty('--ratio', String(stamp.ratio));
  const image = new Image();
  image.alt = '';
  image.draggable = false;
  // Most stamps start out hidden, so the page's own pictures load first.
  image.fetchPriority = 'low';
  image.src = '/visuals/postage/' + stamp.id + '.avif';
  image.dataset.id = String(stamp.id);
  paper.append(image);
  holder.replaceChildren(paper);
}

function refresh() {
  const { ids, found } = collection();
  const set = ids.map(id => stamps.find(s => s.id === id)!);
  if (cover) cover.hidden = !found.length;
  const latest = found.slice(-2);
  cover?.querySelectorAll<HTMLElement>('[data-cover]').forEach((slot, i) => {
    slot.hidden = !(i in latest);
    if (!slot.hidden) print(slot, set[latest[i]]);
  });
  document.querySelectorAll<HTMLButtonElement>('[data-stamp]').forEach(button => {
    const position = Number(button.dataset.stamp);
    const stamp = set[position];
    if (book.contains(button)) {
      // Locked mounts keep the shape of the stamp that belongs there.
      button.style.setProperty('--ratio', String(stamp.ratio));
      button.disabled = !found.includes(position);
      if (button.disabled) return;
      button.removeAttribute('title');
    }
    print(button.querySelector('[data-print]')!, stamp);
    const caption = button.querySelector('small');
    if (caption) caption.textContent = stamp.name + '\u00a0·\u00a0' + stamp.year;
    button.setAttribute('aria-label', 'Inspect ' + stamp.name + ', India ' + stamp.year);
    button.hidden = false;
    button.onclick = () => inspect(stamp, button.querySelector<HTMLElement>('.stamp-print')!);
  });
}
refresh();
addEventListener('pageshow', refresh);
addEventListener('storage', refresh);
addEventListener('stampfound', () => {
  refresh();
  if (!reduced.matches) cover?.animate([{scale:.6, opacity:0}, {scale:1.12, opacity:1, offset:.6}, {scale:1}], {duration:420, delay:260, easing:'ease-out', fill:'backwards'});
});
if (cover) cover.onclick = () => book.showModal();
book.addEventListener('click', event => {
  const bounds = book.getBoundingClientRect();
  if (event.target === book && (event.clientX < bounds.left || event.clientX > bounds.right ||
    event.clientY < bounds.top || event.clientY > bounds.bottom)) book.close();
});

let origin: HTMLElement;
let closing = false;
let pickup: Animation | undefined;
let tap: Point | undefined;
let onPaper = false;
let movedByHand = false;
let scale = 1, x = 0, y = 0, rx = 0, ry = 0;
type Point = { x: number; y: number };
const pointers = new Map<number, Point>();
const clamp = (n: number, max: number) => Math.min(max, Math.max(-max,n));
let frame = 0;
function paint() {
  if (!frame) frame = requestAnimationFrame(render);
}
function render() {
  frame = 0;
  const limitX = Math.max(0,(specimen.offsetWidth * scale - stage.clientWidth) / 2);
  const limitY = Math.max(0,(specimen.offsetHeight * scale - stage.clientHeight) / 2);
  x = clamp(x,limitX);
  y = clamp(y,limitY);
  specimen.style.transform = `translate(${x}px,${y}px) perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${scale})`;

}

function reset() {
  scale = 1;
  x = y = rx = ry = 0;
  movedByHand = false;
  paint();
}

// Use the actual print on the postcard (or the open album) as both endpoints.
function atOrigin() {
  const rect = origin.getBoundingClientRect();
  const dx = rect.left + rect.width / 2 - stage.clientWidth / 2;
  const dy = rect.top + rect.height / 2 - stage.clientHeight / 2;
  return `translate(${dx}px,${dy}px) scale(${rect.width / specimen.offsetWidth})`;
}

const turn = viewer.querySelector<HTMLElement>('.turn')!;
const story = viewer.querySelector<HTMLElement>('.story')!;
const flip = viewer.querySelector<HTMLButtonElement>('[data-turn]')!;
const paragraph = story.querySelector('p')!;
let writing: Animation | undefined;
function writeStory() {
  const lines = Math.round(paragraph.offsetHeight / parseFloat(getComputedStyle(paragraph).lineHeight));
  const frames: Keyframe[] = [];
  for (let line = 0; line < lines; line++) {
    const top = line * 100 / lines;
    const bottom = (line + 1) * 100 / lines;
    for (const edge of [0, 100]) {
      frames.push({
        offset: edge ? bottom / 100 : top / 100,
        clipPath: `polygon(0 0,100% 0,100% ${top}%,${edge}% ${top}%,${edge}% ${bottom}%,0 ${bottom}%)`
      });
    }
  }
  writing = paragraph.animate(frames, {delay:250,duration:1450,fill:'backwards'});
}
flip.onclick = () => {
  pickup?.cancel();
  reset();
  const reversed = turn.classList.toggle('reversed');
  flip.setAttribute('aria-pressed', String(reversed));
  story.setAttribute('aria-hidden', String(!reversed));
  writing?.cancel();
  if (reversed && !reduced.matches) writeStory();
};
viewer.querySelector<HTMLButtonElement>('[data-close]')!.onclick = putBack;

function inspect(stamp: Stamp, from: HTMLElement) {
  origin = from;
  viewer.setAttribute('aria-label', stamp.name + ', India ' + stamp.year);
  print(turn.querySelector('.obverse')!, stamp);
  turn.classList.remove('reversed');
  flip.setAttribute('aria-pressed','false');
  story.setAttribute('aria-hidden','true');
  story.style.setProperty('--ratio', String(stamp.ratio));
  story.querySelector('strong')!.textContent = stamp.name + ' · ' + stamp.year;
  paragraph.textContent = stamp.story;
  viewer.showModal();
  reset();
  cancelAnimationFrame(frame);
  render();
  origin.style.visibility = 'hidden';
  if (reduced.matches) return;
  pickup = specimen.animate([
    { transform: atOrigin() },
    { transform: 'perspective(1100px) rotateX(8deg) rotateY(-16deg) rotateZ(-4deg) scale(1.03)', offset: .7 },
    { transform: specimen.style.transform },
  ], { duration: 430, easing: 'cubic-bezier(.2,.77,.3,1)' });
}

async function putBack() {
  if (closing || !viewer.open) return;
  closing = true;
  pickup?.cancel();
  if (!reduced.matches) {
    await specimen.animate([
      { transform: specimen.style.transform },
      { transform: atOrigin() },
    ], {duration: 250, easing: 'cubic-bezier(.42,0,.35,1)'}).finished;
  }
  viewer.close();
  origin.style.visibility = '';
  pointers.clear();
  tap = undefined;
  closing = false;
}
viewer.addEventListener('cancel', e => { e.preventDefault(); putBack(); });

function zoom(factor:number, point?:Point) {
  const next = Math.min(5,Math.max(1,scale * factor));
  if (next === 1) return reset();
  const box = stage.getBoundingClientRect();
  const ax = point ? point.x - box.left - box.width/2 : 0;
  const ay = point ? point.y - box.top - box.height/2 : 0;
  x = ax + (x - ax) * next/scale;
  y = ay + (y - ay) * next/scale;
  scale = next;
  rx = ry = 0;
  paint();
}
stage.addEventListener('wheel',event => {
  event.preventDefault();
  pickup?.cancel();
  zoom(Math.exp(-event.deltaY * (event.deltaMode ? 0.07 : 0.0025)), event);
},{passive:false});

function drag(dx:number,dy:number) {
  movedByHand = true;
  if (scale > 1) { x += dx; y += dy; }
  else { ry = clamp(ry + dx * .19,36); rx = clamp(rx - dy * .19,36); }
  paint();
}
stage.addEventListener('pointerdown', e => {
  if (closing || e.button || pointers.size >= 2) return;
  pickup?.cancel();
  onPaper = specimen.contains(e.target as Node);
  tap = pointers.size ? undefined : {x:e.clientX, y:e.clientY};
  stage.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
});
stage.addEventListener('pointermove', e => {
  const p = pointers.get(e.pointerId);
  if (closing) return;
  if (!p) {
    if (e.pointerType === 'mouse' && !pointers.size && !movedByHand &&
        scale === 1 && !reduced.matches && pickup?.playState !== 'running') {
      ry = (e.clientX / stage.clientWidth - .5) * 32;
      rx = (.5 - e.clientY / stage.clientHeight) * 28;
      paint();
    }
    return;
  }
  if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 5) tap = undefined;
  const q = [...pointers.values()].find(other=>other !== p);
  if (q) {
    const old = Math.max(1, Math.hypot(p.x-q.x,p.y-q.y));
    zoom(Math.hypot(e.clientX-q.x,e.clientY-q.y)/old,{x:(p.x+q.x)/2,y:(p.y+q.y)/2});
    x += (e.clientX-p.x)/2;
    y += (e.clientY-p.y)/2;
    paint();
  } else drag(e.clientX-p.x,e.clientY-p.y);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
});
stage.addEventListener('lostpointercapture',e=>pointers.delete(e.pointerId));
stage.addEventListener('pointerup', e => {
  if (!pointers.delete(e.pointerId) || !tap || closing) return;
  tap = undefined;
  if (!onPaper) putBack();
  else if (scale > 1) reset();
  else zoom(2.25,e);
});
stage.addEventListener('pointercancel', () => { tap = undefined; });
viewer.addEventListener('keydown',e=>{
  if(e.altKey || e.ctrlKey || e.metaKey) return;
  switch(e.key){
    case 'f': flip.click(); break;
    case '+': case '=': zoom(1.4); break;
    case '-': zoom(1/1.4); break;
    case '0': reset(); break;
    case 'ArrowUp': drag(0,-30); break;
    case 'ArrowDown': drag(0,30); break;
    case 'ArrowLeft': drag(-30,0); break;
    case 'ArrowRight': drag(30,0); break;
    default: return;
  }
  e.preventDefault();
});
new ResizeObserver(()=>{ if(viewer.open) paint(); }).observe(stage);
