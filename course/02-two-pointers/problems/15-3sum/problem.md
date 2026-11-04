---
id: 15
slug: 3sum
title: 3Sum
url: https://leetcode.com/problems/3sum/
difficulty: medium
role: stretch
patterns: [two-pointers, stl]
complexity: O(n²) time, O(1) extra space
anim: "15"
hints:
  - "Fix one number; the other two must sum to its negative. That's a problem you've solved."
  - "Sort first. For each i, run Two Sum II (two pointers) on the part to its right with target -nums[i]."
  - "Skip a nums[i] equal to the previous one, and after a hit move l past equal values, so no triplet repeats."
---

Return every distinct triplet of values (from three different positions) that sums to zero. The answer must
not contain duplicate triplets; order doesn't matter. 3 to 3000 values.
