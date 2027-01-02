# SPDX-License-Identifier: MIT
#
# Tessera Voyage, bản chạy bằng Tessera. Dùng Tessera từ bên ngoài:
#   cmake --preset release -DTESSERA_SOURCE_DIR=<thư mục Tessera>
# Cần Node và `npm ci` ở thư mục cha: dữ liệu được sinh từ bản mẫu React.
cmake_minimum_required(VERSION 3.24)
project(voyage LANGUAGES C CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)
if (MSVC)
    set(CMAKE_MSVC_RUNTIME_LIBRARY "MultiThreaded$<$<CONFIG:Debug>:Debug>")
    add_compile_options(/utf-8)
endif ()

if (NOT TARGET tessera_codegen_cli)
    set(TESSERA_SOURCE_DIR "" CACHE PATH "Thư mục chứa mã nguồn Tessera")
    if (NOT EXISTS "${TESSERA_SOURCE_DIR}/CMakeLists.txt")
        message(FATAL_ERROR "Thiếu Tessera: truyền -DTESSERA_SOURCE_DIR=<thư mục Tessera>")
    endif ()
    set(TESSERA_BUILD_TESTS OFF CACHE BOOL "" FORCE)
    set(TESSERA_BUILD_POC OFF CACHE BOOL "" FORCE)
    add_subdirectory(${TESSERA_SOURCE_DIR} ${PROJECT_BINARY_DIR}/tessera EXCLUDE_FROM_ALL)
endif ()

# Sinh dữ liệu C++, bản đồ TSX, trang ghi công và chép ảnh từ bản mẫu (tools/gen.mjs).
find_program(VOYAGE_NODE node REQUIRED)
set(VOYAGE_REPO ${CMAKE_CURRENT_SOURCE_DIR}/..)
file(GLOB VOYAGE_DESIGN CONFIGURE_DEPENDS ${VOYAGE_REPO}/src/data/*.ts
     ${VOYAGE_REPO}/src/mapView.ts ${VOYAGE_REPO}/src/components/ModeIcon.tsx
     ${CMAKE_CURRENT_SOURCE_DIR}/tools/gen.mjs)
set_property(DIRECTORY APPEND PROPERTY CMAKE_CONFIGURE_DEPENDS ${VOYAGE_DESIGN})
execute_process(
    COMMAND ${VOYAGE_NODE} ${CMAKE_CURRENT_SOURCE_DIR}/tools/gen.mjs ${VOYAGE_REPO} ${CMAKE_CURRENT_SOURCE_DIR}
    COMMAND_ERROR_IS_FATAL ANY)

# TESSERA-GAP V-23: tessera_add_app chỉ tạo lớp của thành phần lúc build, nên lần build đầu của một
# thành phần mới phải cấu hình lại. Các lớp đã tạo được lưu trong src/components.
file(GLOB VOYAGE_COMPONENTS CONFIGURE_DEPENDS ${CMAKE_CURRENT_SOURCE_DIR}/src/components/*.cpp)

tessera_add_component_library(voyage_core
    TSX ui/App.tsx
    NAMESPACE voyage
    DEV_DIR src/components
    # Biên dịch sẵn thành bảng lúc build (#1942), đúng thứ tự gắn: gói tessera-ui, theme, rồi app.
    STYLESHEETS packages/tessera-ui/*.css ../assets/theme/themes.css ui/app.css ui/journey.css ui/deck.css
                ui/gen/maps.css ui/narrow.css
    SOURCES src/app.cpp src/domain.cpp src/state.cpp src/service.cpp src/view_explore.cpp
            src/view_place.cpp src/view_journey.cpp src/view_road.cpp src/view_trips.cpp
            src/script.cpp src/reminder.cpp src/notifier.cpp src/portable.cpp
            ${VOYAGE_COMPONENTS}
    LIBRARIES Tessera::app_window Tessera::harness_image Tessera::element_scene
              Tessera::appfw_core Tessera::appfw_shell Tessera::appfw_storage
              Tessera::appfw_navigation Tessera::appfw_link Tessera::appfw_notification
              Tessera::behavior Tessera::scene Tessera::style)
# Thông báo hệ thống (V-21): mỗi nền một backend.
if (WIN32)
    target_link_libraries(voyage_core PUBLIC Tessera::appfw_notification_win32)
elseif (CMAKE_SYSTEM_NAME STREQUAL "Linux")
    target_link_libraries(voyage_core PUBLIC Tessera::appfw_notification_freedesktop)
endif ()
target_include_directories(voyage_core PUBLIC src src/components gen)

add_executable(voyage src/main.cpp)
target_link_libraries(voyage PRIVATE voyage_core)
# Back end mở liên kết trong trình duyệt của hệ thống.
if (WIN32)
    target_link_libraries(voyage PRIVATE Tessera::appfw_shell_win32)
elseif (UNIX AND NOT APPLE)
    target_link_libraries(voyage PRIVATE Tessera::appfw_shell_linux)
endif ()
# Giữ PDB để đọc được dump khi ứng dụng sập; OPT giữ nguyên tối ưu của bản Release.
target_link_options(voyage PRIVATE "$<$<CXX_COMPILER_ID:MSVC>:/DEBUG;/OPT:REF;/OPT:ICF>")

# Bản phát triển (không build mặc định): `cmake --build <dir> --target voyage_dev`, rồi
# `voyage_dev` chạy các màn hình TSX với service C++ thật (xem README).
if (COMMAND tessera_add_dev_app)
    tessera_add_dev_app(voyage_dev APP voyage_core SOURCES dev/dev_app.cpp)
endif ()

include(cmake/package.cmake)

option(VOYAGE_BUILD_TESTS "Build kiểm thử" ON)
if (VOYAGE_BUILD_TESTS AND TARGET tessera_testing AND EXISTS ${CMAKE_CURRENT_SOURCE_DIR}/tests/CMakeLists.txt)
    enable_testing()
    add_subdirectory(tests)
endif ()
