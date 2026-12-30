// SPDX-License-Identifier: MIT
//
// Tessera Voyage. Chạy từ thư mục tessera/.
//   voyage [--frames N] [--data-dir DIR]
//   voyage --capture out.png [--route /duong-dan] [--scheme light|dark|high-contrast]
//          [--width W --height H] [--demo] [--today yyyymmdd] [--view map] [--leg N] [--month M]
//   voyage --record DIR [--fps N] [--width W --height H]   chuỗi khung hình của một phiên mẫu

#include "components/App.hpp"
#include "app.hpp"
#include "script.hpp"

#include "tessera/app/app_runtime.hpp"
#include "tessera/app/behavior_host.hpp"
#include "tessera/app/caret_seam.hpp"
#include "tessera/app/window.hpp"
#include "tessera/appfw/storage.hpp"
#include "tessera/hal/filesystem.hpp"
#include "tessera/ui/scene/node.hpp"
#include "tessera/ui/scene/update_scheduler.hpp"
#include "tessera/ui/style/stylesheet/prepared_stylesheet.hpp"
#include "voyage_images.hpp"
#include "voyage_vector_assets.hpp"

#include <chrono>
#include <cstdlib>
#include <iostream>
#include <optional>
#include <string>

namespace {

int today_now() {
    const auto now = std::chrono::system_clock::now();
    const std::time_t time = std::chrono::system_clock::to_time_t(now);
    std::tm local{};
#ifdef _WIN32
    localtime_s(&local, &time);
#else
    localtime_r(&time, &local);
#endif
    return (local.tm_year + 1900) * 10000 + (local.tm_mon + 1) * 100 + local.tm_mday;
}

/** Ghi trạng thái qua appfw Storage trên luồng I/O, không chặn giao diện. */
struct Persistence {
    tessera::appfw::Storage* storage;
    voyage::VoyageService* service;
    int today;

    void load() {
        (void)storage->load_settings(
            "voyage", {}, [this](std::expected<tessera::appfw::Settings,
                                               tessera::appfw::StorageError> values) {
                if (values) {
                    service->load(voyage::decode(*values, today));
                } else if (values.error().code != tessera::appfw::StorageErrorCode::NotFound) {
                    std::cerr << "voyage: không đọc được dữ liệu đã lưu\n";
                }
                service->set_on_change([this] { save(); });
            });
    }
    void save() {
        (void)storage->save_settings("voyage", voyage::encode(service->state()), {},
                                     [](std::expected<void, tessera::appfw::StorageError> done) {
                                         if (!done) {
                                             std::cerr << "voyage: không lưu được dữ liệu\n";
                                         }
                                     });
    }
};

} // namespace

int main(int argc, char** argv) {
    voyage::Script script;
    std::string data_dir = "voyage-data";
    int frames = 0;
    for (int i = 1; i < argc; ++i) {
        const std::string arg = argv[i];
        const auto next = [&]() -> std::string { return i + 1 < argc ? argv[++i] : std::string(); };
        if (arg == "--frames") {
            frames = std::atoi(next().c_str());
        } else if (arg == "--data-dir") {
            data_dir = next();
        } else if (!script.parse(arg, next)) {
            std::cerr << "voyage: tham số lạ " << arg << "\n";
            return 2;
        }
    }
    const std::string css = voyage::load_css();
    if (css.empty()) {
        std::cerr << "voyage: thiếu stylesheet; hãy chạy từ thư mục tessera/\n";
        return 1;
    }
    const auto sheet = tessera::ui::style::prepare_stylesheet(css);
    const auto images = voyage::gen::images::bundle();
    const auto vectors = voyage::gen::vector_assets::bundle();
    if (script.offscreen()) {
        return voyage::run_script(script, sheet, images, vectors);
    }

    tessera::ui::Node root{900};
    tessera::ui::UpdateScheduler scheduler;
    const int today = today_now();
    std::string error;
    auto composed = voyage::Composition::create(scheduler, today, error);
    if (!composed) {
        std::cerr << "voyage: " << error << "\n";
        return 1;
    }
    voyage::App app;
    app.build(root);
    app.attach_scheduler(scheduler);

    const std::vector<std::string> fonts = voyage::font_paths();
    tessera::app::WindowDeviceOptions device_options;
    device_options.font_path = fonts.front();
    // The group names the faces, so it needs all of them: a window's extras are not read after this.
    device_options.extra_font_paths.assign(fonts.begin() + 1, fonts.end());
    tessera::app::AppRuntime runtime(device_options);
    const auto files = tessera::hal::create_native_file_system();
    (void)files->create_directory(data_dir);
    tessera::appfw::StorageConfig storage_config;
    storage_config.root = data_dir;
    tessera::appfw::Storage storage(storage_config, runtime.io(), *files);
    if (!runtime.device().available()) {
        std::cout << "voyage: skipped (không có thiết bị Vulkan)\n";
        return 0;
    }

    tessera::app::CaretSeam caret(root);
    tessera::app::WindowOptions options;
    options.title = "Tessera Voyage";
    options.width = 1200;
    options.height = 800;
    options.font_path = fonts.front();
    options.extra_font_paths.assign(fonts.begin() + 1, fonts.end());
    options.image_assets = &images;
    options.vector_assets = &vectors;
    caret.install(options);
    tessera::app::WindowHost host(root, sheet, options, runtime.device(), &scheduler);
    if (!host.available()) {
        std::cout << "voyage: skipped (không mở được cửa sổ)\n";
        return 0;
    }
    runtime.attach(host);
    runtime.commit_each_frame(composed->nav());
    if (!voyage::register_themes(host.host(), error)) {
        std::cerr << "voyage: " << error << "\n";
        return 1;
    }
    composed->attach_overlays(host.host().overlays());
    composed->attach_transitions(host.services().find<tessera::appfw::ViewTransitionHost>());
    composed->voyage().set_on_theme(
        [&host](const std::string& theme) { (void)host.host().set_theme(theme); });
    // Đẩy đường dẫn đầu tiên để Routes có gì để dựng ngay khung đầu (#1231).
    composed->voyage().go("/");
    (void)composed->nav().commit();
    app.mount(composed->services());
    app.update();
    Persistence persistence{&storage, &composed->voyage(), today};
    persistence.load();

    std::optional<tessera::app::BehaviorBinding<voyage::App>> behaviors;
    behaviors.emplace(host, app);
    const auto stats = host.run(static_cast<std::uint32_t>(frames));
    std::cout << "voyage: frames=" << stats.frames << " presented=" << stats.presented << "\n";
    behaviors.reset();
    composed->voyage().set_on_theme({});
    app.unmount();
    runtime.shutdown();
    return 0;
}
