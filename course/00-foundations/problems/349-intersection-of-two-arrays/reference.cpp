class Solution {
public:
    vector<int> intersection(vector<int>& nums1, vector<int>& nums2) {
        unordered_set<int> seen(nums1.begin(), nums1.end());
        vector<int> out;
        // erase returns 1 only the first time, so each common value is output once.
        for (int x : nums2) if (seen.erase(x)) out.push_back(x);
        return out;
    }
};
