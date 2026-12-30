// SPDX-License-Identifier: MIT
//
// Chạy đúng ứng dụng (Composition + App sinh từ TSX) bằng TestApp: mở từng trang và đọc scene.
// Chạy từ thư mục tessera/.

#include "components/App.hpp"
#include "app.hpp"

#include "tessera/testing/expect.hpp"
#include "tessera/testing/test_app.hpp"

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

class VoyageApp final : public testing::TestApp {
  public:
    VoyageApp() : testing::TestApp(config()) {
        std::string error;
        composed_ = voyage::Composition::create(scheduler(), kToday, error);
        if (!composed_ || !voyage::register_themes(host(), error)) {
            std::cerr << "fixture: " << error << "\n";
            std::exit(1);
        }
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

    void expect_shows(std::string_view text) {
        testing::expect(has_text(root(), text),
                        "page " + service().path() + " shows: " + std::string(text));
    }

  private:
    static Config config() {
        Config result;
        result.width = 1200.0f;
        result.height = 800.0f;
        result.stylesheet = voyage::load_css();
        if (result.stylesheet.empty()) {
            std::cerr << "fixture: run from tessera/\n";
            std::exit(1);
        }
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

int main() {
    test_explore_lists_every_place();
    test_plan_page_receives_grandchild_props();
    test_save_a_trip();
    test_every_page_builds();
    return testing::g_failures == 0 ? 0 : 1;
}
