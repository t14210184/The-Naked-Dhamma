// Unit tests for runtime/ui/shell.mjs (createShell).
// Self-contained fake DOM in the style of tests/v2/shared/shared-contracts.test.mjs:
// elements carry tagName/children/attrs/listeners, append/prepend/remove maintain
// parentNode, and dispatch(type) invokes listeners synchronously.
import test from "node:test";
import assert from "node:assert/strict";
import { createShell } from "../../../runtime/ui/shell.mjs";
import { createScope } from "../../../runtime/core/lifecycle.mjs";

function fakeDocument() {
  const createElement = (tag) => {
    const el = {
      tagName: String(tag).toUpperCase(),
      children: [],
      parentNode: null,
      attrs: {},
      listeners: {},
      id: "",
      type: "",
      className: "",
      textContent: "",
      disabled: false,
      setAttribute(name, value) {
        this.attrs[name] = String(value);
      },
      getAttribute(name) {
        return name in this.attrs ? this.attrs[name] : null;
      },
      append(...kids) {
        for (const kid of kids) {
          this.children.push(kid);
          kid.parentNode = this;
        }
      },
      prepend(kid) {
        this.children.unshift(kid);
        kid.parentNode = this;
      },
      remove() {
        if (this.parentNode) {
          const siblings = this.parentNode.children;
          const index = siblings.indexOf(this);
          if (index !== -1) siblings.splice(index, 1);
          this.parentNode = null;
        }
      },
      addEventListener(type, fn) {
        (this.listeners[type] ||= []).push(fn);
      },
      removeEventListener(type, fn) {
        if (this.listeners[type]) {
          this.listeners[type] = this.listeners[type].filter((x) => x !== fn);
        }
      },
      dispatch(type, init = {}) {
        const event = {
          type,
          target: this,
          repeat: false,
          key: undefined,
          defaultPrevented: false,
          preventDefault() {
            this.defaultPrevented = true;
          },
          ...init,
        };
        for (const fn of [...(this.listeners[type] ?? [])]) fn(event);
        return event;
      },
    };
    return el;
  };
  return { createElement };
}

function setup({ comfortOn = false, theme = "light", audioEnabled = false, audioSupported = true } = {}) {
  const doc = fakeDocument();
  const host = doc.createElement("div");
  const existing = doc.createElement("main");
  host.append(existing);

  const drawerButton = doc.createElement("button");
  drawerButton.type = "button";

  const scope = createScope();
  const messages = [];
  const setComfortCalls = [];
  const setThemeCalls = [];
  const setEnabledCalls = [];

  const comfort = {
    on: comfortOn,
    theme,
    setComfort(value) {
      setComfortCalls.push(value);
      comfort.on = value;
    },
    setTheme(value) {
      setThemeCalls.push(value);
      comfort.theme = value;
    },
  };

  const audio = {
    enabled: audioEnabled,
    setEnabled(value) {
      setEnabledCalls.push(value);
      if (!audioSupported) return false;
      audio.enabled = value;
      return value;
    },
  };

  const shell = createShell({
    scope,
    host,
    comfort,
    audio,
    announce: (message) => messages.push(message),
    drawer: { button: drawerButton },
    doc,
  });

  return {
    doc,
    host,
    existing,
    drawerButton,
    scope,
    comfort,
    audio,
    messages,
    setComfortCalls,
    setThemeCalls,
    setEnabledCalls,
    bar: shell.bar,
    comfortBtn: shell.comfortBtn,
    themeBtn: shell.themeBtn,
    soundBtn: shell.soundBtn,
    shell,
  };
}

