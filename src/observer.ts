const observerParams = { childList: true, subtree: true, characterData: true };
const observedTagNames = ["PRE", "CODE"];

interface NodeCallback {
  (node: HTMLElement): void;
}

export class RedditCodeBlockObserver {
  private _callback: NodeCallback;
  private _observer: MutationObserver;

  constructor(callback: NodeCallback) {
    this._callback = callback;
    this._observer = new MutationObserver(this._mutationCallback);
  }

  public install() {
    const proto = unsafeWindow.Element.prototype;
    const observer = this._observer;
    const original = proto.attachShadow;

    proto.attachShadow = function (...args) {
      const root = Reflect.apply(original, this, args);
      observer.observe(root, observerParams);
      if (root.mode === "closed") {
        console.debug(
          "[reddit-latex] encountered closed shadow root. It would be unavailable during prescan",
        );
      }
      return root;
    };
  }

  public handlePrescannedRoot(root: ShadowRoot | Document) {
    this._observer.observe(root, observerParams);

    this._getAppropriateChildren(root).forEach((child) =>
      this._callback(child),
    );
  }

  private _getAppropriateChildren(node: ShadowRoot | Element | Document) {
    let result = new Set<HTMLElement>();
    const children = node.querySelectorAll(observedTagNames.join(", "));
    for (const child of children) {
      if (!(child instanceof unsafeWindow.HTMLElement)) {
        continue;
      }
      result.add(child);
    }
    return [...result];
  }

  private _mutationCallback = (records: MutationRecord[]) => {
    const pending = new Set<HTMLElement>();

    for (const record of records) {
      switch (record.type) {
        case "characterData": {
          const parent = record.target.parentElement;
          if (!parent) {
            continue;
          }
          if (observedTagNames.includes(parent.tagName)) {
            pending.add(parent);
          }
          break;
        }
        case "childList": {
          const addedNodes = [...record.addedNodes];
          for (const node of addedNodes) {
            if (!(node instanceof unsafeWindow.HTMLElement)) {
              continue;
            }

            if (observedTagNames.includes(node.tagName)) {
              pending.add(node);
            }

            this._getAppropriateChildren(node).forEach((child) =>
              pending.add(child),
            );
          }
          if (
            record.target instanceof unsafeWindow.HTMLElement &&
            observedTagNames.includes(record.target.tagName)
          ) {
            pending.add(record.target);
          }
          break;
        }
      }
    }

    pending.forEach((element) => this._callback(element));
  };
}
