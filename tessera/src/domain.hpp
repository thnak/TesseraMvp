// SPDX-License-Identifier: MIT
//
// Quy tắc thuần của Voyage (giá, ngày, cách viết số), chuyển từ src/data/cost.ts và src/dates.ts.
// Không dùng cửa sổ, tệp hay đồng hồ: ngày hôm nay luôn được truyền vào.
#pragma once

#include "data_types.hpp"

#include <string>

namespace voyage {

inline constexpr int kNoLimit = 1'000'000;

/** 'b', 'o' hoặc 'a' của tháng 1..12. */
[[nodiscard]] char season_of(const data::Place& place, int month);
[[nodiscard]] std::string season_name(char season);

struct Trip {
    std::string place;
    int id = 0;
    /** yyyymmdd. */
    int start = 0;
    int days = 0, people = 2, level = 1;
    bool saigon = false;
    /** Tổng dự tính cho cả nhóm lúc lưu, nghìn đồng. */
    int budget = 0;
    struct Expense { int id; std::string label; int amount; };
    std::vector<Expense> expenses;
    /** Chỉ số món đã xếp, mỗi món một bit. */
    unsigned packed = 0;
};

struct Breakdown { int transport, lodging, food, local, total; };

/** Chi phí ước tính cho một người, nghìn đồng. */
[[nodiscard]] Breakdown cost_of(const data::Place& place, int month, int days, int level, bool saigon);
[[nodiscard]] int base_cost(const data::Place& place, int month, bool saigon);
/** Câu kết luận cho biểu đồ giá. */
[[nodiscard]] std::string price_advice(const data::Place& place, int month, bool saigon);

/** 5900 -> "5.900.000 ₫" (nghìn đồng). */
[[nodiscard]] std::string vnd(int thousands);
/** 5900 -> "5,9 triệu ₫". */
[[nodiscard]] std::string short_vnd(int thousands);
[[nodiscard]] std::string grouped(long long value);
/** Một chữ số thập phân với dấu phẩy, bỏ ",0". */
[[nodiscard]] std::string decimal(double value);
[[nodiscard]] std::string degrees(int value);

// Ngày lịch dạng yyyymmdd.
[[nodiscard]] int add_days(int date, int days);
[[nodiscard]] int days_between(int from, int to);
[[nodiscard]] int month_of(int date);
[[nodiscard]] bool valid_date(int date);
/** "6/1". */
[[nodiscard]] std::string day_month(int date);
/** "Thứ Ba, 6/1". */
[[nodiscard]] std::string long_date(int date);
/** Ngày 10 của lần tới tháng đó diễn ra. */
[[nodiscard]] int next_date_in(int month, int today);
/** "Còn 3 ngày", "Đang đi, ngày thứ 2" hoặc "Đã đi". */
[[nodiscard]] std::string trip_status(const Trip& trip, int today);

} // namespace voyage
