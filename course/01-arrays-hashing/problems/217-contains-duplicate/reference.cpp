class Solution {
public:
    bool containsDuplicate(vector<int>& nums) {
        unordered_set<int> seen;
        // insert(...).second is false when the value was already there.
        for (int x : nums) if (!seen.insert(x).second) return true;
        return false;
    }
};
