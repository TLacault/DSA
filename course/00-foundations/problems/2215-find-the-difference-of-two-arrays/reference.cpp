class Solution {
public:
    vector<vector<int>> findDifference(vector<int>& nums1, vector<int>& nums2) {
        unordered_set<int> a(nums1.begin(), nums1.end()), b(nums2.begin(), nums2.end());
        vector<vector<int>> out(2);
        for (int x : a) if (!b.contains(x)) out[0].push_back(x);
        for (int x : b) if (!a.contains(x)) out[1].push_back(x);
        return out;
    }
};
