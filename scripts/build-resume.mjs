import { NodeCompiler } from '@myriaddreamin/typst-ts-node-compiler';
import { mkdirSync, writeFileSync } from 'node:fs';
import contact from '../src/data/contact.json' with { type: 'json' };

const compiler = NodeCompiler.create({ inputs: { email: contact.email } });
mkdirSync('public/resume', { recursive: true });
writeFileSync('public/resume/ruchir-kalokhe.pdf', compiler.pdf({ mainFilePath: 'resume/main.typ' }));
