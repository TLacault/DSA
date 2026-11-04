#include "lc.hpp"
#include DSA_SOLUTION_FILE

static int run(vector<int> h) { return Solution{}.trap(h); }

TEST_CASE("example 1") { CHECK(run({0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1}) == 6); }
TEST_CASE("example 2") { CHECK(run({4, 2, 0, 3, 2, 5}) == 9); }
TEST_CASE("single bar") { CHECK(run({5}) == 0); }
TEST_CASE("valley") { CHECK(run({3, 0, 3}) == 3); }
