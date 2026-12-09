// Gap coverage for runtime/ui/sourceDrawer.mjs branches not exercised by
// ui.test.mjs:
// - shut(): the `doc.activeElement !== button` guard in both directions,
//   proven with a focus spy on the open button;
// - the anonymous dialog "click" handler: a click whose target is the dialog
//   itself shuts it, a click whose target is a child does not;
// - the anonymous scope cleanup: when dlg.close() throws, the error is
//   swallowed and dlg.remove() still runs; when the dialog is not open the
//   cleanup does not call close() at all.
import test from "node:test";
import assert from "node:assert/strict";
import { createSourceDrawer } from "../../../runtime/ui/sourceDrawer.mjs";
import { createScope } from "../../../runtime/core/lifecycle.mjs";
import { createFakeDocument } from "./fake-dom.mjs";

// #sources fixture: an h2 and two source rows (E1, E2) with nested ids, so the
// clone-strip in open() (including its anonymous h2-removing callback) runs.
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

// Replaces button.focus with a counting spy that mimics the fake DOM focus
// behaviour (sets document.activeElement to the button). The count is the
// exact observable that distinguishes "focus() called" from "not called".
function spyOnButtonFocus(drawer, doc) {
  const spy = { calls: 0 };
  drawer.button.focus = () => {
    spy.calls++;
    doc.activeElement = drawer.button;
  };
  return spy;
}

test("sourceDrawer shut(): does not call button.focus() again when document.activeElement is already the button", () => {
  const doc = createFakeDocument();
  buildSources(doc);
  const scope = createScope();
  const events = [];
  const drawer = createSourceDrawer({ scope, dispatch: (e) => events.push(e), doc });
  const closeBtn = closeButtonOf(drawer);

  drawer.open();
  assert.equal(drawer.dialog.open, true);
  assert.equal(doc.activeElement, closeBtn);

  // Move focus back onto the open button while the dialog is still open, so
  // shut() is entered with doc.activeElement === button.
  drawer.button.focus();
  assert.equal(doc.activeElement, drawer.button);

  const spy = spyOnButtonFocus(drawer, doc);
  assert.equal(spy.calls, 0);

  drawer.close(); // shut()

  assert.equal(spy.calls, 0, "shut must not refocus the button when it already has focus");
  assert.equal(drawer.dialog.open, false);
  assert.equal(drawer.button.getAttribute("aria-expanded"), "false");
  assert.equal(doc.activeElement, drawer.button);
  assert.deepEqual(events, [
    { type: "SOURCE_VIEW", id: "E1" },
    { type: "SOURCE_VIEW", id: "E2" },
  ]);

  scope.dispose();
});

test("sourceDrawer shut(): calls button.focus() exactly once when document.activeElement is not the button", () => {
  const doc = createFakeDocument();
  buildSources(doc);
  const scope = createScope();
  const events = [];
  const drawer = createSourceDrawer({ scope, dispatch: (e) => events.push(e), doc });
  const closeBtn = closeButtonOf(drawer);

  drawer.open();
  assert.equal(doc.activeElement, closeBtn);
  assert.notEqual(doc.activeElement, drawer.button);

  const spy = spyOnButtonFocus(drawer, doc);
  assert.equal(spy.calls, 0);

  drawer.close(); // shut()

  assert.equal(spy.calls, 1, "shut must focus the open button exactly once when focus is elsewhere");
  assert.equal(doc.activeElement, drawer.button);
  assert.equal(drawer.dialog.open, false);
  assert.equal(drawer.button.getAttribute("aria-expanded"), "false");
  assert.deepEqual(events, [
    { type: "SOURCE_VIEW", id: "E1" },
    { type: "SOURCE_VIEW", id: "E2" },
  ]);

  scope.dispose();
});

