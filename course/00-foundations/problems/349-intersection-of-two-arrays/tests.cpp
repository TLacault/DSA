#include "lc.hpp"
#include DSA_SOLUTION_FILE

static auto run(vector<int> a, vector<int> b) { return sorted(Solution{}.intersection(a, b)); }

TEST_CASE("example 1") { CHECK(run({1, 2, 2, 1}, {2, 2}) == vector{2}); }
TEST_CASE("example 2") { CHECK(run({4, 9, 5}, {9, 4, 9, 8, 4}) == vector{4, 9}); }
TEST_CASE("no overlap") { CHECK(run({1}, {2}).empty()); }
TEST_CASE("identical") { CHECK(run({3, 3, 3}, {3}) == vector{3}); }
