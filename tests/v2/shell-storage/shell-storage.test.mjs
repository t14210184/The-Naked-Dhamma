// Page-level localStorage guard for the shared inline shell snippet (rows R-19, R-34, R-38).
// Every s/*.html page carries the same pre-paint script in <head> (see s/raft.html line 12):
//   try{var d=document.documentElement,l=localStorage,t=l.getItem("nd-theme");if(t==="light"||t==="dark")d.setAttribute("data-theme",t);if(l.getItem("nd-comfort")==="1")d.classList.add("comfort")}catch(e){}
// Statically prove, per page, that this snippet:
//   - touches localStorage only through the fixed preference keys "nd-theme" and "nd-comfort"
//     (literal keys only: no computed/concatenated keys, no bracket-property storage,
//     no key()/clear() enumeration);
//   - stores nothing else: any setItem must store a literal preference value
//     ("light"/"dark" for theme, "0"/"1" for comfort), and no sessionStorage, cookie,
//     IndexedDB or CacheStorage is used;
//   - makes no network call of any kind (fetch, XMLHttpRequest, sendBeacon, WebSocket,
//     EventSource, Workers, image pings, dynamic import, navigation-based exfiltration).
// Adding another key or a network call to any page's shell snippet fails this file.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SHELL_DIR = resolve(ROOT, "s");
// Exact key strings used by the shared shell snippet (s/raft.html line 12) and by
// runtime/core/comfort.mjs KEYS. Fixed on purpose: a page renaming or adding a key fails here.
const ALLOWED_KEYS = new Set(["nd-theme", "nd-comfort"]);
const ALLOWED_VALUES = {
  "nd-theme": new Set(["light", "dark"]),
  "nd-comfort": new Set(["0", "1"]),
};
const STORAGE_METHODS = ["getItem", "setItem", "removeItem", "key", "clear"];

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function skipWs(src, pos) {
  let i = pos;
  while (i < src.length && /\s/.test(src[i])) i++;
  return i;
}

// Parse a plain string literal at/after pos. Returns { literal:false } for anything
// computed (identifiers, calls, concatenations like "nd-"+"theme", template interpolation).
function parseLiteralAt(src, pos) {
  const start = skipWs(src, pos);
  const quote = src[start];
  if (quote !== '"' && quote !== "'" && quote !== "`") return { literal: false, end: start };
  let value = "";
  for (let i = start + 1; i < src.length; i++) {
    const ch = src[i];
    if (ch === "\\") {
      const next = src[i + 1];
      if (next === undefined) break;
      value += next;
      i++;
      continue;
    }
    if (quote === "`" && ch === "$" && src[i + 1] === "{") return { literal: false, end: start };
    if (ch === quote) {
      const after = skipWs(src, i + 1);
      if (src[after] === "+") return { literal: false, end: start };
      return { literal: true, value, end: i + 1 };
    }
    if (quote !== "`" && (ch === "\n" || ch === "\r")) return { literal: false, end: start };
    value += ch;
  }
  return { literal: false, end: start };
}

function stringLiteralValues(src) {
  const out = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '"' || ch === "'" || ch === "`") {
      let value = "";
      let j = i + 1;
      while (j < src.length) {
        const cj = src[j];
        if (cj === "\\") { value += src[j + 1] ?? ""; j += 2; continue; }
        if (cj === ch) break;
        value += cj;
        j++;
      }
      out.push(value);
      i = j + 1;
      continue;
    }
    i++;
  }
  return out;
}

