// SPDX-License-Identifier: MIT
//
// Lời nhắc chuyến đi (V-21) và hai gói font (V-08). Chạy từ thư mục tessera/.

#include "app.hpp"
#include "reminder.hpp"

#include "tessera/app/font_packs.hpp"
#include "tessera/app/window.hpp"
#include "tessera/testing/expect.hpp"

#include <string>

namespace {

namespace testing = tessera::testing;

constexpr int kToday = 20261229;

voyage::Trip trip(int id, int start) {
    voyage::Trip t;
    t.place = "ha-giang";
    t.id = id;
    t.start = start;
    t.days = 4;
    return t;
}

void test_reminds_the_nearest_trip_within_a_week() {
    voyage::State state = voyage::State::initial(kToday);
    testing::expect(!voyage::due_reminder(state, kToday), "no trip, no reminder");
    state.trips = {trip(1, voyage::add_days(kToday, 8)), trip(2, voyage::add_days(kToday, -1))};
    testing::expect(!voyage::due_reminder(state, kToday), "too far or already started");
    state.trips.push_back(trip(3, voyage::add_days(kToday, 7)));
    state.trips.push_back(trip(4, voyage::add_days(kToday, 3)));
    const auto due = voyage::due_reminder(state, kToday);
    testing::expect(due && due->trip_id == 4, "the nearest trip wins");
    testing::expect(due && due->body.starts_with("Còn 3 ngày. Khởi hành "), "body counts days");
    state.trips = {trip(5, kToday)};
    const auto today = voyage::due_reminder(state, kToday);
    testing::expect(today && today->title.starts_with("Hôm nay đi "), "departure day");
}

void test_reminds_once_a_day() {
    voyage::State state = voyage::State::initial(kToday);
    state.trips = {trip(1, voyage::add_days(kToday, 2))};
    state.reminded = kToday;
    testing::expect(!voyage::due_reminder(state, kToday), "already reminded today");
    const voyage::State read = voyage::decode(voyage::encode(state), kToday);
    testing::expect_eq(read.reminded, kToday, "the day survives a restart");
    testing::expect(voyage::due_reminder(read, voyage::add_days(kToday, 1)).has_value(),
                    "reminds again the next day");
}

void test_font_packs_give_the_four_faces() {
    tessera::app::WindowOptions options;
    const std::vector<std::string> packs = voyage::font_packs();
    const auto added = tessera::app::add_font_packs(options, packs);
    if (!testing::expect(added.has_value(), "both font packs load")) {
        return;
    }
    testing::expect(options.font_path.ends_with("IBMPlexSans-Regular.ttf"), "default family");
    testing::expect_eq(options.extra_font_paths.size(), std::size_t{5}, "the other faces");
    testing::expect(!voyage::read_text(options.extra_font_paths.back()).empty(), "the last face exists");
}

} // namespace

int main() {
    test_reminds_the_nearest_trip_within_a_week();
    test_reminds_once_a_day();
    test_font_packs_give_the_four_faces();
    return testing::g_failures == 0 ? 0 : 1;
}
