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

  // Seconds a narration needs on screen: 1 s to read the fact + 0.3 s per word of the reason, at least 2.2 s,
  // and never under HyperFrames' line_unread floor (0.75 x (0.5 s + 0.3 s per word of the whole line)).
  const words = (s) => (s.trim() ? s.trim().split(/\s+/).length : 0);
  DSA.readTime = (sel) => {
    const reason = $(sel).querySelector("small")?.textContent ?? "";
    return Math.max(2.2, 1 + 0.3 * words(reason), 0.75 * (0.5 + 0.3 * words($(sel).textContent)) + 0.1);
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

  // Slide cells into a new order. order[k] = old index of the value that ends at position k.
  // Returns the cells in their new order, so arr.cells can be replaced by it.
  DSA.sortTo = (tl, arr, order, at) => {
    order.forEach((old, k) => tl.to(arr.cells[old], { x: arr.x(k) - arr.x(old), duration: 0.7, ease: "power3.inOut" }, at + k * 0.04));
    return order.map((old) => arr.cells[old]);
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

  // Things that appear later (pushed values, map rows, DP values) are built now, hidden,
  // and revealed by a tween: everything visible stays a function of timeline time.
  const show = (tl, e, at, from = { y: 20 }) =>
    tl.fromTo(e, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.35, ease: "back.out(1.8)" }, at);
  const hide = (tl, e, at, to = { y: -20 }) => tl.to(e, { opacity: 0, ...to, duration: 0.3, ease: "power2.in" }, at);

  // Hash map as a two-column table that grows downward. put() on an existing key updates the value in place.
  DSA.hashmap = (parent, opts = {}) => {
    const { x = 0, y = 0, title = "unordered_map", keyW = 140, valW = 140, row = 64 } = opts;
    const stage = el($(parent), "dsa-stage", "", { left: `${x}px`, top: `${y}px` });
    el(stage, "dsa-label", title, { left: "0", top: "-44px" });
    const rows = new Map();
    const box = (txt, left, top, w) => el(stage, "dsa-cell sm", txt, { left: `${left}px`, top: `${top}px`, width: `${w}px`, height: `${row - 8}px`, opacity: 0 });
    return {
      el: stage,
      put(tl, key, val, at) {
        let r = rows.get(key);
        if (!r) {
          const top = rows.size * row;
          r = { k: box(key, 0, top, keyW), v: [], top };
          rows.set(key, r);
          show(tl, r.k, at, { x: -20 });
        }
        if (!valW) return r.k;  // set mode: keys only
        if (r.v.length) hide(tl, r.v.at(-1), at, { scale: 0.6 });
        const v = box(val, keyW + 8, r.top, valW);
        r.v.push(v);
        show(tl, v, at + (r.v.length > 1 ? 0.3 : 0.1), { scale: 1.4 });  // after the old value is gone
        return r.k;
      },
      get(tl, key, at) { const r = rows.get(key); if (r) DSA.pulse(tl, [r.k, ...r.v.slice(-1)], at); return r?.k; },
      key: (key) => rows.get(key)?.k,
    };
  };

  // Stack grows upward from y (its base). Queue grows rightward; shift() slides the rest left.
  DSA.stack = (parent, opts = {}) => {
    const { x = 0, y = 600, cell = 90, title = "stack" } = opts;
    const stage = el($(parent), "dsa-stage", "", { left: `${x}px`, top: `${y}px` });
    el(stage, "dsa-label", title, { left: "0", top: "16px" });
    const items = [];
    return {
      el: stage, items,
      push(tl, v, at) {
        const e = el(stage, `dsa-cell${cell < 100 ? " sm" : ""}`, String(v), { left: "0", top: `${-(items.length + 1) * (cell + 8)}px`, width: `${cell * 1.6}px`, height: `${cell}px`, opacity: 0 });
        items.push(e);
        show(tl, e, at, { y: -60 });
        return e;
      },
      pop(tl, at) { const e = items.pop(); hide(tl, e, at, { y: -60 }); return e; },
    };
  };

  DSA.queue = (parent, opts = {}) => {
    const { x = 0, y = 0, cell = 90, gap = 10, title = "queue" } = opts;
    const stage = el($(parent), "dsa-stage", "", { left: `${x}px`, top: `${y}px` });
    el(stage, "dsa-label", title, { left: "0", top: "-44px" });
    const items = [];
    const slot = (i) => i * (cell + gap);
    return {
      el: stage, items,
      push(tl, v, at) {
        const e = el(stage, `dsa-cell${cell < 100 ? " sm" : ""}`, String(v), { left: "0", top: "0", width: `${cell}px`, height: `${cell}px`, opacity: 0 });
        gsap.set(e, { x: slot(items.length) });
        items.push(e);
        tl.fromTo(e, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: "back.out(1.8)" }, at);
        return e;
      },
      shift(tl, at) {
        const e = items.shift();
        tl.to(e, { opacity: 0, x: -cell, duration: 0.3, ease: "power2.in" }, at);
        items.forEach((it, i) => tl.to(it, { x: slot(i), duration: 0.35, ease: "power3.inOut" }, at + 0.15));
        return e;
      },
    };
  };

  // Singly linked list: boxes joined by arrows.
  DSA.linkedList = (parent, values, opts = {}) => {
    const { x = 0, y = 0, cell = 90, gap = 60 } = opts;
    const stage = el($(parent), "dsa-stage", "", { left: `${x}px`, top: `${y}px` });
    const at = (i) => i * (cell + gap);
    const nodes = values.map((v, i) => el(stage, `dsa-cell${cell < 100 ? " sm" : ""}`, String(v), { left: `${at(i)}px`, top: "0", width: `${cell}px`, height: `${cell}px` }));
    const arrows = values.slice(1).map((_, i) => el(stage, "dsa-arrow", "→", { left: `${at(i) + cell + 10}px`, top: `${cell / 2 - 24}px` }));
    return { el: stage, nodes, arrows, cell, x: at };
  };

  const SVG = "http://www.w3.org/2000/svg";
  const edgeLayer = (stage) => {
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("class", "dsa-edges");
    stage.appendChild(svg);
    return (x1, y1, x2, y2) => {
      const ln = document.createElementNS(SVG, "line");
      Object.entries({ x1, y1, x2, y2 }).forEach(([k, v]) => ln.setAttribute(k, v));
      svg.appendChild(ln);
      return ln;
    };
  };

  // Binary tree from LeetCode level order (null for gaps). Returns nodes in level order:
  // { el, val, left, right, edge } where edge is the line from its parent.
  DSA.tree = (parent, level, opts = {}) => {
    const { x = 0, y = 0, width = 800, levelGap = 120, r = 34 } = opts;
    const stage = el($(parent), "dsa-stage", "", { left: `${x}px`, top: `${y}px`, width: `${width}px` });
    const line = edgeLayer(stage);
    const nodes = [];
    if (!level.length || level[0] == null) return { el: stage, nodes };
    const place = (val, depth, pos) => {
      const cx = (width * (pos + 0.5)) / 2 ** depth, cy = depth * levelGap;
      const e = el(stage, "dsa-node", String(val), { left: `${cx - r}px`, top: `${cy - r}px`, width: `${2 * r}px`, height: `${2 * r}px` });
      return { el: e, val, cx, cy, depth, pos, left: null, right: null, edge: null };
    };
    const root = place(level[0], 0, 0);
    nodes.push(root);
    const q = [root];
    for (let i = 1; i < level.length; ) {
      const cur = q.shift();
      for (const side of ["left", "right"]) {
        if (i < level.length && level[i] != null) {
          const n = place(level[i], cur.depth + 1, cur.pos * 2 + (side === "right" ? 1 : 0));
          n.edge = line(cur.cx, cur.cy, n.cx, n.cy);
          cur[side] = n;
          nodes.push(n);
          q.push(n);
        }
        i++;
      }
    }
    return { el: stage, nodes, root };
  };

  // Graph with explicit positions: nodes [{ id, x, y }], edges [[a, b]].
  DSA.graph = (parent, nodeList, edgeList, opts = {}) => {
    const { x = 0, y = 0, r = 34 } = opts;
    const stage = el($(parent), "dsa-stage", "", { left: `${x}px`, top: `${y}px` });
    const line = edgeLayer(stage);
    const pos = new Map(nodeList.map((n) => [n.id, n]));
    const edges = new Map();
    for (const [a, b] of edgeList) {
      const A = pos.get(a), B = pos.get(b);
      const ln = line(A.x, A.y, B.x, B.y);
      edges.set(`${a}-${b}`, ln);
      edges.set(`${b}-${a}`, ln);
    }
    const nodes = new Map(nodeList.map((n) => [n.id, el(stage, "dsa-node", String(n.label ?? n.id), { left: `${n.x - r}px`, top: `${n.y - r}px`, width: `${2 * r}px`, height: `${2 * r}px` })]));
    return {
      el: stage, nodes, edges,
      node: (id) => nodes.get(id),
      edge: (a, b) => edges.get(`${a}-${b}`),
      walk: (tl, a, b, color, at) => tl.to(edges.get(`${a}-${b}`), { stroke: color, strokeWidth: 6, duration: 0.3 }, at),
    };
  };

  // Shared by DSA.visit: color a node/cell border and fill softly.
  DSA.visit = (tl, els, color, at) => tl.to(els, { borderColor: color, color, duration: 0.25 }, at);

  // 2D grid of values, e.g. islands. cell(r, c) returns the element.
  DSA.grid = (parent, rows, opts = {}) => {
    const { x = 0, y = 0, cell = 70, gap = 6 } = opts;
    const stage = el($(parent), "dsa-stage", "", { left: `${x}px`, top: `${y}px` });
    const cells = rows.map((row, r) => row.map((v, c) =>
      el(stage, "dsa-cell sm", String(v), { left: `${c * (cell + gap)}px`, top: `${r * (cell + gap)}px`, width: `${cell}px`, height: `${cell}px` })));
    return { el: stage, cells, cell: (r, c) => cells[r][c] };
  };

  // DP table with optional row/col headers. fill() reveals a value and flashes the cells it came from.
  DSA.dpTable = (parent, rows, cols, opts = {}) => {
    const { x = 0, y = 0, cell = 70, gap = 6, rowLabels = [], colLabels = [] } = opts;
    const stage = el($(parent), "dsa-stage", "", { left: `${x}px`, top: `${y}px` });
    const at = (i) => i * (cell + gap);
    colLabels.forEach((t, c) => el(stage, "dsa-idx", String(t), { left: `${at(c)}px`, top: "-44px", width: `${cell}px` }));
    rowLabels.forEach((t, r) => el(stage, "dsa-idx", String(t), { left: `${-cell}px`, top: `${at(r) + cell / 2 - 18}px`, width: `${cell - 10}px` }));
    const cells = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) =>
      el(stage, "dsa-cell sm", "", { left: `${at(c)}px`, top: `${at(r)}px`, width: `${cell}px`, height: `${cell}px` })));
    return {
      el: stage, cells,
      cell: (r, c) => cells[r][c],
      fill(tl, r, c, v, t, from = []) {
        const span = document.createElement("span");
        span.textContent = String(v);
        span.style.opacity = "0";
        cells[r][c].appendChild(span);
        if (from.length) DSA.mark(tl, from.map(([fr, fc]) => cells[fr][fc]), C.r, t);
        tl.to(span, { opacity: 1, duration: 0.25 }, t + 0.15);
        DSA.mark(tl, cells[r][c], C.l, t + 0.15);
        if (from.length) DSA.reset(tl, from.map(([fr, fc]) => cells[fr][fc]), t + 0.6);
        return span;
      },
    };
  };

  window.DSA = DSA;
})();
