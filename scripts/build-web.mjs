import { mkdir, copyFile } from "node:fs/promises";

const webAssets = [
  "index.html",
  "styles.css",
  "app.js",
  "logo.svg",
  "manifest.webmanifest",
  "service-worker.js",
  "remote-config.json",
];

await mkdir("www", { recursive: true });
await Promise.all(webAssets.map((asset) => copyFile(asset, `www/${asset}`)));
