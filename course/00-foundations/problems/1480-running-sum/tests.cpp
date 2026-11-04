#include "lc.hpp"
#include DSA_SOLUTION_FILE

static auto run(vector<int> nums) { return Solution{}.runningSum(nums); }

TEST_CASE("example 1") { CHECK(run({1, 2, 3, 4}) == vector{1, 3, 6, 10}); }
TEST_CASE("example 2") { CHECK(run({1, 1, 1, 1, 1}) == vector{1, 2, 3, 4, 5}); }
TEST_CASE("example 3") { CHECK(run({3, 1, 2, 10, 1}) == vector{3, 4, 6, 16, 17}); }
TEST_CASE("single element") { CHECK(run({5}) == vector{5}); }
TEST_CASE("negatives") { CHECK(run({-1, -2, 3}) == vector{-1, -3, 0}); }
