#include "lc.hpp"
#include DSA_SOLUTION_FILE

static auto run(vector<string> s) { return canon(Solution{}.groupAnagrams(s)); }

TEST_CASE("example 1") { CHECK(run({"eat", "tea", "tan", "ate", "nat", "bat"}) == vector<vector<string>>{{"ate", "eat", "tea"}, {"bat"}, {"nat", "tan"}}); }
TEST_CASE("empty word") { CHECK(run({""}) == vector<vector<string>>{{""}}); }
TEST_CASE("single") { CHECK(run({"a"}) == vector<vector<string>>{{"a"}}); }
TEST_CASE("same letters, different counts") { CHECK(run({"ab", "aab"}) == vector<vector<string>>{{"aab"}, {"ab"}}); }
