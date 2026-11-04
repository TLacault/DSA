---
title: Arrays & Hashing
pattern: hashing
summary: Remember what you've seen in a hash map so one pass replaces a nested loop.
---

The slow version of most array problems compares every element with every other: O(n²). Hashing removes the
inner loop. As you scan, you store what you've seen in an `unordered_map` or `unordered_set`, and each
"have I seen what I need?" question costs O(1) instead of a scan.

**The core insight: if, at index i, you can say exactly which earlier value would complete the answer, store
the earlier values in a hash map and look that value up.**

## Walkthrough: Contains Duplicate

The animation scans `[3, 1, 4, 1, 5]`. For each value it asks the set "seen it?". 3: no, insert. 1: no,
insert. 4: no, insert. 1: yes, return true. One pass, O(n) time, O(n) space for the set. The nested-loop
version would have compared pairs until it hit (1, 1).

Two Sum is the same scan with a twist: at value `x` the question is "have I seen `target - x`?", and the
map stores *where* you saw each value, so you can return indices.

## Three shapes of hashing problem

1. **Seen-before / complement**: store values (or indices) as you go and look up the partner you need.
   Look up *before* inserting so an element never pairs with itself.
2. **Frequency count**: `++count[x]` for every value, then reason about the counts. Counts are at most `n`,
   so they can index buckets: Top K Frequent becomes O(n) without sorting.
3. **Group by key**: compute a canonical key (sorted letters, a tuple of counts) and push each item into
   `groups[key]`. Group Anagrams is this shape.

## Complexity

O(n) time on average, O(n) extra space. Hash lookups are O(1) on average, not worst case; that's accepted
in interviews, but say "average".

## When not to use it

- The input is sorted and you need O(1) space: two pointers (next node) do it without a map.
- You need ordered keys or "the closest value": `map` / `set` with `lower_bound`, O(log n).
- Values are small integers (letters, 0–1000): a plain `array<int, 26>` or `vector<int>` is a faster map.
