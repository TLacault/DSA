cmake_minimum_required(VERSION 3.28)
project(DSA CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_EXPORT_COMPILE_COMMANDS ON)
if(NOT CMAKE_BUILD_TYPE)
  set(CMAKE_BUILD_TYPE Debug)
endif()

include(FetchContent)
FetchContent_Declare(doctest
  URL https://github.com/doctest/doctest/archive/refs/tags/v2.4.11.tar.gz
  DOWNLOAD_EXTRACT_TIMESTAMP ON)
set(CMAKE_POLICY_VERSION_MINIMUM 3.10) # doctest 2.4.11 still declares cmake 3.0
FetchContent_MakeAvailable(doctest)

set(DSA_FLAGS -Wall -Wextra -Wno-unused-parameter) # stubs leave params unused
set(DSA_DEBUG_FLAGS -fsanitize=address,undefined -fno-omit-frame-pointer)

# Every test binary is one TU: lc.hpp + the solution + its tests.
function(dsa_test name src)
  add_executable(${name} ${src})
  target_include_directories(${name} PRIVATE ${CMAKE_SOURCE_DIR}/cpp)
  target_link_libraries(${name} PRIVATE doctest::doctest)
  target_compile_definitions(${name} PRIVATE DOCTEST_CONFIG_IMPLEMENT_WITH_MAIN ${ARGN})
  target_compile_options(${name} PRIVATE ${DSA_FLAGS} $<$<CONFIG:Debug>:${DSA_DEBUG_FLAGS}>)
  target_link_options(${name} PRIVATE $<$<CONFIG:Debug>:${DSA_DEBUG_FLAGS}>)
endfunction()

dsa_test(lc_test cpp/lc_test.cpp)

# One pair of targets per problem: p<id> (your solution.cpp) and p<id>_ref (reference.cpp).
file(GLOB DSA_PROBLEMS CONFIGURE_DEPENDS ${CMAKE_SOURCE_DIR}/course/*/problems/*/tests.cpp)
foreach(tests ${DSA_PROBLEMS})
  get_filename_component(dir ${tests} DIRECTORY)
  get_filename_component(slug ${dir} NAME)
  string(REGEX MATCH "^[0-9]+" id ${slug})
  dsa_test(p${id} ${tests} DSA_SOLUTION_FILE="${dir}/solution.cpp")
  dsa_test(p${id}_ref ${tests} DSA_SOLUTION_FILE="${dir}/reference.cpp")
endforeach()

# Each node's template.cpp must compile on its own: target tpl<NN>.
file(GLOB DSA_TEMPLATES CONFIGURE_DEPENDS ${CMAKE_SOURCE_DIR}/course/*/template.cpp)
foreach(tpl ${DSA_TEMPLATES})
  get_filename_component(dir ${tpl} DIRECTORY)
  get_filename_component(node ${dir} NAME)
  string(REGEX MATCH "^[0-9]+" nn ${node})
  add_library(tpl${nn} OBJECT ${tpl})
  target_include_directories(tpl${nn} PRIVATE ${CMAKE_SOURCE_DIR}/cpp)
  target_link_libraries(tpl${nn} PRIVATE doctest::doctest)
  target_compile_options(tpl${nn} PRIVATE -include lc.hpp ${DSA_FLAGS})
endforeach()
