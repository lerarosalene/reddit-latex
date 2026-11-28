import type { RedditCodeBlockObserver } from "./observer";

interface ElementWithRoot extends HTMLElement {
  shadowRoot: ShadowRoot;
}

function hasShadowRoot(
  node: Document | Element | ShadowRoot,
): node is ElementWithRoot {
  return node instanceof unsafeWindow.HTMLElement && !!node.shadowRoot;
}

function findRoots(node: Document | HTMLElement | ShadowRoot): ShadowRoot[] {
  return [node, ...node.querySelectorAll("*")]
    .filter(hasShadowRoot)
    .flatMap((e) => [e.shadowRoot, ...findRoots(e.shadowRoot)]);
}

export class Prescanner {
  private _observer: RedditCodeBlockObserver;

  constructor(observer: RedditCodeBlockObserver) {
    this._observer = observer;
  }

  public scan() {
    this._observer.handlePrescannedRoot(unsafeWindow.document);
    const roots = findRoots(unsafeWindow.document);
    for (const root of roots) {
      this._observer.handlePrescannedRoot(root);
    }
  }
}
