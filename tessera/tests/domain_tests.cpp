// SPDX-License-Identifier: MIT
//
// Quy tắc thuần: giá phải khớp từng đồng với src/data/cost.ts (các ca do tools/gen.mjs sinh ra),
// và trạng thái ghi ra rồi đọc lại không đổi.

#include "cost_cases.hpp"
#include "service.hpp"
#include "state.hpp"

#include "tessera/testing/expect.hpp"

#include <iterator>
#include <string>

namespace {

namespace testing = tessera::testing;

void test_costs_match_the_prototype() {
    int checked = 0;
    for (const CostCase& c : kCostCases) {
        const auto* place = voyage::find_place(c.place);
        if (!testing::expect(place != nullptr, std::string("unknown place ") + c.place)) {
            continue;
        }
        const int total =
            voyage::cost_of(*place, c.month, c.days, c.level, c.saigon).total;
        testing::expect_eq(total, c.total,
                           std::string("cost of ") + c.place + " month " + std::to_string(c.month) +
                               " days " + std::to_string(c.days));
        ++checked;
    }
    testing::expect(checked == static_cast<int>(std::size(kCostCases)) && checked > 0,
                    "every case was checked");
}

void test_state_round_trip() {
    voyage::State state = voyage::State::initial(20261229);
    voyage::Trip trip;
    trip.id = 1;
    trip.place = "ha-giang";
    trip.start = 20270110;
    trip.days = 4;
    trip.budget = 12'800;
    trip.expenses = {{1, "Vé và đi lại", 700}};
    trip.packed = 0b101;
    state.trips = {trip};
    state.next_id = 2;
    state.month = 10;
    state.scheme = 2;
    state.saigon = true;

    const voyage::Pairs pairs = voyage::encode(state);
    const voyage::State back = voyage::decode(pairs, 20261229);
    testing::expect(voyage::encode(back) == pairs, "encode(decode(x)) == x");
    testing::expect(back.trips.size() == 1 && back.trips[0].expenses.size() == 1 &&
                        back.trips[0].packed == 0b101,
                    "the trip survives");

    const voyage::State broken =
        voyage::decode({{"month", "99"}, {"nope", "x"}, {"scheme", "abc"}, {"trips", "-4"}}, 20261229);
    const voyage::State fresh = voyage::State::initial(20261229);
    testing::expect_eq(broken.month, 12, "an out-of-range month is clamped");
    testing::expect(broken.scheme == fresh.scheme && broken.trips.empty(),
                    "an unreadable value keeps the default");
}

void test_dates() {
    testing::expect_eq(voyage::add_days(20261229, 12), 20270110, "add_days crosses the year");
    testing::expect_eq(voyage::days_between(20261229, 20270110), 12, "days_between");
    testing::expect(!voyage::valid_date(20270230), "30 February is not a date");
    testing::expect_eq(voyage::vnd(5900), std::string("5.900.000 ₫"), "vnd");
}

} // namespace

int main() {
    test_costs_match_the_prototype();
    test_state_round_trip();
    test_dates();
    return testing::g_failures == 0 ? 0 : 1;
}
