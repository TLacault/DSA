class Solution {
public:
    vector<vector<string>> groupAnagrams(vector<string>& strs) {
        unordered_map<string, vector<string>> groups;
        for (auto& s : strs) {
            string key = s;
            ranges::sort(key);  // every anagram sorts to the same key
            groups[key].push_back(s);
        }
        vector<vector<string>> out;
        for (auto& [_, g] : groups) out.push_back(std::move(g));
        return out;
    }
};
