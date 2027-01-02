// SPDX-License-Identifier: MIT
//
// Lên chuyến, Chuyến đi của tôi, một chuyến đi và Cài đặt.

#include "service.hpp"
#include "view_common.hpp"
#include "voyage_data.hpp"

#include <algorithm>
#include <cstdlib>

namespace voyage {
namespace {

std::string signed_vnd(int value) {
    if (value == 0) {
        return "đang chọn";
    }
    return std::string(value > 0 ? "thêm " : "bớt ") + vnd(std::abs(value)) + " mỗi người";
}

std::vector<gen::VChip> chips(std::initializer_list<const char*> labels, int on) {
    std::vector<gen::VChip> out;
    for (const char* label : labels) {
        const int k = static_cast<int>(out.size());
        out.push_back({k, label, "", k == on});
    }
    return out;
}

} // namespace

void VoyageService::build_plan(const data::Place& place) {
    const Trip* old = editing_ ? current_trip() : nullptr;
    const bool valid = valid_date(draft_.start) &&
                       (draft_.start > today_ || (old != nullptr && draft_.start == old->start));
    const int month = valid ? month_of(draft_.start) : state_.month;
    const char season = season_of(place, month);
    const Breakdown cost = cost_of(place, month, draft_.days, draft_.level, draft_.saigon);
    const int more = cost_of(place, month, draft_.days + 1, draft_.level, draft_.saigon).total -
                     cost.total;

    gen::VPlanView v;
    v.title = std::string(old != nullptr ? "Sửa chuyến " : "Lên chuyến ") + place.name;
    v.lead = std::string("Đổi từng mục bên dưới, tổng tiền thay đổi theo ngay.") +
             (old != nullptr ? " Khoản đã chi và đồ đã xếp được giữ nguyên." : "");
    v.editing = old != nullptr;
    v.date = draft_.start;
    v.today = today_;
    v.valid = valid;
    v.invalid = std::string("Ngày đi ") + (old != nullptr ? "mới " : "") +
                "phải sau hôm nay. Hãy chọn lại ngày.";
    v.verdict = verdict_text(season, month);
    v.vcls = verdict_class(season);
    v.reason = reason_of(place, season);
    v.noteCls = season == 'a' ? "note note-warning" : "note";
    v.daysText = std::to_string(draft_.days) + " ngày";
    v.suggest = "Lịch gợi ý dài " + std::to_string(place.days) + " ngày. Thêm một ngày: " +
                vnd(more) + " mỗi người.";
    v.peopleText = std::to_string(draft_.people) + " người";
    v.costTitle = "Chi phí cho " + std::to_string(draft_.people) + " người";
    v.total = vnd(cost.total * draft_.people);
    v.perPerson = "Mỗi người " + vnd(cost.total);
    if (valid) {
        v.dates = "Đi " + long_date(draft_.start) + ", về " +
                  long_date(add_days(draft_.start, draft_.days - 1)) + ".";
    }
    v.hasBefore = old != nullptr && old->budget != cost.total * draft_.people;
    if (v.hasBefore) {
        v.before = "Trước khi sửa: " + vnd(old->budget);
    }
    v.save = old != nullptr ? "Lưu thay đổi" : "Lưu chuyến đi";
    v.summary = std::to_string(draft_.people) + " người, " + std::to_string(draft_.days) + " ngày";
    v.daysMin = draft_.days <= std::max(3, place.days - 2);
    v.daysMax = draft_.days >= place.days + 5;
    v.peopleMin = draft_.people <= 1;
    v.peopleMax = draft_.people >= 9;
    v.tname = place.title;
    v.vt = "scene-" + place.id;
    fill_scene(v, place, state_.scheme != 3);
    plan_view_.set(std::move(v));

    std::vector<gen::VChip> levels;
    for (std::size_t i = 0; i < data::kLevels.size(); ++i) {
        const int level = static_cast<int>(i);
        const int total = cost_of(place, month, draft_.days, level, draft_.saigon).total;
        levels.push_back({level, data::kLevels[i].name,
                          data::kLevels[i].text + ", " + signed_vnd(total - cost.total),
                          level == draft_.level});
    }
    levels_.set(std::move(levels));
    homes_.set(chips({"Hà Nội", "TP.HCM"}, draft_.saigon ? 1 : 0));

    const std::pair<std::string, std::pair<std::string, int>> rows[] = {
        {"Đi lại khứ hồi", {sentence(place.travel), cost.transport}},
        {"Chỗ ở", {std::to_string(draft_.days - 1) + " đêm, phòng đôi chia hai", cost.lodging}},
        {"Ăn uống", {std::to_string(draft_.days) + " ngày", cost.food}},
        {"Đi lại tại chỗ và vé tham quan", {sentence(place.local_note), cost.local}},
        {"Tổng cho " + std::to_string(draft_.people) + " người", {"", cost.total}},
    };
    std::vector<gen::VCostRow> costs;
    for (const auto& [name, rest] : rows) {
        costs.push_back({static_cast<int>(costs.size()), name, rest.first,
                         vnd(rest.second * draft_.people)});
    }
    cost_rows_.set(std::move(costs));
}

void VoyageService::build_trips() {
    std::vector<const Trip*> sorted;
    for (const Trip& t : state_.trips) {
        sorted.push_back(&t);
    }
    std::ranges::stable_sort(sorted, {}, &Trip::start);
    const auto over = [&](const Trip* t) {
        return days_between(today_, add_days(t->start, t->days - 1)) < 0;
    };
    const auto row = [&](const Trip& t) {
        const data::Place* place = find_place(t.place);
        gen::VTripRow out;
        out.id = t.id;
        out.name = place != nullptr ? place->full_name : t.place;
        out.range = day_month(t.start) + " đến " + day_month(add_days(t.start, t.days - 1)) +
                    ", " + std::to_string(t.people) + " người";
        out.status = trip_status(t, today_);
        return out;
    };
    gen::VTripsView v;
    v.empty = sorted.empty();
    std::vector<gen::VTripRow> later, past;
    for (const Trip* t : sorted) {
        if (over(t)) {
            past.insert(past.begin(), row(*t));
            continue;
        }
        const data::Place* place = find_place(t->place);
        if (v.hasNext || place == nullptr) {
            later.push_back(row(*t));
            continue;
        }
        v.hasNext = true;
        v.nextId = t->id;
        v.status = trip_status(*t, today_);
        v.name = place->full_name;
        v.line = "Đi " + long_date(t->start) + ", " + std::to_string(t->days) + " ngày, " +
                 std::to_string(t->people) + " người";
        v.budget = "Dự tính " + vnd(t->budget);
        v.title = place->title;
        v.look = "scene scene-card place-" + place->id + "-" + look() +
                 (dark() ? " scene-dark" : "");
        fill_scene(v, *place, state_.scheme != 3);
        v.vt = "scene-" + place->id;
    }
    v.hasLater = !later.empty();
    v.hasPast = !past.empty();
    trips_view_.set(std::move(v));
    later_.set(std::move(later));
    past_.set(std::move(past));
}

void VoyageService::build_trip(const data::Place& place) {
    const Trip& trip = *current_trip();
    int spent = 0;
    std::vector<gen::VExpense> expenses;
    for (const Trip::Expense& e : trip.expenses) {
        spent += e.amount;
        expenses.push_back(
            {e.id, e.label, vnd(e.amount), "Xóa khoản " + e.label + " " + vnd(e.amount)});
    }
    const int left = trip.budget - spent;
    const int today_day = 1 - days_between(today_, trip.start);
    const int free = trip.days - place.days;

    gen::VTripView v;
    v.id = trip.id;
    fill_scene(v, place, state_.scheme != 3);
    v.title = place.title;
    v.vt = "scene-" + place.id;
    v.name = place.full_name;
    v.status = trip_status(trip, today_);
    std::string level = data::kLevels[static_cast<std::size_t>(trip.level)].name;
    level[0] = static_cast<char>(level[0] - 'A' + 'a');
    v.meta = "Đi " + long_date(trip.start) + ", về " +
             long_date(add_days(trip.start, trip.days - 1)) + ". " + std::to_string(trip.people) +
             " người, xuất phát từ " + home_name(trip.saigon) + ", chỗ ở mức " + level + ".";
    v.leftLabel = left >= 0 ? "Còn lại" : "Vượt dự tính";
    v.leftValue = vnd(std::abs(left));
    v.over = left < 0;
    v.spent = "Đã chi " + vnd(spent) + " trên " + vnd(trip.budget);
    v.pct = trip.budget > 0 ? std::min(100, static_cast<int>(100LL * spent / trip.budget)) : 0;
    int packed = 0;
    std::vector<gen::VPack> packs;
    for (std::size_t i = 0; i < place.pack.size(); ++i) {
        const bool on = (trip.packed >> i & 1U) != 0;
        packed += on ? 1 : 0;
        packs.push_back({static_cast<int>(i), place.pack[i], on});
    }
    v.packedText = "Đã xếp " + std::to_string(packed) + " trên " +
                   std::to_string(place.pack.size()) + " món.";
    v.isShort = free < 0;
    if (v.isShort) {
        v.shortText = "Chuyến của bạn ngắn hơn lịch gợi ý " + std::to_string(-free) +
                      " ngày. Hãy bỏ bớt một chặng ở giữa để kịp ngày bay về.";
    }
    v.hasFree = free > 0;
    if (v.hasFree) {
        v.freeTitle = "Thêm " + std::to_string(free) + " ngày";
        v.freeText = "Lịch gợi ý dài " + std::to_string(place.days) +
                     " ngày. Bạn có thể ở lại lâu hơn nơi mình thích nhất.";
    }
    v.hasExpenses = !expenses.empty();
    v.error = expense_error_;
    v.hasError = !expense_error_.empty();
    v.kind = kind_;
    v.confirm = confirm_delete_;
    v.visa = place.facts.visa;
    v.book = place.facts.book;
    v.money = place.facts.money;
    v.deleteTitle = "Xóa chuyến " + place.name + "?";
    trip_view_.set(std::move(v));
    expenses_.set(std::move(expenses));
    packs_.set(std::move(packs));

    std::vector<gen::VStageRow> stages;
    for (const data::PlanStage& s : place.plan) {
        if (s.from > trip.days) {
            continue;
        }
        const int to = std::min(s.to, trip.days);
        stages.push_back({s.from,
                          day_month(add_days(trip.start, s.from - 1)) +
                              (to > s.from ? " đến " + day_month(add_days(trip.start, to - 1))
                                           : std::string()),
                          s.title, s.text, today_day >= s.from && today_day <= to});
    }
    stages_.set(std::move(stages));
}

void VoyageService::build_settings() {
    gen::VSettingsView v;
    v.data = (state_.trips.empty()
                  ? std::string("Bạn chưa lưu chuyến nào.")
                  : "Đang lưu " + std::to_string(state_.trips.size()) + " chuyến đi.") +
             " Mọi thứ chỉ nằm trên máy của bạn, không gửi đi đâu.";
    v.confirm = confirm_reset_;
    settings_.set(std::move(v));
    schemes_.set(chips({"Theo máy", "Sáng", "Tối", "Tương phản cao"}, state_.scheme));
    homes_.set(chips({"Hà Nội", "TP.HCM"}, state_.saigon ? 1 : 0));
}

} // namespace voyage
