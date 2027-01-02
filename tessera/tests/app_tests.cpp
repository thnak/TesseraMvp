// SPDX-License-Identifier: MIT
//
// Chạy đúng ứng dụng (Composition + App sinh từ TSX) bằng TestApp: mở từng trang và đọc scene.
// Chạy từ thư mục tessera/.

#include "voyage_app.hpp"

namespace {

void test_explore_lists_every_place() {
    VoyageApp app;
    app.build();
    app.expect_shows("Đi đâu, khi nào, hết bao nhiêu?");
    for (const char* name : {"Hà Giang, Việt Nam", "Sahara, Maroc"}) {
        app.expect_shows(name);
    }
    testing::expect(!nameless_button(app.root()), "every button on Explore has a name");
}

// Hồi quy cho V-33 (đã sửa ở Tessera): prop của thành phần cháu trong trang mở sau phải tới nơi.
void test_plan_page_receives_grandchild_props() {
    VoyageApp app;
    app.build();
    app.service().set_month(10);
    app.service().plan("ha-giang");
    app.frame();
    app.expect_shows("4 ngày");
    app.expect_shows("2 người");
    app.expect_shows("Lưu chuyến đi");
    app.expect_shows("10.600.000 ₫");
    testing::expect(!nameless_button(app.root()), "every button on Plan has a name");

    app.service().change_people(1);
    app.frame();
    app.expect_shows("3 người");
}

void test_save_a_trip() {
    VoyageApp app;
    app.build();
    app.service().set_month(10);
    app.service().plan("ha-giang");
    app.frame();
    app.service().save_trip();
    app.frame();
    testing::expect_eq(app.service().state().trips.size(), std::size_t{1}, "one trip saved");
    app.service().go("/trips");
    app.frame();
    app.expect_shows("Chuyến đi của tôi");
    app.expect_shows("Hà Giang, Việt Nam");
}

// Deleting the trip whose page is open used to read a trip that no longer exists.
void test_delete_the_open_trip() {
    VoyageApp app;
    app.build();
    app.service().set_month(10);
    app.service().plan("ha-giang");
    app.frame();
    app.service().save_trip();
    app.frame();
    app.service().open_trip(app.service().state().trips.front().id);
    app.frame();
    app.service().ask_delete();
    app.frame();
    Node* dialog = with_role(app.root(), "alertdialog");
    testing::expect(dialog != nullptr, "the confirm dialog opens");
    if (dialog == nullptr) {
        return;
    }
    // The dialog's own button, not the page link of the same name.
    Node* confirm = labelled(*dialog, "Xóa chuyến đi");
    testing::expect(confirm != nullptr, "the dialog has a confirm button");
    if (confirm == nullptr) {
        return;
    }
    app.click(*confirm);
    testing::expect(app.service().state().trips.empty(), "the trip is gone");
    testing::expect(with_role(app.root(), "alertdialog") == nullptr, "the dialog closes");
}

Node* with_class(Node& node, std::string_view name) {
    if (node.class_name() == name) {
        return &node;
    }
    for (const auto& child : node.children()) {
        if (Node* found = with_class(*child, name)) {
            return found;
        }
    }
    return nullptr;
}

// The card deck scrolls when a card is held and dragged, as the web prototype's does on touch.
void test_deck_drags_with_the_mouse() {
    VoyageApp app;
    app.build();
    app.service().journey("ha-giang");
    app.frame();
    Node* deck = with_class(app.root(), "deck");
    Node* card = with_class(app.root(), "deck-card");
    testing::expect(deck != nullptr && card != nullptr, "the journey has a deck");
    if (deck == nullptr || card == nullptr) {
        return;
    }
    const auto box = deck->world_bounds();
    const float y = box.y + box.height * 0.5f;
    const float x = box.x + box.width * 0.5f;
    app.pointer(tessera::ui::InputEventType::PointerMove, x, y);
    app.pointer(tessera::ui::InputEventType::PointerDown, x, y);
    app.pointer(tessera::ui::InputEventType::PointerMove, x - 100.0f, y);
    app.pointer(tessera::ui::InputEventType::PointerMove, x - 200.0f, y);
    testing::expect(deck->scroll_x() > 150.0f, "dragging a card scrolls the deck");
    app.pointer(tessera::ui::InputEventType::PointerUp, x - 200.0f, y);
    const float rest = deck->scroll_x();
    app.pointer(tessera::ui::InputEventType::PointerMove, x - 300.0f, y);
    testing::expect(deck->scroll_x() == rest, "moving after the release scrolls nothing");

    app.pointer(tessera::ui::InputEventType::PointerDown, x, y);
    app.pointer(tessera::ui::InputEventType::PointerMove, x, box.y - 40.0f);
    app.pointer(tessera::ui::InputEventType::PointerUp, x, box.y - 40.0f);
    const float outside = deck->scroll_x();
    app.pointer(tessera::ui::InputEventType::PointerMove, x - 150.0f, y);
    testing::expect(deck->scroll_x() == outside, "a release outside the deck ends the drag");

    // A drag that starts on a card's link is a drag, not a click.
    Node* link = with_prefix(*deck, "Xem trên đường đi:");
    testing::expect(link != nullptr, "a card links to the road");
    if (link == nullptr) {
        return;
    }
    const auto at = link->world_bounds();
    const float lx = at.x + at.width * 0.5f;
    const float ly = at.y + at.height * 0.5f;
    if (lx < box.x || lx > box.x + box.width) {
        return;
    }
    app.pointer(tessera::ui::InputEventType::PointerMove, lx, ly);
    app.pointer(tessera::ui::InputEventType::PointerDown, lx, ly);
    const int jumps = app.service().jump().get().n;
    app.pointer(tessera::ui::InputEventType::PointerMove, lx - 60.0f, ly);
    app.pointer(tessera::ui::InputEventType::PointerUp, lx - 60.0f, ly);
    testing::expect(app.service().jump().get().n == jumps, "dragging a link does not follow it");
}

// Như trình duyệt: trang mới mở ở đầu, lùi lại thì đứng đúng chỗ đã rời.
void test_page_position_follows_history() {
    VoyageApp app(800.0f);
    app.build();
    app.frame();
    const auto scroller = [&] { return with_class(app.root(), "scroll"); };
    testing::expect(scroller() != nullptr, "the explore page scrolls");
    tessera::ui::scroll_to(*scroller(), 0.0f, 500.0f);
    app.frame();
    const float left = scroller()->scroll_y();
    testing::expect(left > 400.0f, "the explore page is scrolled down");

    app.service().open("patagonia");
    app.frame();
    testing::expect(scroller()->scroll_y() == 0.0f, "a new page opens at the top");
    tessera::ui::scroll_to(*scroller(), 0.0f, 300.0f);
    app.frame();

    app.back();
    testing::expect(scroller()->scroll_y() == left, "back returns to where the page was left");

    app.service().open("patagonia");
    app.frame();
    testing::expect(scroller()->scroll_y() == 0.0f, "the same place opened again starts at the top");
}

// The prototype's saved trip page: the place's scene on top, the money panel pinned while scrolling.
void test_trip_page_keeps_money_in_view() {
    VoyageApp app(800.0f);
    app.build();
    app.service().set_month(10);
    app.service().plan("ha-giang");
    app.frame();
    app.service().save_trip();
    app.frame();
    app.service().open_trip(app.service().state().trips.front().id);
    app.frame();
    Node* scroller = with_class(app.root(), "scroll");
    Node* money = with_class(app.root(), "two-side summary");
    testing::expect(scroller != nullptr && money != nullptr, "the trip page has a money panel");
    testing::expect(with_class(app.root(), "scene scene-slim") != nullptr, "the scene is on top");
    if (scroller == nullptr || money == nullptr) {
        return;
    }
    tessera::ui::scroll_to(*scroller, 0.0f, 500.0f);
    app.frame();
    testing::expect(money->world_bounds().y == scroller->world_bounds().y + 24.0f,
                    "the money panel stays below the nav bar");
}

void test_every_page_builds() {
    VoyageApp app;
    app.build();
    const std::pair<const char*, const char*> pages[] = {
        {"/destinations/ha-giang", "Hà Giang, Việt Nam"},
        {"/destinations/ha-giang/journey", "Đường đi từng ngày"},
        {"/settings", "Cài đặt"},
        {"/about", "Số liệu lấy từ đâu"},
        {"/trips", "Chuyến đi của tôi"},
        {"/", "Đi đâu, khi nào, hết bao nhiêu?"},
    };
    for (const auto& [path, text] : pages) {
        app.service().go(path);
        app.frame();
        app.expect_shows(text);
        testing::expect(!nameless_button(app.root()),
                        std::string("every button has a name on ") + path);
    }
}

} // namespace

