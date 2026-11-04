#include "lc.hpp"
#include DSA_SOLUTION_FILE

static auto run(vector<int> nums, int k) { return sorted(Solution{}.topKFrequent(nums, k)); }

TEST_CASE("example 1") { CHECK(run({1, 1, 1, 2, 2, 3}, 2) == vector{1, 2}); }
TEST_CASE("example 2") { CHECK(run({1}, 1) == vector{1}); }
TEST_CASE("example 3") { CHECK(run({1, 2, 1, 2, 1, 2, 3, 1, 3, 2}, 2) == vector{1, 2}); }
TEST_CASE("negatives") { CHECK(run({-1, -1, 4}, 1) == vector{-1}); }
TEST_CASE("k = all distinct") { CHECK(run({5, 6, 6}, 2) == vector{5, 6}); }
