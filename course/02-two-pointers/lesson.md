---
title: Two Pointers
pattern: two-pointers
summary: Two indices that only move one way, each step ruling out part of the input for good.
---

Hashing found pairs in O(n) time with O(n) memory. When the input is **sorted**, you can do it with O(1)
memory: put one pointer at each end and let the comparison tell you which one to move.

**The core insight: in sorted input, if `a[l] + a[r]` is too big, `a[r]` is too big with every remaining
partner, so you can drop it. Each step eliminates one candidate forever, which makes the scan O(n).**

## Walkthrough: Two Sum II

The animation runs `[1, 3, 4, 6, 8, 11, 15]` with target 10. `1 + 15 = 16` is too big: 15 can't pair with
anything, since 1 is already the smallest partner left, so R moves left. `1 + 11`, still too big. `1 + 8 = 9`
is too small: 1 can't reach 10 with anything ≤ 8, so L moves right. Five eliminations later `4 + 6 = 10`.
The greyed-out cells are the proof: every discarded value was ruled out by a comparison.

## Three shapes

1. **Opposite ends** (sorted input or symmetric checks): Two Sum II, Valid Palindrome, Container With Most
   Water. Move the pointer whose side can't improve the answer.
2. **Same direction, read/write**: a fast pointer reads, a slow pointer writes what you keep. Removing
   duplicates or zeros in place, O(1) space.
3. **Fix one, two-pointer the rest**: sort, loop an anchor `i`, run opposite-ends on the part after it.
   3Sum is this: O(n²) instead of O(n³), and sorting makes skipping duplicates easy.

## Complexity

O(n) for one scan (each pointer moves at most n times), O(1) extra space. Add O(n log n) if you have to sort
first: still better than O(n²).

## When not to use it

- Unsorted input where you must return original indices: sorting loses them. Use hashing (Two Sum).
- You need every pair, not one: the output itself can be O(n²).
- The "move which pointer?" question has no safe answer: then it's not this pattern.
