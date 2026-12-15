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
  if (file.endsWith('.webp')) images[file.slice(0,-5)] = (await readFile('assets/game/'+file)).toString('base64');
}
let sheet = css;
let licenses = '';
for (const file of (await readdir('assets/fonts')).sort()) {
  if (file.endsWith('.woff2')) sheet = sheet.replaceAll('./assets/fonts/'+file, await dataURL('assets/fonts/'+file,'font/woff2'));
  if (file.endsWith('.txt')) licenses += '\n' + await readFile('assets/fonts/'+file,'utf8');
}
// Embed once, then let CSS and the canvas reuse short object URLs. Passing
// the entire base64 payload through inherited CSS properties makes even a
// small style update expensive. URLs live exactly as long as this document.
function unpackImages(data) {
  const urls = {};
  for (const [key, encoded] of Object.entries(data)) {
    const binary = atob(encoded);
    const bytes = new Uint8Array(binary.length);
    for (let i=0;i<bytes.length;i++) bytes[i]=binary.charCodeAt(i);
    urls[key]=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
  }
  return urls;
}
const script = `globalThis.MBG_ASSETS = (${unpackImages.toString()})(${JSON.stringify(images)});\n${bundle.outputFiles[0].text}`;
const icon = await dataURL('favicon.svg','image/svg+xml');
const html = page
  .replace('./favicon.svg',icon)
  .replace('<!-- Game stylesheet -->',()=>'<style>'+sheet+'</style>')
  .replace(/<script type="module"[\s\S]*?<\/script>/,()=>'<script>'+script+'</script>')
  .replace('</head>',()=>'<!-- Embedded font licenses\n'+licenses.replaceAll('--','- -')+'-->\n</head>');
if (!html.includes('@font-face') || html.includes('src="./') || html.includes('url(\'./') || !html.includes('globalThis.MBG_ASSETS')) {
  throw new Error('The offline package is missing a resource or still references a local file.');
}
await mkdir('dist',{ recursive:true });
const target = 'dist/The Martinsburgers.html';
await writeFile(target,html);
console.log(target,'·', (Buffer.byteLength(html)/1e6).toFixed(2),'MB');
