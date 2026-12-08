// The shared toolbar: comfort mode, theme, sound, and the always-reachable source button.
import { bindAction, setPressed } from "../core/input.mjs";

// hasAudio: only scenes whose stage or view exports usesAudio=true get a sound toggle.
export function createShell({ scope, host, comfort, audio, announce, drawer, doc = document, hasAudio = true }) {
  const bar = doc.createElement("div");
  bar.className = "nd-toolbar";
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "閱讀與聲音設定");
  const mk = (id, text, pressed) => {
    const b = doc.createElement("button");
    b.type = "button"; b.id = id; b.textContent = text;
    if (pressed !== undefined) setPressed(b, pressed);
    return b;
  };
  const comfortBtn = mk("nd-comfort", "舒適模式", comfort.on);
  const themeBtn = mk("nd-theme", "深色主題", comfort.theme === "dark");
  const soundBtn = mk("nd-sound", "聲音：關", false);
  bar.append(drawer.button, comfortBtn, themeBtn);
  if (hasAudio) bar.append(soundBtn);
  host.prepend(bar);

  bindAction(scope, comfortBtn, () => {
    comfort.setComfort(!comfort.on);
    setPressed(comfortBtn, comfort.on);
    announce(comfort.on ? "舒適模式已開：字更大、按鈕更大、沒有動畫。" : "舒適模式已關。");
  });
  bindAction(scope, themeBtn, () => {
    comfort.setTheme(comfort.theme === "dark" ? "light" : "dark");
    setPressed(themeBtn, comfort.theme === "dark");
  });
  bindAction(scope, soundBtn, () => {
    const was = audio.enabled;
    const now = audio.setEnabled(!was);
    setPressed(soundBtn, now);
    soundBtn.textContent = `聲音：${now ? "開" : "關"}`;
    if (!was && !now) announce("這個瀏覽器無法播放聲音，之後也都用文字說明。");
    else announce(now ? "聲音已開。每次的聲音都有文字說明（現代示意）。" : "聲音已關，文字說明照常顯示。");
  });
  scope.add(() => bar.remove());
  return { bar, comfortBtn, themeBtn, soundBtn };
}
