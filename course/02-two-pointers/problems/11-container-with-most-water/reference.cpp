class Solution {
public:
    int maxArea(vector<int>& height) {
        int l = 0, r = ssize(height) - 1, best = 0;
        while (l < r) {
            best = max(best, (r - l) * min(height[l], height[r]));
            // The shorter wall caps every container it's part of from here: drop it.
            if (height[l] < height[r]) ++l;
            else --r;
        }
        return best;
    }
};
