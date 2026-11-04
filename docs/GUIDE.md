## The daily routine

About an hour a day. In this order:

1. **Reviews first.** Open **Reviews** (the badge in the header counts what's due) or run `./dsa next`.
   A review is a problem you solved before: you re-solve it from a blank file, against the clock.
2. **Then new work.** `./dsa next` tells you the step: learn a new node, or solve its next problem.
3. **Record every attempt**, honestly. The schedule only works if the grades are true.

Start each session in Claude Code with "what's next?": the `dsa-coach` skill runs `./dsa next` and
walks you through it.

## The six steps of a node

Each node in the skill tree is one pattern. Its page walks you through:

| Step | What you do | Why |
|---|---|---|
| **Watch** | Play the concept animation, then step through it with `←` `→` | See the mechanism before any code |
| **Read** | The lesson, the cheatsheet card, the C++ template | Name the invariant; keep a reusable skeleton |
| **Predict** | The animation freezes before a decision: say what happens next, then reveal | Recalling beats rewatching |
| **Solve** | Warm-up, core, stretch: 25 minutes each, from a blank file | The stretch reuses an earlier pattern |
| **Debrief** | Unlocks once you record an attempt: reference solution + its animation | Compare, don't copy |
| **Review** | The problem comes back after 1, 3, 7, 21, 60 days | Spaced recall is what makes it stick |

A node is **mastered** when its core and stretch problems have each passed a review (a passing
attempt on or after the day it was due). Mastering a node unlocks the nodes that build on it. The
lock is soft: you can open any node.

## Grades and the review schedule

| Grade | Means | Next review |
|---|---|---|
| `clean` | Solved with no hints | next interval: 1 → 3 → 7 → 21 → 60 days |
| `hinted` | Solved after one or more hints | next interval, same as clean |
| `peeked` | Looked at a solution | back to 1 day |
| `failed` | Didn't get there | back to 1 day |

Solving the same problem twice on one day doesn't count as a review. Only a passing attempt on a
day the problem is due moves it to the next interval.

## The `dsa` command

Run from the repo root.

| Command | Does |
|---|---|
| `./dsa next` | What to do now: due reviews first, then the next step in your current node |
| `./dsa start <id>` | Starts the 25-minute timer on a problem and prints the file to edit |
| `./dsa test <id>` | Builds your `solution.cpp` and runs its tests (sanitizers on) |
| `./dsa test <id> --ref` | Same tests against the reference solution |
| `./dsa done <id> <grade>` | Records the attempt (`clean`, `hinted`, `peeked`, `failed`) and schedules the review |
| `./dsa review` | Resets every due problem's `solution.cpp` to its stub, so you start blank |
| `./dsa app` | Starts this app at <http://localhost:3417> |
| `./dsa check <node>[/name]` | Lints an animation (layout, readability, timing) |
| `./dsa snapshot <node>/<name> --at 2,5` | Saves PNG frames of an animation to look at |
| `./dsa render <node>[/name]` | Renders animations to MP4 in `course/<node>/anim/out/` |

Problem ids are LeetCode numbers: `167`, `0167` and `167-two-sum-ii` all work.
`./dsa review` won't touch a solution file with uncommitted changes: commit your attempt first.

## Writing a solution

Each problem lives in `course/<node>/problems/<id>-<slug>/`:

- `problem.md`: the task in our words, the LeetCode link, three hints.
- `solution.cpp`: **yours**. It starts as a stub with the LeetCode signature. No includes needed:
  everything LeetCode gives you (`vector`, `unordered_map`, `ListNode`, `TreeNode`…) is already there.
- `tests.cpp`: LeetCode's examples plus edge cases.
- `reference.cpp`: the model solution. Don't open it before you've recorded an attempt.

Write it, `./dsa test <id>` until green, then submit the same code on LeetCode for the official verdict.
Then `./dsa done <id> <grade>` (or the **Record an attempt** button on the problem's card).

## The Claude skills

Talk to Claude Code in this repo; these skills load on their own when the request fits.

| Skill | Say | It |
|---|---|---|
| `dsa-coach` | "what's next?", "check my solution", "give me a hint", "I solved 167" | Runs the CLI, reviews your code like an interviewer, gives one hint rung at a time, records the grade |
| `dsa-mock` | "mock interview" | Picks an unseen problem from your mastered nodes, plays the interviewer for 45 minutes, scores you |
| `dsa-lesson` | "generate node 03", "add a problem to sliding window" | Writes a node: lesson, cheatsheet, template, animations, problems with tests and references |
| `dsa-animate` | "animate binary search", "fix the 3Sum animation" | Builds or edits an animation with the house kit |

Nodes are generated one at a time, just ahead of where you are. When `./dsa next` says a node has no
problems yet, ask for `dsa-lesson` on it.

## Adding a problem or an animation

- **A problem:** ask Claude ("add LeetCode 26 to two pointers as an extra"); `dsa-lesson` writes the
  folder. By hand: copy an existing problem folder, edit `problem.md`, the stub, tests and reference,
  then `./dsa test <id> --ref` must pass.
- **An animation:** ask Claude with `dsa-animate`. Compositions live in `course/<node>/anim/*.html` and
  use the kit in `course/_kit/` (`gallery.html` shows every piece). After editing:
  `./dsa check <node>/<name>`, `./dsa snapshot …` to look at it, `./dsa render …` for an MP4.
  The app plays the HTML directly, so a render is only needed to share a video.

## Keyboard

In an animation player (click it first): `Space` play/pause, `←` previous step, `→` next step.
