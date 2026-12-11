import test from "node:test";
import assert from "node:assert/strict";
import { createObjectViewer } from "../../../runtime/view3d/viewer.mjs";
import { drumGeometry, potGeometry } from "../../../runtime/view3d/geometry.mjs";

function createMockEnv({ webgl = false, reducedMotion = false } = {}) {
  let nowMs = 1000;
  let nextRafId = 1;
  let contextLost = false;
  let totalListeners = 0;
  const rafs = new Map();
  const roInstances = [];
  const glCounts = { buffersCreated: 0, buffersDeleted: 0, programsCreated: 0, programsDeleted: 0, draws: 0, loseCalls: 0 };

  const glUniformNames = [
    "uModel", "uViewProj", "uNormalScale", "uLight", "uCam", "uFlash", "uYRange",
    "uInk", "uInkPass", "uOutline", "uColor", "uRough", "uGrain", "uKind",
    "uCenter", "uSize", "uAlpha",
  ];
  const glMock = {
    VERTEX_SHADER: 0x8b31, FRAGMENT_SHADER: 0x8b30, COMPILE_STATUS: 0x8b81, LINK_STATUS: 0x8b82, ACTIVE_UNIFORMS: 0x8b86,
    ARRAY_BUFFER: 0x8892, ELEMENT_ARRAY_BUFFER: 0x8893, STATIC_DRAW: 0x88e4,
    UNSIGNED_INT: 0x1405, UNSIGNED_SHORT: 0x1403, FLOAT: 0x1406,
    COLOR_BUFFER_BIT: 0x4000, DEPTH_BUFFER_BIT: 0x0100,
    DEPTH_TEST: 0x0b71, CULL_FACE: 0x0b44, BLEND: 0x0be2, ONE: 1, ONE_MINUS_SRC_ALPHA: 0x0303,
    TRIANGLE_STRIP: 0x0005, TRIANGLES: 0x0004, LEQUAL: 0x0203, FRONT: 0x0404, BACK: 0x0405,
    isContextLost: () => contextLost,
    createShader: () => ({ kind: "shader" }),
    shaderSource() {},
    compileShader() {},
    deleteShader() {},
    getShaderParameter: (_s, p) => (p === 0x8b81 ? !contextLost : 0),
    getShaderInfoLog: () => "",
    createProgram: () => { const p = { kind: "program", deleted: false }; glCounts.programsCreated++; return p; },
    attachShader() {},
    bindAttribLocation() {},
    linkProgram() {},
    deleteProgram: (p) => { if (p && !p.deleted) { p.deleted = true; glCounts.programsDeleted++; } },
    getProgramParameter: (_p, p) => (p === 0x8b82 ? !contextLost : p === 0x8b86 ? glUniformNames.length : 0),
    getProgramInfoLog: () => "",
    getActiveUniform: (_p, i) => ({ name: glUniformNames[i] }),
    getUniformLocation: () => ({}),
    createBuffer: () => { const b = { kind: "buffer", deleted: false }; glCounts.buffersCreated++; return b; },
    bindBuffer() {},
    bufferData() {},
    deleteBuffer: (b) => { if (b && !b.deleted) { b.deleted = true; glCounts.buffersDeleted++; } },
    getExtension: (name) => (name === "WEBGL_lose_context" ? { loseContext() { contextLost = true; glCounts.loseCalls++; }, restoreContext() { contextLost = false; } } : null),
    viewport() {},
    clearColor() {},
    clear() {},
    disable() {},
    enable() {},
    blendFunc() {},
    useProgram() {},
    enableVertexAttribArray() {},
    disableVertexAttribArray() {},
    vertexAttribPointer() {},
    uniformMatrix4fv() {},
    uniform3f() {},
    uniform2f() {},
    uniform1f() {},
    uniform3fv() {},
    drawArrays() { glCounts.draws++; },
    drawElements() { glCounts.draws++; },
    depthFunc() {},
    cullFace() {},
  };

  function makeListenerHost(extra = {}) {
    const map = new Map();
    return {
      ...extra,
      addEventListener(type, fn, opts) {
        let list = map.get(type);
        if (!list) { list = []; map.set(type, list); }
        list.push({ fn, opts });
        totalListeners++;
      },
      removeEventListener(type, fn) {
        const list = map.get(type);
        if (!list) return;
        const idx = list.findIndex((e) => e.fn === fn);
        if (idx >= 0) { list.splice(idx, 1); totalListeners--; }
      },
      dispatch(type, init = {}) {
        const ev = {
          type,
          defaultPrevented: false,
          preventDefault() { this.defaultPrevented = true; },
          currentTarget: this,
          target: this,
          ...init,
        };
        for (const e of [...(map.get(type) || [])]) e.fn(ev);
        return ev;
      },
    };
  }

  const win = makeListenerHost({
    devicePixelRatio: 1,
    performance: { now: () => nowMs },
    matchMedia: (q) => ({ matches: q.includes("prefers-reduced-motion") ? reducedMotion : false }),
    requestAnimationFrame: (cb) => { const id = nextRafId++; rafs.set(id, cb); return id; },
    cancelAnimationFrame: (id) => { rafs.delete(id); },
    ResizeObserver: class {
      constructor(fn) { this.fn = fn; this.disconnected = false; roInstances.push(this); }
      observe() {}
      disconnect() { this.disconnected = true; }
    },
  });

  let doc;
  function makeElement(tagName) {
    const tokens = new Set();
    const attrs = new Map();
    const ctx2d = {
      drawCalls: 0,
      setTransform() {},
      clearRect() {},
      save() {},
      restore() {},
      translate() {},
      scale() {},
      createRadialGradient: () => ({ addColorStop() {} }),
      beginPath() {},
      arc() {},
      fill() { this.drawCalls++; },
      moveTo() {},
      lineTo() {},
      closePath() {},
      stroke() {},
      fillStyle: "",
      strokeStyle: "",
      lineWidth: 1,
      lineJoin: "",
    };
    const el = makeListenerHost({
      tagName: tagName.toUpperCase(),
      get ownerDocument() { return doc; },
      children: [],
      parentNode: null,
      dataset: {},
      style: {},
      hidden: false,
      tabIndex: undefined,
      type: "",
      textContent: "",
      width: 0,
      height: 0,
      get className() { return [...tokens].join(" "); },
      set className(v) {
        tokens.clear();
        for (const c of String(v).split(/\s+/).filter(Boolean)) tokens.add(c);
      },
      classList: {
        contains: (c) => tokens.has(c),
        add: (...cs) => cs.forEach((c) => tokens.add(c)),
        remove: (...cs) => cs.forEach((c) => tokens.delete(c)),
        toggle: (c, force) => {
          const on = force === undefined ? !tokens.has(c) : !!force;
          if (on) tokens.add(c); else tokens.delete(c);
          return on;
        },
      },
      setAttribute(k, v) {
        attrs.set(k, String(v));
        if (k === "tabindex") this.tabIndex = Number(v);
      },
      getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
      removeAttribute(k) {
        attrs.delete(k);
        if (k === "tabindex") this.tabIndex = undefined;
      },
      appendChild(child) {
        if (child.parentNode) child.remove();
        child.parentNode = this;
        this.children.push(child);
        return child;
      },
      append(...nodes) {
        for (const n of nodes) this.appendChild(typeof n === "string" ? doc.createTextNode(n) : n);
      },
      remove() {
        if (!this.parentNode) return;
        this.parentNode.children = this.parentNode.children.filter((c) => c !== this);
        this.parentNode = null;
      },
      focus() { doc.activeElement = this; },
      click() { this.dispatch("click"); },
      getBoundingClientRect: () => ({ width: 320, height: 320, left: 0, top: 0, right: 320, bottom: 320 }),
      ...(tagName === "canvas" ? {
        getContext: (type) => {
          if (type === "2d") return ctx2d;
          if (/webgl/.test(type)) return webgl ? glMock : null;
          return null;
        },
        toDataURL: () => "data:image/png;base64,MOCK",
        _ctx2d: ctx2d,
      } : {}),
    });
    return el;
  }

  doc = makeListenerHost({
    defaultView: win,
    activeElement: null,
    documentElement: null,
    head: null,
    createElement: (tag) => makeElement(tag),
    createTextNode: (text) => ({ nodeType: 3, textContent: String(text), parentNode: null, remove() {} }),
  });
  doc.documentElement = makeElement("html");
  doc.head = makeElement("head");

  const container = makeElement("div");
  const findAll = (node, pred, out = []) => {
    for (const c of node.children || []) {
      if (pred(c)) out.push(c);
      findAll(c, pred, out);
    }
    return out;
  };

  return {
    doc,
    win,
    container,
    glCounts,
    findButtons: (root) => findAll(root, (n) => n.tagName === "BUTTON"),
    findCanvases: (root) => findAll(root, (n) => n.tagName === "CANVAS"),
    setContextLost: (v) => { contextLost = v; },
    step(ms = 16) {
      nowMs += ms;
      const batch = [...rafs.entries()];
      rafs.clear();
      for (const [, cb] of batch) cb(nowMs);
    },
    pendingRaf: () => rafs.size,
    activeListeners: () => totalListeners,
    roDisconnected: () => roInstances.length > 0 && roInstances.every((r) => r.disconnected),
  };
}

