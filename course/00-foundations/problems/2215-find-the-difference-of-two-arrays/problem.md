---
id: 2215
slug: find-the-difference-of-two-arrays
title: Find the Difference of Two Arrays
url: https://leetcode.com/problems/find-the-difference-of-two-arrays/
difficulty: easy
role: extra
patterns: [stl]
complexity: O(n + m) time and space
hints:
  - "Turn each array into a set of distinct values."
  - "A value belongs in answer[0] when it is in set 1 and not in set 2."
  - "Build both sets, then filter each against the other."
---

Return two lists: the distinct values of the first array that are missing from the second, and the distinct
values of the second missing from the first. Any order inside each list.
