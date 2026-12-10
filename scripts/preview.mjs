import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, isAbsolute, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../public/", import.meta.url));
const port = Number(process.env.PORT || 4173);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".json": "application/json",
  ".wasm": "application/wasm",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

if (!(await stat(resolve(root, "index.html")).catch(() => null))) {
  throw new Error("Run npm run build before starting the production preview.");
}

createServer(async (request, response) => {
  const url = new URL(request.url, "http://localhost");
  const headOnly = request.method === "HEAD";
  if (!headOnly && request.method !== "GET") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  let file;
  try {
    file = resolve(root, "." + decodeURIComponent(url.pathname));
  } catch {
    response.writeHead(400).end();
    return;
  }

  const withinRoot = relative(root, file);
  if (isAbsolute(withinRoot) || withinRoot.split(sep)[0] === "..") {
    response.writeHead(404).end();
    return;
  }

  const entry = await stat(file).catch(() => null);
  if (entry?.isDirectory()) {
    if (!url.pathname.endsWith("/")) {
      response.writeHead(308, { Location: url.pathname + "/" + url.search }).end();
      return;
    }
    file = resolve(file, "index.html");
  }

  const found = (await stat(file).catch(() => null))?.isFile();
  if (!found) file = resolve(root, "404.html");
  response.writeHead(found ? 200 : 404, {
    "Content-Type": types[extname(file)] ?? "application/octet-stream",
    "X-Content-Type-Options": "nosniff",
  });
  if (headOnly) response.end();
  else createReadStream(file).on("error", () => response.destroy()).pipe(response);
}).listen(port, "127.0.0.1", () => {
  console.log("Production preview at http://127.0.0.1:" + port + "/");
});
