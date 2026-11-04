#include "lc.hpp"
#include DSA_SOLUTION_FILE

static auto run(vector<int> a, vector<int> b) { auto r = Solution{}.findDifference(a, b); for (auto& v : r) ranges::sort(v); return r; }

TEST_CASE("example 1") { CHECK(run({1, 2, 3}, {2, 4, 6}) == vector<vector<int>>{{1, 3}, {4, 6}}); }
TEST_CASE("example 2") { CHECK(run({1, 2, 3, 3}, {1, 1, 2, 2}) == vector<vector<int>>{{3}, {}}); }
TEST_CASE("same values") { CHECK(run({5, 5}, {5}) == vector<vector<int>>{{}, {}}); }
