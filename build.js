import fs from "fs";
import { join } from "path";
import { build } from "esbuild";
import Header from "userscript-header-format";

const fsp = fs.promises;

async function main() {
  const packageData = JSON.parse(await fsp.readFile("package.json", "utf-8"));
  const header = Header.fromObject({
    name: "[Reddit] LaTeX typesetting",
    namespace: "http://tampermonkey.net/",
    version: packageData.version,
    description: packageData.description,
    author: packageData.author,
    match: ["*://*.reddit.com/*", "*://reddit.com/*"],
    icon: "https://www.google.com/s2/favicons?sz=64&domain=reddit.com",
    grant: ["unsafeWindow"],
    "run-at": "document-start",
  });

  await build({
    entryPoints: [join("src", "index.ts")],
    outfile: join("dist", "reddit-latex.user.js"),
    bundle: true,
    minify: false,
    banner: {
      js: `${header}\n`,
    },
    loader: {
      ".css": "text"
    }
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
