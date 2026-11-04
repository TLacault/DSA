#include "lc.hpp"
#include DSA_SOLUTION_FILE

static vector<int> run(vector<int> numbers, int target) { return Solution{}.twoSum(numbers, target); }

TEST_CASE("example 1") { CHECK(run({2, 7, 11, 15}, 9) == vector{1, 2}); }
TEST_CASE("example 2") { CHECK(run({2, 3, 4}, 6) == vector{1, 3}); }
TEST_CASE("negatives") { CHECK(run({-1, 0}, -1) == vector{1, 2}); }
