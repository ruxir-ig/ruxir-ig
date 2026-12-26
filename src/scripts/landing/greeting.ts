import { reduced } from './motion';

// The greeting fades out in CSS. Without motion, it simply goes away after a while.
const greeting = document.querySelector<SVGElement>('.hello svg')!;
if (reduced.matches) setTimeout(() => { greeting.style.visibility = 'hidden'; }, 3700);
