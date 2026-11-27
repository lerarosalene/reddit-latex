import fs from "fs";
import { join } from "path";
import { build } from "esbuild";
import Header from "userscript-header-format";
import { createRequire } from "module";

const fsp = fs.promises;

async function main() {
  const packageData = JSON.parse(await fsp.readFile("package.json", "utf-8"));
  const header = {
    name: "[Reddit] LaTeX typesetting",
    namespace: "http://tampermonkey.net/",
    version: packageData.version,
    description: packageData.description,
    author: packageData.author,
    match: ["*://*.reddit.com/*", "*://reddit.com/*"],
    license: packageData.license,
    icon: "https://www.google.com/s2/favicons?sz=64&domain=reddit.com",
    grant: ["unsafeWindow"],
    "run-at": "document-start",
  };

  if (process.env.UPDATE_URL) {
    header.updateUrl = process.env.UPDATE_URL;
  }

  if (process.env.DOWNLOAD_URL) {
    header.downloadUrl = process.env.DOWNLOAD_URL;
  }

  const apacheLicense = await fsp.readFile(
    createRequire(import.meta.url).resolve("@mathjax/src/LICENSE"),
    "utf-8",
  );
  const footer = `/*
   * This userscript includes MathJax and MathJax TeX font data.
   * Licensed under the Apache License, Version 2.0.
   *
${apacheLicense}
   */`;

  await build({
    entryPoints: [join("src", "index.ts")],
    outfile: join("dist", "reddit-latex.user.js"),
    bundle: true,
    minify: false,
    banner: {
      js: `${Header.fromObject(header)}\n`,
    },
    footer: {
      js: footer,
    },
    loader: {
      ".css": "text",
    },
    legalComments: "eof",
  });

  await fsp.writeFile(
    join("dist", "reddit-latex.meta.js"),
    Header.fromObject(header).toString() + "\n",
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