test("comfort object { on: false } does NOT enable comfort while { on: true } does", () => {
  const env = createMockEnv();
  const offObj = { on: false };
  const vOff = createObjectViewer(env.container, { label: "鼓", comfort: offObj }).setMesh(drumGeometry({ cracks: 2, pegs: 1 }));
  assert.equal(vOff.element.classList.contains("v3d-comfort"), false, "{on:false} must not add v3d-comfort");
  assert.equal(vOff.strike(), true, "{on:false} allows strike()");
  assert.equal(vOff.animating, true);
  assert.ok(env.pendingRaf() > 0);
  env.step(500);
  assert.equal(vOff.animating, false);

  // Button click eases when {on:false}
  const [leftBtn] = env.findButtons(vOff.element);
  leftBtn.click();
  assert.equal(vOff.animating, true);
  env.step(16);
  assert.equal(vOff.animating, true, "{on:false} button rotation stays eased across frames");
  env.step(200);
  assert.equal(vOff.animating, false);
  vOff.dispose();

  const onObj = { on: true };
  const vOn = createObjectViewer(env.container, { label: "鼓", comfort: onObj }).setMesh(drumGeometry());
  env.step(16); // flush initial static render frame
  assert.equal(vOn.animating, false);
  assert.equal(env.pendingRaf(), 0);
  assert.equal(vOn.element.classList.contains("v3d-comfort"), true, "{on:true} must add v3d-comfort");
  assert.equal(vOn.strike(), false, "{on:true} makes strike() a no-op");
  assert.equal(vOn.animating, false);
  assert.equal(env.pendingRaf(), 0);
  const [leftBtnOn] = env.findButtons(vOn.element);
  leftBtnOn.click();
  env.step(16); // flush single static frame; no multi-frame ease under comfort
  assert.equal(vOn.animating, false, "{on:true} button rotation is instant without easing");
  assert.equal(env.pendingRaf(), 0);
  vOn.dispose();
});

