#include "lc.hpp"
#include DSA_SOLUTION_FILE

static bool run(vector<int> nums) { return Solution{}.containsDuplicate(nums); }

TEST_CASE("example 1") { CHECK(run({1, 2, 3, 1})); }
TEST_CASE("example 2") { CHECK(!run({1, 2, 3, 4})); }
TEST_CASE("example 3") { CHECK(run({1, 1, 1, 3, 3, 4, 3, 2, 4, 2})); }
TEST_CASE("single") { CHECK(!run({7})); }
TEST_CASE("extremes") { CHECK(run({INT_MIN, INT_MAX, INT_MIN})); }