// Identifiers bound directly to the storage object, e.g. `l = localStorage` or
// `var s = window.localStorage`. Member/call results (`t = l.getItem(...)`) are excluded
// so ordinary variables are not mistaken for storage aliases.
function storageAliases(src) {
  const aliases = new Set(["localStorage"]);
  const assignRe = /\b([A-Za-z_$][\w$]*)\s*=(?!=)\s*(?:(?:window|globalThis)\s*\.\s*)?([A-Za-z_$][\w$]*)(?![\w$.[(])/g;
  for (let round = 0; round < 3; round++) {
    for (const m of src.matchAll(assignRe)) {
      if (aliases.has(m[2])) aliases.add(m[1]);
    }
  }
  return aliases;
}

function analyzeShellScript(src) {
  const problems = [];
  const keys = new Set();
  const reads = new Set();
  const add = (category, msg) => {
    const p = `${category}: ${msg}`;
    if (!problems.includes(p)) problems.push(p);
  };

  const checkCall = (method, argPos) => {
    if (method === "key" || method === "clear") {
      add("storage", `${method}() enumerates or clears every key; only ${[...ALLOWED_KEYS].join(", ")} may be touched`);
      return;
    }
    const arg = parseLiteralAt(src, argPos);
    if (!arg.literal) {
      add("storage", `${method}() uses a non-literal key (computed or concatenated keys are not allowed)`);
      return;
    }
    keys.add(arg.value);
    if (method === "getItem") reads.add(arg.value);
    if (!ALLOWED_KEYS.has(arg.value)) {
      add("storage", `${method}() touches non-whitelisted key ${JSON.stringify(arg.value)}`);
      return;
    }
    if (method === "setItem") {
      const comma = skipWs(src, arg.end);
      if (src[comma] !== ",") {
        add("storage", `setItem(${JSON.stringify(arg.value)}) has no value argument`);
        return;
      }
      const val = parseLiteralAt(src, comma + 1);
      if (!val.literal) {
        add("storage", `setItem(${JSON.stringify(arg.value)}) stores a non-literal value; the shell snippet may only store literal preference values`);
        return;
      }
      if (!ALLOWED_VALUES[arg.value].has(val.value)) {
        add("storage", `setItem(${JSON.stringify(arg.value)}) stores unexpected value ${JSON.stringify(val.value)}`);
      }
    }
  };

  // Storage method calls on any receiver, dot form (l.getItem(...), localStorage.setItem(...))
  // and bracket form (l["getItem"](...)). Any receiver is checked: in this tiny snippet
  // getItem/setItem/removeItem/key/clear only ever belong to the storage object.
  const dotRe = /\.\s*(getItem|setItem|removeItem|key|clear)\s*\(/g;
  for (const m of src.matchAll(dotRe)) checkCall(m[1], m.index + m[0].length);
  const bracketMethodRe = /\[\s*(["'`])(getItem|setItem|removeItem|key|clear)\1\s*\]\s*\(/g;
  for (const m of src.matchAll(bracketMethodRe)) checkCall(m[2], m.index + m[0].length);

  // Direct bracket-property storage on a storage alias: l["nd-theme"] reads/writes a key
  // without a method call, so it must be one literal whitelisted key.
  const aliases = storageAliases(src);
  const aliasAlt = [...aliases].map(escapeRegExp).join("|");
  if (aliasAlt) {
    const bracketRe = new RegExp(`\\b(?:${aliasAlt})\\s*\\[`, "g");
    for (const m of src.matchAll(bracketRe)) {
      const lit = parseLiteralAt(src, m.index + m[0].length);
      if (!lit.literal) {
        add("storage", "direct bracket access to localStorage with a non-literal key");
        continue;
      }
      const after = skipWs(src, lit.end);
      if (src[after] === "]") {
        const afterBracket = skipWs(src, after + 1);
        if (src[afterBracket] === "(" && STORAGE_METHODS.includes(lit.value)) continue; // method call, handled above
        keys.add(lit.value);
        if (!ALLOWED_KEYS.has(lit.value)) {
          add("storage", `direct bracket access touches non-whitelisted key ${JSON.stringify(lit.value)}`);
        }
        continue;
      }
      add("storage", "direct bracket access to localStorage must be a single literal whitelisted key");
    }
    // Dot properties on the storage object other than the three key methods
    // (e.g. l.length, l.clear) are not part of the whitelisted snippet.
    const dotPropRe = new RegExp(`\\b(?:${aliasAlt})\\s*\\.\\s*([A-Za-z_$][\\w$]*)`, "g");
    for (const m of src.matchAll(dotPropRe)) {
      if (!["getItem", "setItem", "removeItem"].includes(m[1])) {
        add("storage", `localStorage property .${m[1]} is not allowed in the shell snippet (only getItem/setItem/removeItem on nd-theme/nd-comfort)`);
      }
    }
  }

  // No other storage mechanism may be used to park data.
  const otherStorage = [
    ["sessionStorage", /\bsessionStorage\b/],
    ["cookies (document.cookie / \"cookie\")", /\bcookie\b/],
    ["IndexedDB", /\bindexedDB\b/],
    ["CacheStorage (caches)", /\b(?:CacheStorage|caches)\b/],
    ["openDatabase", /\bopenDatabase\b/],
  ];
  for (const [label, re] of otherStorage) {
    if (re.test(src)) add("storage", `uses ${label}, which is not the whitelisted localStorage preference store`);
  }

  // No network egress of any kind. Word-boundary scans also catch bracket-string forms
  // such as window["fetch"](...) or navigator["sendBeacon"](...).
  const networkPatterns = [
    ["fetch", /\bfetch\b/],
    ["XMLHttpRequest", /\bXMLHttpRequest\b/],
    ["ActiveXObject", /\bActiveXObject\b/],
    ["sendBeacon", /\bsendBeacon\b/],
    ["WebSocket", /\bWebSocket\b/],
    ["EventSource", /\bEventSource\b/],
    ["Worker", /\b(?:SharedWorker|Worker)\b/],
    ["image ping (new Image / Image())", /\b(?:new\s+Image|Image\s*\()/],
    ["image ping via createElement(\"img\")", /createElement\s*\(\s*(["'`])img\1\s*\)/],
    ["URL load via .src assignment", /\.src\s*=(?!=)/],
    ["navigation via .href assignment", /\.href\s*=(?!=)/],
    ["navigation (location assignment/assign/replace or window.open)", /\blocation\s*(?:=(?!=)|\.\s*(?:assign|replace)\s*\()|\bwindow\s*\.\s*open\s*\(/],
    ["dynamic import", /\bimport\s*\(/],
    ["importScripts", /\bimportScripts\b/],
    ["document.write", /\bdocument\s*\.\s*write\s*\(/],
    ["eval", /\beval\b/],
    ["Function constructor", /\bFunction\s*\(|\bnew\s+Function\b/],
  ];
  for (const [label, re] of networkPatterns) {
    if (re.test(src)) add("network", `uses ${label} in the shell snippet`);
  }
  for (const value of stringLiteralValues(src)) {
    if (/^\s*(?:https?:)?\/\//.test(value)) add("network", `contains URL literal ${JSON.stringify(value)}`);
  }

  return { keys, reads, problems };
}

// Inline executable scripts only: external scripts (src=...) and data blocks
// (type="application/json") are not the shell snippet.
function inlineShellScripts(html) {
  const blocks = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  const bodies = [];
  for (const [, attrs, body] of blocks) {
    if (/\bsrc\s*=/.test(attrs)) continue;
    if (/type\s*=\s*["']application\/json["']/i.test(attrs)) continue;
    if (body.trim()) bodies.push(body);
  }
  return bodies;
}

function loadPages() {
  const names = readdirSync(SHELL_DIR).filter((n) => n.endsWith(".html")).sort();
  return names.map((name) => {
    const html = readFileSync(resolve(SHELL_DIR, name), "utf8");
    return { name, html, scripts: inlineShellScripts(html) };
  });
}

const PAGES = loadPages();

test("s/ has html pages (raft.html among them) and each has exactly one inline shell script", () => {
  assert.ok(PAGES.length > 0, "found at least one s/*.html page");
  assert.ok(PAGES.some((p) => p.name === "raft.html"), "s/raft.html present");
  for (const p of PAGES) {
    assert.equal(p.scripts.length, 1, `${p.name}: exactly one inline executable shell script`);
  }
});

test("every page shell snippet reads exactly nd-theme and nd-comfort from localStorage and touches no other key", () => {
  for (const p of PAGES) {
    assert.equal(p.scripts.length, 1, `${p.name}: exactly one inline executable shell script`);
    const { keys, reads, problems } = analyzeShellScript(p.scripts[0]);
    const storageProblems = problems.filter((x) => x.startsWith("storage:"));
    assert.deepEqual(storageProblems, [], `${p.name}: ${storageProblems.join("; ")}`);
    assert.deepEqual([...keys].sort(), [...ALLOWED_KEYS].sort(), `${p.name}: keys touched are exactly nd-comfort and nd-theme`);
    assert.deepEqual([...reads].sort(), [...ALLOWED_KEYS].sort(), `${p.name}: shell snippet reads both preferences before paint`);
  }
});

test("every page shell snippet is network-free (no fetch, XMLHttpRequest, sendBeacon, WebSocket, image ping, ...)", () => {
  for (const p of PAGES) {
    assert.equal(p.scripts.length, 1, `${p.name}: exactly one inline executable shell script`);
    const { problems } = analyzeShellScript(p.scripts[0]);
    const networkProblems = problems.filter((x) => x.startsWith("network:"));
    assert.deepEqual(networkProblems, [], `${p.name}: ${networkProblems.join("; ")}`);
  }
});

test("positive control: a whitelisted read-only (or literal-value write) snippet passes analysis", () => {
  const readOnly = analyzeShellScript(
    `try{var l=localStorage,t=l.getItem("nd-theme");if(t==="light"||t==="dark"){}if(l.getItem("nd-comfort")==="1"){}}catch(e){}`,
  );
  assert.deepEqual(readOnly.problems, []);
  assert.deepEqual([...readOnly.keys].sort(), [...ALLOWED_KEYS].sort());
  assert.deepEqual([...readOnly.reads].sort(), [...ALLOWED_KEYS].sort());

  const write = analyzeShellScript(`var l=localStorage;l.setItem("nd-theme","dark");l.setItem("nd-comfort","0")`);
  assert.deepEqual(write.problems, []);
});

test("negative controls: adding another key or a network call to the shell snippet is caught", () => {
  const cases = [
    // Storage: another key, via alias, literal, bracket property, or side store.
    [`var l=localStorage;l.getItem("nd-seen")`, "storage:"],
    [`localStorage.setItem("nd-track","1")`, "storage:"],
    [`localStorage.setItem("nd-theme", location.href)`, "storage:"],
    [`window.localStorage["nd-other"]="dark"`, "storage:"],
    [`var s=localStorage;s.removeItem("nd-other")`, "storage:"],
    [`localStorage.getItem(someKey)`, "storage:"],
    [`localStorage.getItem("nd-"+"theme")`, "storage:"],
    [`localStorage.clear()`, "storage:"],
    [`sessionStorage.setItem("nd-theme","dark")`, "storage:"],
    [`document.cookie="nd-theme=dark"`, "storage:"],
    // Network: every egress channel named in the row, plus image pings.
    [`fetch("https://example.invalid/ping")`, "network:"],
    [`navigator.sendBeacon("https://example.invalid/ping","x")`, "network:"],
    [`const x=new XMLHttpRequest();x.open("GET","https://example.invalid")`, "network:"],
    [`const s=new WebSocket("wss://example.invalid")`, "network:"],
    [`const i=new Image();i.src="https://example.invalid/pixel.gif"`, "network:"],
    [`document.createElement("img").src="https://example.invalid/x"`, "network:"],
  ];
  for (const [src, prefix] of cases) {
    const { problems } = analyzeShellScript(src);
    assert.ok(
      problems.some((x) => x.startsWith(prefix)),
      `expected a ${prefix} problem for ${src}, got: ${problems.join("; ") || "(none)"}`,
    );
  }
});
