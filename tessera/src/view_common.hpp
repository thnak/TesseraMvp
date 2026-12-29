// SPDX-License-Identifier: MIT
//
// Phần dùng chung khi dựng nội dung các trang.
#pragma once

#include "domain.hpp"
#include "voyage_types.hpp"

#include <string>

namespace voyage {

inline std::string bar_class(char season) {
    return season == 'b' ? "bar bar-best" : season == 'o' ? "bar bar-ok" : "bar bar-avoid";
}

/** Điền mười hai cột s1..s12 của dải mùa. */
template <class Record> void fill_strip(Record& out, const data::Place& place) {
    std::string* const cells[] = {&out.s1, &out.s2, &out.s3, &out.s4,  &out.s5,  &out.s6,
                                  &out.s7, &out.s8, &out.s9, &out.s10, &out.s11, &out.s12};
    for (int i = 0; i < 12; ++i) {
        *cells[i] = bar_class(place.season[static_cast<std::size_t>(i)]);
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

inline std::string home_name(bool saigon) { return saigon ? "TP.HCM" : "Hà Nội"; }

} // namespace voyage
