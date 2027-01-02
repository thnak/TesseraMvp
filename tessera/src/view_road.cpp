// SPDX-License-Identifier: MIT
//
// Đường uốn trong danh sách điểm dừng, người đi theo tay cuộn và khung nhìn bản đồ
// (WindingRoad, road.ts và mapView.ts của bản mẫu).

#include "service.hpp"
#include "view_common.hpp"
#include "voyage_data.hpp"

#include <algorithm>
#include <cmath>
#include <cstdio>

namespace voyage {
namespace {

/** Chấm của điểm dừng nằm cách đỉnh hàng 26 (top 12 và nửa chấm 28). */
constexpr float kNodeY = 26.0f;
constexpr float kSheetWidth = 2000.0f;

struct Point {
    float x, y;
};
/** Một khúc cong bậc ba của đường uốn. */
struct Curve {
    Point a, b, c, d;
};

/** Các điểm dừng nằm so le hai bên để đường luôn uốn. */
float side_of(int stop, bool narrow) {
    return stop % 2 != 0 ? (narrow ? 100.0f : 190.0f) - 31.0f : 30.0f;
}

/** Đường uốn từ a xuống b (bend trong road.ts). */
std::vector<Curve> bend(Point a, Point b) {
    const float height = b.y - a.y;
    const int swings =
        std::max(1, static_cast<int>(height / std::max(56.0f, std::abs(b.x - a.x) * 0.38f)));
    const int turns = swings % 2 != 0 ? swings : swings - 1;
    const float step = height / static_cast<float>(turns);
    std::vector<Curve> out;
    Point at = a;
    for (int i = 1; i <= turns; ++i) {
        const float end = i % 2 != 0 ? b.x : a.x;
        const float inward = i == turns ? 0.0f : static_cast<float>((i * 7) % 3) * 0.07f;
        const Point next{end + (i % 2 != 0 ? a.x - b.x : b.x - a.x) * inward,
                         a.y + step * static_cast<float>(i)};
        out.push_back({at, {at.x, at.y + step * 0.7f}, {next.x, next.y - step * 0.7f}, next});
        at = next;
    }
    return out;
}

std::string path_of(const std::vector<Curve>& road) {
    const auto pair = [](Point p) {
        return std::to_string(std::lround(p.x)) + " " + std::to_string(std::lround(p.y));
    };
    std::string out = "M" + pair(road.front().a);
    for (const Curve& c : road) {
        out += "C" + pair(c.b) + " " + pair(c.c) + " " + pair(c.d);
    }
    return out;
}

/** Điểm trên đường ở độ cao y. y luôn tăng dọc đường nên chia đôi là tìm được. */
Point point_at(const std::vector<Curve>& road, float y) {
    const auto found = std::ranges::find_if(road, [y](const Curve& c) { return y <= c.d.y; });
    const Curve& c = found == road.end() ? road.back() : *found;
    const auto at = [&c](float t) {
        const float s = 1.0f - t;
        const float a = s * s * s, b = 3 * s * s * t, d = 3 * s * t * t, e = t * t * t;
        return Point{a * c.a.x + b * c.b.x + d * c.c.x + e * c.d.x,
                     a * c.a.y + b * c.b.y + d * c.c.y + e * c.d.y};
    };
    float low = 0.0f, high = 1.0f;
    for (int i = 0; i < 14; ++i) {
        const float mid = (low + high) / 2.0f;
        (at(mid).y < y ? low : high) = mid;
    }
    return at(high);
}

std::string px(float value) { return std::to_string(std::lround(value)) + "px"; }

std::string clock_text(double hour) {
    const int whole = static_cast<int>(hour);
    const int minutes = static_cast<int>((hour - whole) * 6) * 10;
    return std::to_string(whole) + (minutes < 10 ? ":0" : ":") + std::to_string(minutes);
}

/** Khung nhìn vừa thấy cả chặng, không lộ mép tờ; chặng dài hơn khung thì bám theo người đi. */
void aim(gen::VRoute& route, const data::Leg& leg, Point here, float width, float height) {
    const float tall = leg.sheet_height;
    if (width <= 0.0f || height <= 0.0f || tall <= 0.0f || leg.track.empty()) {
        route.sheetX = "0px";
        route.sheetY = "0px";
        route.sheetW = "100%";
        route.sheetH = "auto";
        return;
    }
    const float cover = std::max(width / kSheetWidth, height / tall);
    float x0 = kSheetWidth, x1 = 0.0f, y0 = tall, y1 = 0.0f;
    bool outside = false;
    for (const auto& p : leg.track) {
        const float x = p[0] * kSheetWidth / 100.0f, y = p[1] * tall / 100.0f;
        if (x < 0.0f || x > kSheetWidth || y < 0.0f || y > tall) {
            outside = true;
            continue;
        }
        x0 = std::min(x0, x);
        x1 = std::max(x1, x);
        y0 = std::min(y0, y);
        y1 = std::max(y1, y);
    }
    // Chặng bắt đầu từ ngoài tờ (bay qua đại dương) thì nhìn rộng hết mức. Không phóng quá cỡ ảnh.
    const float k =
        outside ? cover
                : std::max(cover, std::min({1.0f, (width - 150.0f) / std::max(1.0f, x1 - x0),
                                            (height - 150.0f) / std::max(1.0f, y1 - y0)}));
    const auto hold = [](float at, float half, float size) {
        return std::clamp(at, half, std::max(half, size - half));
    };
    const float cx = (x1 - x0) * k > width - 140.0f ? here.x : (x0 + x1) / 2.0f;
    const float cy = (y1 - y0) * k > height - 140.0f ? here.y : (y0 + y1) / 2.0f;
    const float x = hold(cx, width / 2.0f / k, kSheetWidth);
    const float y = hold(cy - 12.0f / k, height / 2.0f / k, tall);
    route.sheetX = px(width / 2.0f - x * k);
    route.sheetY = px(height / 2.0f - y * k);
    route.sheetW = px(kSheetWidth * k);
    route.sheetH = px(tall * k);
}

} // namespace

void VoyageService::shape_road() {
    const int count = static_cast<int>(rows_.size());
    for (int i = 0; i < count; ++i) {
        gen::VStopRow& row = rows_[static_cast<std::size_t>(i)];
        const bool last = i + 1 == count;
        // Chặng càng lâu thì đường càng dài (roomFor).
        row.room = last ? "0px" : px((230.0f + row.hours * 34.0f) * (narrow_ ? 0.7f : 1.0f));
        row.seg.clear();
        if (!last && i < static_cast<int>(stop_heights_.size())) {
            const float height = stop_heights_[static_cast<std::size_t>(i)];
            if (height > 0.0f) {
                row.seg = path_of(bend({side_of(i, narrow_), kNodeY},
                                       {side_of(i + 1, narrow_), height + kNodeY}));
            }
        }
    }
    stops_.set(rows_);
}

void VoyageService::show_route() {
    if (road_.empty()) {
        return;
    }
    const int count = static_cast<int>(road_.size());
    const int shown = std::clamp(leg_ - 1, 0, count - 1);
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
    route.at = scrolled_ ? road_at_ : shown;
    route.u = scrolled_ ? road_u_ : leg_ > 0 ? 1.0f : 0.0f;
    route.x = percent(here[0]);
    route.y = percent(here[1]);
    route.time = "Ngày " + std::to_string(static_cast<int>(hours / 24) + 1) + ", " +
                 clock_text(std::fmod(hours, 24.0)) + " tới " + leg.to.name;
    aim(route, leg, {here[0] * kSheetWidth / 100.0f, here[1] * leg.sheet_height / 100.0f},
        map_width_, map_height_);

    // Người đi trên đường uốn: cùng độ cao với phần đã vẽ.
    const auto at = static_cast<std::size_t>(route.at);
    route.mode = road_[at]->by;
    route.walkX = "0px";
    route.walkY = "0px";
    if (at < stop_heights_.size() && stop_heights_[at] > 0.0f) {
        const float height = stop_heights_[at];
        const Point p = point_at(bend({side_of(route.at, narrow_), kNodeY},
                                      {side_of(route.at + 1, narrow_), height + kNodeY}),
                                 kNodeY + height * route.u);
        route.walkX = px(p.x);
        route.walkY = px(node_at(route.at) - before_ - kNodeY + p.y);
    }
    route_.set(std::move(route));
}

void VoyageService::stop_size(int stop, float height) {
    if (stop < 0) {
        return;
    }
    if (stop_heights_.size() <= static_cast<std::size_t>(stop)) {
        stop_heights_.resize(static_cast<std::size_t>(stop) + 1);
    }
    if (stop_heights_[static_cast<std::size_t>(stop)] != height) {
        stop_heights_[static_cast<std::size_t>(stop)] = height;
        shape_road();
        show_route();
    }
}

void VoyageService::road_layout(bool narrow) {
    if (narrow_ != narrow) {
        narrow_ = narrow;
        shape_road();
        show_route();
    }
}

void VoyageService::map_size(float width, float height) {
    if (map_width_ != width || map_height_ != height) {
        map_width_ = width;
        map_height_ = height;
        show_route();
    }
}

float VoyageService::node_at(int stop) const {
    float y = before_ + kNodeY;
    for (int i = 0; i < stop && i < static_cast<int>(stop_heights_.size()); ++i) {
        y += stop_heights_[static_cast<std::size_t>(i)];
    }
    return y;
}

void VoyageService::road_scrolled(float offset, float viewport, float content, float before) {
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
    const float u = span > 0.0f ? std::round((y - node_at(at)) / span * 500) / 500 : 0.0f;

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
    if (scrolled_ && stop == leg_ && part == part_ && hours == hours_ && u == road_u_ &&
        at == road_at_) {
        return;
    }
    scrolled_ = true;
    part_ = part;
    hours_ = hours;
    road_at_ = at;
    road_u_ = u;
    if (stop != leg_) {
        leg_ = stop;
        refresh();
    } else {
        show_route();
    }
}

} // namespace voyage
