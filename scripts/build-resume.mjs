import { copyFileSync, mkdirSync } from 'node:fs';

mkdirSync('public/resume', { recursive: true });
copyFileSync('resume/Ruchir-Kalokhe.pdf', 'public/resume/ruchir-kalokhe.pdf');
