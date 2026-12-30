import { cp, mkdir, rm } from "node:fs/promises";
import { PAGES } from "./src/content.ts";
import { llms, robots, sitemap } from "./src/crawler-files.ts";
import { type Assets, renderNotFound, renderPage } from "./src/page.ts";

const root = import.meta.dir;
const dist = `${root}/dist`;

async function bundle(entry: string): Promise<string> {
  const result = await Bun.build({ entrypoints: [`${root}/${entry}`], minify: true, format: "iife", external: ["/fonts/*"] });
  const [output] = result.outputs;
  if (!output) throw new Error(`Nothing was built from ${entry}`);
  return (await output.text()).trim();
}

function lastCommitDate(): string {
  const { stdout } = Bun.spawnSync(["git", "log", "-1", "--format=%cs", "--", "src", "public"], { cwd: root });
  return stdout.toString().trim() || new Date().toISOString().slice(0, 10);
}

const assets: Assets = {
  css: await bundle("src/style.css"),
  copyScript: await bundle("src/copy.js"),
  themeScript: await bundle("src/theme.js"),
  mascot: (await Bun.file(`${root}/src/mascot.svg`).text()).trim(),
  modified: lastCommitDate(),
};

await rm(dist, { recursive: true, force: true });
await mkdir(dist);
await cp(`${root}/public`, dist, { recursive: true });

for (const page of PAGES) {
  await Bun.write(`${dist}${page.path}index.html`, renderPage(page, assets));
}
await Bun.write(`${dist}/404.html`, renderNotFound(assets));
await Bun.write(`${dist}/robots.txt`, robots());
await Bun.write(`${dist}/sitemap.xml`, sitemap(assets.modified));

const [defaultPage] = PAGES;
await Bun.write(`${dist}/llms.txt`, llms(defaultPage));