test("a. bar is a labelled group prepended to host, drawer button first, pressed states reflect comfort/theme, sound starts off", () => {
  const onDark = setup({ comfortOn: true, theme: "dark" });
  const { bar, comfortBtn, themeBtn, soundBtn, host, existing, drawerButton } = onDark;

  assert.equal(bar.tagName, "DIV");
  assert.equal(bar.className, "nd-toolbar");
  assert.equal(bar.getAttribute("role"), "group");
  assert.equal(bar.getAttribute("aria-label"), "閱讀與聲音設定");

  assert.equal(host.children[0], bar, "bar is prepended to host");
  assert.equal(host.children[1], existing, "pre-existing host child is pushed after the bar");
  assert.equal(bar.parentNode, host);

  assert.equal(bar.children.length, 4);
  assert.equal(bar.children[0], drawerButton, "drawer button is first in the bar");
  assert.equal(bar.children[1], comfortBtn, "comfort button follows the drawer button");
  assert.equal(bar.children[2], themeBtn, "theme button follows the comfort button");
  assert.equal(bar.children[3], soundBtn, "sound button is last in the bar");

  assert.equal(comfortBtn.id, "nd-comfort");
  assert.equal(themeBtn.id, "nd-theme");
  assert.equal(soundBtn.id, "nd-sound");
  for (const btn of [comfortBtn, themeBtn, soundBtn]) {
    assert.equal(btn.tagName, "BUTTON");
    assert.equal(btn.type, "button");
  }
  assert.equal(comfortBtn.textContent, "舒適模式");
  assert.equal(themeBtn.textContent, "深色主題");

  assert.equal(comfortBtn.getAttribute("aria-pressed"), "true", "comfort.on=true is pressed");
  assert.equal(themeBtn.getAttribute("aria-pressed"), "true", "theme=dark is pressed");
  assert.equal(soundBtn.textContent, "聲音：關");
  assert.equal(soundBtn.getAttribute("aria-pressed"), "false", "sound starts unpressed");
  onDark.scope.dispose();

  const offLight = setup({ comfortOn: false, theme: "light" });
  assert.equal(offLight.comfortBtn.getAttribute("aria-pressed"), "false", "comfort.on=false is not pressed");
  assert.equal(offLight.themeBtn.getAttribute("aria-pressed"), "false", "theme=light is not pressed");
  assert.equal(offLight.soundBtn.textContent, "聲音：關");
  assert.equal(offLight.soundBtn.getAttribute("aria-pressed"), "false");
  offLight.scope.dispose();
});

test("b. clicking comfort calls setComfort(!on), syncs aria-pressed, and announces the exact on/off messages", () => {
  const s = setup({ comfortOn: false });

  s.comfortBtn.dispatch("click");
  assert.deepEqual(s.setComfortCalls, [true]);
  assert.equal(s.comfort.on, true);
  assert.equal(s.comfortBtn.getAttribute("aria-pressed"), "true");
  assert.deepEqual(s.messages, ["舒適模式已開：字更大、按鈕更大、沒有動畫。"]);

  s.comfortBtn.dispatch("click");
  assert.deepEqual(s.setComfortCalls, [true, false]);
  assert.equal(s.comfort.on, false);
  assert.equal(s.comfortBtn.getAttribute("aria-pressed"), "false");
  assert.deepEqual(s.messages, ["舒適模式已開：字更大、按鈕更大、沒有動畫。", "舒適模式已關。"]);

  s.scope.dispose();
});

test("c. clicking theme toggles dark<->light via setTheme and syncs aria-pressed", () => {
  const s = setup({ theme: "dark" });
  assert.equal(s.comfort.theme, "dark");
  assert.equal(s.themeBtn.getAttribute("aria-pressed"), "true");

  s.themeBtn.dispatch("click");
  assert.deepEqual(s.setThemeCalls, ["light"]);
  assert.equal(s.comfort.theme, "light");
  assert.equal(s.themeBtn.getAttribute("aria-pressed"), "false");

  s.themeBtn.dispatch("click");
  assert.deepEqual(s.setThemeCalls, ["light", "dark"]);
  assert.equal(s.comfort.theme, "dark");
  assert.equal(s.themeBtn.getAttribute("aria-pressed"), "true");

  s.scope.dispose();
});

