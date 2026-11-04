class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> index;  // value -> where we saw it
        for (int i = 0; i < ssize(nums); ++i) {
            // Look up before inserting, so an element never pairs with itself.
            if (auto it = index.find(target - nums[i]); it != index.end()) return {it->second, i};
            index[nums[i]] = i;
        }
        return {};
    }
};
