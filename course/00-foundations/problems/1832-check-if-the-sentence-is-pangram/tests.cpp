#include "lc.hpp"
#include DSA_SOLUTION_FILE

static bool run(string s) { return Solution{}.checkIfPangram(s); }

TEST_CASE("example 1") { CHECK(run("thequickbrownfoxjumpsoverthelazydog")); }
TEST_CASE("example 2") { CHECK(!run("leetcode")); }
TEST_CASE("one letter") { CHECK(!run("a")); }
