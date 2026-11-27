import embeddedCss from "./embedded.css";

export function embedStyles(svg: SVGSVGElement) {
  const SVG_NS = "http://www.w3.org/2000/svg";
  svg.setAttribute("data-reddit-mathjax", "");
  let defs = svg.querySelector("defs");
  if (!defs) {
    defs = svg.ownerDocument.createElementNS(SVG_NS, "defs");
    svg.prepend(defs);
  }
  const style = svg.ownerDocument.createElementNS(SVG_NS, "style");
  style.textContent = embeddedCss;
  defs.appendChild(style);
}
