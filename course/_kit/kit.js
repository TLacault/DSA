// DSA Coach animation kit. Classic script, needs gsap loaded first. Exposes window.DSA.
// Every helper builds DOM up front and adds tweens to a timeline you pass in, at an absolute time.
// See .claude/skills/dsa-animate/SKILL.md for the conventions.
(function () {
  const css = getComputedStyle(document.documentElement);
  const C = {};
  for (const k of ["ground", "panel", "line", "ink", "mute", "l", "r", "hit", "hit-bg"]) C[k] = css.getPropertyValue(`--${k}`).trim();

  const el = (parent, cls, html = "", style = {}) => {
    const e = document.createElement("div");
    e.className = cls;
    e.innerHTML = html;
    Object.assign(e.style, style);
    parent.appendChild(e);
    return e;
  };
  const $ = (x) => (typeof x === "string" ? document.querySelector(x) : x);

  const DSA = { color: C, el };

  // Logical step marker. The app steps between these labels and freezes on them for Predict.
  DSA.step = (tl, n, at) => tl.addLabel(`step-${n}`, at);

  // Fade the previous narration out and this one in.
  DSA.say = (tl, sel, at, prev) => {
    if (prev) tl.to(prev, { opacity: 0, y: -10, duration: 0.2 }, at - 0.05);
    tl.fromTo(sel, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, at);
  };

  // Seconds a narration needs on screen: 1 s to read the fact + 0.3 s per word of the reason, at least 2.2 s.
  DSA.readTime = (sel) => {
    const reason = $(sel).querySelector("small")?.textContent.trim() ?? "";
    return Math.max(2.2, 1 + 0.3 * (reason ? reason.split(/\s+/).length : 0));
  };

  DSA.mark = (tl, els, color, at) => tl.to(els, { borderColor: color, duration: 0.2 }, at);
  DSA.pulse = (tl, els, at) => tl.to(els, { scale: 1.08, duration: 0.18, yoyo: true, repeat: 1 }, at);
  DSA.eliminate = (tl, els, at) => tl.to(els, { opacity: 0.22, borderColor: C.line, scale: 0.92, duration: 0.35 }, at);
  DSA.found = (tl, els, at) =>
    tl.to(els, { borderColor: C.hit, backgroundColor: C["hit-bg"], color: C.hit, scale: 1.12, duration: 0.4, ease: "back.out(3)" }, at);
  DSA.reset = (tl, els, at) => tl.to(els, { borderColor: C.line, duration: 0.3 }, at);

  // Horizontal array with index labels. opts: { x, y, cell, gap, index }.
  DSA.array = (parent, values, opts = {}) => {
    const { x = 0, y = 0, cell = 130, gap = 20, index = true } = opts;
    const stage = el($(parent), "dsa-stage", "", { left: `${x}px`, top: `${y}px` });
    const at = (i) => i * (cell + gap);
    const cells = values.map((v, i) => {
      if (index) el(stage, "dsa-idx", String(i), { left: `${at(i)}px`, top: "-44px", width: `${cell}px` });
      return el(stage, `dsa-cell${cell < 100 ? " sm" : ""}`, String(v), { left: `${at(i)}px`, top: "0", width: `${cell}px`, height: `${cell}px` });
    });
    return { el: stage, cells, cell, x: at };
  };

  // Pointer arrow under an array cell. Move it with p.moveTo(tl, index, at).
  DSA.pointer = (arr, label, color, index) => {
    const p = el(arr.el, "dsa-ptr", label, { top: `${arr.cell + 20}px`, width: `${arr.cell}px`, color });
    gsap.set(p, { x: arr.x(index) });
    return { el: p, moveTo: (tl, i, at) => tl.to(p, { x: arr.x(i), duration: 0.45, ease: "power3.inOut" }, at) };
  };

  // C++ code panel. highlight(tl, line, at, tone) moves the bar to a 0-based line.
  const KW = /\b(class|public|private|struct|return|if|else|while|for|break|continue|auto|const|new|nullptr|true|false|using|namespace)\b/;
  const TY = /\b(int|long|bool|char|void|double|size_t|string|vector|array|unordered_map|unordered_set|map|set|pair|queue|deque|stack|priority_queue|optional|ListNode|TreeNode)\b/;
  const TOKEN = new RegExp(`(//.*$)|${KW.source}|${TY.source}|\\b(\\d+)\\b`, "g");
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  DSA.highlightCpp = (src) =>
    src.split("\n").map((line) =>
      // Tokenize raw text, escape each piece, so entities never get matched.
      line.replace(TOKEN, "\u0000$&\u0001").split(/(\u0000[^\u0001]*\u0001)/).map((part) => {
        if (!part.startsWith("\u0000")) return esc(part);
        const t = part.slice(1, -1);
        const cls = t.startsWith("//") ? "c" : KW.test(t) ? "k" : TY.test(t) ? "t" : "n";
        return `<span class="tk-${cls}">${esc(t)}</span>`;
      }).join("")
    ).join("\n");

  DSA.code = (parent, src, opts = {}) => {
    const { x = 1110, y = 330, width = 700 } = opts;
    const box = el($(parent), "dsa-code", "", { left: `${x}px`, top: `${y}px`, width: `${width}px` });
    const hl = el(box, "dsa-hl");
    const pre = document.createElement("pre");
    pre.innerHTML = DSA.highlightCpp(src.replace(/^\n|\n\s*$/g, ""));
    box.appendChild(pre);
    let shown = false;
    return {
      el: box,
      highlight(tl, line, at, tone = "active") {
        const color = tone === "found" ? C.hit : C.l;
        const bg = tone === "found" ? "rgba(74,222,128,0.16)" : "rgba(45,212,191,0.14)";
        const vars = { y: line * 48, backgroundColor: bg, borderLeftColor: color, duration: 0.25, ease: "power2.inOut" };
        if (!shown) { vars.opacity = 1; shown = true; }
        tl.to(hl, vars, at);
      },
    };
  };

  window.DSA = DSA;
})();
