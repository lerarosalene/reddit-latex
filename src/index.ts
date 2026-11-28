import { RedditCodeBlockObserver } from "./observer";
import { MathJaxRenderer } from "./renderer";

function debugLogNodes() {
  const document = unsafeWindow.document;
  const body = document.body;

  const documentChildren = [...document.children].map(child => child.tagName);
  const bodyChildren = body ? [...body.children].map(child => child.tagName) : [];

  console.log(`Document children: ${documentChildren.join(", ")}`);
  console.log(`Body children: ${bodyChildren.join(", ")}`);
}

function main() {
  debugLogNodes();

  const renderer = new MathJaxRenderer();
  const observer = new RedditCodeBlockObserver((element) =>
    renderer.process(element),
  );
  observer.install();
}

main();
