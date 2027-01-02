// SPDX-License-Identifier: MIT
//
// Quy tắc nhắc chuyến đi sắp tới (V-21). Thuần dữ liệu: ngày hôm nay do nơi gọi đưa vào.
#pragma once

#include "state.hpp"

#include <optional>
#include <string>

namespace voyage {

/** Nhắc chuyến khởi hành trong từng này ngày tới, kể cả hôm nay. */
inline constexpr int kRemindDays = 7;

struct Reminder {
    int trip_id = 0;
    std::string title, body;
};

/** Chuyến gần nhất cần nhắc hôm nay. Mỗi ngày nhắc tối đa một lần. */
[[nodiscard]] std::optional<Reminder> due_reminder(const State& state, int today);

} // namespace voyage
