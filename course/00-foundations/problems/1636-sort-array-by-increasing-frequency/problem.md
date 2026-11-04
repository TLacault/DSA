---
id: 1636
slug: sort-array-by-increasing-frequency
title: Sort Array by Increasing Frequency
url: https://leetcode.com/problems/sort-array-by-increasing-frequency/
difficulty: easy
role: stretch
patterns: [stl]
complexity: O(n log n) time, O(n) space
anim: "1636"
hints:
  - "You need each value's count before you can compare two values."
  - "Count with an unordered_map, then sort with a custom comparator."
  - "Compare (count[a], -a) < (count[b], -b): fewer occurrences first, ties by larger value first."
---

Sort the array so that values that occur less often come first. When two values occur equally often, the
larger value comes first. 1 to 100 values between -100 and 100.
