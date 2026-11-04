class Solution {
public:
    vector<vector<int>> threeSum(vector<int>& nums) {
        ranges::sort(nums);
        vector<vector<int>> out;
        for (int i = 0; i < ssize(nums) - 2; ++i) {
            if (i > 0 && nums[i] == nums[i - 1]) continue;  // same first value -> same triplets
            int l = i + 1, r = ssize(nums) - 1;
            while (l < r) {  // Two Sum II on the sorted suffix, target -nums[i]
                int s = nums[i] + nums[l] + nums[r];
                if (s < 0) ++l;
                else if (s > 0) --r;
                else {
                    out.push_back({nums[i], nums[l], nums[r]});
                    ++l, --r;
                    while (l < r && nums[l] == nums[l - 1]) ++l;
                }
            }
        }
        return out;
    }
};
