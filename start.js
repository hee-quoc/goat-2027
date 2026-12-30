// node start.js  → opens the game in your browser, reachable from this computer only. Ctrl+C to stop.
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
let port = +process.env.PORT || 5173;
const server = http.createServer((req, res) => {
  const name = path.basename(req.url.split('?')[0]) || 'index.html', type = TYPES[path.extname(name)];
  fs.readFile(path.join(__dirname, name), (err, data) => {
    if (err || !type) { res.writeHead(404); return res.end('File not found'); }
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(data);
  });
});
server.on('error', e => { if (e.code === 'EADDRINUSE') server.listen(++port, '127.0.0.1'); else throw e; });
server.on('listening', () => {
  const url = `http://localhost:${port}`;
  console.log(`\n  Goat is running: ${url}\n  Edit a file and reload the page to see it. Ctrl+C to stop.\n`);
  if (process.env.NO_OPEN) return;
  const [cmd, args] = process.platform === 'darwin' ? ['open', [url]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : ['xdg-open', [url]];
  spawn(cmd, args, { stdio: 'ignore' }).on('error', () => {});
});
server.listen(port, '127.0.0.1');
