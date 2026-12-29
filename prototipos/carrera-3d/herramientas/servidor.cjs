// Servidor mínimo del prototipo: sirve la carpeta del prototipo en http://localhost:4311 (Three.js llega desde la red).
const http = require("http"), fs = require("fs"), path = require("path");
const RAIZ = path.join(__dirname, ".."); const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".png": "image/png", ".fbx": "application/octet-stream", ".json": "application/json" };
http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split("?")[0]); if (u === "/") u = "/index.html";
  const f = path.join(RAIZ, u);
  if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end("no"); }
  r.writeHead(200, { "content-type": TIPOS[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
}).listen(4311, () => console.log("listo 4311"));
