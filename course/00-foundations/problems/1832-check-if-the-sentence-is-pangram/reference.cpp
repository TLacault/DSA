class Solution {
public:
    bool checkIfPangram(string sentence) {
        bitset<26> seen;
        for (char c : sentence) seen.set(c - 'a');
        return seen.all();
    }
};
