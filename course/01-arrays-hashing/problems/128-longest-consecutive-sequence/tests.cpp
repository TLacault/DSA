#include "lc.hpp"
#include DSA_SOLUTION_FILE

static int run(vector<int> nums) { return Solution{}.longestConsecutive(nums); }

TEST_CASE("example 1") { CHECK(run({100, 4, 200, 1, 3, 2}) == 4); }
TEST_CASE("example 2") { CHECK(run({0, 3, 7, 2, 5, 8, 4, 6, 0, 1}) == 9); }
TEST_CASE("empty") { CHECK(run({}) == 0); }
TEST_CASE("duplicates") { CHECK(run({1, 0, 1, 2}) == 3); }
