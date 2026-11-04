---
id: 11
slug: container-with-most-water
title: Container With Most Water
url: https://leetcode.com/problems/container-with-most-water/
difficulty: medium
role: extra
patterns: [two-pointers]
complexity: O(n) time, O(1) space
hints:
  - "Start with the widest container: the two ends. What limits its height?"
  - "The shorter wall limits the water. Moving the taller wall inward can never help."
  - "l = 0, r = n - 1; record (r - l) * min(h[l], h[r]); move the pointer at the shorter wall."
---

Each value is the height of a vertical wall at that index. Pick two walls that, with the x-axis, hold the most
water and return that amount. 2 to 10^5 walls.
