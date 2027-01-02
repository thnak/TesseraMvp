// SPDX-License-Identifier: MIT
//
// Trang Khám phá: ba câu hỏi, thẻ nơi đến, bản đồ và lịch cả năm.

#include "service.hpp"
#include "view_common.hpp"
#include "voyage_data.hpp"

#include <algorithm>

namespace voyage {
namespace {

constexpr int kBudgetValues[] = {10'000, 60'000, 90'000, kNoLimit};

gen::VChip chip(int k, std::string label, bool on, std::string note = {}) {
    gen::VChip out;
    out.k = k;
    out.label = std::move(label);
    out.note = std::move(note);
    out.on = on;
    return out;
}

/** Cờ và nhãn của sáu ghim trên bản đồ thế giới. */
gen::VMapInfo map_of(const std::vector<const data::Place*>& shown, const std::string& selected,
                    int month, bool saigon, int zoom) {
    gen::VMapInfo map;
    map.selected = selected;
    map.saigon = saigon;
    map.zoom = zoom;
    const auto fill = [&](const char* id, bool& show, std::string& tip, std::string& cls) {
        const auto found = std::ranges::find_if(shown, [&](const auto* p) { return p->id == id; });
        show = found != shown.end();
        if (!show) {
            return;
        }
        const data::Place& place = **found;
        const char season = season_of(place, month);
        tip = place.name + ", tháng " + std::to_string(month) + " " + season_name(season) +
              ", khoảng " + short_vnd(base_cost(place, month, saigon));
        cls = std::string("pin-") + (season == 'b' ? "best" : season == 'o' ? "ok" : "avoid") +
              (place.id == selected ? " pin-on" : "");
    };
    fill("ha-giang", map.showHaGiang, map.tipHaGiang, map.clsHaGiang);
    fill("sahara", map.showSahara, map.tipSahara, map.clsSahara);
    fill("uluru", map.showUluru, map.tipUluru, map.clsUluru);
    fill("iceland", map.showIceland, map.tipIceland, map.clsIceland);
    fill("patagonia", map.showPatagonia, map.tipPatagonia, map.clsPatagonia);
    fill("banff", map.showBanff, map.tipBanff, map.clsBanff);
    return map;
}

} // namespace

void VoyageService::build_explore() {
    const int month = state_.month;
    const bool saigon = state_.saigon;
    const bool photos = state_.scheme != 3;
    const auto price = [&](const data::Place& p) { return base_cost(p, month, saigon); };

    std::vector<const data::Place*> liked, found;
    for (const data::Place& p : data::kPlaces) {
        if (state_.style == "any" || std::ranges::find(p.styles, state_.style) != p.styles.end()) {
            liked.push_back(&p);
            if (price(p) <= state_.budget) {
                found.push_back(&p);
            }
        }
    }
    const auto rank = [&](const data::Place* p) {
        const char s = season_of(*p, month);
        return s == 'b' ? 0 : s == 'o' ? 1 : 2;
    };
    std::ranges::stable_sort(found, [&](const auto* a, const auto* b) {
        return rank(a) != rank(b) ? rank(a) < rank(b) : price(*a) < price(*b);
    });

    std::vector<gen::VCard> cards;
    for (const data::Place* p : found) {
        const char season = season_of(*p, month);
        gen::VCard card;
        card.k = static_cast<int>(cards.size());
        card.id = p->id;
        card.name = p->full_name;
        card.look = "scene scene-card place-" + p->id + "-" + look() +
                    (dark() ? " scene-dark" : "");
        card.verdict = verdict_text(season, month);
        card.vcls = verdict_class(season);
        card.reason = reason_of(*p, season);
        card.price = "Khoảng " + short_vnd(price(*p)) + " mỗi người, " + std::to_string(p->days) +
                     " ngày";
        card.travel = sentence(p->travel);
        card.title = p->title;
        card.month = month;
        fill_scene(card, *p, photos);
        fill_strip(card, *p);
        cards.push_back(std::move(card));
    }

    const data::Place* selected = found.empty() ? nullptr : found.front();
    if (map_pick_ >= 0) {
        for (const data::Place* p : found) {
            if (p->id == data::kPlaces[static_cast<std::size_t>(map_pick_)].id) {
                selected = p;
            }
        }
    }
    std::vector<gen::VCard> picked;
    for (const gen::VCard& card : cards) {
        if (selected != nullptr && card.id == selected->id) {
            picked.push_back(card);
        }
    }
    map_info_.set(map_of(found, selected != nullptr ? selected->id : std::string(), month, saigon,
                         zoom_));
    selected_card_.set(std::move(picked));
    cards_.set(view_ == 0 ? std::move(cards) : std::vector<gen::VCard>{});

    gen::VExploreInfo info;
    info.lead = "Chọn tháng và số tiền bạn có. Voyage chỉ ra nơi đang vào mùa đẹp và chi phí ước "
                "tính cho cả chuyến, tính từ " +
                home_name(saigon) + ".";
    info.heading = "Đi tháng " + std::to_string(month) +
                   (state_.budget == kNoLimit
                        ? std::string()
                        : ", dưới " + short_vnd(state_.budget) + " mỗi người");
    const auto best = std::ranges::count_if(
        found, [&](const auto* p) { return season_of(*p, month) == 'b'; });
    info.summary = found.empty() ? "Chưa có nơi nào phù hợp."
                   : best > 0
                       ? std::to_string(best) + " nơi đang vào mùa đẹp nhất, xếp trước."
                       : "Tháng này chưa nơi nào vào mùa đẹp nhất. Xem lịch cả năm bên dưới để "
                         "đổi tháng.";
    info.empty = found.empty();
    info.listView = view_ == 0;
    if (found.empty() && !liked.empty()) {
        const data::Place* cheapest = *std::ranges::min_element(
            liked, [&](const auto* a, const auto* b) { return price(*a) < price(*b); });
        info.emptyText = "Rẻ nhất trong tháng " + std::to_string(month) + " là " + cheapest->name +
                         ", khoảng " + short_vnd(price(*cheapest)) + " mỗi người.";
        info.relax = "Nới số tiền để xem " + cheapest->name;
    }
    explore_.set(std::move(info));

    std::vector<gen::VChip> months, budgets, styles, views;
    for (int m = 1; m <= 12; ++m) {
        months.push_back(chip(m, std::to_string(m), m == month));
    }
    for (int i = 0; i < 4; ++i) {
        budgets.push_back(chip(i,
                               i == 3 ? std::string("Bao nhiêu cũng được")
                                      : short_vnd(kBudgetValues[i]),
                               state_.budget == kBudgetValues[i]));
    }
    styles.push_back(chip(0, "Gì cũng được", state_.style == "any"));
    for (std::size_t i = 0; i < data::kStyles.size(); ++i) {
        styles.push_back(chip(static_cast<int>(i) + 1, data::kStyles[i].name,
                              state_.style == data::kStyles[i].id));
    }
    views.push_back(chip(0, "Danh sách", view_ == 0));
    views.push_back(chip(1, "Bản đồ", view_ == 1));
    months_.set(std::move(months));
    budgets_.set(std::move(budgets));
    styles_.set(std::move(styles));
    views_.set(std::move(views));

    std::vector<gen::VCalRow> calendar;
    for (const data::Place& p : data::kPlaces) {
        gen::VCalRow row;
        row.k = static_cast<int>(calendar.size());
        row.id = p.id;
        row.name = p.name;
        row.month = month;
        fill_strip(row, p);
        calendar.push_back(std::move(row));
    }
    calendar_.set(std::move(calendar));
}

} // namespace voyage
