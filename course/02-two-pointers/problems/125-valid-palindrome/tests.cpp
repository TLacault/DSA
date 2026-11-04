#include "lc.hpp"
#include DSA_SOLUTION_FILE

static bool run(string s) { return Solution{}.isPalindrome(s); }

TEST_CASE("example 1") { CHECK(run("A man, a plan, a canal: Panama")); }
TEST_CASE("example 2") { CHECK(!run("race a car")); }
TEST_CASE("example 3 (only spaces)") { CHECK(run(" ")); }
TEST_CASE("digits count") { CHECK(!run("0P")); }
TEST_CASE("single char") { CHECK(run("a")); }
