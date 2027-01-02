// SPDX-License-Identifier: MIT
//
// Đồ gá chung của các kiểm thử chạy đúng ứng dụng bằng TestApp, và cách tìm nút trong scene.
#pragma once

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
namespace voyage_test {

namespace testing = tessera::testing;
using tessera::ui::Node;

inline constexpr int kToday = 20261229;

inline bool has_text(const Node& node, std::string_view needle) {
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

inline bool has_prefix(const Node& node, std::string_view prefix) {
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

inline bool nameless_button(const Node& node) {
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

inline Node* labelled(Node& node, std::string_view label) {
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

inline Node* with_role(Node& node, std::string_view role) {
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

inline Node* with_prefix(Node& node, std::string_view prefix) {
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

inline Node* with_class(Node& node, std::string_view name) {
    // Trang địa danh thêm lớp màu sau "scroll", nên so cả phần đầu.
    const std::string_view cls = node.class_name();
    if (cls == name || (cls.starts_with(name) && cls.substr(name.size()).starts_with(" themed"))) {
        return &node;
    }
    for (const auto& child : node.children()) {
        if (Node* found = with_class(*child, name)) {
            return found;
        }
    }
    return nullptr;
}

inline bool scroll_first(Node& node, float y) {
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

} // namespace voyage_test
