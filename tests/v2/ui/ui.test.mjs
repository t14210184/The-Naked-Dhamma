import test from "node:test";
import assert from "node:assert/strict";
import { createSourceDrawer } from "../../../runtime/ui/sourceDrawer.mjs";
import { createAnnouncer } from "../../../runtime/ui/announce.mjs";
import { holdFallback } from "../../../runtime/ui/fallback.mjs";
import { createScope } from "../../../runtime/core/lifecycle.mjs";
import { createFakeDocument } from "./fake-dom.mjs";

// #sources fixture: an h2 and two source rows (E1, E2), with nested ids at
// several depths so a broken clone-strip (ids / h2 removal) is observable.
function buildSources(doc) {
  const sources = doc.createElement("section");
  sources.id = "sources";

  const h2 = doc.createElement("h2");
  h2.id = "sources-title";
  h2.textContent = "原始出處";

  const e1 = doc.createElement("p");
  e1.setAttribute("data-source-id", "E1");
  const nestedE1 = doc.createElement("span");
  nestedE1.id = "nested-e1";
  nestedE1.textContent = "甲";
  e1.appendChild(nestedE1);

  const e2 = doc.createElement("div");
  e2.setAttribute("data-source-id", "E2");
  const nestedE2 = doc.createElement("span");
  nestedE2.id = "nested-e2";
  nestedE2.textContent = "乙";
  const nestedE2Deep = doc.createElement("span");
  nestedE2Deep.id = "nested-e2-deep";
  nestedE2Deep.textContent = "丙";
  nestedE2.appendChild(nestedE2Deep);
  e2.appendChild(nestedE2);

  sources.append(h2, e1, e2);
  doc.body.appendChild(sources);
  return { sources, h2, e1, e2 };
}

function drawerBody(drawer) {
  const bodies = drawer.dialog.querySelectorAll(".nd-drawer-body");
  assert.equal(bodies.length, 1);
  return bodies[0];
}

function closeButtonOf(drawer) {
  const buttons = drawer.dialog.querySelectorAll("[data-close-sources]");
  assert.equal(buttons.length, 1);
  return buttons[0];
}

function assertSameNodes(actual, expected) {
  assert.equal(actual.length, expected.length);
  expected.forEach((node, i) => assert.equal(actual[i], node, `childNodes[${i}] identity`));
}

test("sourceDrawer open(): clones #sources stripped of ids and h2, dispatches only SOURCE_VIEW E1/E2, expands, focuses close", () => {
  const doc = createFakeDocument();
  const { sources, h2 } = buildSources(doc);
  const scope = createScope();
  const events = [];
  const drawer = createSourceDrawer({ scope, dispatch: (e) => events.push(e), doc });
  const closeBtn = closeButtonOf(drawer);
  assert.equal(drawer.dialog.open, false);

  drawer.button.click(); // exercises bindAction -> open()

  assert.deepEqual(events, [
    { type: "SOURCE_VIEW", id: "E1" },
    { type: "SOURCE_VIEW", id: "E2" },
  ]);
  assert.equal(drawer.dialog.open, true);
  assert.equal(drawer.button.getAttribute("aria-expanded"), "true");
  assert.equal(doc.activeElement, closeBtn);

  const body = drawerBody(drawer);
  assert.equal(body.childNodes.length, 1);
  const copy = body.childNodes[0];
  assert.equal(copy.hasAttribute("id"), false);
  assert.equal(copy.id, "");
  assert.equal(copy.querySelectorAll("[id]").length, 0, "cloned copy must carry no id attributes");
  assert.equal(copy.querySelectorAll("h2").length, 0, "cloned copy must carry no h2");
  assert.equal(copy.childNodes.length, 2, "h2 removed, the two source rows remain");
  assert.deepEqual(
    copy.querySelectorAll("[data-source-id]").map((n) => n.getAttribute("data-source-id")),
    ["E1", "E2"],
  );
  assert.ok(copy.textContent.includes("甲"), "cloned source text is present");

  // Original #sources is untouched.
  assert.equal(doc.getElementById("sources"), sources);
  assert.equal(sources.getAttribute("id"), "sources");
  assert.equal(sources.childNodes.length, 3);
  assert.equal(sources.childNodes[0], h2);
  assert.equal(sources.querySelectorAll("h2").length, 1);
  assert.equal(sources.querySelectorAll("h2")[0], h2);
  assert.equal(h2.id, "sources-title");
  assert.equal(sources.querySelectorAll("[id]").length, 4, "h2 + three nested ids");
  assert.deepEqual(
    sources.querySelectorAll("[data-source-id]").map((n) => n.getAttribute("data-source-id")),
    ["E1", "E2"],
  );

  scope.dispose();
});

