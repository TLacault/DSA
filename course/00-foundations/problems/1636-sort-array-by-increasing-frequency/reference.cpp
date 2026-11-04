class Solution {
public:
    vector<int> frequencySort(vector<int>& nums) {
        unordered_map<int, int> count;
        for (int x : nums) ++count[x];
        // Comparing tuples orders by the first key, then breaks ties with the second.
        ranges::sort(nums, [&](int a, int b) { return pair{count[a], -a} < pair{count[b], -b}; });
        return nums;
    }
};
