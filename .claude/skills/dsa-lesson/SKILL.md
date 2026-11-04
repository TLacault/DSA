---
name: dsa-lesson
description: Use when generating or extending a DSA Coach node (a topic in course/curriculum.json) — "make the lesson for 03", "generate the next node", "add a problem to sliding window". Produces the lesson, cheatsheet card, C++ template, concept animation, and the warm-up/core/stretch problem set with stubs, tests, references, hints and solution animations.
---

# Generate a DSA Coach node

One run = one node. Read `docs/DESIGN.md` (sections "How a node is learned" and "Curriculum") first,
then the finished nodes before this one: match their voice, length and layout. `course/02-two-pointers/`
is the reference node.

## Output, all under `course/<node-id>/`

| File | Content |
|---|---|
| `lesson.md` | Frontmatter `title`, `pattern`, `summary` (one line). Body ≤ 600 words: the problem shape that calls for this pattern, the core insight (the invariant, in one sentence, bolded), a walkthrough that matches the concept animation, complexity, when NOT to use it. Second person, plain words, no filler. |
| `cheatsheet.md` | Exactly three `##` sections: `Recognise` (3–5 bullet signals from problem statements), `Template` (the C++ from `template.cpp`, trimmed), `Pitfalls` (3–5 bullets of real bugs: off-by-one, overflow, duplicates…). Fits on half a printed page. |
| `template.cpp` | The reusable C++23 skeleton of the pattern, comments marking the parts you adapt. Must compile under `lc.hpp` (it is built as target `tpl<NN>`). Free functions, no `main`. |
| `anim/concept.html` | Concept animation, follow the `dsa-animate` skill. |
| `problems/<id>-<slug>/` | One folder per problem, see below. |

## Problems

Pick from Blind 75 / NeetCode 150 / Grind 169. Per node: one `warmup` (the template almost verbatim, easy),
one `core` (the standard form, easy/medium), one `stretch` (medium/hard, **must also use a pattern from an
earlier node**, listed in `patterns`), and two `extra` for more practice. Check `course/*/problems` so no
LeetCode id is used twice.

Each folder holds:

- `problem.md` — frontmatter:
  ```yaml
  id: 167
  slug: two-sum-ii
  title: Two Sum II - Input Array Is Sorted
  url: https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/
  difficulty: medium          # easy | medium | hard
  role: core                  # warmup | core | stretch | extra
  patterns: [two-pointers]    # node patterns used; stretch lists an earlier one too
  complexity: O(n) time, O(1) space
  anim: concept               # optional: animation file name in ../../anim/ for this problem
  hints: [three strings]      # rung 1 points at the observation, 2 at the technique, 3 almost the algorithm
  ```
  then 2–4 sentences restating the task **in your own words** (never paste LeetCode's statement), with
  constraints that matter (sizes, value ranges, "exactly one answer").
- `solution.cpp` — stub: `class Solution { public: <exact LeetCode signature> { return {}; } };` (a body that
  compiles and returns a default). No includes: `tests.cpp` includes `lc.hpp` first.
- `reference.cpp` — the model solution: idiomatic C++23, the complexity stated in `problem.md`, a one-line
  comment above the key step saying *why* it works.
- `tests.cpp`:
  ```cpp
  #include "lc.hpp"
  #include DSA_SOLUTION_FILE
  static auto run(vector<int> nums, int target) { return Solution{}.twoSum(nums, target); }
  TEST_CASE("example 1") { CHECK(run({2, 7, 11, 15}, 9) == vector{1, 2}); }
  ```
  LeetCode's examples plus at least two edge cases (empty/single element, duplicates, negatives, max sizes
  where overflow matters). When any order is accepted, normalise (sort) before comparing. Use `linked()`,
  `tree()`, `null` from `lc.hpp` for lists and trees.

Solution animations: one `anim/<id>.html` each for `core` and `stretch` on the first LeetCode example,
with the reference code in the code panel; set `anim: <id>` in `problem.md`. If the concept animation
already walks the core problem, set `anim: concept` instead of making a second one.

## Done when

```bash
cmake -B build >/dev/null && cmake --build build          # every stub, reference and template compiles
for id in <ids>; do ./dsa test $id --ref || exit 1; done  # every reference passes
./dsa check <node>                                        # every animation: Check passed
./dsa snapshot <node>/<name> --at …                       # contact sheets read, layouts right
pnpm test                                                 # course loader still parses everything
```

Then commit as `content: node NN <topic>`.
