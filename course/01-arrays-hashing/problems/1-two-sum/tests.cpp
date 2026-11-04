#include "lc.hpp"
#include DSA_SOLUTION_FILE

static auto run(vector<int> nums, int t) { return sorted(Solution{}.twoSum(nums, t)); }

TEST_CASE("example 1") { CHECK(run({2, 7, 11, 15}, 9) == vector{0, 1}); }
TEST_CASE("example 2") { CHECK(run({3, 2, 4}, 6) == vector{1, 2}); }
TEST_CASE("example 3 (same value twice)") { CHECK(run({3, 3}, 6) == vector{0, 1}); }
TEST_CASE("negatives") { CHECK(run({-3, 4, 3, 90}, 0) == vector{0, 2}); }
