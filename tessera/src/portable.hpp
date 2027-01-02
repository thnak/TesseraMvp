// SPDX-License-Identifier: MIT
//
// Chạy từ thư mục giải nén (V-20). Bản đóng gói đặt assets/ cạnh tệp chạy; bản trong cây mã nguồn
// chạy từ thư mục tessera/ và đọc ../assets.
#pragma once

#include <initializer_list>
#include <string>

namespace voyage {

/** Thư mục chứa fonts/ và theme/. */
[[nodiscard]] const std::string& asset_root();

/**
 * Nếu cạnh tệp chạy có assets/ thì chuyển thư mục làm việc về đó. `user_paths` là các đường dẫn lấy
 * từ dòng lệnh: chúng được đổi thành tuyệt đối trước, để vẫn tính từ nơi người dùng gõ lệnh.
 * Đường dẫn mặc định của voyage-data không đổi, nên nó nằm cạnh tệp chạy.
 */
void use_packaged_layout(std::initializer_list<std::string*> user_paths);

} // namespace voyage
