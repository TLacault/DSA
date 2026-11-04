class Solution {
public:
    vector<int> runningSum(vector<int>& nums) {
        // inclusive_scan writes prefix sums in place: out[i] = nums[0] + ... + nums[i].
        inclusive_scan(nums.begin(), nums.end(), nums.begin());
        return nums;
    }
};
