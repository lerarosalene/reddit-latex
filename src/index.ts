import { RedditCodeBlockObserver } from "./observer";
import { MathJaxRenderer } from "./renderer";

function main() {
  const renderer = new MathJaxRenderer();
  const observer = new RedditCodeBlockObserver((element) =>
    renderer.process(element),
  );
  observer.install();
}

main();
