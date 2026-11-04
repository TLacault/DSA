---
id: 125
slug: valid-palindrome
title: Valid Palindrome
url: https://leetcode.com/problems/valid-palindrome/
difficulty: easy
role: warmup
patterns: [two-pointers]
complexity: O(n) time, O(1) space
hints:
  - "A palindrome reads the same from both ends. Compare from both ends at once."
  - "Put l at the start and r at the end; skip characters that aren't letters or digits."
  - "While l < r: skip non-alphanumerics on each side, compare tolower(s[l]) with tolower(s[r]), move both inward."
---

After lowercasing and removing everything that isn't a letter or digit, does the string read the same forwards
and backwards? Length 1 to 2·10^5.
