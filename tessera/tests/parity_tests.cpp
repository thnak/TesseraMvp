// SPDX-License-Identifier: MIT
//
// Những chỗ bản native phải cư xử như trình duyệt: liên kết, nhóm nút chọn một, phóng bản đồ.

#include "voyage_fixture.hpp"

#include "tessera/appfw/shell_fake.hpp"
#include "tessera/ui/scene/focus.hpp"

namespace {

using namespace voyage_test;

Node* named(Node& node, std::string_view name, std::string_view value) {
    for (const auto& pair : node.aria_attributes()) {
        if (pair.name == name && pair.value == value) {
            return &node;
        }
    }
    for (const auto& child : node.children()) {
        if (Node* found = named(*child, name, value)) {
            return found;
        }
    }
    return nullptr;
}

void key(VoyageApp& app, std::uint32_t code) {
    for (const auto type :
         {tessera::ui::InputEventType::KeyDown, tessera::ui::InputEventType::KeyUp}) {
        tessera::ui::InputEvent event;
        event.type = type;
        event.key = code;
        app.send(event);
    }
    app.frame();
}

// Nguồn ảnh và giấy phép là liên kết mở ra ngoài, bằng chuột hay bằng Enter.
void test_about_links_open_outside() {
    VoyageApp app(20000.0f);
    tessera::appfw::FakeShell fake(app.completions(), app.clock());
    tessera::appfw::ShellService shell(tessera::appfw::ShellConfig{}, fake, app.completions());
    tessera::appfw::LinkRouter links(nullptr, &shell);
    app.attach(fake);
    app.build();
    voyage::route_links(app.pump().router(), links);
    app.service().go("/about");
    app.frame();
    app.expect_shows("Hình Trung tâm văn hóa Anangu");

    const char* osm = "https://www.openstreetmap.org/copyright";
    Node* link = named(app.root(), "aria-href", osm);
    testing::expect(link != nullptr, "the map data row links to OpenStreetMap");
    testing::expect(named(app.root(), "aria-href",
                          "https://creativecommons.org/licenses/by-sa/4.0/") != nullptr,
                    "a photo licence is a link");
    if (link == nullptr) {
        return;
    }
    testing::expect(link->focusable(), "a link is a Tab stop");
    app.pump().router().focus_manager().request_focus(link);
    key(app, tessera::ui::key::kEnter);
    testing::expect_eq(links.diagnostics().opened_external, std::uint64_t{1}, "Enter opens it");
}

// Một nhóm chọn một là một chỗ dừng Tab; mũi tên chuyển ô và chọn luôn, như radio của trình duyệt.
void test_choice_group_arrows_select() {
    VoyageApp app;
    app.build();
    app.service().set_month(5);
    app.frame();
    Node* group = named(app.root(), "aria-label", "Bạn đi tháng mấy?");
    testing::expect(group != nullptr && group->role() == "radiogroup", "the months are a group");
    if (group == nullptr) {
        return;
    }
    Node* may = labelled(*group, "5");
    testing::expect(may != nullptr, "May is a choice");
    if (may == nullptr) {
        return;
    }
    app.pump().router().focus_manager().request_focus(may);
    key(app, tessera::ui::key::kArrowRight);
    testing::expect_eq(app.service().state().month, 6, "the right arrow selects June");
    key(app, tessera::ui::key::kArrowLeft);
    testing::expect_eq(app.service().state().month, 5, "the left arrow goes back");
    key(app, tessera::ui::key::kTab);
    Node* focused = app.pump().router().focus_manager().focused();
    testing::expect(focused != nullptr && focused->parent() != group, "Tab leaves the group");
}

bool disabled(Node& root, std::string_view label) {
    Node* button = labelled(root, label);
    return button != nullptr && named(*button, "aria-disabled", "true") != nullptr;
}

// Độ phóng thuộc về bản đồ đang mở: sang trang khác là về 1, và nút ở đầu mút bị tắt.
void test_map_zoom_is_per_page() {
    VoyageApp app;
    app.build();
    app.service().set_view(1);
    app.frame();
    testing::expect(disabled(app.root(), "Thu nhỏ"), "zoom out is off at the smallest zoom");
    testing::expect(!disabled(app.root(), "Phóng to"), "zoom in is on");
    app.press("Phóng to");
    testing::expect_eq(app.service().map_info().get().zoom, 2, "zoomed in");
    testing::expect(!disabled(app.root(), "Thu nhỏ"), "zoom out is on after zooming");

    app.service().open("ha-giang");
    app.frame();
    testing::expect_eq(app.service().dest_map().get().zoom, 1, "the destination map starts at 1");
    app.press("Phóng to");
    app.service().go("/");
    app.frame();
    testing::expect_eq(app.service().map_info().get().zoom, 1, "the zoom does not survive");
}

} // namespace

int main() {
    test_about_links_open_outside();
    test_choice_group_arrows_select();
    test_map_zoom_is_per_page();
    return tessera::testing::g_failures == 0 ? 0 : 1;
}
