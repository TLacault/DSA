---
id: 128
slug: longest-consecutive-sequence
title: Longest Consecutive Sequence
url: https://leetcode.com/problems/longest-consecutive-sequence/
difficulty: medium
role: extra
patterns: [hashing]
complexity: O(n) time, O(n) space
hints:
  - "Sorting gives O(n log n). The problem asks for O(n): you need O(1) checks for 'is x + 1 present?'."
  - "Put everything in an unordered_set. Only start counting from a value that begins a run."
  - "x starts a run when x - 1 is not in the set; from there count x + 1, x + 2, … Each value is visited at most twice."
---

Return the length of the longest run of consecutive integers (like 1, 2, 3, 4) that can be formed from the
array's values, in any order. Must be O(n). Up to 10^5 values.
