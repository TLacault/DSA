---
id: 49
slug: group-anagrams
title: Group Anagrams
url: https://leetcode.com/problems/group-anagrams/
difficulty: medium
role: extra
patterns: [hashing, stl]
complexity: O(n · k log k) time, O(n · k) space
hints:
  - "Two words are anagrams when they have the same letters. What single key is equal for all anagrams?"
  - "The sorted word is such a key. Group words in a hash map by that key."
  - "unordered_map<string, vector<string>>: key = sorted copy of the word; then collect the map's values."
---

Group the words that are anagrams of each other. Groups and words inside them can be in any order. Up to 10^4
lowercase words of length 0 to 100.
