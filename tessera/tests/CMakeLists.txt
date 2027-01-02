# SPDX-License-Identifier: MIT
# Kiểm thử headless: không cửa sổ, không Vulkan. Chạy từ thư mục tessera/ để đọc stylesheet.
foreach (name domain app journey style reminder parity deck)
    add_executable(voyage_${name}_tests ${name}_tests.cpp)
    target_link_libraries(voyage_${name}_tests PRIVATE voyage_core tessera_testing)
    add_test(NAME voyage_${name} COMMAND voyage_${name}_tests
             WORKING_DIRECTORY ${PROJECT_SOURCE_DIR})
endforeach ()
target_link_libraries(voyage_parity_tests PRIVATE Tessera::appfw_shell)
