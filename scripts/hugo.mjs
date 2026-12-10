import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const project = new URL("../", import.meta.url);
const { config: { hugoVersion } } = JSON.parse(readFileSync(new URL("package.json", project), "utf8"));
const localHugo = fileURLToPath(new URL(".local/hugo-" + hugoVersion + "/hugo.exe", project));
const hugo = process.env.EDITORIAL_HUGO || (existsSync(localHugo) ? localHugo : "hugo");
const installed = spawnSync(hugo, ["version"], { encoding: "utf8" });
const version = installed.stdout?.match(/^hugo v([\d.]+)/)?.[1];
if (installed.status !== 0 || version !== hugoVersion) {
  if (installed.error?.code && installed.error.code !== "ENOENT") console.error(installed.error.message);
  const found = version ? "Found Hugo " + version + ". " : "";
  console.error(found + "Install Hugo " + hugoVersion + " or set EDITORIAL_HUGO to its executable. See README.md.");
  process.exit(1);
}

const result = spawnSync(hugo, process.argv.slice(2), {
  cwd: project,
  stdio: "inherit",
});

if (result.error) console.error(result.error.message);
process.exitCode = result.status ?? 1;