test("sourceDrawer close(): collapses, returns focus to the open button, and open() twice does not duplicate the clone", () => {
  const doc = createFakeDocument();
  buildSources(doc);
  const scope = createScope();
  const events = [];
  const drawer = createSourceDrawer({ scope, dispatch: (e) => events.push(e), doc });
  const closeBtn = closeButtonOf(drawer);

  drawer.open();
  assert.equal(drawer.button.getAttribute("aria-expanded"), "true");
  assert.equal(doc.activeElement, closeBtn);

  drawer.close();
  assert.equal(drawer.button.getAttribute("aria-expanded"), "false");
  assert.equal(drawer.dialog.open, false);
  assert.equal(doc.activeElement, drawer.button, "focus returns to the open button");

  events.length = 0;
  drawer.open();
  drawer.open();
  const body = drawerBody(drawer);
  assert.equal(body.childNodes.length, 1, "exactly one cloned copy after opening twice");
  assert.equal(body.childNodes[0].querySelectorAll("[data-source-id]").length, 2);
  assert.deepEqual(events, [
    { type: "SOURCE_VIEW", id: "E1" },
    { type: "SOURCE_VIEW", id: "E2" },
    { type: "SOURCE_VIEW", id: "E1" },
    { type: "SOURCE_VIEW", id: "E2" },
  ]);
  assert.equal(doc.activeElement, closeBtn);

  drawer.close();
  scope.dispose();
});

test("sourceDrawer without #sources: open() shows the fallback paragraph and dispatches nothing", () => {
  const doc = createFakeDocument();
  assert.equal(doc.getElementById("sources"), null);
  const scope = createScope();
  const events = [];
  const drawer = createSourceDrawer({ scope, dispatch: (e) => events.push(e), doc });

  drawer.open();

  assert.deepEqual(events, []);
  const body = drawerBody(drawer);
  assert.equal(body.childNodes.length, 1);
  assert.equal(body.childNodes[0].tagName, "P");
  assert.equal(body.childNodes[0].textContent, "原典出處列在本頁下方。");
  assert.equal(drawer.dialog.open, true);
  assert.equal(drawer.button.getAttribute("aria-expanded"), "true");

  drawer.close();
  scope.dispose();
});

test("sourceDrawer fallback dialog (no showModal/close): open uses the open attribute, close removes it", () => {
  const doc = createFakeDocument({ dialogMode: "fallback" });
  buildSources(doc);
  const scope = createScope();
  const events = [];
  const drawer = createSourceDrawer({ scope, dispatch: (e) => events.push(e), doc });

  assert.equal(typeof drawer.dialog.showModal, "undefined");
  assert.equal(typeof drawer.dialog.close, "undefined");
  assert.equal(drawer.dialog.hasAttribute("open"), false);

  drawer.open();
  assert.equal(drawer.dialog.hasAttribute("open"), true);
  assert.equal(drawer.dialog.getAttribute("open"), "");
  assert.equal(drawer.dialog.open, true);
  assert.deepEqual(events, [
    { type: "SOURCE_VIEW", id: "E1" },
    { type: "SOURCE_VIEW", id: "E2" },
  ]);

  drawer.close();
  assert.equal(drawer.dialog.hasAttribute("open"), false);
  assert.equal(drawer.dialog.getAttribute("open"), null);
  assert.equal(drawer.dialog.open, false);
  assert.equal(drawer.button.getAttribute("aria-expanded"), "false");

  scope.dispose();
});

test("sourceDrawer dispose(): dialog removed from body and open-button listeners are gone", () => {
  const doc = createFakeDocument();
  buildSources(doc);
  const scope = createScope();
  const events = [];
  const drawer = createSourceDrawer({ scope, dispatch: (e) => events.push(e), doc });

  drawer.open();
  assert.equal(events.length, 2);
  assert.equal(doc.body.childNodes.includes(drawer.dialog), true);

  scope.dispose();

  assert.equal(doc.body.childNodes.includes(drawer.dialog), false);
  assert.equal(drawer.dialog.parentNode, null);
  assert.equal(doc.getElementById("nd-source-dialog"), null);
  assert.equal(drawer.dialog.open, false);

  events.length = 0;
  drawer.button.click();
  assert.deepEqual(events, [], "clicking the open button after dispose dispatches nothing");
  assert.equal(drawer.dialog.open, false, "clicking after dispose does not reopen");
  assert.equal(drawer.dialog.hasAttribute("open"), false);
  assert.equal(drawer.button.getAttribute("aria-expanded"), "false");

  // The dialog click listener is gone too: a backdrop click must not run shut()
  // (which would move focus back to the open button).
  doc.body.focus();
  drawer.dialog.click();
  assert.equal(doc.activeElement, doc.body);
});

test("sourceDrawer: a native dialog close event (without shut()) still collapses aria-expanded", () => {
  const doc = createFakeDocument();
  buildSources(doc);
  const scope = createScope();
  const drawer = createSourceDrawer({ scope, dispatch: () => {}, doc });

  drawer.open();
  assert.equal(drawer.button.getAttribute("aria-expanded"), "true");

  drawer.dialog.close(); // e.g. Esc: dialog closes itself and fires "close"

  assert.equal(drawer.dialog.open, false);
  assert.equal(drawer.button.getAttribute("aria-expanded"), "false");

  scope.dispose();
});

