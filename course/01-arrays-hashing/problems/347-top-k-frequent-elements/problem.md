---
id: 347
slug: top-k-frequent-elements
title: Top K Frequent Elements
url: https://leetcode.com/problems/top-k-frequent-elements/
difficulty: medium
role: stretch
patterns: [hashing, stl]
complexity: O(n) time, O(n) space
anim: "347"
hints:
  - "First you need every value's count."
  - "Sorting values by count is O(n log n). Counts are between 1 and n: what if you used them as indices?"
  - "Bucket values by count (bucket[c] holds values seen c times), then walk the buckets from n down until you have k."
---

Return the k most frequent values, in any order. The answer is unique. Up to 10^5 values; the follow-up asks
for better than O(n log n).
