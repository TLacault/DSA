# DSA Coach Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the DSA Coach: C++ problem harness, `dsa` CLI with spaced review, HyperFrames animation kit, the four project skills, two pilot nodes of content, and the local Nuxt app (skill tree, lesson player, reviews, cheatsheet, stats, guide).

**Architecture:** One repo. `course/` holds content (Markdown, C++, HyperFrames compositions). `tools/` holds the TypeScript logic (course loading, progress, spaced review), run directly by Node 24 (native type stripping) from the `dsa` CLI and imported by the Nuxt app's server routes, so the rules exist once. `progress.json` is the single record of progress.

**Tech Stack:** C++23, g++ 16, CMake ≥ 3.28, doctest · Node 24, TypeScript, `node:test`, `yaml` · HyperFrames 0.9.12 + GSAP 3.15 · Nuxt (latest), pnpm, Vitest, Shiki, Vue Flow, GSAP, motion-v.

**Spec:** `docs/DESIGN.md`

## Global Constraints

- C++23; debug builds use `-fsanitize=address,undefined -Wall -Wextra`.
- No LeetCode statement copied verbatim: `problem.md` holds an own-words summary and the URL.
- Compositions are deterministic: no `Math.random`, no `Date.now`, no network fetches in timeline code.
- Every composition registers one paused root timeline on `window.__timelines["main"]` and adds GSAP labels `step-1`, `step-2`, … at each logical step.
- Colour tokens: ground `#0d1117`, panel `#161b22`, line `#30363d`, ink `#e6edf3`, mute `#7d8590`, L/active `#2dd4bf`, R/compare `#f59e0b`, found `#4ade80`. Fonts: JetBrains Mono (code, values), Space Grotesk (titles).
- Review intervals in days: `1, 3, 7, 21, 60`. Grades: `clean | hinted | peeked | failed`; only `clean` and `hinted` count.
- Dates are local calendar dates, `YYYY-MM-DD`.
- Rendered MP4s are gitignored.
- Personal repo: commit straight to `main`, Tim as the only author, no Claude attribution.

## Review Focus

- **First run with no `progress.json`:** every command and app page behaves as "nothing done yet", never crashes. Test in Task 2.
- **Two passing attempts on the same day:** the second does not count as passing a review (no double-advance, no instant mastery). Test in Task 2.
- **Unstarted `solution.cpp` stub:** `./dsa test <id>` compiles it and reports failing tests, not a build error. Test in Task 1.
- **Problem ids given loosely** (`167`, `0167`, `167-two-sum-ii`): all resolve to the same problem; an unknown id prints the close matches. Test in Task 3.
- **Composition missing step labels:** the player still plays and scrubs; step buttons are disabled; `dsa-animate` check flags it. Test in Task 9.

---

## Phase 1 — Harness and CLI

### Task 1: C++ build and test harness

**Files:**
- Create: `CMakeLists.txt`, `cpp/lc.hpp`, `cpp/lc_test.cpp`
- Create: `course/02-two-pointers/problems/167-two-sum-ii/{problem.md,solution.cpp,tests.cpp,reference.cpp}`

**Interfaces:**
- Produces: CMake target per problem named `p<id>` (e.g. `p167`) built from `tests.cpp`; option `-DDSA_REF=ON` makes `tests.cpp` include `reference.cpp` instead of `solution.cpp` (via macro `DSA_SOLUTION_FILE`).
- Produces: `cpp/lc.hpp` (includes `<bits/stdc++.h>`, `using namespace std;`, doctest) with `struct ListNode`, `struct TreeNode`, `ListNode* list(vector<int>)`, `vector<int> to_vec(ListNode*)`, `TreeNode* tree(vector<optional<int>>)` (LeetCode level order, `nullopt` = null), `vector<optional<int>> to_level(TreeNode*)`.

