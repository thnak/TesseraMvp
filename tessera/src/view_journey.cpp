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

std::string clock_text(double hour) {
    const int whole = static_cast<int>(hour);
    const int minutes = static_cast<int>((hour - whole) * 6) * 10;
    return std::to_string(whole) + (minutes < 10 ? ":0" : ":") + std::to_string(minutes);
}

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
    stops_.set(std::move(stops));

    gen::VJourney v;
    v.place = place.id;
    v.title = "Hành trình " + place.name + ", " + std::to_string(days) + " ngày";
    v.lead = (ride > 0 ? grouped(std::llround(ride)) + " km bằng xe và tàu. " : "") +
             (walk > 0 ? grouped(std::llround(walk)) + " km đi bộ. " : "") + "Điểm cao nhất là " +
             top.name + ", khoảng " + grouped(top.alt) + " mét.";
    v.leg = shown;
    road_ = legs;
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
        v.photoCredit = "Ảnh và giấy phép: xem trang Số liệu lấy từ đâu";
        break;
    }
    v.isShort = days < place.days;
    if (v.isShort) {
        v.note = "Chuyến của bạn ngắn hơn lịch gợi ý " + std::to_string(place.days - days) +
                 " ngày, nên hành trình dừng ở ngày " + std::to_string(days) + ".";
    }
    v.hasTrip = trip != nullptr;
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

void VoyageService::show_route() {
    if (road_.empty()) {
        return;
    }
    const int shown = std::clamp(leg_ - 1, 0, static_cast<int>(road_.size()) - 1);
    const data::Leg& leg = *road_[static_cast<std::size_t>(shown)];
    const float part = scrolled_ ? part_ : leg_ > 0 ? 1.0f : 0.0f;
    const double hours = scrolled_ ? hours_ : (leg.day - 1) * 24 + leg.at;

    // Vị trí người đi: đi dọc nét của chặng theo độ dài, như getPointAtLength.
    std::array<float, 2> here = leg.track.empty() ? std::array<float, 2>{} : leg.track.front();
    float total = 0.0f;
    for (std::size_t i = 1; i < leg.track.size(); ++i) {
        total += std::hypot(leg.track[i][0] - leg.track[i - 1][0],
                            leg.track[i][1] - leg.track[i - 1][1]);
    }
    float left = total * part;
    for (std::size_t i = 1; i < leg.track.size(); ++i) {
        const auto& a = leg.track[i - 1];
        const auto& b = leg.track[i];
        const float length = std::hypot(b[0] - a[0], b[1] - a[1]);
        const float t = length > 0.0f ? std::min(1.0f, left / length) : 1.0f;
        here = {a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t};
        left -= length;
        if (left <= 0.0f) {
            break;
        }
    }
    const auto percent = [](float value) {
        return std::to_string(std::clamp(value, 0.0f, 100.0f)) + "%";
    };

    gen::VRoute route;
    route.part = part;
    route.shift = shift_;
    route.x = percent(here[0]);
    route.y = percent(here[1]);
    route.time = "Ngày " + std::to_string(static_cast<int>(hours / 24) + 1) + ", " +
                 clock_text(std::fmod(hours, 24.0)) + " tới " + leg.to.name;
    route_.set(std::move(route));
}

void VoyageService::stop_size(int stop, float height) {
    if (stop < 0) {
        return;
    }
    if (stop_heights_.size() <= static_cast<std::size_t>(stop)) {
        stop_heights_.resize(static_cast<std::size_t>(stop) + 1);
    }
    stop_heights_[static_cast<std::size_t>(stop)] = height;
}

// Chấm của điểm dừng nằm cách đỉnh hàng 30 (đệm 16 và nửa dòng tên).
float VoyageService::node_at(int stop) const {
    float y = before_ + 30.0f;
    for (int i = 0; i < stop && i < static_cast<int>(stop_heights_.size()); ++i) {
        y += stop_heights_[static_cast<std::size_t>(i)];
    }
    return y;
}

void VoyageService::road_scrolled(float offset, float width, float viewport, float content,
                                  float before, float view) {
    const int count = static_cast<int>(road_.size());
    if (page_kind_ != Page::Journey || count == 0 || viewport <= 0.0f || before <= 0.0f ||
        static_cast<int>(stop_heights_.size()) <= count) {
        return;
    }
    viewport_ = viewport;
    content_ = content;
    before_ = before;
    // Mắt nhìn ở 60% khung; gần cuối trang thì hạ dần xuống đáy, để chặng cuối đi hết được.
    const float rest = std::max(0.0f, content - offset - viewport);
    const float eye = offset + viewport * std::max(0.6f, 1.0f - rest / viewport);
    const float y = std::clamp(eye, node_at(0), node_at(count));
    int at = 0;
    while (at + 1 < count && y > node_at(at + 1)) {
        ++at;
    }
    const float span = node_at(at + 1) - node_at(at);
    const float u = span > 0.0f ? (y - node_at(at)) / span : 0.0f;

    // Phần đầu mỗi chặng là lúc nghỉ trước khi đi (REST và clockAt trong src/road.ts).
    constexpr float kRest = 0.15f;
    const data::Leg& leg = *road_[static_cast<std::size_t>(at)];
    const double leave = (leg.day - 1) * 24 + leg.at;
    const data::Leg* prior = at > 0 ? road_[static_cast<std::size_t>(at - 1)] : nullptr;
    const double since = prior != nullptr ? (prior->day - 1) * 24 + prior->at + prior->hours : leave;
    const float part = std::round(std::clamp((u - kRest) / (1.0f - kRest), 0.0f, 1.0f) * 200) / 200;
    const double hours =
        u < kRest ? since + (leave - since) * (u / kRest) : leave + leg.hours * part;
    const int stop = at == 0 && u <= 0.0f ? 0 : at + 1;
    // TESSERA-GAP V-44: position: sticky chưa chạy, nên cột ảnh và bản đồ được đẩy theo tay cuộn,
    // trong phạm vi của danh sách. Màn hình hẹp (một cột) thì để yên.
    const float slack = node_at(count + 1) - node_at(0) - view;
    const float shift =
        width > 900.0f ? std::clamp(offset - before, 0.0f, std::max(0.0f, slack)) : 0.0f;
    if (scrolled_ && stop == leg_ && part == part_ && hours == hours_ && shift == shift_) {
        return;
    }
    scrolled_ = true;
    shift_ = shift;
    part_ = part;
    hours_ = hours;
    if (stop != leg_) {
        leg_ = stop;
        refresh();
    } else {
        show_route();
    }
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
