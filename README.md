<img src=".github/readme/banner.webp" alt="DSA Coach: a visual course for technical interviews" width="100%">

<p align="center">
  <img src="https://img.shields.io/badge/C%2B%2B-23-c9f26b?style=flat-square&logo=cplusplus&logoColor=white" alt="C++23">
  <img src="https://img.shields.io/badge/Nuxt-4-6fe3d0?style=flat-square&logo=nuxt&logoColor=white" alt="Nuxt 4">
  <img src="https://img.shields.io/badge/tests-doctest%20%2B%20sanitizers-8cb7ff?style=flat-square" alt="doctest and sanitizers">
</p>

A course I built to prepare for technical interviews, the way I wish I'd been taught data structures and algorithms: **see the mechanism first, then write it from a blank file, then come back to it until it sticks.**

Each pattern is a node in a skill tree. Every node has an animation you can step through, a short lesson, a cheatsheet card, a C++23 template, and LeetCode problems with tests. Every attempt gets a grade, and the problem comes back for review after 1, 3, 7, 21 and 60 days.

<img src=".github/readme/anim.webp" alt="The Two Pointers animation stepping through Two Sum II" width="100%">

<sub>The Two Pointers node: each step of the animation is synced with the line of code it runs.</sub>

## How a node works

| Step | What you do | Why |
|---|---|---|
| **Watch** | Play the animation, then step through it with `←` `→` | See the mechanism before any code |
| **Read** | The lesson, the cheatsheet card, the C++ template | Name the invariant; keep a reusable skeleton |
| **Predict** | The animation freezes before a decision: say what happens next, then reveal | Recalling beats rewatching |
| **Solve** | Warm-up, core, stretch: 25 minutes each, from a blank file | The stretch reuses an earlier pattern |
| **Debrief** | Unlocks once you record an attempt: reference solution and its animation | Compare, don't copy |
| **Review** | The problem comes back after 1, 3, 7, 21, 60 days | Spaced recall is what makes it stick |

A node is **mastered** once its core and stretch problems have each passed a review. Mastering a node unlocks the nodes that build on it.

<table>
  <tr>
    <td width="50%"><img src=".github/readme/home.webp" alt="Skill tree and what's due"><br><b>Skill tree</b> · what's due today, and the course as a graph of patterns.</td>
    <td width="50%"><img src=".github/readme/cheatsheet.webp" alt="Cheatsheet"><br><b>Cheatsheet</b> · every pattern on one printable page: how to recognise it, the template, the pitfalls.</td>
  </tr>
  <tr>
    <td width="50%"><img src=".github/readme/stats.webp" alt="Stats"><br><b>Stats</b> · streak, attempts by grade, time per attempt, mastery by node.</td>
    <td width="50%" valign="top">
      <b>The course so far</b><br><br>
      19 nodes planned, from Big-O and the STL to graphs and dynamic programming. The first three are written: <i>Big-O &amp; the C++ STL toolkit</i>, <i>Arrays &amp; Hashing</i> and <i>Two Pointers</i>, 15 problems in all.
    </td>
  </tr>
</table>

## The `dsa` command

Everything runs from the repo root.

```bash
./dsa next                    # what to do now: due reviews first, then the next step
./dsa start 167               # start the 25-minute timer and print the file to edit
./dsa test 167                # build your solution.cpp and run its tests (ASan + UBSan on)
./dsa done 167 clean          # record the attempt: clean, hinted, peeked or failed
./dsa review                  # reset every due problem to its stub, so you start blank
./dsa app                     # the web app on http://localhost:3417
./dsa render 02-two-pointers  # render a node's animations to MP4
```

Problem ids are LeetCode numbers: `167`, `0167` and `167-two-sum-ii` all work.

## Setup

Needs g++ 14 or newer (C++23), CMake 3.28+, Node 24+ and pnpm. Rendering animations to video also needs ffmpeg and Chrome.

```bash
pnpm install && (cd app && pnpm install)   # once
./dsa next
```

## How it's built

- **Problems** live in `course/<node>/problems/<id>/`: a stub, a reference solution and [doctest](https://github.com/doctest/doctest) tests, built by CMake with sanitizers on.
- **Animations** are HTML compositions timed with GSAP (HyperFrames). The app plays them in the browser, and the same files render to MP4.
- **The app** is Nuxt 4. It reads the course and your progress straight from the repo, so your progress is a plain JSON file next to the course.
- **The CLI** is plain TypeScript run by Node, with tests (`pnpm test`).

More detail: [`docs/GUIDE.md`](docs/GUIDE.md) (how to use it, also the Guide page in the app) and [`docs/DESIGN.md`](docs/DESIGN.md) (why it's built this way).

The 2024 C++ library that used to live here is on the `archive/2024-library` branch.
