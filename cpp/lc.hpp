// LeetCode-style environment: everything LeetCode gives you for free, plus builders
// so tests read like LeetCode examples: tree({3, 9, 20, null, null, 15, 7}).
#pragma once
#include <bits/stdc++.h>
#include <doctest/doctest.h>
using namespace std;

inline constexpr nullopt_t null = nullopt;

#ifdef __SANITIZE_ADDRESS__
// LeetCode-style code leaks nodes freely; keep ASan for real memory bugs only.
// Safe here because every test binary is a single translation unit.
extern "C" const char* __asan_default_options() { return "detect_leaks=0"; }
#endif

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* n = nullptr) : val(x), next(n) {}
};

struct TreeNode {
    int val;
    TreeNode *left, *right;
    TreeNode(int x = 0, TreeNode* l = nullptr, TreeNode* r = nullptr) : val(x), left(l), right(r) {}
};

// ponytail: builders leak their nodes, fine for one-shot test binaries.
inline ListNode* linked(const vector<int>& v) {
    ListNode* head = nullptr;
    for (auto it = v.rbegin(); it != v.rend(); ++it) head = new ListNode(*it, head);
    return head;
}

inline vector<int> to_vec(ListNode* h) {
    vector<int> out;
    for (; h; h = h->next) out.push_back(h->val);
    return out;
}

inline TreeNode* tree(const vector<optional<int>>& lvl) {
    if (lvl.empty() || !lvl[0]) return nullptr;
    auto* root = new TreeNode(*lvl[0]);
    queue<TreeNode*> q{{root}};
    for (size_t i = 1; i < lvl.size(); ) {
        TreeNode* cur = q.front(); q.pop();
        for (TreeNode** child : {&cur->left, &cur->right}) {
            if (i < lvl.size() && lvl[i]) q.push(*child = new TreeNode(*lvl[i]));
            ++i;
        }
    }
    return root;
}

inline vector<optional<int>> to_level(TreeNode* root) {
    vector<optional<int>> out;
    queue<TreeNode*> q{{root}};
    while (!q.empty()) {
        TreeNode* n = q.front(); q.pop();
        if (!n) { out.push_back(null); continue; }
        out.push_back(n->val);
        q.push(n->left);
        q.push(n->right);
    }
    while (!out.empty() && !out.back()) out.pop_back();
    return out;
}

// For answers accepted "in any order": compare sorted(got) == sorted(want).
template <class V> V sorted(V v) { ranges::sort(v); return v; }
// Groups in any order, items in any order: sort each group, then the groups.
template <class T> vector<vector<T>> canon(vector<vector<T>> vv) {
    for (auto& v : vv) ranges::sort(v);
    ranges::sort(vv);
    return vv;
}
