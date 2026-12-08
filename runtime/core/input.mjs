// Input helpers. Every action in the product is a real <button>; Enter/Space/tap all arrive as
// a click. Dragging is never required. One finger, no gestures, no hover-only behaviour.

/** Bind a click action on a real button. Blocks auto-repeating Enter so a held key cannot machine-gun. */
export function bindAction(scope, button, fn) {
  if (!button || button.tagName !== "BUTTON") throw new Error("bindAction needs a real <button>");
  scope.on(button, "keydown", (e) => {
    if (e.repeat && (e.key === "Enter" || e.key === " ")) e.preventDefault();
  });
  return scope.on(button, "click", (e) => {
    if (button.disabled || button.getAttribute("aria-disabled") === "true") return;
    fn(e);
  });
}

/** Purely visual press feedback (class toggled on pointerdown/up); never changes game state. */
export function pressFeedback(scope, el, target = el, cls = "is-pressed") {
  const on = () => target.classList.add(cls);
  const off = () => target.classList.remove(cls);
  scope.on(el, "pointerdown", on);
  scope.on(el, "pointerup", off);
  scope.on(el, "pointercancel", off);
  scope.on(el, "pointerleave", off);
  scope.on(el, "blur", off);
  scope.add(off);
}

/** Make a button read as a toggle (aria-pressed) and keep the label in sync. */
export function setPressed(button, on) {
  button.setAttribute("aria-pressed", String(!!on));
}
