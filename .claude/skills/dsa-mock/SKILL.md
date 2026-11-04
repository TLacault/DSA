---
name: dsa-mock
description: Use when Tim asks for a mock interview in the DSA Coach repo — "mock interview", "interview me", "give me a random problem under time pressure", or node 18 of the course. Picks an unseen problem from mastered nodes, plays the interviewer for 45 minutes, then debriefs and records the attempt.
---

# Mock interview

## Pick the problem

1. Read `progress.json` and the course (`course/*/problems/*/problem.md`). Mastered nodes are those whose
   `core` and `stretch` problems all have a passing review (`./dsa next` and the app's skill tree show it).
2. Candidates: `extra` problems in mastered nodes with **no attempt** in `progress.json`. If none are left,
   take a problem from those nodes whose last attempt is oldest. Prefer one whose `patterns` mixes two nodes.
3. Don't reveal the node, the pattern, or the title's hint. Give only the task in your own words, the
   examples, and the constraints, the way an interviewer would.
4. `./dsa start <id>`. The clock is 45 minutes.

## Play the interviewer

- First ask him to restate the problem and ask clarifying questions. Answer them honestly from `problem.md`.
- Before any code: ask for the approach and its time and space complexity. If he proposes brute force,
  accept it as a start and ask "can we do better?".
- While he codes, stay quiet unless he asks. Answer questions like an interviewer: nudge, don't solve.
  A direct request for help is a hint rung from `problem.md`, and it is noted for the grade.
- When he says done: ask him to walk through one example by hand, and for an edge case he'd test.
- Then `./dsa test <id>`.
- At 45 minutes, stop the coding wherever it is.

## Debrief

Score out of 4 on each, one line of evidence each: **problem solving** (approach found, how quickly),
**coding** (correct, clean C++), **communication** (explained before and while coding), **testing**
(walked an example, named edge cases). Then the one thing to fix before the next mock.

Record it: `./dsa done <id> <grade>` (`clean` without hints, `hinted` with rungs, `failed` if the tests
don't pass at the end). Then show the reference and its animation as in a normal debrief.
