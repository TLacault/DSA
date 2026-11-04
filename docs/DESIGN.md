# DSA Coach: design

Approved by Tim on 2026-11-04. This is the reference for planning and building; the implementation plan lives in `docs/PLAN.md`.

## Intent

A personal coach that takes Tim from "knows C++" to "passes most technical interviews" on data structures and algorithms, in the least time possible. Tim is a visual learner, so every concept is introduced as an animation before any code. Progress is a skill tree he can see grow.

**Success:** Tim can recognise the pattern behind an unseen LeetCode medium within a few minutes, write a correct C++ solution in about 25 minutes, and explain its complexity out loud.

### Goals
- A full step-by-step course covering the DSA patterns that show up in most interviews, in C++23, with the problems based on LeetCode.
- An animation for every concept and every reference solution, made with HyperFrames.
- Techniques that build on each other: later problems deliberately reuse earlier patterns.
- A local web app with the skill tree, lessons, animation player, review queue, cheatsheet, stats, and a guide to using the project.
- Claude skills that produce lessons and coach Tim through them.

### Non-goals
- Not a public product. No accounts, no hosting, single user, runs locally.
- Not a LeetCode clone. Problems are submitted on LeetCode for the official verdict; the repo holds a short summary and a link, never the copied statement.
- No system design and no behavioural interview prep.
- No in-browser code editor. Tim codes in his own editor.

### Anti-goals (failure even if it works)
- Watching animations without solving anything. Every lesson ends in problems solved from a blank file.
- Grinding hundreds of unrelated problems. Fewer problems, chosen to teach a pattern.
- Animations that look like generic slides. They show the mechanism (pointers moving, cells eliminated, code lines running), not bullet points.

## How a node is learned

Each topic is one node in the skill tree. A node runs through six steps:

1. **Watch.** A 2–3 minute concept animation showing why the technique works, with the C++ code running alongside.
2. **Read.** The C++23 template and the node's cheatsheet card: how to recognise the pattern, the template, common bugs.
3. **Predict.** About 2 minutes: the animation is frozen at a step and Tim says what happens next, then reveals it. This is retrieval, not rewatching.
4. **Solve.** Three problems, each timeboxed to 25 minutes, with a ladder of three hints before the solution:
   - **Warm-up:** the template applied almost as written.
   - **Core:** the standard form of the pattern.
   - **Stretch:** also needs a technique from an earlier node.
   Extra practice problems are listed for anyone who wants more.
5. **Debrief.** The reference solution's animation, its complexity, and a review of Tim's code the way an interviewer would see it.
6. **Spaced review.** Each solved problem comes back after 1, 3, 7, 21 and 60 days. Tim re-solves it from a blank file, timed, mixed with other topics. A failed review resets that problem to 1 day.

**Mastery:** a node is mastered when its core and stretch problems are solved and each has passed its first review. Nodes unlock when their prerequisites are mastered. The lock is soft: Tim can open any node anyway.

**Attempt grades:** `clean` (no hints), `hinted`, `peeked` (saw the solution), `failed`. Only `clean` and `hinted` count toward mastery.

## Curriculum

About 150 problems over roughly 18 nodes. Order and prerequisites:

| # | Node | Builds on |
|---|------|-----------|
| 00 | Big-O and the C++ STL toolkit (vector, string, string_view, unordered_map/set, map/set, deque, priority_queue, ranges, structured bindings) | — |
| 01 | Arrays & Hashing | 00 |
| 02 | Two Pointers | 01 |
| 03 | Sliding Window | 02 |
| 04 | Prefix Sums | 01 |
| 05 | Stack / Monotonic Stack | 01 |
| 06 | Binary Search (including searching over possible answers) | 02 |
| 07 | Linked List | 02 |
| 08 | Trees: DFS / BFS | 05, 07 |
| 09 | Binary Search Trees | 06, 08 |
| 10 | Heaps / Top-K | 08 |
| 11 | Backtracking | 08 |
| 12 | Graphs: grids, BFS/DFS, topological sort, union-find | 08 |
| 13 | Advanced Graphs: Dijkstra, minimum spanning tree | 10, 12 |
| 14 | Dynamic Programming 1D | 11 |
| 15 | Dynamic Programming 2D: knapsack, LCS, intervals | 14 |
| 16 | Greedy & Intervals | 06, 10 |
| 17 | Tries, bit manipulation, math | 08 |
| 18 | Mock interviews: timed random mixes, explaining out loud | all |

The exact problem list per node is chosen during lesson generation, from well-known interview-frequency sets (Blind 75, NeetCode 150, Grind 169). Each problem is tagged with the node patterns it uses, so stretch problems and reviews can interleave topics.

**Pace (estimate):** 1–1.5 hours a day finishes the course in about 8–10 weeks. Tim hasn't given a starting level or deadline yet, so the design assumes comfortable C++ and no fixed date. Node 00 can be skimmed if it's already familiar.

## Repo layout

