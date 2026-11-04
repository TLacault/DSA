// Two pointers: two indices that only move inward (or only forward), so the scan is O(n).

// 1. Opposite ends on SORTED input: each comparison discards one end forever.
pair<int, int> pair_in_sorted(const vector<int>& a, int target) {
    int l = 0, r = ssize(a) - 1;
    while (l < r) {
        int s = a[l] + a[r];  // ADAPT: what you compute from both ends
        if (s == target) return {l, r};
        if (s < target) ++l;  // too small: a[l] can't work with anything left of r
        else --r;             // too big: a[r] can't work with anything right of l
    }
    return {-1, -1};
}

// 2. Same direction (read/write): compact the array in place, keep what passes a test.
int keep_if(vector<int>& a, auto keep) {
    int w = 0;
    for (int r = 0; r < ssize(a); ++r)
        if (keep(a[r])) a[w++] = a[r];  // ADAPT: the keep condition
    return w;  // new length
}

// 3. Fix one, two-pointer the rest (3Sum shape): sort, then O(n) scan per fixed index -> O(n^2).
int count_triples(vector<int> a, int target) {
    ranges::sort(a);
    int found = 0;
    for (int i = 0; i + 2 < ssize(a); ++i) {
        if (i && a[i] == a[i - 1]) continue;  // skip duplicate anchors
        int l = i + 1, r = ssize(a) - 1;
        while (l < r) {
            int s = a[i] + a[l] + a[r];
            if (s < target) ++l;
            else if (s > target) --r;
            else { ++found, ++l, --r; while (l < r && a[l] == a[l - 1]) ++l; }
        }
    }
    return found;
}
