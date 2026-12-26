import { find } from './collection';

const cards = [...document.querySelectorAll<HTMLElement>('.spread article')];

function flip(card: HTMLElement, back: boolean, focus = false) {
  const frontFace = card.querySelector<HTMLElement>('.front')!;
  const backFace = card.querySelector<HTMLElement>('.back')!;
  frontFace.inert = back;
  backFace.inert = !back;
  if (back) find(Number(backFace.querySelector<HTMLElement>('[data-stamp]')!.dataset.stamp));
  if (focus) (back ? backFace : frontFace).querySelector<HTMLButtonElement>('[data-flip]')!.focus({preventScroll:true});
}
for (const card of cards) {
  card.querySelectorAll<HTMLButtonElement>('[data-flip]').forEach(button => {
    button.addEventListener('click', event => flip(card, !!button.closest('.front'), !event.detail));
  });
}

// Use unrotated grid coordinates so the same deal works in one or two rows.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && performance.getEntriesByType('navigation')
  .every(entry => (entry as PerformanceNavigationTiming).type !== 'back_forward')) {
  const first = cards[0];
  const spread = first.parentElement!;
  const start = spread.clientWidth / 2 - first.offsetWidth / 2;
  const lower = innerHeight - spread.getBoundingClientRect().top + first.offsetHeight;
  cards.forEach((card, i) => {
    const left = first.offsetLeft - card.offsetLeft;
    const top = first.offsetTop - card.offsetTop;
    const stack = {translate: `${left + i*3}px ${top + first.offsetHeight*.1 - i*3}px`,rotate: `${i*2-8}deg`};
    card.style.animation = 'none';
    const deal = card.animate([
      {translate:`${left+start}px ${top+lower}px`, rotate:'-3deg',easing:'cubic-bezier(.18,.78,.24,1)'},
      {...stack, offset:.4},
      {...stack, offset:.43 + i*.046, easing:'cubic-bezier(.2,.8,.2,1)'},
      {translate:'0 -4%',rotate:getComputedStyle(card).rotate,offset:.8 + i*.03},
      {translate:getComputedStyle(card).translate,rotate:getComputedStyle(card).rotate}
    ],{duration:1120, delay:170, fill:'backwards'});
    card.addEventListener('focusin',()=>deal.finish(),{once:true});
  });
} else cards.forEach(card=>card.style.animation='none');
