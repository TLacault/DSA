---
title: Big-O & the C++ STL toolkit
pattern: stl
summary: Count the work your code does, and know which container makes each operation cheap.
---

Every interview answer ends with "what's the complexity?". Big-O is how you answer: count how the number of
basic steps grows with the input size `n`, keep the biggest term, drop constants.

**The core insight: the right container turns a slow operation into a cheap one, and that is usually the
whole difference between O(n²) and O(n).**

## Reading complexity off code

- One pass over the input: **O(n)**. A loop inside a loop over the same input: **O(n²)**.
- Halving the search space each step (binary search): **O(log n)**. Sorting: **O(n log n)**.
- Space counts too: a `vector` or hash set the size of the input is **O(n)** extra space.

The animation shows why this matters at interview sizes. With `n = 100 000`, an O(n²) loop does 10¹⁰ steps
(far too slow, LeetCode allows roughly 10⁸), O(n log n) does about 1.7·10⁶, O(n) does 10⁵.
Read the constraints first: `n ≤ 10⁵` tells you the intended solution is O(n log n) or better.

## The containers you need, and what each one costs

| Need | Use | Cost |
|---|---|---|
| Indexed list, append at end | `vector<int>` | O(1) index, O(1) amortised `push_back` |
| "Have I seen x?" | `unordered_set<int>` | O(1) average `contains` / `insert` / `erase` |
| Count or index by key | `unordered_map<int, int>` | O(1) average; `m[x]` creates 0 if missing |
| Sorted keys, nearest value | `set` / `map` | O(log n), `lower_bound` |
| Smallest / largest so far | `priority_queue` | O(log n) push/pop, O(1) top |
| Both ends | `deque` | O(1) push/pop front and back |

And the algorithms: `ranges::sort` with a custom comparator, `inclusive_scan` / `accumulate` for sums,
`ranges::any_of`, `min` / `max`. Comparing `pair{a, b}` orders by `a` then breaks ties with `b`, which is the
neatest way to write "sort by count, then by value".

## The problems in this node

Each one is small on purpose: the point is to write the STL call from memory, fast. Running Sum is a
one-liner; Intersection uses a set's `erase` to output each common value once; Sort by Frequency combines a
count map with a custom sort.

## Traps

- `int` overflows past about 2.1·10⁹: sum into `long long` (`0LL` as the start value).
- `unordered_map::operator[]` inserts a key when you only meant to look: use `contains` or `find` to check.
- `v.size()` is unsigned: `v.size() - 1` on an empty vector is huge. Use `ssize(v)`.
