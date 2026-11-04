## Recognise
- Constraints say `n ≤ 10⁵`: aim for O(n) or O(n log n); `n ≤ 20`: exponential is fine.
- "distinct", "seen before", "appears in both": a hash set.
- "how many times", "most frequent": a count map.
- "sort by … then by …": custom comparator on a pair.

## Template
```cpp
unordered_map<int, int> c; for (int x : nums) ++c[x];          // count
unordered_set<int> s(a.begin(), a.end()); s.contains(x);        // membership
ranges::sort(v, [&](int a, int b) { return pair{c[a], a} < pair{c[b], b}; });
auto it = orderedSet.lower_bound(x);                            // first >= x
priority_queue<int, vector<int>, greater<>> minHeap;            // min-heap
long long sum = accumulate(v.begin(), v.end(), 0LL);
```

## Pitfalls
- `int` overflow: accumulate into `long long`.
- `m[x]` inserts missing keys: check with `contains` / `find`.
- `v.size() - 1` underflows on empty: use `ssize(v)`.
- Default `priority_queue` is a max-heap.
