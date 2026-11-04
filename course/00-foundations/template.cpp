// STL toolkit: the containers and calls you reach for in almost every interview problem.

// Count occurrences. operator[] default-inits missing keys to 0. O(n).
unordered_map<int, int> counts(const vector<int>& nums) {
    unordered_map<int, int> c;
    for (int x : nums) ++c[x];
    return c;
}

// Distinct values with O(1) membership: contains / insert / erase.
bool has_common(const vector<int>& a, const vector<int>& b) {
    unordered_set<int> s(a.begin(), a.end());
    return ranges::any_of(b, [&](int x) { return s.contains(x); });
}

// Sort by a custom key: compare tuples to get "by key, then tie-breaker". O(n log n).
void sort_by_key(vector<int>& v, unordered_map<int, int>& key) {
    ranges::sort(v, [&](int a, int b) { return pair{key[a], a} < pair{key[b], b}; });  // ADAPT: the key
}

// Ordered map / set when you need sorted iteration or lower_bound: O(log n) per op.
int first_at_least(const set<int>& s, int x) {
    auto it = s.lower_bound(x);
    return it == s.end() ? -1 : *it;
}

// Min-heap of pairs: top() is the smallest. Default priority_queue is a max-heap.
using MinHeap = priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>>;

// Deque: O(1) push/pop at both ends (sliding windows, BFS with 0/1 weights).
int deque_demo() {
    deque<int> d{2, 3};
    d.push_front(1), d.push_back(4);
    return d.front() + d.back();  // 5
}

// Prefix sums in place and the total of a range.
long long total(const vector<int>& v) { return accumulate(v.begin(), v.end(), 0LL); }  // 0LL: no int overflow