test("announcer: live-region attributes, dedupes repeats and blanks, forget() re-allows, dispose() removes", () => {
  const doc = createFakeDocument();
  const host = doc.createElement("div");
  doc.body.appendChild(host);
  const announcer = createAnnouncer(host, doc);
  const el = announcer.el;

  assert.equal(el.tagName, "P");
  assert.equal(el.id, "nd-caption");
  assert.equal(el.className, "nd-caption");
  assert.equal(el.getAttribute("role"), "status");
  assert.equal(el.getAttribute("aria-live"), "polite");
  assert.equal(el.getAttribute("aria-atomic"), "true");
  assertSameNodes(host.childNodes, [el]);
  assert.equal(el.textContentSetCount, 0);

  announcer.announce("x");
  assert.equal(el.textContent, "x");
  assert.equal(el.textContentSetCount, 1);

  announcer.announce("x");
  assert.equal(el.textContent, "x");
  assert.equal(el.textContentSetCount, 1, "re-announcing the same text must not set text again");

  announcer.announce("   ");
  assert.equal(el.textContent, "x");
  assert.equal(el.textContentSetCount, 1, "whitespace-only text is ignored");
  announcer.announce("");
  assert.equal(el.textContentSetCount, 1, "empty text is ignored");

  announcer.announce("y");
  assert.equal(el.textContent, "y");
  assert.equal(el.textContentSetCount, 2);
  announcer.announce("y");
  assert.equal(el.textContentSetCount, 2, "a different text followed by the same text still dedupes");

  announcer.forget();
  assert.equal(el.textContent, "y", "forget() itself does not touch the element");
  announcer.announce("y");
  assert.equal(el.textContent, "y");
  assert.equal(el.textContentSetCount, 3, "after forget() the same sentence is announced again");

  announcer.announce("  z  ");
  assert.equal(el.textContent, "z", "announced text is trimmed");
  assert.equal(el.textContentSetCount, 4);

  announcer.dispose();
  assert.equal(host.childNodes.length, 0);
  assert.equal(host.childNodes.includes(el), false);
  assert.equal(doc.getElementById("nd-caption"), null);
});

test("holdFallback: commit() hides the wrapper and marks the host while children stay inside; rollback() restores the exact original nodes", () => {
  const doc = createFakeDocument();
  const host = doc.createElement("div");
  doc.body.appendChild(host);
  const a = doc.createElement("span");
  a.textContent = "一";
  const b = doc.createElement("p");
  b.textContent = "二";
  const c = doc.createElement("span");
  c.textContent = "三";
  host.append(a, b, c);
  assertSameNodes(host.childNodes, [a, b, c]);

  const held = holdFallback(host, doc);

  assert.equal(host.childNodes.length, 1);
  const wrap = host.childNodes[0];
  assert.equal(wrap.getAttribute("data-fallback"), "");
  assert.equal(wrap.hidden, false);
  assertSameNodes(wrap.childNodes, [a, b, c]);
  assert.equal(a.parentNode, wrap);
  assert.equal(b.parentNode, wrap);
  assert.equal(c.parentNode, wrap);

  held.commit();
  assert.equal(wrap.hidden, true);
  assert.equal(host.getAttribute("data-mounted"), "1");
  assert.equal(host.hasAttribute("data-mounted"), true);
  assertSameNodes(wrap.childNodes, [a, b, c], "static children stay inside the hidden wrapper after commit");

  held.rollback();
  assertSameNodes(host.childNodes, [a, b, c]);
  assert.equal(a.parentNode, host);
  assert.equal(b.parentNode, host);
  assert.equal(c.parentNode, host);
  assert.equal(host.hasAttribute("data-mounted"), false);
  assert.equal(host.getAttribute("data-mounted"), null);
  assert.equal(host.childNodes.includes(wrap), false);
  assert.equal(wrap.parentNode, null);
  assert.equal(a.textContent, "一");
});

test("sourceDrawer: aria-expanded is \"false\" immediately after creation, before any open", () => {
  const doc = createFakeDocument();
  buildSources(doc);
  const scope = createScope();
  const drawer = createSourceDrawer({ scope, dispatch: () => {}, doc });
  assert.equal(drawer.button.getAttribute("aria-expanded"), "false");
  scope.dispose();
});

test("announcer: announce() after dispose() does nothing and does not throw", () => {
  const doc = createFakeDocument();
  const host = doc.createElement("div");
  doc.body.appendChild(host);
  const announcer = createAnnouncer(host, doc);
  const el = announcer.el;

  announcer.announce("舊句");
  const beforeText = el.textContent;
  const beforeCount = el.textContentSetCount;
  const docCountBefore = doc.textContentSetCount;

  announcer.dispose();

  announcer.announce("新句");
  assert.equal(el.textContent, beforeText);
  assert.equal(el.textContentSetCount, beforeCount);
  if (typeof docCountBefore === "number") {
    assert.equal(doc.textContentSetCount, docCountBefore);
  }
  assert.doesNotThrow(() => announcer.announce("新句"));
  assert.doesNotThrow(() => announcer.forget());
  assert.equal(el.textContent, beforeText);
  assert.equal(el.textContentSetCount, beforeCount);
});
