// A local preview, not a general-purpose file server.
import http from 'node:http';
import {createReadStream,statSync} from 'node:fs';
const file = new URL('./dist/index.html', import.meta.url);
try { statSync(file); } catch {
  console.error('先运行 npm run build 生成 dist/index.html。');
  process.exit(1);
}
const port = Number(process.env.PORT || 4173);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('PORT 须为 1–65535');
const host = '127.0.0.1';
const server = http.createServer((req,res)=>{
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405,{Allow:'GET, HEAD'}).end(); return;
  }
  if (!['/','/index.html'].includes(req.url.split('?')[0])) {
    res.writeHead(404).end(); return;
  }
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  if (req.method === 'HEAD') { res.end(); return; }
  const stream = createReadStream(file);
  stream.on('error',()=>res.destroy());
  res.on('close',()=>stream.destroy());
  stream.pipe(res);
});
server.listen(port,host,()=>console.log('大丰漫游 · http://'+host+':'+port+'  (Ctrl+C 退出)'));
