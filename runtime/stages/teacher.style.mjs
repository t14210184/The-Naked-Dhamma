// Scoped styles for the teacher view, injected by the view itself (so the page needs no extra CSS file).
// Uses runtime/ui/v2.css theme variables (--ink, --muted, --bg, --surface, --line, --accent, --on-accent, --focus, --note)
// so every text pair keeps >= 4.5:1 contrast in both light and dark themes.
// Comfort mode (html.comfort or [data-comfort="1"]): every text >= 28px, every control >= 56x56 CSS px, no animation.
export const TEACHER_CSS = `
.teacher{--t-bg:var(--bg,#faf6ee);--t-ink:var(--ink,#2a2118);--t-muted:var(--muted,#54463a);--t-surface:var(--surface,#fffaf0);--t-line:var(--line,#bba98c);--t-accent:var(--accent,#7a4a1c);--t-on-accent:var(--on-accent,#fff);--t-focus:var(--focus,#0b57d0);--t-note:var(--note,#efe3cc);
  color:var(--t-ink);font-size:1rem;line-height:1.7;max-width:36rem;width:100%;margin:.6em auto;overflow-wrap:anywhere}
.teacher *{box-sizing:border-box}
.teacher [hidden]{display:none!important}
.teacher h2,.teacher h3{margin:.9em 0 .3em;line-height:1.35}
.teacher h2{font-size:1.3em}
.teacher h3{font-size:1.1em}
.teacher p{margin:.4em 0}
.teacher .teacher-tag{display:inline-block;background:var(--t-note);color:var(--t-ink);border:1px solid var(--t-line);border-radius:8px;padding:.1em .7em;font-size:.875em;line-height:1.6;margin:.2em 0}
.teacher .teacher-invite{font-size:1.25em;font-weight:700;margin:.3em 0 .5em}
.teacher .teacher-stage{position:relative;width:100%;max-width:100%;border:2px solid var(--t-line);border-radius:14px;overflow:hidden;aspect-ratio:320/240;touch-action:manipulation;box-shadow:0 4px 14px rgba(58,42,28,.16)}
.teacher .teacher-stage svg{display:block;width:100%;height:100%}
.teacher .teacher-stage .teacher-bg{position:absolute;inset:0;z-index:0;pointer-events:none}
.teacher .teacher-stage .teacher-art{position:relative;z-index:1;pointer-events:none}
.teacher .teacher-caption{min-height:3.4em;background:var(--t-surface);color:var(--t-ink);border:1px solid var(--t-line);border-radius:10px;padding:.5em .8em;margin:.5em 0}
.teacher .teacher-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6em 0}
.teacher button{-webkit-tap-highlight-color:transparent;font:inherit;color:var(--t-ink);background:var(--t-surface);border:2px solid var(--t-accent);border-radius:12px;padding:.4em .9em;min-height:48px;min-width:48px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}
.teacher .teacher-observe{flex:1 1 9em}
.teacher button[aria-pressed=true]{background:var(--t-accent);color:var(--t-on-accent)}
.teacher button[aria-disabled=true]{color:var(--t-muted);background:var(--t-note);border-style:dashed;border-color:var(--t-line);cursor:not-allowed}
.teacher :focus-visible{outline:3px solid var(--t-focus);outline-offset:3px}
.teacher .teacher-notebook{background:var(--t-surface);color:var(--t-ink);border:1px solid var(--t-line);border-radius:10px;padding:.2em .9em .6em;margin:.5em 0}
.teacher .teacher-notebook ul{margin:.3em 0;padding-left:1.2em}
.teacher .teacher-notebook li{margin:.2em 0}
.teacher .teacher-note{font-size:.875em;color:var(--t-muted)}
.teacher .teacher-closing{border:2px solid var(--t-accent);border-radius:14px;background:var(--t-surface);color:var(--t-ink);padding:.3em 1em 1em;margin:1em 0}
.teacher .teacher-closing h2:focus{outline:none}
.teacher blockquote{margin:.6em 0;padding:.2em .9em;border-left:4px solid var(--t-accent);background:var(--t-note);color:var(--t-ink);border-radius:0 8px 8px 0}
.teacher blockquote cite{display:block;font-style:normal;font-size:.875em;color:var(--t-muted)}
/* scene art */
.teacher .t-sun{transition:transform 1s ease}
.teacher[data-period=early] .t-sun{transform:translate(-74px,26px)}
.teacher[data-period=middle] .t-sun{transform:translate(0px,-4px)}
.teacher[data-period=late] .t-sun{transform:translate(74px,30px)}
.teacher .t-line{opacity:0;transition:opacity .8s ease}
.teacher[data-noted-early="1"] .t-line-early{opacity:1}
.teacher[data-noted-middle="1"] .t-line-middle{opacity:1}
.teacher[data-noted-late="1"] .t-line-late{opacity:1}
.teacher .t-drift{animation:teacher-drift 14s linear infinite}
@keyframes teacher-drift{from{transform:translateX(0)}to{transform:translateX(-18px)}}
@media (prefers-reduced-motion:reduce){.teacher *,.teacher *::before,.teacher *::after{animation:none!important;transition:none!important}}
.teacher[data-calm="1"] *,.teacher[data-calm="1"] *::before,.teacher[data-calm="1"] *::after{animation:none!important;transition:none!important}
html.comfort .teacher,.teacher[data-comfort="1"]{font-size:max(28px,1rem)}
html.comfort .teacher *,.teacher[data-comfort="1"] *{animation:none!important;transition:none!important}
html.comfort .teacher .teacher-tag,html.comfort .teacher .teacher-note,html.comfort .teacher blockquote cite,.teacher[data-comfort="1"] .teacher-tag,.teacher[data-comfort="1"] .teacher-note,.teacher[data-comfort="1"] blockquote cite{font-size:max(28px,1em)}
html.comfort .teacher button,.teacher[data-comfort="1"] button{min-height:56px;min-width:56px}
`;
