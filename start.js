// node start.js  → mở game trong trình duyệt, chỉ máy này vào được. Ctrl+C để tắt.
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
let port = +process.env.PORT || 5173;
const server = http.createServer((req, res) => {
  const name = path.basename(req.url.split('?')[0]) || 'index.html', type = TYPES[path.extname(name)];
  fs.readFile(path.join(__dirname, name), (err, data) => {
    if (err || !type) { res.writeHead(404); return res.end('Không có file này'); }
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(data);
  });
});
server.on('error', e => { if (e.code === 'EADDRINUSE') server.listen(++port, '127.0.0.1'); else throw e; });
server.on('listening', () => {
  const url = `http://localhost:${port}`;
  console.log(`\n  Thỏ Vọt đang chạy: ${url}\n  Sửa file rồi tải lại trang là thấy. Ctrl+C để tắt.\n`);
  if (process.env.NO_OPEN) return;
  const [cmd, args] = process.platform === 'darwin' ? ['open', [url]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : ['xdg-open', [url]];
  spawn(cmd, args, { stdio: 'ignore' }).on('error', () => {});
});
server.listen(port, '127.0.0.1');
