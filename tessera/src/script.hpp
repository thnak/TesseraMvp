// SPDX-License-Identifier: MIT
//
// Chế độ không cửa sổ: chụp một màn hình hoặc ghi chuỗi khung hình, ngày cố định, không đọc ghi đĩa
// ngoài tệp ảnh. Dùng để làm ảnh README và đoạn hoạt hình.
#pragma once

#include "tessera/ui/assets/asset_bundle.hpp"
#include "tessera/ui/style/stylesheet/prepared_stylesheet.hpp"

#include <functional>
#include <string>

namespace voyage {

class VoyageService;

struct Script {
    std::string capture, record;
    std::string route = "/";
    std::string scheme = "light";
    int width = 1200, height = 800;
    int today = 20261229;
    int fps = 12;
    int leg = 0;
    int month = 0;
    /** Cuộn vùng cuộn đầu tiên tới đây trước khi chụp; -1 là không cuộn. */
    int scroll = -1;
    bool map = false;
    bool demo = false;

    [[nodiscard]] bool offscreen() const { return !capture.empty() || !record.empty(); }
    [[nodiscard]] bool parse(const std::string& arg, const std::function<std::string()>& next);
};

/** Dữ liệu mẫu cố định: hai chuyến, một chuyến đã có khoản chi và đồ đã xếp. */
void seed_demo(VoyageService& service, int today);

int run_script(const Script& script, const tessera::ui::style::PreparedStyleSheet& sheet,
               const tessera::ui::assets::AssetBundle& images,
               const tessera::ui::assets::AssetBundle& vectors);

} // namespace voyage
