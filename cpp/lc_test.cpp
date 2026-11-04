#include "lc.hpp"

TEST_CASE("list round-trips") {
    CHECK(to_vec(linked({1, 2, 3})) == vector{1, 2, 3});
    CHECK(linked({}) == nullptr);
}

TEST_CASE("tree round-trips in LeetCode level order") {
    vector<optional<int>> lvl{3, 9, 20, null, null, 15, 7};
    CHECK(to_level(tree(lvl)) == lvl);
    CHECK(tree({}) == nullptr);
    CHECK(tree({null}) == nullptr);
}

TEST_CASE("tree trims trailing nulls like LeetCode") {
    CHECK(to_level(tree({1, null, 2, 3})) == vector<optional<int>>{1, null, 2, 3});
}
