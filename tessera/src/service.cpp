// SPDX-License-Identifier: MIT
//
// Lõi của VoyageService: khởi tạo, điều hướng, theme và các thao tác.

#include "service.hpp"

#include "voyage_data.hpp"

#include <algorithm>
#include <cstdlib>

namespace voyage {
namespace {

constexpr int kBudgets[] = {10'000, 60'000, 90'000, kNoLimit};

std::vector<std::string> split(const std::string& path) {
    std::vector<std::string> parts;
    for (std::size_t from = 0; from < path.size();) {
        const std::size_t to = std::min(path.find('/', from), path.size());
        if (to > from) {
            parts.push_back(path.substr(from, to - from));
        }
        from = to + 1;
    }
    return parts;
}

} // namespace

const data::Place* find_place(const std::string& id) {
    const auto found = std::ranges::find(data::kPlaces, id, &data::Place::id);
    return found == data::kPlaces.end() ? nullptr : &*found;
}

VoyageService::VoyageService(tessera::ui::UpdateScheduler& scheduler,
                             tessera::appfw::RouterService& router, int today)
    : router_(&router), state_(State::initial(today)), today_(today), path_("/")
#include "service_init.ipp"
{
    route_subscription_ = router.pathname().subscribe(&VoyageService::on_route, this);
    refresh();
}

void VoyageService::on_route(void* self, const std::string& path) {
    auto& service = *static_cast<VoyageService*>(self);
    if (path != service.path_) {
        // Không qua navigate() nghĩa là lùi (hoặc tới) trong lịch sử: đứng lại chỗ đã rời.
        float y = 0.0f;
        if (!service.behind_.empty() && service.behind_.back().first == path) {
            y = service.behind_.back().second;
            service.behind_.pop_back();
        }
        service.apply_path(path);
        service.page_y_ = y;
        service.visit_.set({service.visit_.get().n + 1, y});
    }
}

void VoyageService::navigate(const std::string& path, bool replace) {
    if (replace) {
        router_->replace(path);
    } else {
        router_->push(path);
    }
    if (path == path_) {
        apply_path(path);
        return;
    }
    if (!replace) {
        behind_.emplace_back(path_, page_y_);
    }
    apply_path(path);
    page_y_ = 0.0f;
    visit_.set({visit_.get().n + 1, 0.0f});
}

void VoyageService::page_scrolled(float offset) {
    page_y_ = offset;
}

void VoyageService::apply_path(const std::string& path) {
    // Bản mẫu giữ độ phóng trong từng bản đồ: rời trang là về 1, hai bản đồ không dùng chung.
    zoom_ = 1;
    path_ = path;
    const std::vector<std::string> at = split(path);
    Page page = Page::Missing;
    place_id_.clear();
    trip_id_ = 0;
    editing_ = false;
    if (at.empty()) {
        page = Page::Explore;
    } else if (at[0] == "destinations" && at.size() >= 2) {
        place_id_ = at[1];
        page = at.size() == 2 ? Page::Destination
                              : at[2] == "journey" ? Page::Journey : Page::Missing;
    } else if (at[0] == "plan" && at.size() == 2) {
        place_id_ = at[1];
        page = Page::Plan;
    } else if (at[0] == "trips" && at.size() == 1) {
        page = Page::Trips;
    } else if (at[0] == "trips" && at.size() >= 2) {
        trip_id_ = std::atoi(at[1].c_str());
        const Trip* trip = current_trip();
        if (trip != nullptr) {
            place_id_ = trip->place;
            editing_ = at.size() == 3 && at[2] == "edit";
            page = at.size() == 2            ? Page::Trip
                   : editing_                ? Page::Plan
                   : at[2] == "journey"      ? Page::Journey
                                             : Page::Missing;
        }
    } else if (at[0] == "settings") {
        page = Page::Settings;
    } else if (at[0] == "about") {
        page = Page::About;
    }
    if ((page == Page::Destination || page == Page::Journey || page == Page::Plan) &&
        find_place(place_id_) == nullptr) {
        page = Page::Missing;
    }
    page_kind_ = page;
    leg_ = 0;
    scrolled_ = false;
    viewport_ = 0.0f;
    expense_error_.clear();
    confirm_delete_ = false;
    confirm_reset_ = false;
    amount_.set({});
    if (page == Page::Plan) {
        open_plan(*find_place(place_id_));
    }
    refresh();
}

void VoyageService::changed() {
    if (on_change_) {
        on_change_();
    }
    refresh();
}

void VoyageService::load(State state) {
    state_ = std::move(state);
    apply_path(path_);
}

void VoyageService::remind(const std::function<bool(const Reminder&)>& post) {
    const auto reminder = due_reminder(state_, today_);
    if (reminder && post(*reminder)) {
        state_.reminded = today_;
        changed();
    }
}

bool VoyageService::dark() const {
    return state_.scheme == 2 || (state_.scheme == 0 && system_dark_);
}

std::string VoyageService::look() const {
    return state_.scheme == 3 ? "high-contrast" : dark() ? "dark" : "light";
}

const data::Place* VoyageService::current_place() const { return find_place(place_id_); }

Trip* VoyageService::current_trip() {
    const auto found = std::ranges::find(state_.trips, trip_id_, &Trip::id);
    return found == state_.trips.end() ? nullptr : &*found;
}

void VoyageService::update_theme() {
    const data::Place* place = current_place();
    std::string theme = state_.scheme == 3       ? "voyage-high-contrast"
                        : place != nullptr       ? "voyage-" + place->id + "-" + look()
                                                 : "voyage-" + look();
    root_class_.set("theme-" + look() + (dark() ? " app-dark" : ""));
    // .theme-* trên gốc app khai lại mọi token, nên theme theo nơi của engine bị che; trang phải tự
    // mang lớp của nơi. Rời trang địa danh thì giữ nguyên, để trang đang mờ đi không đổi màu.
    if (place != nullptr) {
        place_look_.set("themed place-" + place->id + "-" + look());
    }
    if (theme != theme_) {
        theme_ = std::move(theme);
        if (on_theme_) {
            on_theme_(theme_);
        }
    }
}

void VoyageService::set_on_theme(std::function<void(const std::string&)> on_theme) {
    on_theme_ = std::move(on_theme);
    if (on_theme_) {
        on_theme_(theme_);
    }
}

void VoyageService::refresh() {
    static constexpr const char* kPages[] = {"explore", "destination", "journey", "plan", "trips",
                                             "trip",    "settings",    "about",   "missing"};
    update_theme();
    in_trips_.set(path_.starts_with("/trips"));
    page_.set(kPages[static_cast<int>(page_kind_)]);
    const int count = static_cast<int>(state_.trips.size());
    trips_count_.set(count);
    trips_label_.set(count > 0 ? "Chuyến đi của tôi (" + std::to_string(count) + ")"
                               : "Chuyến đi của tôi");
    const data::Place* place = current_place();
    switch (page_kind_) {
    case Page::Explore: build_explore(); break;
    case Page::Destination: build_destination(*place); break;
    case Page::Journey: build_journey(*place); break;
    case Page::Plan: build_plan(*place); break;
    case Page::Trips: build_trips(); break;
    // Deleting the open trip refreshes this page before leaving it.
    case Page::Trip:
        if (current_trip() != nullptr) {
            build_trip(*place);
        }
        break;
    case Page::Settings: build_settings(); break;
    case Page::About:
    case Page::Missing: break;
    }
}

// --- điều hướng ----------------------------------------------------------------------------------

void VoyageService::go(const std::string& path) { navigate(path); }
void VoyageService::open(const std::string& id) { navigate("/destinations/" + id); }
void VoyageService::open_at(int index) {
    if (index >= 0 && index < static_cast<int>(data::kPlaces.size())) {
        open(data::kPlaces[static_cast<std::size_t>(index)].id);
    }
}
void VoyageService::journey(const std::string& id) { navigate("/destinations/" + id + "/journey"); }
void VoyageService::plan(const std::string& id) { navigate("/plan/" + id); }
void VoyageService::open_trip(int id) { navigate("/trips/" + std::to_string(id)); }
void VoyageService::edit_trip() { navigate(path_ + "/edit"); }
void VoyageService::trip_journey() { navigate(path_ + "/journey"); }

// --- Khám phá ------------------------------------------------------------------------------------

void VoyageService::set_month(int month) {
    if (month >= 1 && month <= 12) {
        state_.month = month;
        changed();
    }
}
void VoyageService::set_budget(int index) {
    if (index >= 0 && index < 4) {
        state_.budget = kBudgets[index];
        changed();
    }
}
void VoyageService::set_style(int index) {
    if (index >= 0 && index <= static_cast<int>(data::kStyles.size())) {
        state_.style = index == 0 ? "any" : data::kStyles[static_cast<std::size_t>(index - 1)].id;
        changed();
    }
}
void VoyageService::set_view(int view) {
    if (view != view_) {
        zoom_ = 1; // bản đồ được dựng lại, như bản mẫu
    }
    view_ = view;
    refresh();
}
void VoyageService::relax_budget() {
    int cheapest = kNoLimit;
    for (const data::Place& p : data::kPlaces) {
        if (state_.style == "any" || std::ranges::find(p.styles, state_.style) != p.styles.end()) {
            cheapest = std::min(cheapest, base_cost(p, state_.month, state_.saigon));
        }
    }
    state_.budget = kNoLimit;
    for (const int budget : kBudgets) {
        if (budget >= cheapest) {
            state_.budget = budget;
            break;
        }
    }
    changed();
}
void VoyageService::map_select(int index) {
    if (page_kind_ == Page::Explore) {
        map_pick_ = index;
        refresh();
    }
}
void VoyageService::map_zoom(int step) {
    zoom_ = std::clamp(zoom_ + step, 1, 4);
    refresh();
}

// --- hành trình ----------------------------------------------------------------------------------

void VoyageService::select_leg(int leg) {
    leg_ = std::max(0, leg);
    scrolled_ = false;
    refresh();
    // Cuộn tới điểm vừa chọn như goTo của bản mẫu; chưa cuộn lần nào thì chưa biết cỡ khung.
    if (page_kind_ == Page::Journey && viewport_ > 0.0f && !road_.empty()) {
        const int stop = std::min(leg_, static_cast<int>(road_.size()));
        const float y = node_at(stop);
        const float offset =
            std::min(y - viewport_ * 0.6f, (y + content_) / 2.0f - viewport_) - 4.0f;
        jump_.set({jump_.get().n + 1, std::max(0.0f, offset)});
    }
}
void VoyageService::prev_leg() { select_leg(leg_ - 1); }
void VoyageService::next_leg() { select_leg(leg_ + 1); }

// --- Lên chuyến ----------------------------------------------------------------------------------

void VoyageService::open_plan(const data::Place& place) {
    if (const Trip* trip = editing_ ? current_trip() : nullptr; trip != nullptr) {
        draft_ = *trip;
    } else {
        draft_ = Trip{};
        draft_.place = place.id;
        draft_.start = next_date_in(state_.month, today_);
        draft_.days = place.days;
        draft_.saigon = state_.saigon;
    }
}
void VoyageService::set_date(int date) {
    draft_.start = date;
    refresh();
}
void VoyageService::change_days(int step) {
    if (const data::Place* place = current_place(); place != nullptr) {
        draft_.days =
            std::clamp(draft_.days + step, std::max(3, place->days - 2), place->days + 5);
        refresh();
    }
}
void VoyageService::change_people(int step) {
    draft_.people = std::clamp(draft_.people + step, 1, 9);
    refresh();
}
void VoyageService::set_level(int level) {
    draft_.level = std::clamp(level, 0, 2);
    refresh();
}
void VoyageService::set_home(int home) {
    draft_.saigon = home == 1;
    refresh();
}
void VoyageService::save_trip() {
    const data::Place* place = current_place();
    if (place == nullptr || page_kind_ != Page::Plan) {
        return;
    }
    Trip* old = editing_ ? current_trip() : nullptr;
    const bool valid = valid_date(draft_.start) &&
                       (draft_.start > today_ || (old != nullptr && draft_.start == old->start));
    if (!valid) {
        return;
    }
    draft_.budget =
        cost_of(*place, month_of(draft_.start), draft_.days, draft_.level, draft_.saigon).total *
        draft_.people;
    int id = 0;
    if (old != nullptr) {
        id = old->id;
        *old = draft_;
    } else {
        id = draft_.id = state_.next_id++;
        state_.trips.push_back(draft_);
    }
    if (on_change_) {
        on_change_();
    }
    navigate("/trips/" + std::to_string(id), true);
}
void VoyageService::discard_edit() { navigate("/trips/" + std::to_string(trip_id_), true); }

// --- một chuyến đi -------------------------------------------------------------------------------

void VoyageService::set_kind(int kind) {
    kind_ = std::clamp(kind, 1, 5);
    refresh();
}
void VoyageService::set_amount(const std::string& text) { amount_.set(text); }
void VoyageService::add_expense() {
    static constexpr const char* kKinds[] = {"Vé và đi lại", "Chỗ ở", "Ăn uống", "Tham quan",
                                             "Khác"};
    Trip* trip = current_trip();
    if (trip == nullptr) {
        return;
    }
    long long value = 0;
    bool valid = true;
    for (const char c : amount_.get()) {
        if (c >= '0' && c <= '9') {
            value = std::min(value * 10 + (c - '0'), 2'000'000'000LL);
        } else if (c != '.' && c != ' ') {
            valid = false;
        }
    }
    if (!valid || value < 1000) {
        expense_error_ = "Hãy nhập số tiền từ 1.000 ₫ trở lên, ví dụ 350.000.";
        refresh();
        return;
    }
    int id = 1;
    for (const Trip::Expense& e : trip->expenses) {
        id = std::max(id, e.id + 1);
    }
    trip->expenses.push_back({id, kKinds[kind_ - 1], static_cast<int>(value / 1000)});
    expense_error_.clear();
    amount_.set({});
    changed();
}
void VoyageService::remove_expense(int id) {
    if (Trip* trip = current_trip(); trip != nullptr) {
        std::erase_if(trip->expenses, [id](const Trip::Expense& e) { return e.id == id; });
        changed();
    }
}
void VoyageService::toggle_pack(int index) {
    if (Trip* trip = current_trip(); trip != nullptr && index >= 0 && index < 32) {
        trip->packed ^= 1U << index;
        changed();
    }
}
void VoyageService::ask_delete() {
    confirm_delete_ = true;
    refresh();
}
void VoyageService::cancel_delete() {
    confirm_delete_ = false;
    refresh();
}
void VoyageService::delete_trip() {
    // Close the dialog while the page can still be rebuilt: after the erase there is no trip to
    // build it from, and the dialog would stay open.
    confirm_delete_ = false;
    refresh();
    std::erase_if(state_.trips, [this](const Trip& t) { return t.id == trip_id_; });
    if (on_change_) {
        on_change_();
    }
    navigate("/trips", true);
}

// --- Cài đặt -------------------------------------------------------------------------------------

void VoyageService::set_scheme(int scheme) {
    state_.scheme = std::clamp(scheme, 0, 3);
    changed();
}
void VoyageService::set_default_home(int home) {
    state_.saigon = home == 1;
    changed();
}
void VoyageService::system_dark(bool dark) {
    if (dark != system_dark_) {
        system_dark_ = dark;
        refresh();
    }
}
void VoyageService::ask_reset() {
    confirm_reset_ = true;
    refresh();
}
void VoyageService::cancel_reset() {
    confirm_reset_ = false;
    refresh();
}
void VoyageService::reset_all() {
    state_ = State::initial(today_);
    confirm_reset_ = false;
    changed();
}

} // namespace voyage
