---
id: 1480
slug: running-sum
title: Running Sum of 1d Array
url: https://leetcode.com/problems/running-sum-of-1d-array/
difficulty: easy
role: warmup
patterns: [stl]
complexity: O(n) time, O(1) extra space
hints:
  - "Each output value is the previous output plus one input value."
  - "You can overwrite the input as you go: keep a running total."
  - "nums[i] += nums[i-1] for i from 1, or std::inclusive_scan in place."
---

Return the array whose i-th value is the sum of the first i+1 values of the input. The input has 1 to 1000
integers.
