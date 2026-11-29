import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
mkdirSync('dist',{recursive:true});
cpSync('public','dist',{recursive:true});
cpSync('deploy/store.js','dist/store.js');
cpSync('deploy/hosted.js','dist/hosted.js');
const html=readFileSync('public/index.html','utf8').replace('src="/assets/main.js"','src="/hosted.js"');
writeFileSync('dist/index.html',html);
