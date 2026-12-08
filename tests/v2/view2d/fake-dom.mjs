// Minimal DOM stand-in so puppet/paper code can be unit-tested in plain node (no jsdom, no browser).
export class FakeNode {
  constructor(tag, doc) {
    this.tagName = tag; this.ownerDocument = doc; this.attrs = new Map(); this.children = []; this.parentNode = null;
    this.textContent = ""; this.listeners = new Map();
    this.style = { props: {}, setProperty: (k, v) => { this.style.props[k] = v; }, removeProperty: (k) => { delete this.style.props[k]; } };
  }
  setAttribute(k, v) { this.attrs.set(k, String(v)); }
  getAttribute(k) { return this.attrs.has(k) ? this.attrs.get(k) : null; }
  removeAttribute(k) { this.attrs.delete(k); }
  appendChild(c) { if (c.parentNode) c.parentNode.removeChild(c); c.parentNode = this; this.children.push(c); return c; }
  removeChild(c) { const i = this.children.indexOf(c); if (i >= 0) { this.children.splice(i, 1); c.parentNode = null; } return c; }
  addEventListener(t, f) { (this.listeners.get(t) || this.listeners.set(t, new Set()).get(t)).add(f); }
  removeEventListener(t, f) { const s = this.listeners.get(t); if (s) s.delete(f); }
  listenerCount() { let n = 0; for (const s of this.listeners.values()) n += s.size; return n; }
  emit(t, ev) { for (const f of [...(this.listeners.get(t) || [])]) f(ev); }
  getBoundingClientRect() { return { left: 0, top: 0, width: 200, height: 100 }; }
  *walk() { yield this; for (const c of this.children) yield* c.walk(); }
  find(pred) { for (const n of this.walk()) if (pred(n)) return n; return null; }
  findAll(pred) { return [...this.walk()].filter(pred); }
}
export class FakeDocument {
  constructor() { this.created = 0; }
  createElementNS(_ns, tag) { this.created++; return new FakeNode(tag, this); }
}
export class FakeScheduler {
  constructor() { this.now = 0; this.next = 1; this.pending = new Map(); }
  setTimeout(fn, ms) { const id = this.next++; this.pending.set(id, { at: this.now + ms, fn }); return id; }
  clearTimeout(id) { this.pending.delete(id); }
  get size() { return this.pending.size; }
  advance(ms) {
    const end = this.now + ms;
    for (;;) {
      let pick = null;
      for (const [id, t] of this.pending) if (t.at <= end && (!pick || t.at < pick.t.at || (t.at === pick.t.at && id < pick.id))) pick = { id, t };
      if (!pick) break;
      this.pending.delete(pick.id);
      this.now = pick.t.at;
      pick.t.fn();
    }
    this.now = end;
  }
}
