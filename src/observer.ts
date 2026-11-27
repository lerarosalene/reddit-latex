const observerParams = { childList: true, subtree: true, characterData: true };
const observedTagNames = ["PRE", "CODE"];

interface NodeCallback {
  (node: HTMLElement): void;
}

export class RedditCodeBlockObserver {
  private _callback: NodeCallback;

  constructor(callback: NodeCallback) {
    this._callback = callback;
  }

  public install() {
    const proto = unsafeWindow.Element.prototype;
    const original = proto.attachShadow;

    const mutationObserver = new unsafeWindow.MutationObserver(
      this._mutationCallback,
    );

    proto.attachShadow = function (...args) {
      const root = Reflect.apply(original, this, args);
      mutationObserver.observe(root, observerParams);
      return root;
    };

    mutationObserver.observe(unsafeWindow.document, observerParams);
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

            const children = node.querySelectorAll(observedTagNames.join(", "));
            for (const child of children) {
              if (!(child instanceof unsafeWindow.HTMLElement)) {
                continue;
              }
              pending.add(child);
            }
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
