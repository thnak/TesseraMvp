// SPDX-License-Identifier: MIT
//
// Kiểu của dữ liệu sinh ra từ bản mẫu (gen/voyage_data.hpp).
#pragma once

#include <array>
#include <string>
#include <vector>

namespace voyage::data {

struct Choice { std::string id, name; };
struct Level { std::string name, text; double rate; };
struct Reason { std::string best, ok, avoid; };
/** Nghìn đồng, cho một người ở tháng "đi được". */
struct Cost { int transport, night, food, local; };
struct Sight { std::string name; int day; std::string text, photo; };
struct PlanStage { int from, to; std::string title, text; };
struct Facts { std::string visa, time, money, language, book; };
struct Stop { std::string name; int alt; };
struct Leg {
    int day;
    double at, hours;
    std::string by;
    Stop to;
    double km;
    std::string photo;
    /** Nét của chặng trên tờ bản đồ, theo % bề ngang và bề cao, để đặt người đi khi cuộn. */
    std::vector<std::array<float, 2>> track{};
    /** Bề cao của tờ bản đồ ấy khi bề ngang là 2000, để tính khung nhìn. */
    float sheet_height = 0.0f;
    /** Tác giả của ảnh chặng, ghi dưới ảnh như bản mẫu. */
    std::string author{};
};

struct Place {
    std::string id, name, full_name, country, title, continent;
    std::vector<std::string> styles;
    /** Mười hai ký tự: b đẹp nhất, o đi được, a nên tránh. */
    std::string season;
    std::vector<int> peak;
    int days;
    std::string travel, about;
    std::vector<std::string> fits;
    std::string not_fits;
    Reason reason;
    std::vector<int> high, low, wet;
    std::string weather_note;
    Cost cost;
    std::string local_note;
    std::vector<Sight> sights;
    std::vector<PlanStage> plan;
    Facts facts;
    std::vector<std::string> pack;
    Stop start;
    std::vector<Leg> legs;
};

} // namespace voyage::data
