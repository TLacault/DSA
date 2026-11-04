class Solution {
public:
    int trap(vector<int>& height) {
        int l = 0, r = ssize(height) - 1, leftMax = 0, rightMax = 0, water = 0;
        while (l < r) {
            leftMax = max(leftMax, height[l]);
            rightMax = max(rightMax, height[r]);
            // The lower max bounds the water on its side, whatever lies between.
            if (leftMax < rightMax) water += leftMax - height[l++];
            else water += rightMax - height[r--];
        }
        return water;
    }
};