test("d. clicking sound toggles label/pressed/message when supported, and reports no audio support when setEnabled stays false", () => {
  const s = setup({ audioEnabled: false, audioSupported: true });
  assert.equal(s.soundBtn.textContent, "聲音：關");
  assert.equal(s.soundBtn.getAttribute("aria-pressed"), "false");

  s.soundBtn.dispatch("click");
  assert.deepEqual(s.setEnabledCalls, [true]);
  assert.equal(s.audio.enabled, true);
  assert.equal(s.soundBtn.textContent, "聲音：開");
  assert.equal(s.soundBtn.getAttribute("aria-pressed"), "true");
  assert.deepEqual(s.messages, ["聲音已開。每次的聲音都有文字說明（現代示意）。"]);

  s.soundBtn.dispatch("click");
  assert.deepEqual(s.setEnabledCalls, [true, false]);
  assert.equal(s.audio.enabled, false);
  assert.equal(s.soundBtn.textContent, "聲音：關");
  assert.equal(s.soundBtn.getAttribute("aria-pressed"), "false");
  assert.deepEqual(s.messages, [
    "聲音已開。每次的聲音都有文字說明（現代示意）。",
    "聲音已關，文字說明照常顯示。",
  ]);
  s.scope.dispose();

  const unsupported = setup({ audioEnabled: false, audioSupported: false });
  unsupported.soundBtn.dispatch("click");
  assert.deepEqual(unsupported.setEnabledCalls, [true], "enabling sound is attempted");
  assert.equal(unsupported.audio.enabled, false, "unsupported audio stays disabled");
  assert.equal(unsupported.soundBtn.textContent, "聲音：關");
  assert.equal(unsupported.soundBtn.getAttribute("aria-pressed"), "false");
  assert.deepEqual(unsupported.messages, ["這個瀏覽器無法播放聲音，之後也都用文字說明。"]);
  unsupported.scope.dispose();
});

test("e. after scope.dispose() the bar is removed and clicks no longer call comfort/theme/audio", () => {
  const s = setup({ comfortOn: false, theme: "light", audioEnabled: false });

  // Prove the listeners are live before dispose, then reset the trackers.
  s.comfortBtn.dispatch("click");
  assert.deepEqual(s.setComfortCalls, [true]);
  assert.equal(s.comfort.on, true);
  s.setComfortCalls.length = 0;
  s.setThemeCalls.length = 0;
  s.setEnabledCalls.length = 0;
  s.messages.length = 0;
  const pressedBefore = [
    s.comfortBtn.getAttribute("aria-pressed"),
    s.themeBtn.getAttribute("aria-pressed"),
    s.soundBtn.getAttribute("aria-pressed"),
  ];
  const soundTextBefore = s.soundBtn.textContent;

  s.scope.dispose();

  assert.equal(s.host.children.includes(s.bar), false, "bar is removed from host on dispose");
  assert.equal(s.bar.parentNode, null);
  assert.equal(s.host.children.length, 1);
  assert.equal(s.host.children[0], s.existing);

  s.comfortBtn.dispatch("click");
  s.themeBtn.dispatch("click");
  s.soundBtn.dispatch("click");

  assert.deepEqual(s.setComfortCalls, [], "comfort.setComfort is not called after dispose");
  assert.deepEqual(s.setThemeCalls, [], "comfort.setTheme is not called after dispose");
  assert.deepEqual(s.setEnabledCalls, [], "audio.setEnabled is not called after dispose");
  assert.deepEqual(s.messages, [], "nothing is announced after dispose");
  assert.equal(s.comfort.on, true, "comfort state is unchanged by post-dispose clicks");
  assert.equal(s.comfort.theme, "light");
  assert.equal(s.audio.enabled, false);
  assert.deepEqual(
    [
      s.comfortBtn.getAttribute("aria-pressed"),
      s.themeBtn.getAttribute("aria-pressed"),
      s.soundBtn.getAttribute("aria-pressed"),
    ],
    pressedBefore,
  );
  assert.equal(s.soundBtn.textContent, soundTextBefore);
});
