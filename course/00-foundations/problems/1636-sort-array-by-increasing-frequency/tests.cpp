#include "lc.hpp"
#include DSA_SOLUTION_FILE

static auto run(vector<int> nums) { return Solution{}.frequencySort(nums); }

TEST_CASE("example 1") { CHECK(run({1, 1, 2, 2, 2, 3}) == vector{3, 1, 1, 2, 2, 2}); }
TEST_CASE("example 2") { CHECK(run({2, 3, 1, 3, 2}) == vector{1, 3, 3, 2, 2}); }
TEST_CASE("example 3") { CHECK(run({-1, 1, -6, 4, 5, -6, 1, 4, 1}) == vector{5, -1, 4, 4, -6, -6, 1, 1, 1}); }
TEST_CASE("single") { CHECK(run({7}) == vector{7}); }
