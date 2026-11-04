---
id: 1832
slug: check-if-the-sentence-is-pangram
title: Check if the Sentence Is Pangram
url: https://leetcode.com/problems/check-if-the-sentence-is-pangram/
difficulty: easy
role: extra
patterns: [stl]
complexity: O(n) time, O(1) space
hints:
  - "There are only 26 letters to track."
  - "A bitset<26> or array<bool, 26> remembers which letters you've seen."
  - "Set bit c - 'a' for each character, then check all 26 are set."
---

Return whether a lowercase string contains every letter of the English alphabet at least once. Length 1 to
1000.
