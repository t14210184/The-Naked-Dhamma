// Minimal self-contained fake DOM for the browser UI modules (no jsdom).
// Supports only what runtime/ui/{sourceDrawer,announce,fallback}.mjs and
// runtime/core/{input,lifecycle}.mjs need: elements, attributes synced with
// id/className, child moves, deep clones, [id]/tag/[attr] selectors, events,
// focus via document.activeElement, and a fake <dialog> in two modes:
//   native   - showModal()/close() exist; close() dispatches a "close" event.
//   fallback - showModal/close are absent, so callers use the "open" attribute.
// A document is created in fallback mode with createFakeDocument({ dialogMode: "fallback" })
// (aliases: { fallbackDialog: true }, { noDialogMethods: true }, { nativeDialog: false },
// or per-element createElement("dialog", { nativeDialog: false })).

const ATTR_SELECTOR = /^\[\s*([^\s=\]]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s\]]+)))?\s*\]$/;

function normalizeAttrName(name) {
  return String(name).toLowerCase();
}

function matchesSelector(el, selector) {
  const sel = String(selector).trim();
  if (sel === "*") return true;
  const attr = ATTR_SELECTOR.exec(sel);
  if (attr) {
    const name = normalizeAttrName(attr[1]);
    const value = attr[2] ?? attr[3] ?? attr[4];
    if (value === undefined) return el.hasAttribute(name);
    return el.getAttribute(name) === value;
  }
  if (sel.startsWith(".")) return el.className.split(/\s+/).filter(Boolean).includes(sel.slice(1));
  if (sel.startsWith("#")) return el.id === sel.slice(1);
  if (/^[a-zA-Z][a-zA-Z0-9-]*$/.test(sel)) return el.tagName === sel.toUpperCase();
  throw new Error(`fake-dom: unsupported selector ${JSON.stringify(selector)}`);
}

export function createFakeEvent(type, init = {}) {
  return {
    type: String(type),
    target: null,
    repeat: false,
    key: undefined,
    defaultPrevented: false,
    preventDefault() { this.defaultPrevented = true; },
    ...init,
  };
}

function applyNativeDialog(el) {
  el.showModal = () => {
    el.open = true;
    el.setAttribute("open", "");
  };
  el.close = () => {
    el.open = false;
    el.removeAttribute("open");
    el.dispatch("close");
  };
}

export class FakeElement {
  constructor(tagName, ownerDocument = null) {
    this.tagName = String(tagName).toUpperCase();
    this.ownerDocument = ownerDocument;
    this.parentNode = null;
    this.childNodes = [];
    this._attrs = new Map();
    this._listeners = new Map();
    this._text = "";
    // Observable counter: bumped on every textContent assignment, so tests can
    // prove that a repeated announce() did not set text again.
    this.textContentSetCount = 0;
    this.hidden = false;
    this.type = "";
    this.disabled = false;
    if (this.tagName === "DIALOG") this.open = false;
  }

  get id() { return this._attrs.get("id") ?? ""; }
  set id(value) { this._attrs.set("id", String(value ?? "")); }

  get className() { return this._attrs.get("class") ?? ""; }
  set className(value) { this._attrs.set("class", String(value ?? "")); }

  get classList() {
    const el = this;
    const tokens = () => el.className.split(/\s+/).filter(Boolean);
    const write = (list) => { el.className = list.join(" "); };
    return {
      add(...names) {
        const set = new Set(tokens());
        for (const n of names) set.add(String(n));
        write([...set]);
      },
      remove(...names) {
        const drop = new Set(names.map(String));
        write(tokens().filter((t) => !drop.has(t)));
      },
      contains(name) { return tokens().includes(String(name)); },
      toggle(name, force) {
        const token = String(name);
        const present = tokens().includes(token);
        const want = force === undefined ? !present : !!force;
        if (want && !present) write([...tokens(), token]);
        if (!want && present) write(tokens().filter((t) => t !== token));
        return want;
      },
    };
  }

  get textContent() {
    if (this.childNodes.length) return this.childNodes.map((n) => n.textContent).join("");
    return this._text;
  }
  set textContent(value) {
    this.textContentSetCount++;
    for (const child of this.childNodes) child.parentNode = null;
    this.childNodes.length = 0;
    this._text = value == null ? "" : String(value);
  }

  setAttribute(name, value) {
    const key = normalizeAttrName(name);
    this._attrs.set(key, String(value));
    if (this.tagName === "DIALOG" && key === "open") this.open = true;
  }
  getAttribute(name) {
    const key = normalizeAttrName(name);
    return this._attrs.has(key) ? this._attrs.get(key) : null;
  }
  hasAttribute(name) { return this._attrs.has(normalizeAttrName(name)); }
  removeAttribute(name) {
    const key = normalizeAttrName(name);
    this._attrs.delete(key);
    if (this.tagName === "DIALOG" && key === "open") this.open = false;
  }

  _normalizeChild(node) {
    if (typeof node === "string") {
      const text = new FakeElement("#text", this.ownerDocument);
      text._text = node;
      return text;
    }
    if (!node || typeof node !== "object" || !Array.isArray(node.childNodes)) {
      throw new TypeError("fake-dom: child must be a FakeElement or a string");
    }
    return node;
  }

