// Copies the site into www/ and adds the app-only script. The site itself stays the single source.
import {cpSync,rmSync,readFileSync,writeFileSync} from 'node:fs';
import {build} from 'esbuild';
rmSync('www',{recursive:true,force:true});cpSync('../azkar-preview','www',{recursive:true});rmSync('www/sw.js');rmSync('www/manifest.webmanifest');
await build({entryPoints:['src/native.js'],bundle:true,minify:true,format:'iife',outfile:'www/js/native.js'});
const h=readFileSync('www/index.html','utf8'),m=/<link rel="manifest"[^>]*>\r?\n/;
if(!m.test(h)||!h.includes('</head>'))throw new Error('index.html changed');
writeFileSync('www/index.html',h.replace(m,'').replace('</head>','<script src="js/native.js"></script>\n</head>'));
console.log('www ready');
