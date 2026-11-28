import { RedditCodeBlockObserver } from "./observer";
import { Prescanner } from "./prescanner";
import { MathJaxRenderer } from "./renderer";

function debugLogNodes() {
  const document = unsafeWindow.document;
  const body = document.body;

  const documentChildren = [...(document.documentElement?.children ?? [])].map(
    (child) => child.tagName,
  );
  const bodyChildren = body
    ? [...body.children].map((child) => child.tagName)
    : [];

  console.debug(
    `[reddit-latex] document children: ${documentChildren.join(", ")}`,
  );
  console.debug(`[reddit-latex] body children: ${bodyChildren.join(", ")}`);
}

function main() {
  debugLogNodes();

  const renderer = new MathJaxRenderer();
  const observer = new RedditCodeBlockObserver((element) =>
    renderer.process(element),
  );
  const prescanner = new Prescanner(observer);
  const beforeInstall = performance.now();
  observer.install();
  const beforeScan = performance.now();
  prescanner.scan();
  const afterScan = performance.now();
  const installTime = beforeScan - beforeInstall;
  const scanTime = afterScan - beforeScan;
  console.debug(`[reddit-latex] install took ${installTime.toFixed(4)}ms`);
  console.debug(`[reddit-latex] scan took ${scanTime.toFixed(4)}ms`);
}

main();
