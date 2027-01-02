// SPDX-License-Identifier: MIT
//
// Phần dùng chung khi dựng nội dung các trang.
#pragma once

#include "domain.hpp"
#include "voyage_types.hpp"

#include <string>
#include <string_view>

namespace voyage {

inline std::string bar_class(char season) {
    return season == 'b' ? "bar bar-best" : season == 'o' ? "bar bar-ok" : "bar bar-avoid";
}

/** Điền mười hai ô của dải mùa. */
template <class Record> void fill_strip(Record& out, const data::Place& place) {
    for (int i = 0; i < 12; ++i) {
        out.strip.push_back({i + 1, bar_class(place.season[static_cast<std::size_t>(i)])});
    }
}

inline std::string verdict_text(char season, int month) {
    return "Tháng " + std::to_string(month) + ": " + season_name(season);
}

inline std::string verdict_class(char season) {
    return season == 'b' ? "verdict verdict-best"
           : season == 'o' ? "verdict verdict-ok"
                           : "verdict verdict-avoid";
}

inline std::string reason_of(const data::Place& place, char season) {
    return season == 'b' ? place.reason.best : season == 'o' ? place.reason.ok : place.reason.avoid;
}

/** Ba lớp của cảnh; chế độ tương phản cao bỏ ảnh. */
template <class Record>
void fill_scene(Record& out, const data::Place& place, bool photos) {
    out.back = photos ? "assets/photos/" + place.id + "-back.webp" : "";
    out.front = photos ? "assets/photos/" + place.id + "-front.webp" : "";
    out.tcls = "scene-title t-" + place.id;
}

/** Viết hoa chữ đầu, thay cho `.sentence::first-letter` của bản mẫu; dữ liệu chỉ mở đầu bằng ASCII hoặc "đ". */
inline std::string sentence(std::string text) {
    if (text.starts_with("đ")) {
        text.replace(0, std::string_view("đ").size(), "Đ");
    } else if (!text.empty() && text.front() >= 'a' && text.front() <= 'z') {
        text.front() = static_cast<char>(text.front() - 'a' + 'A');
    }
    return text;
}

inline std::string home_name(bool saigon) { return saigon ? "TP.HCM" : "Hà Nội"; }

} // namespace voyage
