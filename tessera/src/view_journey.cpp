// SPDX-License-Identifier: MIT
//
// Trang Hành trình, cho lịch gợi ý của một nơi và cho chuyến đã lưu (có thêm ngày thật).

#include "service.hpp"
#include "view_common.hpp"
#include "voyage_data.hpp"

#include <algorithm>
#include <cmath>

namespace voyage {
namespace {

std::string lasting(double hours) {
    const int whole = static_cast<int>(hours);
    const int minutes = static_cast<int>(std::lround((hours - whole) * 60));
    std::string out = whole > 0 ? std::to_string(whole) + " giờ" : "";
    if (minutes > 0) {
        out += (out.empty() ? "" : " ") + std::to_string(minutes) + " phút";
    }
    return out;
}

std::string mode_name(const std::string& id) {
    const auto found = std::ranges::find(data::kModes, id, &data::Choice::id);
    return found == data::kModes.end() ? id : found->name;
}

/** Chỉ nói lên hay xuống dốc khi chênh lệch đủ lớn để người đi thấy khác. */
std::string climb(const data::Leg& leg, int from) {
    const int rise = leg.to.alt - from;
    if (leg.by == "plane" || leg.by == "boat" || std::abs(rise) < 300) {
        return {};
    }
    return std::string(rise > 0 ? " Lên " : " Xuống ") + grouped(std::abs(rise)) + " mét.";
}

} // namespace

void VoyageService::build_journey(const data::Place& place) {
    const Trip* trip = trip_id_ != 0 ? current_trip() : nullptr;
    const int days = trip != nullptr ? std::min(place.days, trip->days) : place.days;
    std::vector<const data::Leg*> legs;
    for (const data::Leg& leg : place.legs) {
        if (leg.day <= days) {
            legs.push_back(&leg);
        }
    }
    const int stops_total = static_cast<int>(legs.size());
    leg_ = std::clamp(leg_, 0, stops_total);
    const int shown = std::max(0, leg_ - 1);

    double ride = 0, walk = 0;
    data::Stop top = place.start;
    for (const data::Leg* leg : legs) {
        (leg->by == "walk" ? walk : ride) += leg->km;
        if (leg->to.alt > top.alt) {
            top = leg->to;
        }
    }

    const auto date = [&](int day) { return day_month(add_days(trip->start, day - 1)); };
    const auto span = [&](int from, int to) {
        std::string out = "Ngày " + std::to_string(from);
        if (from != to) {
            out += " đến " + std::to_string(to);
        }
        if (trip != nullptr) {
            out += ", " + date(from) + (from != to ? " đến " + date(to) : std::string());
        }
        return out;
    };

    std::vector<gen::VDayTab> tabs;
    std::vector<gen::VStopRow> stops;
    gen::VStopRow start;
    start.isStart = true;
    start.name = place.start.name;
    start.on = leg_ == 0;
    stops.push_back(start);
    std::vector<int> stage_first;
    for (const data::PlanStage& s : place.plan) {
        if (s.from > days) {
            continue;
        }
        const int to = std::min(s.to, days);
        const auto first = std::ranges::find_if(
            legs, [&](const data::Leg* l) { return l->day >= s.from && l->day <= to; });
        const int stop = first == legs.end() ? 0 : static_cast<int>(first - legs.begin()) + 1;
        stage_first.push_back(stop);
        gen::VDayTab tab;
        tab.k = stop;
        tab.label = s.from == to ? std::to_string(s.from)
                                 : std::to_string(s.from) + "–" + std::to_string(to);
        tabs.push_back(std::move(tab));
    }
    for (auto& tab : tabs) {
        tab.on = false;
    }
    for (auto it = tabs.rbegin(); it != tabs.rend(); ++it) {
        if (it->k <= std::max(1, leg_)) {
            it->on = true;
            break;
        }
    }

    int before = place.start.alt;
    const auto land = [](const data::Leg& leg) { return leg.by != "plane" && leg.by != "boat"; };
    for (int i = 0; i < stops_total; ++i) {
        const data::Leg& leg = *legs[static_cast<std::size_t>(i)];
        gen::VStopRow row;
        row.k = i + 1;
        row.name = leg.to.name;
        row.mode = leg.by;
        row.meta = mode_name(leg.by) + (leg.km > 0 ? " " + decimal(leg.km) + " km" : "") +
                   ", khoảng " + lasting(leg.hours) + "." + climb(leg, before);
        before = leg.to.alt;
        row.photo = state_.scheme != 3 && !leg.photo.empty()
                        ? "assets/photos/" + leg.photo + "-big.webp"
                        : "";
        row.on = leg_ == i + 1;
        // Chặng i đi từ hàng i xuống hàng i + 1, nên nét đường của nó thuộc hàng i.
        stops.back().air = !land(leg);
        stops.back().hours = static_cast<float>(std::min(leg.hours, 8.0));
        std::size_t stage_index = 0;
        for (const data::PlanStage& s : place.plan) {
            if (s.from > days) {
                continue;
            }
            if (stage_first[stage_index++] == i + 1) {
                row.hasStage = true;
                row.span = span(s.from, std::min(s.to, days));
                row.stageTitle = s.title;
                row.stageText = s.text;
            }
        }
        stops.push_back(std::move(row));
    }
    day_tabs_.set(std::move(tabs));
    road_ = legs;
    rows_ = std::move(stops);
    shape_road();

    gen::VJourney v;
    v.place = place.id;
    v.title = "Hành trình " + place.name + ", " + std::to_string(days) + " ngày";
    v.lead = (ride > 0 ? grouped(std::llround(ride)) + " km bằng xe và tàu. " : "") +
             (walk > 0 ? grouped(std::llround(walk)) + " km đi bộ. " : "") + "Điểm cao nhất là " +
             top.name + ", khoảng " + grouped(top.alt) + " mét.";
    v.leg = shown;
    v.dark = dark();
    v.photos = state_.scheme != 3;
    // Chặng không có ảnh thì giữ ảnh của chặng trước.
    for (int i = shown; i >= 0; --i) {
        const data::Leg& leg = *legs[static_cast<std::size_t>(i)];
        if (leg.photo.empty() || !v.photos) {
            continue;
        }
        v.photo = "assets/photos/" + leg.photo + "-big.webp";
        v.photoName = leg.to.name;
        v.photoCredit = "Ảnh: " + leg.author;
        break;
    }
    v.isShort = days < place.days;
    if (v.isShort) {
        v.note = "Chuyến của bạn ngắn hơn lịch gợi ý " + std::to_string(place.days - days) +
                 " ngày, nên hành trình dừng ở ngày " + std::to_string(days) + ".";
    }
    v.hasTrip = trip != nullptr;
    v.tripId = trip != nullptr ? trip->id : 0;
    v.bigTitle = place.title;
    fill_scene(v, place, v.photos);
    journey_view_.set(std::move(v));
    show_route();

    std::vector<gen::VDeck> deck;
    // Xếp theo ngày như bản mẫu, điểm ngoài lịch đứng cuối.
    std::vector<data::Sight> sights(place.sights.begin(), place.sights.end());
    std::ranges::stable_sort(sights, {}, [](const data::Sight& s) { return s.day > 0 ? s.day : 99; });
    for (const data::Sight& s : sights) {
        gen::VDeck card;
        card.k = static_cast<int>(deck.size());
        card.name = s.name;
        card.text = s.text;
        card.photo = state_.scheme != 3 && !s.photo.empty() ? "assets/photos/" + s.photo + ".webp"
                                                            : "";
        card.hasPhoto = !card.photo.empty();
        card.hasDay = s.day > 0 && s.day <= days;
        card.day = s.day;
        card.dayText = card.hasDay ? "Ngày " + std::to_string(s.day) : "Ngoài lịch";
        deck.push_back(std::move(card));
    }
    deck_.set(std::move(deck));
}

void VoyageService::select_stage(int index) { select_leg(index); }

void VoyageService::select_day(int day) {
    const data::Place* place = current_place();
    if (place == nullptr) {
        return;
    }
    for (std::size_t i = 0; i < place->legs.size(); ++i) {
        if (place->legs[i].day >= day) {
            select_leg(static_cast<int>(i) + 1);
            return;
        }
    }
}

} // namespace voyage