test("comfort object changes after creation are read live and stop in-flight motion", () => {
  const env = createMockEnv();
  const subs = new Set();
  const comfort = {
    _on: false,
    get on() { return this._on; },
    set on(v) { this._on = !!v; for (const fn of subs) fn(this); },
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
  };
  const v = createObjectViewer(env.container, { label: "罐", comfort }).setMesh(potGeometry({ shape: "pot" }));
  assert.equal(v.element.classList.contains("v3d-comfort"), false);
  assert.equal(v.strike(), true);
  assert.equal(v.animating, true);

  comfort.on = true;
  assert.equal(v.element.classList.contains("v3d-comfort"), true, "live subscribe updates v3d-comfort");
  assert.equal(v.strike(), false, "live comfort=true blocks strike()");
  env.step(16);
  assert.equal(v.animating, false, "enabling comfort stops in-flight strike animation");

  comfort.on = false;
  assert.equal(v.element.classList.contains("v3d-comfort"), false);
  assert.equal(v.strike(), true, "disabling comfort allows strike() again");

  // Also works with a plain { on: false } object mutated without subscribe
  v.dispose();
  assert.equal(subs.size, 0, "dispose unsubscribes from comfort");

  const plain = { on: false };
  const v2 = createObjectViewer(env.container, { label: "罐", comfort: plain }).setMesh(potGeometry({ shape: "cup" }));
  assert.equal(v2.element.classList.contains("v3d-comfort"), false);
  plain.on = true;
  assert.equal(v2.strike(), false);
  assert.equal(v2.element.classList.contains("v3d-comfort"), true, "plain object mutation syncs v3d-comfort");
  v2.dispose();
});

test("html.comfort and reducedMotion keep existing behaviour and button CSS meets >=48px / 56px", () => {
  const env = createMockEnv({ reducedMotion: false });
  const v = createObjectViewer(env.container, { label: "鼓", comfort: { on: false } }).setMesh(drumGeometry());
  const styleEl = env.doc.head.children.find((el) => el.getAttribute("data-v3d") !== null);
  assert.ok(styleEl, "shared stylesheet injected");
  assert.match(styleEl.textContent, /\.v3d-controls button\{[^}]*min-width:48px;min-height:48px/);
  assert.doesNotMatch(styleEl.textContent, /min-width:44px|min-height:44px/);
  assert.match(styleEl.textContent, /html\.comfort \.v3d-controls button,\.v3d\.v3d-comfort \.v3d-controls button\{[^}]*min-width:56px;min-height:56px/);
  assert.match(styleEl.textContent, /v3d-controls button:active\{transform:none\}/);

  env.doc.documentElement.classList.add("comfort");
  assert.equal(v.strike(), false, "html.comfort blocks strike()");
  assert.equal(v.element.classList.contains("v3d-comfort"), false, "html.comfort does not require v3d-comfort");
  env.doc.documentElement.classList.remove("comfort");
  assert.equal(v.strike(), true);
  v.dispose();

  const rmEnv = createMockEnv({ reducedMotion: true });
  const vRm = createObjectViewer(rmEnv.container, { label: "鼓", comfort: { on: false } }).setMesh(drumGeometry());
  assert.equal(vRm.element.classList.contains("v3d-comfort"), false, "reducedMotion alone does not enlarge buttons");
  assert.equal(vRm.strike(), false, "reducedMotion blocks strike()");
  vRm.dispose();
});

