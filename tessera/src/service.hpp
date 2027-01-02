// SPDX-License-Identifier: MIT
//
// VoyageService (ui/services.json, "tessera.voyage"): giữ trạng thái và công bố mọi chuỗi đã định
// dạng cho TSX. Màn hình không tính toán: chúng đọc observable và gọi các phương thức bên dưới.
// Không có cửa sổ, tệp hay đồng hồ: ngày hôm nay và việc ghi đĩa do nơi ghép ứng dụng đưa vào.
#pragma once

#include "reminder.hpp"
#include "state.hpp"
#include "voyage_types.hpp"

#include "tessera/appfw/observable.hpp"
#include "tessera/appfw/router_service.hpp"
#include "tessera/appfw/service_id.hpp"
#include "tessera/ui/scene/update_scheduler.hpp"

#include <functional>
#include <string>
#include <vector>

namespace voyage {

class VoyageService {
  public:
    static constexpr tessera::appfw::ServiceId kServiceId =
        tessera::appfw::service_id("tessera.voyage");

    VoyageService(tessera::ui::UpdateScheduler& scheduler, tessera::appfw::RouterService& router,
                  int today);
    VoyageService(const VoyageService&) = delete;
    VoyageService& operator=(const VoyageService&) = delete;

    // --- phương thức TSX được gọi -------------------------------------------------------------
    void go(const std::string& path);
    void open(const std::string& id);
    void open_at(int index);
    void journey(const std::string& id);
    void plan(const std::string& id);
    void open_trip(int id);
    void set_month(int month);
    void set_budget(int index);
    void set_style(int index);
    void set_view(int view);
    void relax_budget();
    void map_select(int index);
    void map_zoom(int step);
    void select_leg(int leg);
    void select_stage(int index);
    void select_day(int day);
    void prev_leg();
    void next_leg();
    /** Bề cao đã đo của điểm dừng k trong danh sách đường đi. */
    void stop_size(int stop, float height);
    /** Cuộn trang Hành trình: tính chặng đang đi và phần đã vẽ, như WindingRoad của bản mẫu. */
    void road_scrolled(float offset, float viewport, float content, float before);
    /** Màn hình hẹp thì đường uốn gọn hơn. */
    void road_layout(bool narrow);
    /** Cỡ khung bản đồ hành trình, để phóng tới chặng đang đi. */
    void map_size(float width, float height);
    /** Trang đang mở báo vị trí cuộn, để lần quay lại mở đúng chỗ cũ. */
    void page_scrolled(float offset);
    void set_date(int date);
    void change_days(int step);
    void change_people(int step);
    void set_level(int level);
    void set_home(int home);
    void save_trip();
    void discard_edit();
    void edit_trip();
    void trip_journey();
    void set_kind(int kind);
    void set_amount(const std::string& text);
    void add_expense();
    void remove_expense(int id);
    void toggle_pack(int index);
    void ask_delete();
    void cancel_delete();
    void delete_trip();
    void set_scheme(int scheme);
    void set_default_home(int home);
    void ask_reset();
    void cancel_reset();
    void reset_all();
    void system_dark(bool dark);

