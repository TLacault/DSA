---
id: 1
slug: two-sum
title: Two Sum
url: https://leetcode.com/problems/two-sum/
difficulty: easy
role: core
patterns: [hashing]
complexity: O(n) time, O(n) space
anim: "1"
hints:
  - "For each number x you need to know if target - x has already appeared, and where."
  - "A hash map from value to index answers that in O(1)."
  - "Before inserting nums[i], look up target - nums[i]; if found, return both indices."
---

Return the indices of the two numbers that add up to target. Exactly one answer exists and you can't use the
same element twice. The array is not sorted. Up to 10^4 values.
