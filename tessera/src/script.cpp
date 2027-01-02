// SPDX-License-Identifier: MIT

#include "script.hpp"

#include "components/App.hpp"
#include "app.hpp"

#include "tessera/app/capture_behaviors.hpp"
#include "tessera/app/font_packs.hpp"
#include "tessera/app/window.hpp"
#include "tessera/harness/image_compare.hpp"
#include "tessera/ui/scene/node.hpp"
#include "tessera/ui/scene/scroll.hpp"
#include "tessera/ui/scene/update_scheduler.hpp"
#include "tessera/ui/style/stylesheet/prepared_stylesheet.hpp"

#include <cstdio>
#include <cstdlib>
#include <filesystem>
#include <fstream>
#include <iostream>
#include <optional>
#include <vector>

namespace voyage {
namespace {

bool write_png(const std::string& path, const tessera::app::CapturedFrame& frame) {
    tessera::harness::RgbaImage image;
    image.width = frame.width;
    image.height = frame.height;
    image.rgba = frame.rgba;
    const auto png = tessera::harness::encode_png(image);
    std::ofstream out(path, std::ios::binary | std::ios::trunc);
    return png && out.write(png->data(), static_cast<std::streamsize>(png->size()));
}

bool scroll_first(tessera::ui::Node& node, float y) {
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

struct Step {
    int frames;
    std::function<void(VoyageService&)> act;
};

/** Phiên mẫu của đoạn hoạt hình: chọn tháng, mở Hà Giang, xem hành trình, lưu chuyến. */
std::vector<Step> session() {
    return {
        {10, [](VoyageService& v) { v.set_month(10); }},
        {8, [](VoyageService& v) { v.set_view(1); }},
        {8, [](VoyageService& v) { v.set_view(0); }},
        {14, [](VoyageService& v) { v.open("ha-giang"); }},
        {10, [](VoyageService& v) { v.journey("ha-giang"); }},
        {6, [](VoyageService& v) { v.select_leg(3); }},
        {6, [](VoyageService& v) { v.select_leg(6); }},
        {10, [](VoyageService& v) { v.plan("ha-giang"); }},
        {6, [](VoyageService& v) { v.change_people(1); }},
        {16, [](VoyageService& v) { v.save_trip(); }},
        {10, [](VoyageService& v) { v.set_scheme(2); }},
        {12, [](VoyageService& v) { v.open("iceland"); }},
    };
}

} // namespace

bool Script::parse(const std::string& arg, const std::function<std::string()>& next) {
    if (arg == "--capture") {
        capture = next();
    } else if (arg == "--record") {
        record = next();
    } else if (arg == "--route") {
        route = next();
    } else if (arg == "--scheme") {
        scheme = next();
    } else if (arg == "--width") {
        width = std::atoi(next().c_str());
    } else if (arg == "--height") {
        height = std::atoi(next().c_str());
    } else if (arg == "--today") {
        today = std::atoi(next().c_str());
    } else if (arg == "--fps") {
        fps = std::max(1, std::atoi(next().c_str()));
    } else if (arg == "--leg") {
        leg = std::atoi(next().c_str());
    } else if (arg == "--month") {
        month = std::atoi(next().c_str());
    } else if (arg == "--scroll") {
        scroll = std::atoi(next().c_str());
    } else if (arg == "--view") {
        map = next() == "map";
    } else if (arg == "--demo") {
        demo = true;
    } else {
        return false;
    }
    return true;
}

void seed_demo(VoyageService& service, int today) {
    State state = State::initial(today);
    Trip first;
    first.id = 1;
    first.place = "ha-giang";
    first.start = add_days(today, 12);
    first.days = 4;
    first.budget = 12'800;
    first.expenses = {{1, "Vé và đi lại", 700}, {2, "Chỗ ở", 1290}};
    first.packed = 0b101;
    Trip second = first;
    second.id = 2;
    second.place = "iceland";
    second.start = add_days(today, 160);
    second.days = 8;
    second.budget = 148'000;
    second.expenses.clear();
    second.packed = 0;
    state.trips = {first, second};
    state.next_id = 3;
    service.load(std::move(state));
}

int run_script(const Script& script, const tessera::ui::assets::AssetBundle& images,
               const tessera::ui::assets::AssetBundle& vectors) {
    tessera::ui::Node root{900};
    tessera::ui::UpdateScheduler scheduler;
    std::string error;
    auto composed = Composition::create(scheduler, script.today, error);
    if (!composed) {
        std::cerr << "voyage: " << error << "\n";
        return 1;
    }
    VoyageService& service = composed->voyage();
    App app;
    app.build(root);
    app.attach_scheduler(scheduler);

    tessera::app::CaptureOptions options;
    options.width = static_cast<std::uint32_t>(script.width);
    options.height = static_cast<std::uint32_t>(script.height);
    const std::vector<std::string> packs = font_packs();
    if (const auto added = tessera::app::add_font_packs(options, packs); !added) {
        std::cerr << "voyage: " << added.error().message << "\n";
        return 1;
    }
    options.scheduler = &scheduler;
    tessera::app::capture_behaviors(options, app);
    options.image_assets = &images;
    options.vector_assets = &vectors;
    // Như main.cpp: tờ dựng host để rỗng, CSS là bảng biên dịch sẵn.
    const tessera::ui::style::PreparedStyleSheet sheet;
    bool themed = true;
    options.configure_host = [&](tessera::app::AppHost& host) {
        host.register_static_stylesheets(stylesheets());
        themed = register_themes(host, error);
        composed->attach_overlays(host.overlays());
        service.set_on_theme(
            [&host](const std::string& theme) { (void)host.set_theme(theme); });
        if (script.demo) {
            seed_demo(service, script.today);
        }
        service.set_scheme(script.scheme == "dark" ? 2
                           : script.scheme == "high-contrast" ? 3
                                                              : 1);
        // Như main.cpp: đẩy đường dẫn đầu tiên để Routes có gì để dựng ngay khung đầu (#1231).
        service.go("/");
        (void)composed->nav().commit();
        app.mount(composed->services());
        app.update();
    };
    options.before_teardown = [&](tessera::app::AppHost&) {
        service.set_on_theme({});
        app.unmount();
    };
    const auto commit = [&] { (void)composed->nav().commit(); };
    const auto arrange = [&] {
        if (script.month != 0) {
            service.set_month(script.month);
        }
        service.go(script.route);
        if (script.map) {
            service.set_view(1);
        }
        if (script.leg != 0) {
            service.select_leg(script.leg);
        }
        commit();
        app.update();
    };

    if (!script.capture.empty()) {
        // Chuyển cảnh và hoạt hình đã đi hết khi chụp.
        options.advance_seconds = 0.5;
        std::optional<tessera::app::CapturedFrame> frame;
        if (script.scroll < 0) {
            if (auto one = tessera::app::capture_frame(root, sheet, options, arrange)) {
                frame = std::move(*one);
            }
        } else {
            // Cuộn cần bố cục đã có, nên chụp một chuỗi khung và giữ khung cuối.
            (void)tessera::app::capture_sequence(
                root, sheet, options, 12, 0.1,
                [&](std::uint32_t number) {
                    if (number == 0) {
                        arrange();
                    } else if (number == 4) {
                        scroll_first(root, static_cast<float>(script.scroll));
                        app.update();
                    }
                },
                [&](const tessera::app::CapturedFrame& shown) { frame = shown; });
        }
        if (!frame) {
            std::cout << "voyage: skipped (không có thiết bị Vulkan)\n";
            return 0;
        }
        if (!themed || !write_png(script.capture, *frame)) {
            std::cerr << "voyage: không ghi được " << script.capture << " " << error << "\n";
            return 1;
        }
        std::cout << "voyage: captured " << script.capture << "\n";
        return 0;
    }

    std::filesystem::create_directories(script.record);
    const std::vector<Step> steps = session();
    std::uint32_t total = 0;
    for (const Step& step : steps) {
        total += static_cast<std::uint32_t>(step.frames);
    }
    bool written = true;
    int number = 0;
    const auto count = tessera::app::capture_sequence(
        root, sheet, options, total, 1.0 / script.fps,
        [&](std::uint32_t frame) {
            std::uint32_t at = 0;
            for (const Step& step : steps) {
                if (frame == at) {
                    step.act(service);
                    commit();
                    app.update();
                }
                at += static_cast<std::uint32_t>(step.frames);
            }
        },
        [&](const tessera::app::CapturedFrame& frame) {
            char name[32];
            std::snprintf(name, sizeof name, "/frame_%04d.png", number++);
            written = write_png(script.record + name, frame) && written;
        });
    if (!count) {
        std::cout << "voyage: skipped (không có thiết bị Vulkan)\n";
        return 0;
    }
    std::cout << "voyage: recorded " << *count << " khung\n";
    return written && themed ? 0 : 1;
}

} // namespace voyage
