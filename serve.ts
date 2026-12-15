// Twinframe Atelier — tiny static server for local play-testing.
// Run: node serve.ts [port]   (default 8123)
// The game itself needs no server: game/index.html also opens from disk.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root: string = join(fileURLToPath(new URL(".", import.meta.url)), "game");
const port: number = Number(process.argv[2] || 8123);
const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", "http://localhost");
    let path = decodeURIComponent(url.pathname);
    if (path === "/") path = "/index.html";
    const full = normalize(join(root, path));
    if (!full.startsWith(root)) { res.writeHead(403).end("Forbidden"); return; }
    const data = await readFile(full);
    res.writeHead(200, { "Content-Type": types[extname(full)] || "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain" }).end("Not found");
  }
}).listen(port, () => {
  console.log("Twinframe Atelier at http://localhost:" + port + "/");
});
