class Solution {
public:
    bool isPalindrome(string s) {
        int l = 0, r = ssize(s) - 1;
        auto ok = [](char c) { return isalnum(static_cast<unsigned char>(c)); };
        while (l < r) {
            if (!ok(s[l])) { ++l; continue; }
            if (!ok(s[r])) { --r; continue; }
            if (tolower(s[l]) != tolower(s[r])) return false;
            ++l, --r;  // both ends matched: shrink the window from both sides
        }
        return true;
    }
};
