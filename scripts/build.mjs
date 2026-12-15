// Build a static site and a separate single-file copy for offline play.
import { build } from 'esbuild';
import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';

const page = await readFile('index.html','utf8');
const css = await readFile('styles.css','utf8');
const bundle = await build({ entryPoints:['src/main.js'], bundle:true, write:false, format:'iife',
  minify:true, target:['chrome107','safari16','firefox110'] });
const dataURL = async (file,type) => 'data:'+type+';base64,'+(await readFile(file)).toString('base64');
const launcher = /<script type="module"[\s\S]*?<\/script>/;
const gameFiles = (await readdir('assets/game')).filter(f => f.endsWith('.webp')).sort();
const fontFiles = (await readdir('assets/fonts')).filter(f => /\.(woff2|txt)$/.test(f)).sort();

// Only the runtime files belong in Vercel's output directory. Keep the
// original uploads, development tools, and portable copy outside that tree.
const site = 'dist/site';
const webPage = page
  .replace('<!-- Game stylesheet -->','<link rel="stylesheet" href="./styles.css">')
  .replace(launcher,'<script defer src="./game.js"></script>');
if (!webPage.includes('src="./game.js"') || !webPage.includes('href="./styles.css"')) {
  throw new Error('Could not wire the website to the bundled game and stylesheet.');
}
await mkdir(site+'/assets/game',{recursive:true});
await mkdir(site+'/assets/fonts',{recursive:true});
const files = ['favicon.svg','styles.css', ...gameFiles.map(f=>'assets/game/'+f),
  ...fontFiles.map(f=>'assets/fonts/'+f)];
await Promise.all(files.map(file=>copyFile(file,site+'/'+file)));
await writeFile(site+'/game.js',bundle.outputFiles[0].contents);
await writeFile(site+'/index.html',webPage);
console.log(site+'/index.html · static website');

const images = {};
for (const file of gameFiles) {
  images[file.slice(0,-5)] = (await readFile('assets/game/'+file)).toString('base64');
}
let sheet = css;
let licenses = '';
for (const file of fontFiles) {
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
  .replace(launcher,()=>'<script>'+script+'</script>')
  .replace('</head>',()=>'<!-- Embedded font licenses\n'+licenses.replaceAll('--','- -')+'-->\n</head>');
if (!html.includes('@font-face') || html.includes('src="./') || html.includes('url(\'./') || !html.includes('globalThis.MBG_ASSETS')) {
  throw new Error('The offline package is missing a resource or still references a local file.');
}
const target = 'dist/The Martinsburgers.html';
await writeFile(target,html);
console.log(target,'·', (Buffer.byteLength(html)/1e6).toFixed(2),'MB');
