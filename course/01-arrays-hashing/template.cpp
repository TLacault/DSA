// Hashing: trade O(n) memory for O(1) lookups so one pass replaces nested loops.

// 1. Seen-before: have I met this value (or its complement) already?
vector<int> pair_with_sum(const vector<int>& nums, int target) {
    unordered_map<int, int> index;  // value -> index where it was seen
    for (int i = 0; i < ssize(nums); ++i) {
        int need = target - nums[i];  // ADAPT: what partner are you looking for?
        if (auto it = index.find(need); it != index.end()) return {it->second, i};
        index[nums[i]] = i;  // insert AFTER the lookup so an element never pairs with itself
    }
    return {};
}

// 2. Frequency count: how often does each value occur?
unordered_map<int, int> frequency(const vector<int>& nums) {
    unordered_map<int, int> c;
    for (int x : nums) ++c[x];
    return c;
}

// 3. Group by a canonical key: everything with the same key lands in one bucket.
vector<vector<string>> group_by_key(const vector<string>& words) {
    unordered_map<string, vector<string>> groups;
    for (const auto& w : words) {
        string key = w;
        ranges::sort(key);  // ADAPT: the key that is equal for items of one group
        groups[key].push_back(w);
    }
    vector<vector<string>> out;
    for (auto& [_, g] : groups) out.push_back(g);
    return out;
}

// 4. Bucket by count when counts are bounded by n: O(n) instead of sorting.
vector<vector<int>> buckets_by_count(const unordered_map<int, int>& count, int n) {
    vector<vector<int>> b(n + 1);
    for (auto [x, c] : count) b[c].push_back(x);
    return b;
}
