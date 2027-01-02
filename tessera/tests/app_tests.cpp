// SPDX-License-Identifier: MIT
//
// Chạy đúng ứng dụng (Composition + App sinh từ TSX) bằng TestApp: mở từng trang và đọc scene.
// Chạy từ thư mục tessera/.

#include "components/App.hpp"
#include "app.hpp"

#include "tessera/testing/expect.hpp"
#include "tessera/testing/test_app.hpp"
#include "tessera/ui/scene/scroll.hpp"

#include <cstdlib>
#include <iostream>
#include <memory>
#include <string>
#include <string_view>

namespace {

namespace testing = tessera::testing;
using tessera::ui::Node;

constexpr int kToday = 20261229;

bool has_text(const Node& node, std::string_view needle) {
    if (node.paint_data().has_value() && node.paint_data()->text == needle) {
        return true;
    }
    for (const auto& child : node.children()) {
        if (has_text(*child, needle)) {
            return true;
        }
    }
    return false;
}

bool has_prefix(const Node& node, std::string_view prefix) {
    if (node.paint_data().has_value() && node.paint_data()->text.starts_with(prefix)) {
        return true;
    }
    for (const auto& child : node.children()) {
        if (has_prefix(*child, prefix)) {
            return true;
        }
    }
    return false;
}

bool nameless_button(const Node& node) {
    if (node.role() == "button") {
        bool named = false;
        for (const auto& pair : node.aria_attributes()) {
            named = named || (pair.name == std::string_view("aria-label") && !pair.value.empty());
        }
        if (!named) {
            return true;
        }
    }
    for (const auto& child : node.children()) {
        if (nameless_button(*child)) {
            return true;
        }
    }
    return false;
}

Node* labelled(Node& node, std::string_view label) {
    for (const auto& pair : node.aria_attributes()) {
        if (pair.name == std::string_view("aria-label") && pair.value == label) {
            return &node;
        }
    }
    for (const auto& child : node.children()) {
        if (Node* found = labelled(*child, label)) {
            return found;
        }
    }
    return nullptr;
}

Node* with_role(Node& node, std::string_view role) {
    if (node.role() == role && node.rendered()) {
        return &node;
    }
    for (const auto& child : node.children()) {
        if (Node* found = with_role(*child, role)) {
            return found;
        }
    }
    return nullptr;
}

Node* with_prefix(Node& node, std::string_view prefix) {
    for (const auto& pair : node.aria_attributes()) {
        if (pair.name == std::string_view("aria-label") && pair.value.starts_with(prefix)) {
            return &node;
        }
    }
    for (const auto& child : node.children()) {
        if (Node* found = with_prefix(*child, prefix)) {
            return found;
        }
    }
    return nullptr;
}

class VoyageApp final : public testing::TestApp {
  public:
    explicit VoyageApp(float height = 4000.0f) : testing::TestApp(config(height)) {
        std::string error;
        composed_ = voyage::Composition::create(scheduler(), kToday, error);
        if (!composed_ || !voyage::register_themes(host(), error)) {
            std::cerr << "fixture: " << error << "\n";
            std::exit(1);
        }
        host().register_static_stylesheets(voyage::stylesheets());
    }

    void build_scene() override {
        composed_->attach_overlays(host().overlays());
        service().set_scheme(1);
        service().go("/");
        (void)composed_->nav().commit();
        mount(app_, composed_->services());
    }

    voyage::VoyageService& service() { return composed_->voyage(); }

    // Điều hướng chỉ có hiệu lực ở ranh giới khung hình, như trong cửa sổ.
    void frame() {
        (void)composed_->nav().commit();
        settle_frame();
        settle_frame();
    }

    // Bấm vào nút mang tên này, qua đúng đường đi của chuột.
    void press(std::string_view label) {
        Node* node = labelled(root(), label);
        testing::expect(node != nullptr, "a button named " + std::string(label) + " exists");
        if (node != nullptr) {
            click(*node);
        }
    }

    // Lùi trong lịch sử, như nút lùi của chuột.
    void back() {
        composed_->nav().back();
        frame();
        frame();
    }

    void pointer(tessera::ui::InputEventType type, float x, float y) {
        tessera::ui::InputEvent event;
        event.type = type;
        event.x = x;
        event.y = y;
        event.pointer_kind = tessera::ui::PointerKind::Mouse;
        event.button = tessera::ui::PointerButton::Left;
        event.is_primary = true;
        send(event);
        frame();
    }

    void click(Node& node) {
        // Đưa nút vào khung nhìn trước khi bấm ở giữa nút.
        const auto bounds = node.world_bounds();
        for (const auto type : {tessera::ui::InputEventType::PointerMove,
                                tessera::ui::InputEventType::PointerDown,
                                tessera::ui::InputEventType::PointerUp}) {
            tessera::ui::InputEvent event;
            event.type = type;
            event.x = bounds.x + bounds.width * 0.5f;
            event.y = bounds.y + bounds.height * 0.5f;
            event.pointer_kind = tessera::ui::PointerKind::Mouse;
            event.button = tessera::ui::PointerButton::Left;
            event.is_primary = true;
            testing::expect(bounds.y >= 0.0f && event.y < 4000.0f, "the button is on screen");
            send(event);
        }
        frame();
    }

    void expect_shows(std::string_view text) {
        testing::expect(has_text(root(), text),
                        "page " + service().path() + " shows: " + std::string(text));
    }

  private:
    static Config config(float height) {
        Config result;
        result.width = 1200.0f;
        result.height = height; // mặc định cao để nút nào cũng nằm trong khung
        return result;
    }

    std::unique_ptr<voyage::Composition> composed_;
    voyage::App app_;
};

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

int main() {
    test_route_draws_with_scroll();
    test_trip_journey_goes_back_to_its_trip();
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
