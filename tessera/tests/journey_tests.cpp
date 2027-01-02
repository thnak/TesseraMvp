// SPDX-License-Identifier: MIT
//
// Trang Hành trình: đường uốn theo tay cuộn, thanh chọn ngày dính, khung bản đồ. Chạy từ tessera/.

#include "voyage_fixture.hpp"

namespace {

using namespace voyage_test;

void test_route_draws_with_scroll() {
    VoyageApp app(800.0f);
    app.build();
    app.service().journey("ha-giang");
    const auto settle = [&] {
        for (int i = 0; i < 6; ++i) {
            app.frame();
        }
    };
    settle();
    testing::expect(app.service().route().get().part == 0.0f, "nothing is drawn before scrolling");

    float before = 0.0f;
    std::string time = app.service().route().get().time;
    int changes = 0;
    bool partial = false;
    for (float y = 900.0f; y <= 2700.0f; y += 60.0f) {
        scroll_first(app.root(), y);
        settle();
        const auto route = app.service().route().get();
        partial = partial || (route.part > 0.0f && route.part < 1.0f);
        changes += route.part != before || route.time != time ? 1 : 0;
        before = route.part;
        time = route.time;
    }
    testing::expect(partial, "a leg is drawn in part while scrolling");
    testing::expect(changes > 5, "the route follows the scroll position");
    // Thanh chọn ngày dính đỉnh khung cuộn; đường uốn, người đi và khung bản đồ đã được đặt.
    Node* bar = with_class(app.root(), "road-bar");
    testing::expect(bar != nullptr && bar->world_bounds().y < 60.0f,
                    "the day bar sticks below the nav");
    testing::expect(with_class(app.root(), "road-line road-done") != nullptr, "the road is drawn");
    testing::expect(app.service().route().get().walkY != "0px", "the traveller is on the road");

    // Cuộn hết cỡ thì nút cuối trang nằm ở nửa dưới khung: nét đường không làm trang dài thêm.
    scroll_first(app.root(), 100000.0f);
    settle();
    Node* last = with_prefix(app.root(), "Xem chi phí và mùa");
    testing::expect(last != nullptr && last->world_bounds().y > 400.0f,
                    "the page ends after its last button");

    app.service().select_leg(1);
    settle();
    const std::string first = app.service().route().get().sheetW;
    testing::expect(first != "100%", "the map is framed on the leg");
    app.service().select_leg(3);
    settle();
    testing::expect(app.service().route().get().sheetW != first ||
                        app.service().route().get().sheetX != "0px",
                    "the map moves to the chosen leg");

    app.service().select_leg(3);
    settle();
    const auto chosen = app.service().route().get();
    testing::expect(chosen.part > 0.9f, "the chosen stop stays drawn after the jump");
    testing::expect(app.service().jump().get().n >= 1, "choosing a stop scrolls the page");
}

// Hành trình của chuyến đã lưu: ảnh ghi tên tác giả, "Về chuyến đi" mở đúng chuyến.
void test_trip_journey_goes_back_to_its_trip() {
    VoyageApp app;
    app.build();
    app.service().plan("ha-giang");
    app.frame();
    app.service().save_trip();
    app.frame();
    app.service().open_trip(app.service().state().trips.front().id);
    app.frame();
    app.service().trip_journey();
    for (int i = 0; i < 4; ++i) {
        app.frame();
    }
    const auto view = app.service().journey_view().get();
    testing::expect(view.hasTrip && view.tripId > 0, "the journey knows its trip");
    testing::expect(view.photoCredit.starts_with("Ảnh: "), "the photo names its author");
}

} // namespace

int main() {
    test_route_draws_with_scroll();
    test_trip_journey_goes_back_to_its_trip();
    return voyage_test::testing::g_failures == 0 ? 0 : 1;
}
