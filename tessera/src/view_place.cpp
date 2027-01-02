// SPDX-License-Identifier: MIT
//
// Trang Chi tiết điểm đến.

#include "service.hpp"
#include "view_common.hpp"
#include "voyage_data.hpp"

#include <algorithm>
#include <cmath>

namespace voyage {
namespace {

std::string lower_first(const std::string& text) {
    // Chỉ hạ chữ cái ASCII đầu; các món đồ bắt đầu bằng chữ có dấu giữ nguyên.
    std::string out = text;
    if (!out.empty() && out[0] >= 'A' && out[0] <= 'Z') {
        out[0] = static_cast<char>(out[0] - 'A' + 'a');
    }
    return out;
}

} // namespace

void VoyageService::build_destination(const data::Place& place) {
    const int month = state_.month;
    const auto index = static_cast<std::size_t>(month - 1);
    const char season = season_of(place, month);
    const Breakdown cost = cost_of(place, month, place.days, 1, state_.saigon);

    gen::VPlaceView v;
    v.id = place.id;
    v.name = place.full_name;
    v.about = place.about;
    v.notFits = "Nên chọn nơi khác nếu: " + place.not_fits;
    v.month = month;
    v.verdict = verdict_text(season, month);
    v.vcls = verdict_class(season);
    v.reason = reason_of(place, season);
    v.weatherTitle = "Tháng " + std::to_string(month) + ": ban ngày " +
                     degrees(place.high[index]) + ", ban đêm " + degrees(place.low[index]) + ", " +
                     std::to_string(place.wet[index]) + " ngày có mưa";
    v.weatherNote = place.weather_note;
    v.costIntro = "Ước tính cho một người, " + std::to_string(place.days) +
                  " ngày, đi trong tháng " + std::to_string(month) + " từ " +
                  home_name(state_.saigon) + ".";
    v.advice = price_advice(place, month, state_.saigon);
    v.planTitle = std::to_string(place.days) + " ngày đi những đâu";
    v.travelLine = "Từ " + home_name(state_.saigon) + ": " +
                   (state_.saigon && place.id == "ha-giang" ? "bay ra Hà Nội khoảng 2 giờ, rồi "
                                                            : "") +
                   place.travel + ".";
    v.visa = place.facts.visa;
    v.time = place.facts.time;
    v.money = place.facts.money;
    v.language = place.facts.language;
    v.book = place.facts.book;
    for (std::size_t i = 0; i < place.pack.size(); ++i) {
        v.pack += (i == 0 ? "" : "; ") + (i == 0 ? place.pack[i] : lower_first(place.pack[i]));
    }
    v.total = vnd(cost.total);
    v.summaryMonth = "Tháng " + std::to_string(month) + ", một người";
    v.summaryText = std::to_string(place.days) +
                    " ngày, đã gồm đi lại, chỗ ở, ăn uống và vé tham quan.";
    v.title = place.title;
    fill_scene(v, place, state_.scheme != 3);
    fill_strip(v, place);
    place_.set(std::move(v));

    std::vector<gen::VTextRow> fits;
    for (const std::string& text : place.fits) {
        fits.push_back({static_cast<int>(fits.size()), text});
    }
    fits_.set(std::move(fits));

    // Cột nhiệt độ: 160 px trải từ thấp nhất tới cao nhất cả năm.
    const int low = *std::ranges::min_element(place.low);
    const int high = *std::ranges::max_element(place.high);
    const auto at = [&](int t) { return static_cast<int>(std::lround((high - t) * 120.0 / (high - low))); };
    std::vector<gen::VWeather> weather;
    for (int i = 0; i < 12; ++i) {
        const auto m = static_cast<std::size_t>(i);
        gen::VWeather w;
        w.k = i + 1;
        w.hi = degrees(place.high[m]);
        w.lo = degrees(place.low[m]);
        w.wet = std::to_string(place.wet[m]);
        w.top = at(place.high[m]);
        w.h = std::max(4, at(place.low[m]) - at(place.high[m]));
        w.cls = i + 1 == month ? "weather-col weather-now" : "weather-col";
        w.lcls = i + 1 == month ? "weather-month strong" : "weather-month";
        weather.push_back(std::move(w));
    }
    weather_.set(std::move(weather));

    const std::pair<std::string, std::pair<std::string, int>> rows[] = {
        {"Đi lại khứ hồi", {sentence(place.travel), cost.transport}},
        {"Chỗ ở", {std::to_string(place.days - 1) + " đêm, phòng đôi chia hai", cost.lodging}},
        {"Ăn uống", {std::to_string(place.days) + " ngày", cost.food}},
        {"Đi lại tại chỗ và vé tham quan", {sentence(place.local_note), cost.local}},
        {"Tổng", {"", cost.total}},
    };
    std::vector<gen::VCostRow> costs;
    for (const auto& [name, rest] : rows) {
        costs.push_back(
            {static_cast<int>(costs.size()), name, rest.first, vnd(rest.second)});
    }
    cost_rows_.set(std::move(costs));

    int most = 0;
    for (int m = 1; m <= 12; ++m) {
        most = std::max(most, base_cost(place, m, state_.saigon));
    }
    std::vector<gen::VPriceCol> prices;
    for (int m = 1; m <= 12; ++m) {
        const int total = base_cost(place, m, state_.saigon);
        const char s = season_of(place, m);
        gen::VPriceCol col;
        col.k = m;
        col.value = most < 20000 ? decimal(total / 1000.0)
                                 : grouped((total + 500) / 1000);
        col.h = total * 120 / most;
        col.cls = std::string("price-bar ") +
                  (s == 'b' ? "bar-best" : s == 'o' ? "bar-ok" : "bar-avoid");
        col.lcls = m == month ? "strip-label strip-now" : "strip-label";
        prices.push_back(std::move(col));
    }
    price_cols_.set(std::move(prices));

    std::vector<gen::VStageRow> stages;
    for (const data::PlanStage& s : place.plan) {
        stages.push_back({s.from,
                          s.from == s.to ? "Ngày " + std::to_string(s.from)
                                         : "Ngày " + std::to_string(s.from) + " đến " +
                                               std::to_string(s.to),
                          s.title, s.text, false});
    }
    stages_.set(std::move(stages));

    std::vector<gen::VSightRow> sights;
    for (const data::Sight& s : place.sights) {
        sights.push_back({static_cast<int>(sights.size()), s.name, s.text});
    }
    sights_.set(std::move(sights));

    gen::VMapInfo map;
    map.selected = place.id;
    map.saigon = state_.saigon;
    map.zoom = zoom_;
    const std::string tip = place.name + ", " + verdict_text(season, month);
    const std::string pin = std::string("pin-") +
                            (season == 'b' ? "best" : season == 'o' ? "ok" : "avoid") + " pin-on";
    const auto fill = [&](const char* id, bool& show, std::string& t, std::string& cls) {
        show = place.id == id;
        if (show) {
            t = tip;
            cls = pin;
        }
    };
    fill("ha-giang", map.showHaGiang, map.tipHaGiang, map.clsHaGiang);
    fill("sahara", map.showSahara, map.tipSahara, map.clsSahara);
    fill("uluru", map.showUluru, map.tipUluru, map.clsUluru);
    fill("iceland", map.showIceland, map.tipIceland, map.clsIceland);
    fill("patagonia", map.showPatagonia, map.tipPatagonia, map.clsPatagonia);
    fill("banff", map.showBanff, map.tipBanff, map.clsBanff);
    dest_map_.set(std::move(map));
}

} // namespace voyage
