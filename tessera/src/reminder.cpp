// SPDX-License-Identifier: MIT

#include "reminder.hpp"

#include "service.hpp"
#include "voyage_data.hpp"

#include <bit>

namespace voyage {

std::optional<Reminder> due_reminder(const State& state, int today) {
    if (state.reminded == today) {
        return std::nullopt;
    }
    const Trip* next = nullptr;
    for (const Trip& trip : state.trips) {
        const int left = days_between(today, trip.start);
        if (left >= 0 && left <= kRemindDays && find_place(trip.place) != nullptr &&
            (next == nullptr || trip.start < next->start)) {
            next = &trip;
        }
    }
    if (next == nullptr) {
        return std::nullopt;
    }
    const data::Place& place = *find_place(next->place);
    const int left = days_between(today, next->start);
    const int items = static_cast<int>(place.pack.size());
    const int packed = std::popcount(next->packed);
    Reminder reminder;
    reminder.trip_id = next->id;
    reminder.title = (left == 0 ? "Hôm nay đi " : "Sắp đi ") + place.name;
    reminder.body = (left == 0 ? std::string() : "Còn " + std::to_string(left) + " ngày. ") +
                    "Khởi hành " + long_date(next->start) + ". Đã xếp " + std::to_string(packed) +
                    " trên " + std::to_string(items) + " món.";
    return reminder;
}

} // namespace voyage
