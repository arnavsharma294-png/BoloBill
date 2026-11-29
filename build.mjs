import {build} from 'esbuild';
const portable=process.argv.includes('--portable');
await build({entryPoints:{main:'src/main.jsx'},bundle:true,splitting:true,format:'esm',outdir:'public/assets',minify:true,legalComments:'eof',define:{'process.env.NODE_ENV':'"production"'},alias:{'stage-driver':portable?'./src/portable.jsx':'./src/enhanced.jsx','scroll-driver':portable?'./src/motion.js':'./src/scroll-full.js'}});
