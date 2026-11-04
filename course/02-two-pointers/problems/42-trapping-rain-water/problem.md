---
id: 42
slug: trapping-rain-water
title: Trapping Rain Water
url: https://leetcode.com/problems/trapping-rain-water/
difficulty: hard
role: extra
patterns: [two-pointers, prefix-sums]
complexity: O(n) time, O(1) space
hints:
  - "Water above index i is min(highest wall to its left, highest wall to its right) - height[i]."
  - "With pointers at both ends, the side with the lower max is the one whose water you already know."
  - "Track leftMax and rightMax; if leftMax < rightMax, add leftMax - h[l] and move l, else do the same on the right."
---

Each value is the height of a bar of width 1. Return how much rain water is trapped between the bars. 1 to
2·10^4 bars.
