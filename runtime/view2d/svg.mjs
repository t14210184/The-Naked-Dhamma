// Tiny SVG element builder shared by the 2D view modules. No globals: the document is passed in.
export const SVG_NS = "http://www.w3.org/2000/svg";

export function h(doc, tag, attrs, ...kids) {
  const n = doc.createElementNS(SVG_NS, tag);
  if (attrs) {
    for (const k of Object.keys(attrs)) {
      const v = attrs[k];
      if (v !== null && v !== undefined && v !== false) n.setAttribute(k, String(v));
    }
  }
  for (const k of kids.flat()) if (k) n.appendChild(k);
  return n;
}

// Set a CSS transform (so CSS transitions can ease it) and keep a plain data copy for tests/debugging.
export function put(node, transform) {
  node.setAttribute("data-t", transform);
  if (node.style && typeof node.style.setProperty === "function") node.style.setProperty("transform", transform);
  else node.setAttribute("transform", transform);
}

export const fmt = (n) => (Math.round(n * 100) / 100).toString();