test("WebGL unavailable and context loss -> 2D fallback keeps state and restores", () => {
  // 1. WebGL unavailable -> 2D fallback
  const noGl = createMockEnv({ webgl: false });
  const v2d = createObjectViewer(noGl.container, { label: "鼓", comfort: { on: false } })
    .setMesh(drumGeometry({ cracks: 2, pegs: 1 }))
    .setRotation(0.9, 0.3);
  assert.equal(v2d.isFallback, true);
  assert.equal(v2d.contextType, null);
  assert.equal(v2d.canvas.hidden, false);
  assert.equal(v2d.canvas.tabIndex, 0);
  v2d.render();
  assert.ok(v2d.canvas._ctx2d.drawCalls > 0, "2D fallback draws mesh");
  assert.deepEqual(v2d.getRotation(), { yaw: 0.9, pitch: 0.3 });
  v2d.dispose();

  // 2. WebGL context lost -> 2D fallback preserves rotation/mesh -> restored -> WebGL
  const glEnv = createMockEnv({ webgl: true });
  const v = createObjectViewer(glEnv.container, { label: "鼓", comfort: { on: false } })
    .setMesh(drumGeometry({ cracks: 3, pegs: 1 }))
    .setMaterial("peg", { color: "#e0b070" })
    .setVisible("rim", false)
    .setRotation(1.25, 0.55);
  assert.equal(v.isFallback, false);
  assert.equal(v.contextType, "webgl2");
  const [glCanvas, flatCanvas] = glEnv.findCanvases(v.element);
  glCanvas.focus();

  glEnv.setContextLost(true);
  const lostEv = glCanvas.dispatch("webglcontextlost");
  assert.equal(lostEv.defaultPrevented, true);
  assert.equal(v.isFallback, true);
  assert.equal(v.contextType, null);
  assert.equal(glEnv.doc.activeElement, flatCanvas, "focus moves to 2D fallback canvas");
  assert.deepEqual(v.getRotation(), { yaw: 1.25, pitch: 0.55 });
  v.render();
  assert.ok(flatCanvas._ctx2d.drawCalls > 0);

  const drawsBeforeRestore = glEnv.glCounts.draws;
  glEnv.setContextLost(false);
  glCanvas.dispatch("webglcontextrestored");
  assert.equal(v.isFallback, false);
  assert.equal(v.contextType, "webgl2");
  assert.equal(glEnv.doc.activeElement, glCanvas, "focus returns to GL canvas");
  assert.deepEqual(v.getRotation(), { yaw: 1.25, pitch: 0.55 });
  v.render();
  assert.ok(glEnv.glCounts.draws > drawsBeforeRestore);
  v.dispose();
  assert.equal(glEnv.glCounts.loseCalls, 1);
  assert.equal(glEnv.activeListeners(), 0);
});

test("dispose() releases listeners, rAF, ResizeObserver, GL resources and stylesheet", () => {
  const env = createMockEnv({ webgl: true });
  const v = createObjectViewer(env.container, { label: "鼓", comfort: { on: false } }).setMesh(drumGeometry({ cracks: 2, pegs: 1 }));
  assert.ok(env.activeListeners() > 0);
  assert.ok(env.pendingRaf() > 0);
  assert.ok(env.glCounts.buffersCreated > 0);
  assert.equal(env.glCounts.programsCreated, 2);
  assert.equal(env.doc.head.children.length, 1);

  v.dispose();
  v.dispose(); // idempotent
  assert.equal(env.activeListeners(), 0, "all listeners removed");
  assert.equal(env.pendingRaf(), 0, "pending rAF cancelled");
  assert.equal(env.roDisconnected(), true, "ResizeObserver disconnected");
  assert.equal(env.glCounts.buffersDeleted, env.glCounts.buffersCreated, "all GL buffers deleted");
  assert.equal(env.glCounts.programsDeleted, env.glCounts.programsCreated, "all GL programs deleted");
  assert.equal(env.glCounts.loseCalls, 1, "WEBGL_lose_context called");
  assert.equal(env.container.children.length, 0, "root DOM removed");
  assert.equal(env.doc.head.children.length, 0, "shared stylesheet released");
  assert.equal(v.strike(), false);
  v.setMesh(potGeometry()).rotateBy(0.1, 0).render();
  assert.equal(env.pendingRaf(), 0, "calls after dispose schedule no rAF");
});
