// SPDX-License-Identifier: MIT

#include "domain.hpp"

#include <algorithm>
#include <chrono>
#include <cmath>
#include <cstdlib>

namespace voyage {
namespace {

using namespace std::chrono;

int round_hundreds(double thousands) { return static_cast<int>(std::floor(thousands / 100 + 0.5)) * 100; }

sys_days to_days(int date) {
    return sys_days{year{date / 10000} / month{static_cast<unsigned>(date / 100 % 100)} /
                    day{static_cast<unsigned>(date % 100)}};
}

int from_days(sys_days value) {
    const year_month_day ymd{value};
    return static_cast<int>(ymd.year()) * 10000 +
           static_cast<int>(static_cast<unsigned>(ymd.month())) * 100 +
           static_cast<int>(static_cast<unsigned>(ymd.day()));
}

} // namespace

char season_of(const data::Place& place, int month) {
    return place.season[static_cast<std::size_t>(month - 1)];
}

std::string season_name(char season) {
    return season == 'b' ? "đẹp nhất" : season == 'o' ? "đi được" : "nên tránh";
}

Breakdown cost_of(const data::Place& place, int month, int days, int level, bool saigon) {
    static constexpr double kLevelRate[] = {0.65, 1.0, 1.8};
    const bool peak = std::ranges::find(place.peak, month) != place.peak.end();
    const char season = season_of(place, month);
    const double rate = peak ? 1.25 : season == 'b' ? 1.1 : season == 'o' ? 1.0 : 0.88;
    // Hà Giang xuất phát từ Hà Nội, nên người ở TP.HCM cần thêm một vé bay nội địa khứ hồi.
    const int extra = place.id == "ha-giang" && saigon ? 2600 : 0;
    Breakdown cost{};
    cost.transport = round_hundreds((place.cost.transport + extra) * rate);
    cost.lodging = round_hundreds(place.cost.night * kLevelRate[level] * (days - 1) * rate);
    cost.food = round_hundreds(static_cast<double>(place.cost.food) * days);
    cost.local = round_hundreds(static_cast<double>(place.cost.local) * days / place.days);
    cost.total = cost.transport + cost.lodging + cost.food + cost.local;
    return cost;
}

int base_cost(const data::Place& place, int month, bool saigon) {
    return cost_of(place, month, place.days, 1, saigon).total;
}

std::string price_advice(const data::Place& place, int month, bool saigon) {
    int cheapest = 0, cheapest_total = 0;
    for (int m = 1; m <= 12; ++m) {
        if (season_of(place, m) != 'b') {
            continue;
        }
        const int total = base_cost(place, m, saigon);
        if (cheapest == 0 || total < cheapest_total) {
            cheapest = m;
            cheapest_total = total;
        }
    }
    const int now = base_cost(place, month, saigon);
    if (season_of(place, month) != 'b') {
        return "Muốn đi đúng mùa, tháng " + std::to_string(cheapest) + " là rẻ nhất, khoảng " +
               short_vnd(cheapest_total);
    }
    if (now <= cheapest_total) {
        return "Tháng " + std::to_string(month) + " đang là tháng rẻ nhất trong mùa đẹp";
    }
    return "Đi tháng " + std::to_string(cheapest) + " rẻ hơn tháng " + std::to_string(month) +
           " khoảng " + short_vnd(now - cheapest_total);
}

std::string grouped(long long value) {
    std::string digits = std::to_string(std::llabs(value));
    for (int at = static_cast<int>(digits.size()) - 3; at > 0; at -= 3) {
        digits.insert(static_cast<std::size_t>(at), ".");
    }
    return value < 0 ? "-" + digits : digits;
}

std::string vnd(int thousands) { return grouped(static_cast<long long>(thousands) * 1000) + " ₫"; }

std::string decimal(double value) {
    const long long tenths = std::llround(value * 10);
    std::string out = grouped(tenths / 10);
    if (tenths % 10 != 0) {
        out += "," + std::to_string(std::llabs(tenths % 10));
    }
    return out;
}

std::string short_vnd(int thousands) { return decimal(thousands / 1000.0) + " triệu ₫"; }

std::string degrees(int value) {
    return (value < 0 ? "−" : "") + std::to_string(std::abs(value)) + "°";
}

int add_days(int date, int count) { return from_days(to_days(date) + days{count}); }

int days_between(int from, int to) {
    return static_cast<int>((to_days(to) - to_days(from)).count());
}

int month_of(int date) { return date / 100 % 100; }

bool valid_date(int date) {
    if (date < 19700101 || date > 99991231) {
        return false;
    }
    return (year{date / 10000} / month{static_cast<unsigned>(date / 100 % 100)} /
            day{static_cast<unsigned>(date % 100)})
        .ok();
}

std::string day_month(int date) {
    return std::to_string(date % 100) + "/" + std::to_string(month_of(date));
}

std::string long_date(int date) {
    static constexpr const char* kNames[] = {"Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư",
                                             "Thứ Năm",  "Thứ Sáu", "Thứ Bảy"};
    return std::string(kNames[weekday{to_days(date)}.c_encoding()]) + ", " + day_month(date);
}

int next_date_in(int month, int today) {
    const int date = today / 10000 * 10000 + month * 100 + 10;
    return date <= today ? date + 10000 : date;
}

std::string trip_status(const Trip& trip, int today) {
    const int left = days_between(today, trip.start);
    if (left > 0) {
        return "Còn " + std::to_string(left) + " ngày";
    }
    return days_between(today, add_days(trip.start, trip.days - 1)) >= 0
               ? "Đang đi, ngày thứ " + std::to_string(1 - left)
               : "Đã đi";
}

} // namespace voyage
