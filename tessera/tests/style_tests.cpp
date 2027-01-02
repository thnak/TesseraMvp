// SPDX-License-Identifier: MIT
//
// Những chỗ phải giống bản mẫu về hình thức: màu theo nơi, mục đang chọn ở thanh trên, nhãn và tiêu đề.

#include "voyage_fixture.hpp"

namespace {

using namespace voyage_test;

// Gốc app mang .theme-* khai lại mọi token, nên mỗi trang địa danh phải tự mang lớp màu của nơi.
void test_place_pages_carry_their_colours() {
    VoyageApp app;
    app.build();
    app.service().set_month(10);
    const auto themed = [&](std::string_view cls) {
        testing::expect(with_class(app.root(), cls) != nullptr,
                        "page " + app.service().path() + " has class " + std::string(cls));
    };
    for (const char* path : {"/destinations/ha-giang", "/destinations/ha-giang/journey", "/plan/ha-giang"}) {
        app.service().go(path);
        app.frame();
        themed("scroll themed place-ha-giang-light");
    }
    app.service().set_scheme(2);
    app.frame();
    themed("scroll themed place-ha-giang-dark");
}

void test_trips_stay_current_in_the_nav() {
    VoyageApp app;
    app.build();
    app.service().set_month(10);
    app.service().plan("ha-giang");
    app.frame();
    testing::expect(!app.service().in_trips().get(), "a new plan is not under trips");
    app.service().save_trip();
    app.frame();
    app.service().edit_trip();
    app.frame();
    testing::expect(app.service().in_trips().get(), "editing a trip is under trips");
    Node* item = with_prefix(app.root(), "Chuyến đi của tôi");
    testing::expect(item != nullptr && item->class_name() == "nav-link nav-on", "trips is highlighted");
}

void test_plan_matches_the_prototype() {
    VoyageApp app;
    app.build();
    app.service().set_month(10);
    app.service().plan("ha-giang");
    app.frame();
    app.expect_shows("Ngày đi");
    app.expect_shows("Chi phí cho 2 người");
    testing::expect(with_class(app.root(), "choice choice-tall choice-on") != nullptr,
                    "lodging choices are tall cards");
    testing::expect_eq(app.service().plan_view().get().vt, std::string("scene-ha-giang"),
                       "the scene is shared with the destination page");
}

// Bản mẫu viết hoa chữ đầu dòng đường đi bằng ::first-letter.
void test_travel_lines_start_with_a_capital() {
    VoyageApp app;
    app.build();
    app.expect_shows("Khoảng 22 giờ bay, nối chuyến ở Doha");
}

void test_destination_explains_its_charts() {
    VoyageApp app;
    app.build();
    app.service().open("ha-giang");
    app.frame();
    for (const char* text : {"đẹp nhất", "đi được", "nên tránh", "Tháng", "Ngày, đêm", "Ngày mưa"}) {
        app.expect_shows(text);
    }
}

} // namespace

int main() {
    test_place_pages_carry_their_colours();
    test_trips_stay_current_in_the_nav();
    test_plan_matches_the_prototype();
    test_travel_lines_start_with_a_capital();
    test_destination_explains_its_charts();
    return tessera::testing::g_failures == 0 ? 0 : 1;
}