- [ ] **Step 1:** Write `cpp/lc_test.cpp` with doctest cases: `to_vec(list({1,2,3})) == vector{1,2,3}`; `to_level(tree({3,9,20,nullopt,nullopt,15,7}))` round-trips; `tree({})` is `nullptr`.
- [ ] **Step 2:** Configure (`cmake -B build -DCMAKE_BUILD_TYPE=Debug`) — fails, no targets.
- [ ] **Step 3:** Write `CMakeLists.txt`: C++23, FetchContent doctest (v2.4.11), sanitizers in Debug, `file(GLOB … course/*/problems/*/tests.cpp)` → one target per problem named `p<leading digits of dir>`, plus `lc_test`. Write `lc.hpp`.
- [ ] **Step 4:** Write problem 167: `solution.cpp` is the stub `class Solution { public: vector<int> twoSum(vector<int>& numbers, int target) { return {}; } };`; `reference.cpp` the two-pointer solution; `tests.cpp` three cases (`[2,7,11,15],9 → [1,2]`, `[2,3,4],6 → [1,3]`, `[-1,0],-1 → [1,2]`). `problem.md` frontmatter: `id: 167, slug: two-sum-ii, title, url, difficulty: medium, role: core, patterns: [two-pointers], hints: [3 strings]`.
- [ ] **Step 5:** Run `cmake --build build && ./build/lc_test` → PASS. `./build/p167` → builds, 3 failing tests (stub). Reconfigure with `-DDSA_REF=ON`, `./build/p167` → PASS.
- [ ] **Step 6:** Commit `feat: C++ harness with doctest and LeetCode shims`.

### Task 2: Progress and spaced review logic

**Files:**
- Create: `package.json` (root, `"type": "module"`, dep `yaml`), `tools/progress.ts`, `tools/progress.test.ts`

**Interfaces:**
- Produces:
  ```ts
  type Grade = 'clean' | 'hinted' | 'peeked' | 'failed'
  type Attempt = { problem: number; date: string; grade: Grade; minutes: number; review: boolean }
  type ReviewState = { due: string; step: number } // step indexes INTERVALS
  type Progress = { version: 1; attempts: Attempt[]; reviews: Record<string, ReviewState> }
  const INTERVALS = [1, 3, 7, 21, 60]
  loadProgress(path: string): Progress          // missing file → empty Progress
  saveProgress(path: string, p: Progress): void // pretty JSON, trailing newline
  recordAttempt(p: Progress, a: Omit<Attempt,'review'>): Progress // pure
  dueReviews(p: Progress, today: string): number[]                 // sorted by due date
  isPassed(p: Progress, problem: number): boolean                  // core/stretch mastery input
  ```
- Rules for `recordAttempt`: passing grade with no review state → `step 0`, due = date + 1. Passing grade while a review is due (date ≥ due) → `review: true`, step + 1 (capped at last), due = date + INTERVALS[step]. Passing grade before due date → recorded, schedule unchanged. `peeked`/`failed` → step 0, due = date + 1. `isPassed` = at least one passing `review: true` attempt.

- [ ] **Step 1:** Write `tools/progress.test.ts` (`node:test`): missing file → empty progress; first clean solve on `2026-11-04` → due `2026-11-05`; clean on `2026-11-05` → `review: true`, due `2026-11-08`; second clean same day as first solve → schedule unchanged and `isPassed` false; `failed` resets to due next day; `dueReviews` returns ids with due ≤ today in due order.
- [ ] **Step 2:** `node --test tools/` → FAIL (module missing).
- [ ] **Step 3:** Implement `tools/progress.ts` (date math on local `YYYY-MM-DD` strings, no timezone shifts).
- [ ] **Step 4:** `node --test tools/` → PASS.
- [ ] **Step 5:** Commit `feat: progress and spaced review rules`.

### Task 3: Course loading

**Files:**
- Create: `course/curriculum.json`, `tools/course.ts`, `tools/course.test.ts`

**Interfaces:**
- Consumes: `Progress`, `isPassed` (Task 2).
- Produces:
  ```ts
  type NodeDef = { id: string; title: string; prereqs: string[] }  // id = dir name, e.g. "02-two-pointers"
  type Problem = { id: number; slug: string; title: string; url: string; difficulty: 'easy'|'medium'|'hard';
                   role: 'warmup'|'core'|'stretch'|'extra'; patterns: string[]; hints: string[]; node: string; dir: string }
  loadCourse(root: string): { nodes: NodeDef[]; problems: Problem[] }
  findProblem(problems: Problem[], query: string): Problem | { suggestions: Problem[] }
  nodeStatus(node: NodeDef, course, p: Progress): 'locked' | 'unlocked' | 'mastered'
  nextStep(course, p: Progress, today: string): { kind: 'review'|'learn'|'solve'|'done'; problem?: Problem; node?: NodeDef }
  ```
