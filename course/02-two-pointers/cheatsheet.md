## Recognise
- The array is sorted (or you're allowed to sort it) and you need a pair / triple with a property.
- "In place", "O(1) extra space" on an array or string.
- Palindromes, reversing, comparing from both ends.
- A brute force over pairs where one comparison tells you which side can't work.

## Template
```cpp
int l = 0, r = ssize(a) - 1;
while (l < r) {
    int s = a[l] + a[r];
    if (s == target) return {l, r};
    if (s < target) ++l;   // a[l] too small for every partner left
    else --r;              // a[r] too big for every partner left
}
// 3Sum: sort, for i: skip a[i] == a[i-1], then the loop above on [i+1, n-1]
```

## Pitfalls
- `while (l < r)`, not `<=`: an element can't pair with itself.
- Skip duplicates *after* a hit (`while (l < r && a[l] == a[l-1]) ++l`) or 3Sum repeats triplets.
- Sorting loses original indices: if the answer needs them, use hashing.
- `ssize(a) - 1`, not `a.size() - 1`, so an empty array doesn't underflow.
