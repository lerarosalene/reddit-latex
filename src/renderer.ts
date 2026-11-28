import { mathjax } from "@mathjax/src/js/mathjax.js";
import { TeX } from "@mathjax/src/js/input/tex.js";
import { SVG } from "@mathjax/src/js/output/svg.js";
import { browserAdaptor } from "@mathjax/src/js/adaptors/browserAdaptor.js";
import { RegisterHTMLHandler } from "@mathjax/src/js/handlers/html.js";
import { MathJaxTexFont } from "@mathjax/mathjax-tex-font/mjs/svg.js";
import { SafeHandler } from "@mathjax/src/js/ui/safe/SafeHandler.js";
import "@mathjax/src/js/input/tex/base/BaseConfiguration.js";
import "@mathjax/src/js/input/tex/ams/AmsConfiguration.js";
import "@mathjax/src/js/input/tex/newcommand/NewcommandConfiguration.js";
import "@mathjax/src/js/input/tex/begingroup/BegingroupConfiguration.js";
import { MathDocument } from "@mathjax/src/js/core/MathDocument.js";
import { embedStyles } from "./styles";

SafeHandler(RegisterHTMLHandler(browserAdaptor()));

type LatexVariant = "display" | "inline" | "none";

function getLatexVariant(code: string): LatexVariant {
  if (code.startsWith("[(;") && code.endsWith(";)]")) {
    return "display";
  }
  if (code.startsWith("[;") && code.endsWith(";]")) {
    return "inline";
  }
  return "none";
}

function stripMarkers(code: string, variant: Exclude<LatexVariant, "none">) {
  switch (variant) {
    case "display":
      return code.replace(/^\[\(;/, "").replace(/;\)\]$/, "");
    case "inline":
      return code.replace(/^\[;/, "").replace(/;\]$/, "");
  }
}

function adjustNode(node: HTMLElement) {
  const parent = node.parentElement;
  if (!parent) {
    return node;
  }
  if (
    node.tagName === "CODE" &&
    parent.tagName === "PRE" &&
    parent.children.length === 1 &&
    [...parent.childNodes]
      .filter((node) => node instanceof unsafeWindow.Text)
      .every((node) => node.textContent.trim().length === 0)
  ) {
    return parent;
  }
  return node;
}

export class MathJaxRenderer {
  private _document: MathDocument<any, any, any> | null = null;

  private _getDocument(): MathDocument<any, any, any> {
    if (this._document) {
      return this._document;
    }

    this._document = mathjax.document("", {
      InputJax: new TeX({
        packages: ["base", "ams", "newcommand", "begingroup"],
      }),

      OutputJax: new SVG({
        fontData: MathJaxTexFont,
        fontCache: "none",
        linebreaks: {
          inline: false,
        },
      }),

      safeOptions: {
        allow: {
          URLs: "none",
          classes: "none",
          cssIDs: "none",
          styles: "none",
        },
      },
    });

    return this._document;
  }

  public process(node: HTMLElement) {
    if (!node.isConnected || node.isContentEditable) {
      return;
    }

    node = adjustNode(node);

    const code = node.textContent.trim();
    const variant = getLatexVariant(code);

    if (variant === "none") {
      return;
    }

    const latex = stripMarkers(code, variant);
    const mathJaxDocument = this._getDocument();
    mathJaxDocument.convert("\\begingroupSandbox");
    const isDisplay = node.tagName === "PRE" || variant === "display";
    const container = mathJaxDocument.convert(latex, {
      display: isDisplay,
    });

    if (!(container instanceof unsafeWindow.HTMLElement)) {
      throw new Error(`MathJax didn't render anything`);
    }

    const svg = container.querySelector("svg");
    if (!svg) {
      throw new Error(`MathJax didn't render SVG`);
    }

    embedStyles(svg);
    svg.style.overflow = "visible";
    if (isDisplay) {
      svg.style.fontSize = "1.4em";
      const p = document.createElement("p");
      p.appendChild(svg);
      p.style.textAlign = "center";
      node.parentNode?.replaceChild(p, node);
    } else {
      node.parentNode?.replaceChild(svg, node);
    }
  }
}