- `curriculum.json` lists all 19 nodes (00–18) with titles and prereqs exactly as the table in `docs/DESIGN.md`. Mastered = every `core` and `stretch` problem `isPassed`. A node with no problems yet is `unlocked` if prereqs are mastered, never `mastered`. `nextStep`: due reviews first, then the first unsolved problem (warmup → core → stretch) in the lowest-numbered unlocked, unmastered node; `learn` when that node has no attempts yet.

- [ ] **Step 1:** Tests: loads 167 from the real `course/`; `findProblem` resolves `"167"`, `"0167"`, `"167-two-sum-ii"`; `"16"` returns suggestions; with an in-memory fixture of nodes A → B (B's prereq is A, A has a core and a stretch problem): B is `locked` on empty progress, A becomes `mastered` and B `unlocked` once both A problems pass a review; `nextStep` returns the due review before new work.
- [ ] **Step 2:** `node --test tools/` → FAIL.
- [ ] **Step 3:** Implement `tools/course.ts` (parse frontmatter with `yaml`).
- [ ] **Step 4:** `node --test tools/` → PASS.
- [ ] **Step 5:** Commit `feat: course loading, node status, next step`.

### Task 4: `dsa` CLI

**Files:**
- Create: `dsa` (bash, `exec node "$(dirname "$0")/tools/cli.ts" "$@"`), `tools/cli.ts`
- Modify: `.gitignore` (add `node_modules`, `/build`, `*.mp4`, `.hyperframes`)

**Interfaces:**
- Consumes: Tasks 2–3.
- Produces commands: `next`, `test <id> [--ref]`, `start <id>`, `done <id> <grade>`, `review`, `render <node>`, `app`. `start` writes `{id, startedAt}` to `.dsa-timer` (gitignored); `done` computes minutes from it (0 if absent). `review` restores each due problem's `solution.cpp` to its stub (`git show <first commit of file>:path`), after confirming the file has no uncommitted changes. `test` runs `cmake --build build --target p<id>` (configuring if `build/` is missing) then the binary, exit code passed through.

- [ ] **Step 1:** Smoke test in `tools/cli.test.ts`: spawn `./dsa next` with a temp `DSA_PROGRESS` env path → prints `learn` for node 00 (the lowest unlocked, unmastered node; 02 is still locked); `./dsa done 167 bogus` → exit 2 with the list of grades; `./dsa test 99999` → exit 2 with suggestions.
- [ ] **Step 2:** `node --test tools/` → FAIL.
- [ ] **Step 3:** Implement `tools/cli.ts` (plain `process.argv` switch, no CLI framework).
- [ ] **Step 4:** `node --test tools/` → PASS; manual: `./dsa test 167` shows 3 failures, `./dsa test 167 --ref` passes.
- [ ] **Step 5:** Commit `feat: dsa CLI`.

## Phase 2 — Animation kit

### Task 5: Kit core and the Two Pointers concept animation

**Files:**
- Create: `course/hyperframes.json`, `course/package.json` (pinned `hyperframes@0.9.12` scripts), `course/_kit/kit.css`, `course/_kit/kit.js`
- Create: `course/02-two-pointers/anim/concept.html` (port of the 2026-11-04 demo, saved at `docs/demo/two-pointers.html`)

**Interfaces:**
- Produces in `kit.js` (global `DSA`, classic script, needs `gsap`):
  ```js
  DSA.array(container, values, { cell = 130, gap = 20 }) -> { cells: Element[], x(i): number }
  DSA.pointer(arr, label, color, index) -> { el, moveTo(tl, index, at) }
  DSA.code(container, cppSource) -> { highlight(tl, line, at, tone = 'active'|'found') }  // escapes + colours tokens
  DSA.step(tl, n, at)            // tl.addLabel(`step-${n}`, at)
  DSA.eliminate(tl, el, at), DSA.found(tl, els, at)
  ```
- `kit.css` defines the colour and font tokens from Global Constraints as CSS variables, with `@font-face` / Google Fonts so `hyperframes lint` passes.
- **Verify first:** run `npx hyperframes@0.9.12 render --help` and `docs compositions` to confirm a composition in a subfolder can be rendered and can load `../../_kit/*` via relative paths. If not, `dsa render` copies `_kit/` next to the composition in a temp dir before rendering; record which in `course/_kit/README.md`.

- [ ] **Step 1:** Port the demo onto the kit, adding `DSA.step` at each of the 6 steps.
- [ ] **Step 2:** `cd course && npx hyperframes@0.9.12 check` → 0 errors. `snapshot --at 1.6,4,14.75` and look at the frames: matches the demo.
- [ ] **Step 3:** Implement `./dsa render 02-two-pointers` → MP4 per composition under `course/02-two-pointers/anim/out/`.
- [ ] **Step 4:** Commit `feat: animation kit and two pointers concept animation`.

### Task 6: Remaining kit primitives and the `dsa-animate` skill

**Files:**
- Modify: `course/_kit/kit.js`, `course/_kit/kit.css`
- Create: `course/_kit/gallery.html` (one composition exercising every primitive), `.claude/skills/dsa-animate/SKILL.md`

**Interfaces:**
- Produces: `DSA.hashmap`, `DSA.stack`, `DSA.queue`, `DSA.linkedList`, `DSA.tree` (level-order input like `tree()` in `lc.hpp`, auto layout), `DSA.graph(nodes, edges, positions)`, `DSA.grid(rows)`, `DSA.dpTable(rows, cols)`, each returning element handles plus the tween helpers they need (`push/pop`, `visit`, `fill`, `link`).
- The skill covers: when to animate, house style, the primitives with one example each, step labels, the `check → snapshot → look at frames → render` loop, and the rule that every animation shows the mechanism, not slides. Tells the agent to load the HyperFrames plugin's `/hyperframes` skill first.

- [ ] **Step 1:** Build `gallery.html`; `check` → 0 errors; snapshot and inspect every primitive.
- [ ] **Step 2:** Write `SKILL.md`; test it with superpowers:writing-skills by asking a fresh agent to animate binary search on `[1,3,5,7,9,11]` target 7 and checking the result uses the kit and step labels.
- [ ] **Step 3:** Commit `feat: full animation kit and dsa-animate skill`.

## Phase 3 — Skills and pilot content

### Task 7: `dsa-lesson` skill and nodes 00–02

**Files:**
- Create: `.claude/skills/dsa-lesson/SKILL.md`
- Create: `course/00-foundations/…`, `course/01-arrays-hashing/…`, rest of `course/02-two-pointers/…`

**Interfaces:**
- Consumes: Task 1 file layout and frontmatter, Task 5–6 kit, `dsa-animate`.
- The skill produces, for one node: `lesson.md`, `cheatsheet.md` (three headings: `Recognise`, `Template`, `Pitfalls`), `template.cpp` (compiles with `lc.hpp`), `anim/concept.html`, and 3 problems (warmup/core/stretch) + 2–4 `extra`, each with stub, tests (LeetCode examples + 2 edge cases), reference, 3 hints, and `anim/<id>.html` for core and stretch. Stretch must list a pattern from an earlier node in `patterns`. Problems are picked from Blind 75 / NeetCode 150 / Grind 169.
- Ends with: all references pass (`./dsa test <id> --ref` for each), `course && npx hyperframes check` clean.

- [ ] **Step 1:** Write the skill.
- [ ] **Step 2:** Run it for node 00, 01, 02 (one node per run). Verify each node's references pass and compositions check clean.
- [ ] **Step 3:** Commit per node: `content: node NN <topic>`.

### Task 8: `dsa-coach` and `dsa-mock` skills

**Files:**
- Create: `.claude/skills/dsa-coach/SKILL.md`, `.claude/skills/dsa-mock/SKILL.md`

**Interfaces:**
- Consumes: `./dsa next|test|start|done|review`, `problem.md` hints.
- `dsa-coach`: runs `./dsa next`; on "check my solution" runs `./dsa test`, then reviews like an interviewer (correctness, complexity stated vs actual, C++ idiom, edge cases), gives one hint rung per request without revealing the reference, and asks the grade before running `./dsa done`.
- `dsa-mock`: picks an unseen `extra` problem from mastered nodes, 45-minute clock, plays interviewer (clarifying questions, asks for complexity before coding), debriefs, records the attempt.

- [ ] **Step 1:** Write both skills; pressure-test each with superpowers:writing-skills (coach must not leak the reference when asked for "just a small hint").
- [ ] **Step 2:** Commit `feat: dsa-coach and dsa-mock skills`.

## Phase 4 — Web app

Build following Tim's web practices (`impeccable` + `design-taste-frontend` for the look; same tokens as the kit, so app and animations feel like one product).

### Task 9: App shell, data routes, skill tree, animation player

**Files:**
- Create: `app/` (Nuxt, pnpm), `app/server/api/course.get.ts`, `app/server/api/progress.get.ts`, `app/server/api/attempts.post.ts`, `app/server/routes/course/[...path].ts` (serves files under `course/`, rejects paths that resolve outside it), `app/pages/index.vue` (skill tree), `app/components/AnimPlayer.vue`
- Test: `app/tests/*.test.ts` (Vitest)

**Interfaces:**
- Consumes: `tools/course.ts`, `tools/progress.ts` (import by relative path; `DSA_ROOT` env overrides repo root).
- `POST /api/attempts` body `{ problem, grade, minutes }` → `recordAttempt` + `saveProgress`, returns new `Progress`; invalid grade → 400.
- `AnimPlayer` props `{ src: string; freezeAt?: number }`: same-origin iframe, drives `contentWindow.__timelines.main` — play/pause, scrub, speed (0.5/1/1.5/2), step back/forward between `step-N` labels; `freezeAt` stops at that step and hides the timeline past it (Predict). No labels → steps disabled, play/scrub still work.

- [ ] **Step 1:** Vitest: `/course/../package.json` → 404; `POST /api/attempts` with `grade: "great"` → 400; `labelsOf(tl)` returns `step-*` sorted by time and `[]` for none.
- [ ] **Step 2:** Implement; skill tree with Vue Flow, mastery ring per node from `nodeStatus`.
- [ ] **Step 3:** Run the app, open node 02's concept animation, step through all 6 steps in a real browser.
- [ ] **Step 4:** Commit `feat: app shell, skill tree, animation player`.

### Task 10: Lesson page

**Files:** Create `app/pages/node/[id].vue`, `app/components/{ProblemCard,HintLadder,PredictExercise,CodeBlock}.vue`

**Interfaces:**
- Sections in order: Watch (concept `AnimPlayer`) → Read (lesson + `template.cpp` via Shiki + cheatsheet card) → Predict (`freezeAt` a middle step, reveal button) → Solve (problem cards: role, difficulty, LeetCode link, `./dsa test <id>` copy button, hints one at a time, grade buttons posting to `/api/attempts`) → Debrief (reference + solution animation, shown only after an attempt exists for that problem).

- [ ] **Step 1:** Vitest: reference hidden with no attempt, shown after one.
- [ ] **Step 2:** Implement; run in browser through a full node 02 pass.
- [ ] **Step 3:** Commit `feat: lesson page`.

### Task 11: Reviews, cheatsheet, stats, guide

**Files:** Create `app/pages/{reviews,cheatsheet,stats,guide}.vue`, `app/content/guide.md` (or inline)

**Interfaces:**
- Reviews: due today + next 7 days from `dueReviews`.
- Cheatsheet: all `cheatsheet.md` cards, filter box, print stylesheet (one card per block, no nav).
- Stats: streak (consecutive days with an attempt), attempts per grade, mastery per node, minutes vs 25-minute target.
- Guide: daily routine, the six steps of a node, every `dsa` command, the four skills and when to call each, grades and review intervals, adding a problem, regenerating an animation, submitting on LeetCode.

- [ ] **Step 1:** Vitest: streak counts consecutive days ending today or yesterday, 0 on empty progress.
- [ ] **Step 2:** Implement; check every page with empty `progress.json` and with the pilot data.
- [ ] **Step 3:** `./dsa app` starts it. Commit `feat: reviews, cheatsheet, stats, guide`.

## After the plan

Nodes 03–18 are generated one at a time with `dsa-lesson`, as Tim reaches them, so content stays one node ahead of where he is.
