#include "lc.hpp"
#include DSA_SOLUTION_FILE

static auto run(vector<int> nums) { return canon(Solution{}.threeSum(nums)); }

TEST_CASE("example 1") { CHECK(run({-1, 0, 1, 2, -1, -4}) == vector<vector<int>>{{-1, -1, 2}, {-1, 0, 1}}); }
TEST_CASE("example 2") { CHECK(run({0, 1, 1}).empty()); }
TEST_CASE("example 3") { CHECK(run({0, 0, 0}) == vector<vector<int>>{{0, 0, 0}}); }
TEST_CASE("no duplicate triplets") { CHECK(run({0, 0, 0, 0}) == vector<vector<int>>{{0, 0, 0}}); }
TEST_CASE("many duplicates") { CHECK(run({-2, 0, 0, 2, 2}) == vector<vector<int>>{{-2, 0, 2}}); }
