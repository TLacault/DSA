class Solution {
public:
    int longestConsecutive(vector<int>& nums) {
        unordered_set<int> s(nums.begin(), nums.end());
        int best = 0;
        for (int x : s) {
            if (s.contains(x - 1)) continue;  // only count from the start of a run: keeps it O(n)
            int len = 1;
            while (s.contains(x + len)) ++len;
            best = max(best, len);
        }
        return best;
    }
};
