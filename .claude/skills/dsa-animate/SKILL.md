---
name: dsa-animate
description: Use when making or editing a DSA Coach animation (a concept or solution animation under course/*/anim/), or when asked to "animate", "visualize" or "show" an algorithm or data structure in this repo. House style, the kit primitives in course/_kit, step labels for the app's player, and the check → snapshot → look → render loop.
---

# DSA animations

Every animation is a HyperFrames composition: HTML + a paused GSAP timeline, rendered to MP4 by seeking.
The app also plays the HTML directly and steps between labels, so the timeline must be seekable to any point.
For HyperFrames rules beyond this page, load the plugin's `/hyperframes` skill.

## What an animation must do

Show the mechanism, never slides: values in boxes, pointers moving, cells being eliminated, the C++ line
that is running. One idea per animation. The narration line says the fact (`1 + 15 = 16 > 10`) and the reason
in plain words ("15 can't pair with anything bigger than 1 → drop it"). The end shows the complexity.

- **Concept animation** (`anim/concept.html`): why the pattern works, on a small example, 20–40 s.
- **Solution animation** (`anim/<lc-id>.html`): the reference solution on the first LeetCode example, with its code panel.

## File skeleton

Copy `course/02-two-pointers/anim/concept.html` as the starting point. The fixed parts:

```html
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;800&family=Space+Grotesk:wght@500;700&display=block" rel="stylesheet" />
<link rel="stylesheet" href="../../_kit/kit.css" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<script src="../../_kit/kit.js"></script>
...
<div id="root" data-composition-id="main" data-start="0" data-duration="26" data-width="1920" data-height="1080">
  <div id="scene" class="clip" data-start="0" data-duration="26" data-track-index="0">
    <div class="dsa-kicker">Pattern 02 · Two Pointers</div>
    <h1 class="dsa-title">Two Sum II — sorted input</h1>
    <p class="dsa-prompt">Find two numbers that add up to <b>target = 10</b>. LeetCode 167.</p>
    <div class="dsa-say" data-hold id="s1"><span class="r">fact</span><small>reason</small></div>
    ...
    <div class="dsa-outro" id="outro">O(n) time · O(1) space</div>
  </div>
</div>
<script>
  const tl = gsap.timeline({ paused: true });
  // build primitives, add tweens at absolute times
  tl.to({}, { duration: 0.01 }, 26);              // pad to data-duration
  window.__timelines = window.__timelines || {};
  window.__timelines["main"] = tl;
  tl.seek(0);
</script>
```

Composition id is always `main`. Set both `data-duration`s to the timeline's end (last step + its read time + ~2 s).

## Step labels (required)

Call `DSA.step(tl, n, t)` at the start of each logical step (`step-1`, `step-2`, …). The app's player
steps between them and the Predict exercise freezes on one and hides what follows. A step is one decision
of the algorithm (one loop iteration, one push/pop, one DP cell), not one tween.

## Pacing

`DSA.readTime("#sN")` = 1 s + 0.3 s per word of the `<small>` reason (min 2.2 s). Make each step last
`readTime` of its narration, and put the step's movement near its end (`t + dur - 0.9`) so the viewer
reads the reason, then sees it happen. Mark narration `data-hold` (deliberate stillness).

## Colours

`DSA.color.{l, r, hit, line, ink, mute}`. Teal `l` = left pointer / active / current. Amber `r` = right
pointer / comparison / the other operand. Green `hit` = found / answer / visited-and-done. Grey `line` =
eliminated or idle. Never invent new colours. In narration use `<span class="l|r|hit">`.

## Kit API (`course/_kit/kit.js`, all positions in px on the 1920×1080 stage)

| Call | Returns / does |
|---|---|
| `DSA.array(parent, values, {x, y, cell=130, gap=20, index=true})` | `{ el, cells[], x(i) }` with index labels |
| `DSA.pointer(arr, "L", color, i)` | `{ el, moveTo(tl, i, at) }` arrow under a cell |
| `DSA.sortTo(tl, arr, order, at)` | slides cells so `order[k]` (an old index) ends at position k; returns cells in new order |
| `DSA.code(parent, cppSrc, {x=1110, y=330, width=700})` | `{ el, highlight(tl, line0, at, "active"\|"found") }` |
| `DSA.hashmap(parent, {x, y, title})` | `{ put(tl, key, val, at), get(tl, key, at), key(k) }` rows grow down; put on an existing key replaces the value; `valW: 0` = a set (keys only) |
| `DSA.stack(parent, {x, y=base, cell})` | `{ push(tl, v, at), pop(tl, at), items }` grows up from `y` |
| `DSA.queue(parent, {x, y, cell})` | `{ push(tl, v, at), shift(tl, at), items }` |
| `DSA.linkedList(parent, values, {x, y, cell, gap})` | `{ nodes[], arrows[] }` |
| `DSA.tree(parent, levelOrder, {x, y, width, levelGap, r})` | `{ nodes[] (level order: {el, val, left, right, edge}), root }`, `null` = gap, like LeetCode |
| `DSA.graph(parent, [{id, x, y, label?}], [[a, b]], {x, y, r})` | `{ node(id), edge(a, b), walk(tl, a, b, color, at) }` |
| `DSA.grid(parent, rows, {x, y, cell})` | `{ cell(r, c), cells }` |
| `DSA.dpTable(parent, rows, cols, {x, y, cell, rowLabels, colLabels})` | `{ cell(r, c), fill(tl, r, c, v, at, from=[[r, c]]) }` flashes the cells a value came from |
| `DSA.step(tl, n, at)` | adds label `step-n` |
| `DSA.say(tl, "#sN", at, "#sPrev")` | fades narration in (and the previous one out) |
| `DSA.mark / pulse / visit / eliminate / found / reset(tl, els, [color,] at)` | state changes on boxes and nodes |

Cells under 100 px get the small style automatically. Build every element before adding tweens; anything
that appears later is created hidden and revealed by a tween (the kit does this), so every frame is a pure
function of time. No `Math.random`, `Date.now`, timers or `repeat: -1`. Keep content inside x 96–1824, y 54–1026.

Need a primitive the kit lacks? Add it to `kit.js` + `kit.css` following the same pattern
(build DOM now, return tween helpers), add it to `course/_kit/gallery.html`, and document it in this table.

## Work loop

1. Write the composition.
2. `./dsa check <node>/<name>` → must say `Check passed` with 0 errors. Fix `line_unread`, `dead_stretch` and
   `text_below_floor` warnings; `nested_structure_needs_subcomposition` and `film_silent` are accepted.
3. `./dsa snapshot <node>/<name> --at <one time per step>` and **read the contact sheet** at
   `course/<node>/anim/out/snap-<name>/contact-sheet.jpg`. Check: nothing overlaps, every step's state is
   right, pointer positions match the algorithm, the code highlight is on the right line.
4. `./dsa render <node>/<name>` when it looks right. MP4s land in `anim/out/` (gitignored).
