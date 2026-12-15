import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = new URL('../',import.meta.url);
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'};

export function serve(port=8765, root=source) {
  const server = createServer(async (req,res) => {
    try {
      const path = new URL(req.url,'http://localhost').pathname;
      const file = path === '/' ? 'index.html' : path.slice(1);
      if (!/^(?:index\.html|favicon\.svg|styles\.css|game\.js|src\/[\w-]+\.js|assets\/(?:game|fonts)\/[\w-]+\.(?:woff2|webp))$/.test(file)) {
        res.writeHead(404).end(); return;
      }
      const data = await readFile(new URL(file,root));
      res.writeHead(200, {'Content-Type':types[extname(file)], 'Cache-Control':'no-cache'}).end(data);
    } catch { res.writeHead(404).end(); }
  });
  return server.listen(port, '127.0.0.1');
}

if (process.argv[1]===fileURLToPath(import.meta.url)) {
  const server = serve(Number(process.env.PORT || 8765));
  server.on('listening',()=>console.log('The Martinsburgers · http://127.0.0.1:'+server.address().port));
}