// Hồi quy cho V-30, V-35, V-36 (đã sửa ở Tessera): callback trong mẫu danh sách đọc đúng trường
// của bản ghi.
void test_list_callbacks_reach_the_service() {
    VoyageApp app;
    app.build();
    app.press("11");
    testing::expect_eq(app.service().state().month, 11, "month chip");
    app.service().open("ha-giang");
    app.frame();
    app.press("Tháng 3");
    testing::expect_eq(app.service().state().month, 3, "cell of the season strip");
    app.service().journey("ha-giang");
    app.frame();
    app.press("Xem trên đường đi: Cột cờ Lũng Cú");
    testing::expect(has_prefix(app.root(), "Ngày 2, "), "the deck card moves the road to day 2");
}

// V-26: đường đi trên bản đồ vẽ theo tay cuộn, và chọn điểm dừng thì cuộn tới đó.
bool scroll_first(Node& node, float y) {
    if (tessera::ui::scroll_to(node, 0.0f, y)) {
        return true;
    }
    for (const auto& child : node.children()) {
        if (scroll_first(*child, y)) {
            return true;
        }
    }
    return false;
}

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
    testing::expect(app.service().route().get().shift > 0.0f, "the map column follows the list");

    app.service().select_leg(3);
    settle();
    const auto chosen = app.service().route().get();
    testing::expect(chosen.part > 0.9f, "the chosen stop stays drawn after the jump");
    testing::expect(app.service().jump().get().n == 1, "choosing a stop scrolls the page");
}

int main() {
    test_route_draws_with_scroll();
    test_explore_lists_every_place();
    test_plan_page_receives_grandchild_props();
    test_save_a_trip();
    test_every_page_builds();
    test_delete_the_open_trip();
    test_page_position_follows_history();
    test_trip_page_keeps_money_in_view();
    test_deck_drags_with_the_mouse();
    test_list_callbacks_reach_the_service();
    return testing::g_failures == 0 ? 0 : 1;
}
