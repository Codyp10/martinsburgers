// Build a single, portable HTML file. All resources are local even on first launch.
import { build } from 'esbuild';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';

const page = await readFile('index.html','utf8');
const css = await readFile('styles.css','utf8');
const bundle = await build({ entryPoints:['src/main.js'], bundle:true, write:false, format:'iife',
  minify:true, target:['chrome107','safari16','firefox110'] });
const dataURL = async (file,type) => 'data:'+type+';base64,'+(await readFile(file)).toString('base64');

const images = {};
for (const file of (await readdir('assets/game')).sort()) {
  if (file.endsWith('.webp')) images[file.slice(0,-5)] = await dataURL('assets/game/'+file,'image/webp');
}
let sheet = css;
let licenses = '';
for (const file of (await readdir('assets/fonts')).sort()) {
  if (file.endsWith('.woff2')) sheet = sheet.replaceAll('./assets/fonts/'+file, await dataURL('assets/fonts/'+file,'font/woff2'));
  if (file.endsWith('.txt')) licenses += '\n' + await readFile('assets/fonts/'+file,'utf8');
}
const script = `globalThis.MBG_ASSETS = ${JSON.stringify(images)};\n${bundle.outputFiles[0].text}`;
const icon = await dataURL('favicon.svg','image/svg+xml');
const html = page
  .replace('./favicon.svg',icon)
  .replace('<link rel="stylesheet" href="./styles.css">',()=>'<style>'+sheet+'</style>')
  .replace(/<script type="module"[\s\S]*?<\/script>/,()=>'<script>'+script+'</script>')
  .replace('</head>',()=>'<!-- Embedded font licenses\n'+licenses.replaceAll('--','- -')+'-->\n</head>');
if (html.includes('src="./') || html.includes('url(\'./') || !html.includes('globalThis.MBG_ASSETS')) {
  throw new Error('The offline package still references a local file.');
}
await mkdir('dist',{ recursive:true });
const target = 'dist/The Martinsburgers.html';
await writeFile(target,html);
console.log(target,'·', (Buffer.byteLength(html)/1e6).toFixed(2),'MB');
