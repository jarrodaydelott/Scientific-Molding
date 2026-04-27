import * as esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

async function main() {
  const tmp = path.join(root, "dist", "__bundle_tmp__");
  fs.rmSync(tmp, { recursive: true, force: true });

  await esbuild.build({
    entryPoints: [path.join(root, "src", "main.ts")],
    bundle: true,
    platform: "browser",
    format: "iife",
    minify: true,
    outdir: tmp,
    entryNames: "app",
    logLevel: "warning",
  });

  const js = fs.readFileSync(path.join(tmp, "app.js"), "utf8");
  let css = "";
  const cssPathBundled = path.join(tmp, "app.css");
  if (fs.existsSync(cssPathBundled)) {
    css = fs.readFileSync(cssPathBundled, "utf8");
  }
  fs.rmSync(tmp, { recursive: true, force: true });

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Scientific Molding Workbook</title>
  <style>${escapeHtmlBlock(css)}</style>
</head>
<body>
  <div id="app"></div>
  <script>${js}</script>
</body>
</html>`;

  const outDir = path.join(root, "dist");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "ScientificMolding.html");
  fs.writeFileSync(outPath, html, "utf8");
  const bytes = Buffer.byteLength(html, "utf8");
  console.log(`Wrote ${outPath} (${bytes} bytes)`);
}

function escapeHtmlBlock(css) {
  return css.replace(/<\/style/gi, "<\\/style");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
