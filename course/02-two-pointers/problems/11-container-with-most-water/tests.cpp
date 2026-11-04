#include "lc.hpp"
#include DSA_SOLUTION_FILE

static int run(vector<int> h) { return Solution{}.maxArea(h); }

TEST_CASE("example 1") { CHECK(run({1, 8, 6, 2, 5, 4, 8, 3, 7}) == 49); }
TEST_CASE("example 2") { CHECK(run({1, 1}) == 1); }
TEST_CASE("tall ends") { CHECK(run({4, 3, 2, 1, 4}) == 16); }
TEST_CASE("best in the middle") { CHECK(run({1, 2, 4, 3}) == 4); }
