// Gap coverage for runtime/ui/sourceDrawer.mjs behaviours not pinned by
// ui.test.mjs / drawer-gaps.test.mjs:
// - the open button carries aria-haspopup exactly "dialog";
// - the dialog carries aria-labelledby exactly "nd-source-title", and the
//   heading with that id inside the dialog shows the label (default
//   "這段出自哪裡", or a custom { label } used for both button and heading);
// - open() does not call showModal() again while the dialog is already open
//   (real browsers throw InvalidStateError), but does after a close().
import test from "node:test";
import assert from "node:assert/strict";
import { createSourceDrawer } from "../../../runtime/ui/sourceDrawer.mjs";
import { createScope } from "../../../runtime/core/lifecycle.mjs";
import { createFakeDocument } from "./fake-dom.mjs";

// #sources fixture: an h2 and one source row, so open() exercises the clone
// path as in ui.test.mjs.
function buildSources(doc) {
  const sources = doc.createElement("section");
  sources.id = "sources";

  const h2 = doc.createElement("h2");
  h2.id = "sources-title";
  h2.textContent = "原始出處";

  const e1 = doc.createElement("p");
  e1.setAttribute("data-source-id", "E1");
  e1.textContent = "甲";

  sources.append(h2, e1);
  doc.body.appendChild(sources);
  return { sources, h2, e1 };
}

function headingOf(drawer) {
  const found = drawer.dialog.querySelectorAll("#nd-source-title");
  assert.equal(found.length, 1);
  return found[0];
}

function isInside(node, ancestor) {
  for (let cur = node; cur; cur = cur.parentNode) {
    if (cur === ancestor) return true;
  }
  return false;
}

test('sourceDrawer button: aria-haspopup is exactly "dialog"', () => {
  const doc = createFakeDocument({ dialogMode: "native" });
  buildSources(doc);
  const scope = createScope();
  const drawer = createSourceDrawer({ scope, dispatch: () => {}, doc });

  assert.equal(drawer.button.hasAttribute("aria-haspopup"), true);
  assert.equal(drawer.button.getAttribute("aria-haspopup"), "dialog");

  scope.dispose();
});

test('sourceDrawer dialog: aria-labelledby is exactly "nd-source-title" and its heading shows the default label', () => {
  const doc = createFakeDocument({ dialogMode: "native" });
  buildSources(doc);
  const scope = createScope();
  const drawer = createSourceDrawer({ scope, dispatch: () => {}, doc });

  assert.equal(drawer.dialog.hasAttribute("aria-labelledby"), true);
  assert.equal(drawer.dialog.getAttribute("aria-labelledby"), "nd-source-title");

  const heading = headingOf(drawer);
  assert.equal(heading.tagName, "H2");
  assert.equal(heading.id, "nd-source-title");
  assert.equal(heading.getAttribute("id"), "nd-source-title");
  assert.equal(isInside(heading, drawer.dialog), true);
  assert.equal(doc.getElementById("nd-source-title"), heading);
  assert.equal(heading.textContent, "這段出自哪裡");
  assert.equal(drawer.button.textContent, "這段出自哪裡");

  scope.dispose();
});

test('sourceDrawer custom label: { label: "出處" } is used for both the button text and the heading text', () => {
  const doc = createFakeDocument({ dialogMode: "native" });
  buildSources(doc);
  const scope = createScope();
  const drawer = createSourceDrawer({
    scope,
    dispatch: () => {},
    doc,
    label: "出處",
  });

  assert.equal(drawer.button.textContent, "出處");
  assert.equal(drawer.dialog.getAttribute("aria-labelledby"), "nd-source-title");

  const heading = headingOf(drawer);
  assert.equal(heading.tagName, "H2");
  assert.equal(heading.id, "nd-source-title");
  assert.equal(isInside(heading, drawer.dialog), true);
  assert.equal(doc.getElementById("nd-source-title"), heading);
  assert.equal(heading.textContent, "出處");

  scope.dispose();
});

test("sourceDrawer open(): showModal() is called once for two opens while already open, and again after close()", () => {
  const doc = createFakeDocument({ dialogMode: "native" });
  assert.equal(doc.dialogMode, "native");
  buildSources(doc);
  const scope = createScope();
  const drawer = createSourceDrawer({ scope, dispatch: () => {}, doc });

  assert.equal(typeof drawer.dialog.showModal, "function");
  assert.equal(drawer.dialog.open, false);

  const originalShowModal = drawer.dialog.showModal;
  let showModalCalls = 0;
  drawer.dialog.showModal = () => {
    showModalCalls++;
    return originalShowModal.call(drawer.dialog);
  };
  assert.equal(showModalCalls, 0);

  drawer.open();
  assert.equal(showModalCalls, 1);
  assert.equal(drawer.dialog.open, true);

  drawer.open();
  assert.equal(
    showModalCalls,
    1,
    "open() must not call showModal() again while the dialog is already open",
  );
  assert.equal(drawer.dialog.open, true);
  assert.equal(drawer.dialog.getAttribute("open"), "");

  drawer.close();
  assert.equal(drawer.dialog.open, false);
  assert.equal(showModalCalls, 1);

  drawer.open();
  assert.equal(showModalCalls, 2);
  assert.equal(drawer.dialog.open, true);
  assert.equal(drawer.dialog.getAttribute("open"), "");

  drawer.close();
  scope.dispose();
});
