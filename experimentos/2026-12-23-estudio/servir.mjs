// Serve o protótipo na porta 5310 e repassa a API do Barça (que não libera CORS). node experimentos/2026-12-23-estudio/servir.mjs
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
const raiz = join(process.cwd(), "assets/conceitos/estudio/web");
const TIPO = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".webp": "image/webp",
  ".wasm": "application/wasm",
  ".glb": "model/gltf-binary",
};
createServer(async (q, s) => {
  const p = normalize(decodeURIComponent(new URL(q.url, "http://x").pathname));
  try {
    const api = p.match(/^\/barca\/(next-match|standings)$/);
    if (api) {
      const x = await fetch(`https://api.fc-barcelona.app/api/${api[1]}`);
      s.writeHead(x.status, { "content-type": "application/json" });
      return s.end(await x.text());
    }
    const f = join(raiz, p === "/" ? "index.html" : p);
    if (!f.startsWith(raiz)) throw new Error("fora");
    const st = statSync(f);
    if (!st.isFile()) throw new Error("não é arquivo");
    const tag = `"${st.mtimeMs}"`;
    if (q.headers["if-none-match"] === tag) {
      s.writeHead(304);
      return s.end();
    }
    s.writeHead(200, {
      "content-type": TIPO[extname(f)] ?? "application/octet-stream",
      "content-length": st.size,
      etag: tag,
      "cache-control": "no-cache",
    });
    createReadStream(f).pipe(s);
  } catch {
    s.writeHead(404);
    s.end("não achei");
  }
}).listen(5310, "0.0.0.0", () => console.warn("estúdio em :5310"));