test("sourceDrawer dialog click handler: a click targeted at a child of the dialog does not shut it", () => {
  const doc = createFakeDocument();
  buildSources(doc);
  const scope = createScope();
  const events = [];
  const drawer = createSourceDrawer({ scope, dispatch: (e) => events.push(e), doc });
  const closeBtn = closeButtonOf(drawer);

  drawer.open();
  assert.equal(drawer.dialog.open, true);
  assert.equal(drawer.button.getAttribute("aria-expanded"), "true");
  assert.equal(doc.activeElement, closeBtn);

  const bodyEl = drawerBody(drawer);
  // open() cloned #sources into the body and removed the cloned h2 (and all ids).
  assert.equal(bodyEl.childNodes.length, 1);
  assert.equal(bodyEl.childNodes[0].querySelectorAll("h2").length, 0);
  assert.equal(bodyEl.childNodes[0].querySelectorAll("[id]").length, 0);

  // A click on the dialog's child, delivered to the dialog's own listener.
  drawer.dialog.dispatch("click", { target: bodyEl });

  assert.equal(drawer.dialog.open, true, "child-target click must not close the dialog");
  assert.equal(drawer.dialog.hasAttribute("open"), true);
  assert.equal(drawer.button.getAttribute("aria-expanded"), "true", "child-target click must not collapse aria-expanded");
  assert.equal(doc.activeElement, closeBtn, "child-target click must not move focus back to the open button");
  assert.deepEqual(events, [
    { type: "SOURCE_VIEW", id: "E1" },
    { type: "SOURCE_VIEW", id: "E2" },
  ]);

  scope.dispose();
});

test("sourceDrawer dialog click handler: a click targeted at the dialog itself shuts it and returns focus", () => {
  const doc = createFakeDocument();
  buildSources(doc);
  const scope = createScope();
  const events = [];
  const drawer = createSourceDrawer({ scope, dispatch: (e) => events.push(e), doc });
  const closeBtn = closeButtonOf(drawer);

  drawer.open();
  assert.equal(drawer.dialog.open, true);
  assert.equal(doc.activeElement, closeBtn);

  drawer.dialog.click(); // target === the dialog itself (backdrop click)

  assert.equal(drawer.dialog.open, false, "backdrop click must close the dialog via shut()");
  assert.equal(drawer.button.getAttribute("aria-expanded"), "false");
  assert.equal(doc.activeElement, drawer.button, "backdrop click must return focus to the open button");
  assert.deepEqual(events, [
    { type: "SOURCE_VIEW", id: "E1" },
    { type: "SOURCE_VIEW", id: "E2" },
  ]);

  scope.dispose();
});

test("sourceDrawer scope cleanup: a throwing dlg.close() is swallowed and the dialog is still removed from the body", () => {
  const doc = createFakeDocument();
  const { sources } = buildSources(doc);
  const scope = createScope();
  const drawer = createSourceDrawer({ scope, dispatch: () => {}, doc });

  drawer.open();
  assert.equal(drawer.dialog.open, true);
  assert.equal(doc.body.childNodes.includes(drawer.dialog), true);

  let closeCalls = 0;
  drawer.dialog.close = () => {
    closeCalls++;
    throw new Error("synthetic dlg.close failure");
  };

  assert.doesNotThrow(() => scope.dispose(), "cleanup must swallow a throwing dlg.close()");
  assert.equal(closeCalls, 1, "cleanup attempts dlg.close() exactly once for an open dialog");
  assert.equal(drawer.dialog.parentNode, null, "dialog must be removed even though dlg.close() threw");
  assert.equal(doc.body.childNodes.includes(drawer.dialog), false);
  assert.equal(doc.body.childNodes.length, 1);
  assert.equal(doc.body.childNodes[0], sources);
  assert.equal(doc.getElementById("nd-source-dialog"), null);
});

test("sourceDrawer scope cleanup: when the dialog is not open, close() is not called and the dialog is still removed", () => {
  const doc = createFakeDocument();
  const { sources } = buildSources(doc);
  const scope = createScope();
  const drawer = createSourceDrawer({ scope, dispatch: () => {}, doc });

  assert.equal(drawer.dialog.open, false);
  assert.equal(doc.body.childNodes.includes(drawer.dialog), true);

  let closeCalls = 0;
  drawer.dialog.close = () => {
    closeCalls++;
    throw new Error("synthetic dlg.close failure");
  };

  assert.doesNotThrow(() => scope.dispose());
  assert.equal(closeCalls, 0, "cleanup must not call dlg.close() when the dialog is not open");
  assert.equal(drawer.dialog.parentNode, null);
  assert.equal(doc.body.childNodes.includes(drawer.dialog), false);
  assert.equal(doc.body.childNodes.length, 1);
  assert.equal(doc.body.childNodes[0], sources);
  assert.equal(doc.getElementById("nd-source-dialog"), null);
});
