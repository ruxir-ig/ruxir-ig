import { NodeCompiler } from '@myriaddreamin/typst-ts-node-compiler';
import { writeFileSync } from 'node:fs';

const email = process.env.CONTACT_EMAIL || '';
if (!email && process.env.VERCEL_ENV === 'production') throw new Error('Missing CONTACT_EMAIL');
const compiler = NodeCompiler.create({ inputs: { email } });
writeFileSync('resume/verified.pdf', compiler.pdf({ mainFilePath: 'resume/main.typ' }));