```
docs/                      DESIGN.md (this file), PLAN.md
course/
  NN-topic/
    lesson.md              explanation, written to go with the animation
    cheatsheet.md          recognise / template / pitfalls card
    template.cpp           the C++23 template, compiles on its own
    anim/                  HyperFrames composition(s): concept.html, one per reference solution
    problems/
      <lc-id>-<slug>/
        problem.md         frontmatter (id, title, url, difficulty, role, patterns, hints[3]) + own-words summary
        solution.cpp       Tim's file, starts as a stub with the LeetCode signature
        tests.cpp          doctest cases
        reference.cpp      the model solution, hidden from Tim until debrief
progress.json              the one record of progress
dsa                        CLI script
app/                       Nuxt web app
.claude/skills/            the project's own skills
```

## C++ toolchain

- C++23, g++ 16, CMake. Debug builds use `-fsanitize=address,undefined` and `-Wall -Wextra`.
- doctest (header-only) via CMake FetchContent. Each problem builds one test binary from `tests.cpp`, which includes `solution.cpp`, or `reference.cpp` when run with `--ref`.
- A LeetCode-style shim header provides `ListNode`, `TreeNode` and builders like `tree({3,9,20,null,null,15,7})`, so tests read like LeetCode examples.

## The `dsa` CLI

A small script at the repo root. Commands:

- `./dsa next` prints what to do now: due reviews first, then the next step in the current node.
- `./dsa test <id> [--ref]` builds and runs the tests for a problem.
- `./dsa start <id>` / `./dsa done <id> <grade>` start the timer and record an attempt in `progress.json`, scheduling the next review.
- `./dsa review` resets the solution file for due reviews (the previous attempt is kept in git history).
- `./dsa render <node>` renders the node's animations to MP4.
- `./dsa app` starts the web app.

## Animations (HyperFrames)

- Each animation is an HTML composition with a paused GSAP timeline registered on `window.__timelines`, as HyperFrames requires. The Two Pointers demo from 2026-11-04 (LC 167) is the reference for the look and becomes node 02's first animation.
- **Shared look:** dark ground, JetBrains Mono for code and values, Space Grotesk for titles. Teal for L or the active element, amber for R or the comparison, green for found, grey for eliminated. These tokens live in one shared stylesheet.
- **Shared pieces:** array, pointers, hash map, stack, queue, linked list, tree, graph and grid, DP table, and a code panel that highlights the running line. The `dsa-animate` skill documents them, so each new animation is mostly data plus timing.
- **Step labels:** every animation adds GSAP labels `step-1`, `step-2` and so on at each logical step. The web app uses them for step forward/back and for the Predict exercise (freeze at a step, hide what follows).
- MP4 renders are generated output and gitignored. The app plays the HTML composition directly.

## Web app

Nuxt (latest), TypeScript, pnpm, runs locally with `./dsa app`. It reads `progress.json` and `course/` from the repo and writes `progress.json` through a server route. Motion uses GSAP and motion-v, following Tim's web dev practices.

Pages:
- **Skill tree:** nodes and their prerequisite edges, each with a mastery ring, locked, unlocked or mastered. Clicking a node opens its lesson.
- **Lesson:** the animation player (play/pause, step forward/back, scrub, speed), the lesson text, the template with syntax highlighting, the Predict exercise, and the node's problems with status, grade history, hint ladder and links to LeetCode. The reference solution and its animation are revealed only after an attempt is recorded.
- **Review queue:** problems due today and the coming week. Starting one goes to the problem with its timer.
- **Cheatsheet:** every node's card on one searchable page that prints cleanly.
- **Stats:** streak, problems per grade, mastery per node, time per problem against the 25-minute target.
- **Guide:** how to use the project. Covers the daily routine, the six steps of a node, the `dsa` commands, the Claude skills and when to call each, how grades and reviews work, how to add a problem or regenerate an animation, and how to submit on LeetCode.

## Claude skills (project-level, `.claude/skills/`)

- **`dsa-animate`:** the house style, shared pieces, step-label convention, and the HyperFrames check → snapshot → render loop. Builds on the HyperFrames plugin skills.
- **`dsa-lesson`:** produces a complete node: lesson, cheatsheet card, template, concept animation, problem set with stubs, tests, reference solutions, hints and solution animations, plus the node's entry in the curriculum data.
- **`dsa-coach`:** answers "what's next", runs the tests, reviews Tim's solution the way an interviewer would (correctness, complexity, C++ idiom, edge cases), gives hints one rung at a time without spoiling, and records the grade.
- **`dsa-mock`:** a timed mock interview. Picks an unseen problem from mastered nodes, plays the interviewer, then debriefs.

Installed alongside: the HyperFrames Claude Code plugin (0.9.12) for composition authoring, CLI and registry.

## Constraints

- Linux, g++ 16, Node 24, ffmpeg and Chrome present.
- Personal repo: commit straight to `main`, Tim as the only author.
- Animations must be deterministic: no `Math.random`, no `Date.now`, no network fetches inside a composition.
- No LeetCode statements copied verbatim.

## Left to the builder

- Skill tree rendering library (Vue Flow or hand-drawn SVG), syntax highlighter (Shiki is the natural fit in Nuxt), and the exact data shape of `progress.json` and the curriculum file.
- The problem list for each node, within the rules above.
- Whether the animation player loads compositions in an iframe or mounts them inline.
