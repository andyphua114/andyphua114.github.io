import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../public/", import.meta.url));
const read = path => readFileSync(resolve(root, path), "utf8");
const home = read("index.html");
const site = new URL(home.match(/<link rel="canonical" href="([^"]+)"/)[1]);
const legacyPosts = [
  "2025-09-14-finetune-table-transformer",
  "2025-09-14-annotate-data",
  "2024-10-18-aws-llml",
  "2024-08-13-sg-election-boundary",
  "2022-05-22-why-how-omsa",
];

const allFiles = readdirSync(root, { recursive: true, withFileTypes: true });
const generated = new Set(allFiles.filter(entry => entry.isFile()).map(entry =>
  relative(root, resolve(entry.parentPath, entry.name)).replaceAll("\\", "/"),
));

for (const slug of legacyPosts) {
  assert.match(read("posts/" + slug + "/index.html"), /class="article-content"/, slug);
}

for (const [alias, target] of [
  ["posts/2024-09-14-finetune-table-transformer/", "posts/2025-09-14-finetune-table-transformer/"],
  ["categories/portfolio/", "projects/"],
  ["contact/", "about/"],
]) {
  assert.ok(read(alias + "index.html").includes(new URL(target, site).href), alias);
}

const draft = "2024-08-03-webscrape-101";
for (const path of ["index.html", "index.xml", "posts/index.html", "sitemap.xml"]) {
  assert.ok(!read(path).includes(draft), "Draft appeared in " + path);
}
assert.ok(!existsSync(resolve(root, "posts", draft, "index.html")), "Draft page was generated");
assert.ok(generated.has("pagefind/pagefind.js"), "Pagefind bundle is missing");
assert.match(read("tags/python/index.html"), /data-tag="python"/, "Tag pages must use the searchable Writing archive");

let checked = 0;
for (const path of generated) {
  if (!path.endsWith(".html")) continue;
  const page = new URL(path.replace(/index\.html$/, ""), site);
  const html = read(path);
  for (const match of html.matchAll(/<(?:a|img|link|script)\b[^>]*?\s(?:href|src)="([^"]+)"/g)) {
    const url = new URL(match[1].replaceAll("&amp;", "&"), page);
    if (url.origin !== site.origin || !url.pathname.startsWith(site.pathname)) continue;
    const target = decodeURIComponent(url.pathname.slice(site.pathname.length));
    const outputPath = generated.has(target) ? target : target.replace(/\/?$/, "/index.html").replace(/^\//, "");
    assert.ok(generated.has(outputPath), path + " references missing " + url.pathname);

    const id = decodeURIComponent(url.hash.slice(1)).split(":~:", 1)[0];
    if (id && outputPath.endsWith(".html")) {
      const destination = outputPath === path ? html : read(outputPath);
      assert.ok(destination.includes('id="' + id + '"'), path + " references missing anchor " + url.pathname + url.hash);
    }
    checked++;
  }
}
console.log("Verified published routes, draft exclusion, redirects and " + checked + " local references.");
