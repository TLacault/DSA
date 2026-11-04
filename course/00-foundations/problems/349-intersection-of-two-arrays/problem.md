---
id: 349
slug: intersection-of-two-arrays
title: Intersection of Two Arrays
url: https://leetcode.com/problems/intersection-of-two-arrays/
difficulty: easy
role: core
patterns: [stl]
complexity: O(n + m) time, O(n) space
anim: "349"
hints:
  - "Each value appears at most once in the answer, however often it repeats."
  - "Put one array in an unordered_set; membership checks are O(1)."
  - "Scan the second array and erase each hit from the set as you output it, so it can't be output twice."
---

Given two integer arrays, return the distinct values that appear in both, in any order. Each array has 1 to
1000 values between 0 and 1000.
