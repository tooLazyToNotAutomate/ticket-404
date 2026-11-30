// Local test server. Like the live host, it sends public/404.html with status 404
// for every address that doesn't exist.

import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = fileURLToPath(new URL("./public/", import.meta.url));
const TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".mp3": "audio/mpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

async function findFile(url) {
  try {
    const pathname = decodeURIComponent(url.split("?")[0]);
    const target = path.join(ROOT, pathname);
    if (!target.startsWith(ROOT)) return null;
    const file = path.extname(target) ? target : path.join(target, "index.html");
    return { file, body: await readFile(file) };
  } catch {
    return null; // A missing file or a badly encoded address is a 404.
  }
}

export const server = createServer(async (request, response) => {
  const found = await findFile(request.url);
  const file = found?.file ?? path.join(ROOT, "404.html");
  const body = found?.body ?? (await readFile(file));

  response.writeHead(found ? 200 : 404, {
    "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream",
    "Cache-Control": "no-store",
  });
  response.end(request.method === "HEAD" ? undefined : body);
});

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const port = Number(process.env.PORT) || 4050;
  server.listen(port, "127.0.0.1", () => console.log(`Open http://localhost:${port}`));
}
