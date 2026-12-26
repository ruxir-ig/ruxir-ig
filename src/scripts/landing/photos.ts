import { reduced } from './motion';

const viewer = document.querySelector<HTMLDialogElement>('.photo-viewer')!;
const enlarged = viewer.querySelector<HTMLButtonElement>('.photo')!;
const prints = [...document.querySelectorAll<HTMLButtonElement>('[data-photo]')];
let origin: HTMLButtonElement;
let height = prints.length;

/** The print's spot on the page, relative to the enlarged copy. */
function atOrigin() {
  const from = origin.getBoundingClientRect();
  const to = enlarged.getBoundingClientRect();
  const x = from.left + from.width / 2 - to.left - to.width / 2;
  const y = from.top + from.height / 2 - to.top - to.height / 2;
  const { rotate } = getComputedStyle(origin);
  return `translate(${x}px,${y}px) rotate(${rotate === 'none' ? '0deg' : rotate}) scale(${origin.offsetWidth / enlarged.offsetWidth})`;
}

function pickUp(print: HTMLButtonElement) {
  origin = print;
  const image = print.querySelector('img')!;
  const copy = image.cloneNode() as HTMLImageElement;
  copy.sizes = '92vw';
  enlarged.replaceChildren(copy, print.querySelector('span')!.cloneNode(true));
  enlarged.style.setProperty('--ratio', String(image.width / image.height));
  viewer.showModal();
  print.style.visibility = 'hidden';
  if (!reduced.matches) enlarged.animate([{ transform: atOrigin() }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.23,1,.32,1)' });
}

let leaving = false;
async function putBack() {
  if (leaving) return;
  leaving = true;
  viewer.classList.add('leaving');
  if (!reduced.matches) {
    // The fill holds the last frame until the dialog has actually closed.
    const back = enlarged.animate([{ transform: 'none' }, { transform: atOrigin() }], { duration: 260, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards' });
    await back.finished;
    viewer.close();
    back.cancel();
  } else viewer.close();
}
viewer.addEventListener('close', () => {
  leaving = false;
  viewer.classList.remove('leaving');
  origin.style.visibility = '';
  origin.focus({ preventScroll: true });
});
viewer.addEventListener('cancel', event => { event.preventDefault(); putBack(); });
viewer.addEventListener('click', putBack);

for (const print of prints) {
  let dragged = false;
  print.addEventListener('click', () => {
    if (dragged) dragged = false;
    else pickUp(print);
  });
  if (!print.closest('.table')) continue;
  // Shuffle the photos around with a mouse. Touch keeps scrolling the page.
  print.addEventListener('pointerdown', down => {
    dragged = false;
    if (down.pointerType !== 'mouse' || down.button) return;
    const [x, y] = [Number(print.dataset.x ?? 0), Number(print.dataset.y ?? 0)];
    const move = (event: PointerEvent) => {
      const dx = event.clientX - down.clientX;
      const dy = event.clientY - down.clientY;
      if (!dragged && Math.hypot(dx, dy) < 5) return;
      if (!dragged) {
        dragged = true;
        print.setPointerCapture(event.pointerId);
        print.classList.add('held');
        print.style.zIndex = String(++height);
      }
      print.dataset.x = String(x + dx);
      print.dataset.y = String(y + dy);
      print.style.translate = `${x + dx}px ${y + dy}px`;
    };
    const drop = () => {
      print.classList.remove('held');
      print.removeEventListener('pointermove', move);
      print.removeEventListener('pointerup', drop);
      print.removeEventListener('pointercancel', drop);
    };
    print.addEventListener('pointermove', move);
    print.addEventListener('pointerup', drop);
    print.addEventListener('pointercancel', drop);
  });
}

// Drop the photos onto the table the first time it scrolls into view.
const table = document.querySelector<HTMLElement>('.table');
if (table && !reduced.matches && table.getBoundingClientRect().top > innerHeight) {
  const loose = [...table.querySelectorAll<HTMLElement>('.photo')];
  table.classList.add('waiting');
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    table.classList.remove('waiting');
    loose.forEach((print, i) => print.animate([
      { opacity: 0, transform: `translateY(-46px) rotate(${i % 2 ? 9 : -9}deg) scale(1.12)` },
      { opacity: 1, offset: .5 },
      { opacity: 1, transform: 'none' },
    ], { duration: 520, delay: i * 65, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' }));
  }, { rootMargin: '0px 0px -18% 0px' }).observe(table);
  // Keyboard users can reach a photo before the table scrolls into view.
  table.addEventListener('focusin', () => table.classList.remove('waiting'), { once: true });
}
