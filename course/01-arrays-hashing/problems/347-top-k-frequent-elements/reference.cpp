class Solution {
public:
    vector<int> topKFrequent(vector<int>& nums, int k) {
        unordered_map<int, int> count;
        for (int x : nums) ++count[x];
        // A count is at most n, so counts can index buckets: no sort needed.
        vector<vector<int>> bucket(nums.size() + 1);
        for (auto [x, c] : count) bucket[c].push_back(x);
        vector<int> out;
        for (int c = ssize(bucket) - 1; c > 0 && ssize(out) < k; --c)
            for (int x : bucket[c]) out.push_back(x);
        out.resize(k);
        return out;
    }
};
