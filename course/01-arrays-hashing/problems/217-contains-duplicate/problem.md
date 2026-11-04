---
id: 217
slug: contains-duplicate
title: Contains Duplicate
url: https://leetcode.com/problems/contains-duplicate/
difficulty: easy
role: warmup
patterns: [hashing]
complexity: O(n) time, O(n) space
hints:
  - "Comparing every pair works but is O(n²). What do you need to remember about the values you've passed?"
  - "Keep the values seen so far in an unordered_set."
  - "For each value: if it's already in the set, return true; otherwise insert it."
---

Return true if any value appears at least twice in the array. Up to 10^5 values.