    // --- observable ---------------------------------------------------------------------------
    [[nodiscard]] tessera::appfw::Observable<std::string>& page() noexcept { return page_; }
    [[nodiscard]] tessera::appfw::Observable<std::string>& root_class() noexcept { return root_class_; }
    /** Lớp màu riêng của nơi đang xem, đặt trên trang như `themed place-x` của bản mẫu. */
    [[nodiscard]] tessera::appfw::Observable<std::string>& place_look() noexcept { return place_look_; }
    /** Đang ở đâu đó dưới /trips (kể cả sửa chuyến và hành trình của chuyến). */
    [[nodiscard]] tessera::appfw::Observable<bool>& in_trips() noexcept { return in_trips_; }
    [[nodiscard]] tessera::appfw::Observable<int>& trips_count() noexcept { return trips_count_; }
    [[nodiscard]] tessera::appfw::Observable<std::string>& trips_label() noexcept { return trips_label_; }
    [[nodiscard]] tessera::appfw::Observable<gen::VExploreInfo>& explore() noexcept { return explore_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VChip>>& months() noexcept { return months_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VChip>>& budgets() noexcept { return budgets_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VChip>>& styles() noexcept { return styles_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VChip>>& views() noexcept { return views_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VCard>>& cards() noexcept { return cards_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VCard>>& selected_card() noexcept { return selected_card_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VCalRow>>& calendar() noexcept { return calendar_; }
    [[nodiscard]] tessera::appfw::Observable<gen::VMapInfo>& map_info() noexcept { return map_info_; }
    [[nodiscard]] tessera::appfw::Observable<gen::VPlaceView>& place() noexcept { return place_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VTextRow>>& fits() noexcept { return fits_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VWeather>>& weather() noexcept { return weather_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VCostRow>>& cost_rows() noexcept { return cost_rows_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VPriceCol>>& price_cols() noexcept { return price_cols_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VStageRow>>& stages() noexcept { return stages_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VSightRow>>& sights() noexcept { return sights_; }
    [[nodiscard]] tessera::appfw::Observable<gen::VMapInfo>& dest_map() noexcept { return dest_map_; }
    [[nodiscard]] tessera::appfw::Observable<gen::VJourney>& journey_view() noexcept { return journey_view_; }
    [[nodiscard]] tessera::appfw::Observable<gen::VRoute>& route() noexcept { return route_; }
    [[nodiscard]] tessera::appfw::Observable<gen::VJump>& jump() noexcept { return jump_; }
    /** Mỗi lần đổi trang: vị trí cuộn trang mới phải đứng, như trình duyệt. */
    [[nodiscard]] tessera::appfw::Observable<gen::VVisit>& visit() noexcept { return visit_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VDayTab>>& day_tabs() noexcept { return day_tabs_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VDeck>>& deck() noexcept { return deck_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VStopRow>>& stops() noexcept { return stops_; }
    [[nodiscard]] tessera::appfw::Observable<gen::VPlanView>& plan_view() noexcept { return plan_view_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VChip>>& levels() noexcept { return levels_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VChip>>& homes() noexcept { return homes_; }
    [[nodiscard]] tessera::appfw::Observable<gen::VTripsView>& trips_view() noexcept { return trips_view_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VTripRow>>& later() noexcept { return later_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VTripRow>>& past() noexcept { return past_; }
    [[nodiscard]] tessera::appfw::Observable<gen::VTripView>& trip_view() noexcept { return trip_view_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VExpense>>& expenses() noexcept { return expenses_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VPack>>& packs() noexcept { return packs_; }
    [[nodiscard]] tessera::appfw::Observable<std::string>& amount() noexcept { return amount_; }
    [[nodiscard]] tessera::appfw::Observable<std::vector<gen::VChip>>& schemes() noexcept { return schemes_; }
    [[nodiscard]] tessera::appfw::Observable<gen::VSettingsView>& settings() noexcept { return settings_; }

    // --- phía ứng dụng ------------------------------------------------------------------------
    [[nodiscard]] const State& state() const noexcept { return state_; }
    void load(State state);
    /** Đưa lời nhắc chuyến sắp đi cho `post`; gửi được thì nhớ là hôm nay đã nhắc. */
    void remind(const std::function<bool(const Reminder&)>& post);
    void set_on_change(std::function<void()> on_change) { on_change_ = std::move(on_change); }
    /** Tên theme trong voyage.theme.json cho trang đang mở. */
    [[nodiscard]] const std::string& theme() const noexcept { return theme_; }
    void set_on_theme(std::function<void(const std::string&)> on_theme);
    /** Đi tới đường dẫn và dựng lại nội dung trang. */
    void apply_path(const std::string& path);
    [[nodiscard]] const std::string& path() const noexcept { return path_; }

  private:
    enum class Page { Explore, Destination, Journey, Plan, Trips, Trip, Settings, About, Missing };

    static void on_route(void* self, const std::string& path);
    void navigate(const std::string& path, bool replace = false);
    void changed();
    void refresh();
    void update_theme();
    [[nodiscard]] const data::Place* current_place() const;
    [[nodiscard]] Trip* current_trip();
    [[nodiscard]] std::string look() const;
    [[nodiscard]] bool dark() const;
    void build_explore();
    void build_destination(const data::Place& place);
    void build_journey(const data::Place& place);
    void open_plan(const data::Place& place);
    void build_plan(const data::Place& place);
    void build_trips();
    void build_trip(const data::Place& place);
    void build_settings();

    tessera::appfw::RouterService* router_;
    tessera::appfw::Observable<std::string>::Subscription route_subscription_;
    std::function<void()> on_change_;
    std::function<void(const std::string&)> on_theme_;
    State state_;
    int today_;
    std::string path_;
    // Vị trí cuộn của trang đang mở và của các trang đã đi qua.
    float page_y_ = 0.0f;
    std::vector<std::pair<std::string, float>> behind_;
    std::string theme_;
    Page page_kind_ = Page::Explore;
    std::string place_id_;
    int trip_id_ = 0;
    bool editing_ = false;
    bool system_dark_ = false;
    int view_ = 0;
    int map_pick_ = -1;
    int zoom_ = 1;
    int leg_ = 0;
    // Đường đi theo tay cuộn: phần đã vẽ của chặng, giờ trong chuyến, và số đo để cuộn tới điểm dừng.
    bool scrolled_ = false;
    float part_ = 0.0f;
    // Chặng đường đang đi trong danh sách và phần đã đi của nó (kể cả lúc nghỉ), để vẽ đường uốn.
    int road_at_ = 0;
    float road_u_ = 0.0f;
    bool narrow_ = false;
    float map_width_ = 0.0f, map_height_ = 0.0f;
    std::vector<gen::VStopRow> rows_;
    void shape_road();
    double hours_ = 0.0;
    float viewport_ = 0.0f, content_ = 0.0f, before_ = 0.0f;
    std::vector<float> stop_heights_;
    std::vector<const data::Leg*> road_;
    void show_route();
    [[nodiscard]] float node_at(int stop) const;
    // Biểu mẫu Lên chuyến và Thêm khoản chi.
    Trip draft_;
    int kind_ = 1;
    std::string expense_error_;
    bool confirm_delete_ = false;
    bool confirm_reset_ = false;

    tessera::appfw::Observable<std::string> page_;
    tessera::appfw::Observable<std::string> root_class_;
    tessera::appfw::Observable<std::string> place_look_;
    tessera::appfw::Observable<bool> in_trips_;
    tessera::appfw::Observable<int> trips_count_;
    tessera::appfw::Observable<std::string> trips_label_;
    tessera::appfw::Observable<gen::VExploreInfo> explore_;
    tessera::appfw::Observable<std::vector<gen::VChip>> months_;
    tessera::appfw::Observable<std::vector<gen::VChip>> budgets_;
    tessera::appfw::Observable<std::vector<gen::VChip>> styles_;
    tessera::appfw::Observable<std::vector<gen::VChip>> views_;
    tessera::appfw::Observable<std::vector<gen::VCard>> cards_;
    tessera::appfw::Observable<std::vector<gen::VCard>> selected_card_;
    tessera::appfw::Observable<std::vector<gen::VCalRow>> calendar_;
    tessera::appfw::Observable<gen::VMapInfo> map_info_;
    tessera::appfw::Observable<gen::VPlaceView> place_;
    tessera::appfw::Observable<std::vector<gen::VTextRow>> fits_;
    tessera::appfw::Observable<std::vector<gen::VWeather>> weather_;
    tessera::appfw::Observable<std::vector<gen::VCostRow>> cost_rows_;
    tessera::appfw::Observable<std::vector<gen::VPriceCol>> price_cols_;
    tessera::appfw::Observable<std::vector<gen::VStageRow>> stages_;
    tessera::appfw::Observable<std::vector<gen::VSightRow>> sights_;
    tessera::appfw::Observable<gen::VMapInfo> dest_map_;
    tessera::appfw::Observable<gen::VJourney> journey_view_;
    tessera::appfw::Observable<gen::VRoute> route_;
    tessera::appfw::Observable<gen::VJump> jump_;
    tessera::appfw::Observable<gen::VVisit> visit_;
    tessera::appfw::Observable<std::vector<gen::VDayTab>> day_tabs_;
    tessera::appfw::Observable<std::vector<gen::VDeck>> deck_;
    tessera::appfw::Observable<std::vector<gen::VStopRow>> stops_;
    tessera::appfw::Observable<gen::VPlanView> plan_view_;
    tessera::appfw::Observable<std::vector<gen::VChip>> levels_;
    tessera::appfw::Observable<std::vector<gen::VChip>> homes_;
    tessera::appfw::Observable<gen::VTripsView> trips_view_;
    tessera::appfw::Observable<std::vector<gen::VTripRow>> later_;
    tessera::appfw::Observable<std::vector<gen::VTripRow>> past_;
    tessera::appfw::Observable<gen::VTripView> trip_view_;
    tessera::appfw::Observable<std::vector<gen::VExpense>> expenses_;
    tessera::appfw::Observable<std::vector<gen::VPack>> packs_;
    tessera::appfw::Observable<std::string> amount_;
    tessera::appfw::Observable<std::vector<gen::VChip>> schemes_;
    tessera::appfw::Observable<gen::VSettingsView> settings_;
};

/** Số dùng cho lớp CSS và tên tài nguyên. */
[[nodiscard]] const data::Place* find_place(const std::string& id);

} // namespace voyage
