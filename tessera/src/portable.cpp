// SPDX-License-Identifier: MIT

#include "portable.hpp"

#include <filesystem>
#include <system_error>

#ifdef _WIN32
#define WIN32_LEAN_AND_MEAN
#define NOMINMAX
#include <windows.h>
#endif

namespace voyage {
namespace {

std::string root = "../assets";

std::filesystem::path executable_dir() {
#ifdef _WIN32
    wchar_t buffer[32768];
    const DWORD length = GetModuleFileNameW(nullptr, buffer, 32768);
    return std::filesystem::path(std::wstring(buffer, length)).parent_path();
#else
    std::error_code error;
    return std::filesystem::read_symlink("/proc/self/exe", error).parent_path();
#endif
}

} // namespace

const std::string& asset_root() { return root; }

void use_packaged_layout(std::initializer_list<std::string*> user_paths) {
    const std::filesystem::path here = executable_dir();
    std::error_code error;
    if (here.empty() || !std::filesystem::exists(here / "assets/theme/voyage.theme.json", error)) {
        return;
    }
    // Chuyển thư mục thay vì ghép đường dẫn: tên thư mục có dấu không phải đi qua chuỗi hẹp.
    for (std::string* path : user_paths) {
        if (!path->empty() && *path != "voyage-data") {
            *path = std::filesystem::absolute(*path, error).string();
        }
    }
    std::filesystem::current_path(here, error);
    if (!error) {
        root = "assets";
    }
}

} // namespace voyage
