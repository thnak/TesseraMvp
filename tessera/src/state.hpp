// SPDX-License-Identifier: MIT
//
// Những gì Voyage nhớ giữa hai lần mở, và cách ghi thành cặp khóa/giá trị cho appfw Storage.
#pragma once

#include "domain.hpp"

#include <string>
#include <utility>
#include <vector>

namespace voyage {

/** 0 theo máy, 1 sáng, 2 tối, 3 tương phản cao. */
struct State {
    int month = 1;
    int budget = kNoLimit;
    std::string style = "any";
    int scheme = 0;
    bool saigon = false;
    int next_id = 1;
    std::vector<Trip> trips;
    /** Ngày (yyyymmdd) đã gửi thông báo nhắc chuyến đi gần nhất; 0 là chưa. */
    int reminded = 0;

    [[nodiscard]] static State initial(int today);
};

using Pairs = std::vector<std::pair<std::string, std::string>>;

[[nodiscard]] Pairs encode(const State& state);
/** Bỏ qua khóa lạ và giá trị hỏng, giữ mặc định. */
[[nodiscard]] State decode(const Pairs& pairs, int today);

} // namespace voyage
