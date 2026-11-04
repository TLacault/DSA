---
id: 167
slug: two-sum-ii
title: Two Sum II - Input Array Is Sorted
url: https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/
difficulty: medium
role: core
patterns: [two-pointers]
complexity: O(n) time, O(1) space
anim: concept
hints:
  - The array is sorted. What does comparing the sum of the smallest and largest value tell you?
  - Put one pointer at each end. If the sum is too big, which end can never be part of the answer?
  - Move left forward when the sum is too small, right backward when it's too big. Each move rules out one index for good, so it's O(n).
---

Given a sorted array and a target, return the 1-based indices of the two numbers that add up to the target. Exactly one answer exists, you can't use the same element twice, and you must use O(1) extra space.