  appendChild(node) {
    const child = this._normalizeChild(node);
    if (child.parentNode) {
      const siblings = child.parentNode.childNodes;
      const index = siblings.indexOf(child);
      if (index !== -1) siblings.splice(index, 1);
      child.parentNode = null;
    }
    this.childNodes.push(child);
    child.parentNode = this;
    return child;
  }

  append(...nodes) {
    for (const node of nodes) this.appendChild(node);
  }

  removeChild(child) {
    const index = this.childNodes.indexOf(child);
    if (index === -1) throw new Error("fake-dom: removeChild node is not a child");
    this.childNodes.splice(index, 1);
    child.parentNode = null;
    return child;
  }

  replaceChildren(...nodes) {
    for (const child of [...this.childNodes]) child.parentNode = null;
    this.childNodes.length = 0;
    for (const node of nodes) this.appendChild(node);
  }

  remove() {
    if (!this.parentNode) return;
    const siblings = this.parentNode.childNodes;
    const index = siblings.indexOf(this);
    if (index !== -1) siblings.splice(index, 1);
    this.parentNode = null;
  }

  matches(selector) { return matchesSelector(this, selector); }

  querySelectorAll(selector) {
    const out = [];
    const walk = (node) => {
      for (const child of node.childNodes) {
        if (matchesSelector(child, selector)) out.push(child);
        walk(child);
      }
    };
    walk(this);
    return out;
  }

  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }

  cloneNode(deep = false) {
    const copy = new FakeElement(this.tagName, this.ownerDocument);
    copy._attrs = new Map(this._attrs);
    copy._text = this._text;
    copy.textContentSetCount = this.textContentSetCount;
    copy.hidden = this.hidden;
    copy.type = this.type;
    copy.disabled = this.disabled;
    if (this.tagName === "DIALOG") {
      copy.open = this.open;
      // A clone of a native-mode dialog stays native; a fallback clone stays fallback.
      if (typeof this.showModal === "function" || typeof this.close === "function") applyNativeDialog(copy);
    }
    if (deep) {
      for (const child of this.childNodes) copy.appendChild(child.cloneNode(true));
    }
    return copy;
  }

  addEventListener(type, fn) {
    if (typeof fn !== "function") throw new TypeError("fake-dom: listener must be a function");
    const key = String(type);
    if (!this._listeners.has(key)) this._listeners.set(key, []);
    const listeners = this._listeners.get(key);
    if (!listeners.includes(fn)) listeners.push(fn);
  }

  removeEventListener(type, fn) {
    const listeners = this._listeners.get(String(type));
    if (!listeners) return;
    const index = listeners.indexOf(fn);
    if (index !== -1) listeners.splice(index, 1);
  }

  dispatchEvent(event) {
    if (!event || typeof event.type !== "string" || event.type === "") {
      throw new TypeError("fake-dom: event must be an object with a string type");
    }
    if (event.target == null) event.target = this;
    if (!("repeat" in event)) event.repeat = false;
    if (!("key" in event)) event.key = undefined;
    if (typeof event.preventDefault !== "function") {
      if (event.defaultPrevented === undefined) event.defaultPrevented = false;
      event.preventDefault = function () { this.defaultPrevented = true; };
    }
    const listeners = [...(this._listeners.get(event.type) ?? [])];
    for (const fn of listeners) fn.call(this, event);
    return !event.defaultPrevented;
  }

  // Convenience dispatcher used by the tests: builds the full event shape
  // { type, target, repeat, key, preventDefault } and returns the event.
  dispatch(type, init = {}) {
    const event = createFakeEvent(type, { target: this, ...init });
    this.dispatchEvent(event);
    return event;
  }

  click() { return this.dispatch("click"); }

  focus() {
    if (this.ownerDocument) this.ownerDocument.activeElement = this;
  }

  blur() {
    if (this.ownerDocument && this.ownerDocument.activeElement === this) {
      this.ownerDocument.activeElement = this.ownerDocument.body ?? null;
    }
  }
}

export function createFakeDocument(options = {}) {
  const fallbackDialog =
    options.dialogMode === "fallback" ||
    options.dialog === "fallback" ||
    options.fallbackDialog === true ||
    options.noDialogMethods === true ||
    options.nativeDialog === false;
  const dialogMode = fallbackDialog ? "fallback" : "native";

  const doc = {
    dialogMode,
    activeElement: null,
    body: null,
    createElement(tagName, elementOptions = {}) {
      const el = new FakeElement(tagName, doc);
      if (el.tagName === "DIALOG") {
        const perElementFallback =
          elementOptions.nativeDialog === false ||
          elementOptions.fallback === true ||
          elementOptions.noDialogMethods === true ||
          elementOptions.dialogMode === "fallback";
        if (!perElementFallback && dialogMode !== "fallback") applyNativeDialog(el);
      }
      return el;
    },
    createTextNode(text = "") {
      const node = new FakeElement("#text", doc);
      node._text = String(text);
      return node;
    },
    getElementById(id) {
      const wanted = String(id);
      const visit = (node) => {
        if (!node) return null;
        if (node.getAttribute("id") === wanted) return node;
        for (const child of node.childNodes) {
          const found = visit(child);
          if (found) return found;
        }
        return null;
      };
      return visit(doc.body);
    },
  };

  doc.body = new FakeElement("body", doc);
  doc.activeElement = doc.body;
  return doc;
}
