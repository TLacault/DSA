## Recognise
- "Find a pair / partner" in an unsorted array: complement lookup.
- "Duplicate", "seen before", "first unique": hash set or count map.
- "Most frequent", "top k": count map, then bucket by count.
- "Group things that are equivalent": hash map keyed by a canonical form.
- Brute force is a nested loop and `n ≤ 10⁵`.

## Template
```cpp
unordered_map<int, int> index;                 // value -> index
for (int i = 0; i < ssize(nums); ++i) {
    if (auto it = index.find(target - nums[i]); it != index.end())
        return {it->second, i};               // look up BEFORE inserting
    index[nums[i]] = i;
}
unordered_map<string, vector<string>> groups;  // group by canonical key
for (auto& w : words) { auto k = w; ranges::sort(k); groups[k].push_back(w); }
```

## Pitfalls
- Inserting before the lookup lets an element pair with itself.
- `map[x]` on a missing key inserts it: use `contains` / `find` to test.
- Hash lookups are O(1) *average*: say so.
- Small alphabets: `array<int, 26>` beats a hash map.
