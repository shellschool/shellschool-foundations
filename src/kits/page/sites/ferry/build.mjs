// Makes bundle.js from src/. Run by hand after a change: node src/kits/page/sites/ferry/build.mjs
import { build } from 'esbuild'; import { writeFileSync } from 'node:fs'; const D = new URL('./', import.meta.url).pathname;
const r = await build({ entryPoints: [D + 'src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', sourcemap: 'linked', outfile: D + 'public/js/ferry.min.js', write: false }); const out = (x) => r.outputFiles.find((f) => f.path.endsWith(x)).text;
writeFileSync(D + 'bundle.js', `// Made by build.mjs from src/. Do not change it by hand.\nexport const APP = ${JSON.stringify(out('.js'))};\nexport const MAP = ${JSON.stringify(out('.map'))};\n`); console.log(out('.js'));
