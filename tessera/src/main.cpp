// SPDX-License-Identifier: MIT
//
// Tessera Voyage. Chạy từ thư mục tessera/.
//   voyage [--frames N] [--data-dir DIR]
//   voyage --capture out.png [--route /duong-dan] [--scheme light|dark|high-contrast]
//          [--width W --height H] [--demo] [--today yyyymmdd] [--view map] [--leg N] [--month M]
//   voyage --record DIR [--fps N] [--width W --height H]   chuỗi khung hình của một phiên mẫu

#include "components/App.hpp"
#include "app.hpp"
#include "notifier.hpp"
#include "portable.hpp"
#include "script.hpp"

#include "tessera/app/app_runtime.hpp"
#include "tessera/app/behavior_host.hpp"
#include "tessera/app/font_packs.hpp"
#include "tessera/app/window.hpp"
#include "tessera/appfw/storage.hpp"
#include "tessera/hal/platform.hpp"
#include "tessera/ui/scene/node.hpp"
#include "tessera/ui/scene/update_scheduler.hpp"
#include "tessera/ui/style/stylesheet/prepared_stylesheet.hpp"
#include "voyage_images.hpp"
#include "voyage_vector_assets.hpp"

// Back end mở URL của hệ điều hành, như samples/notes của Tessera.
#if defined(_WIN32)
#include "shell_win32.hpp"
#elif defined(__linux__)
#include "shell_linux.hpp"
#endif

#include <chrono>
#include <cstdlib>
#include <iostream>
#include <memory>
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
    voyage::Notifier* notifier;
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
                service->remind([this](const voyage::Reminder& reminder) {
                    return notifier->send(reminder);
                });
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
    // Bản đóng gói: tài nguyên và voyage-data nằm cạnh tệp chạy, mở từ đâu cũng được.
    voyage::use_packaged_layout({&data_dir, &script.capture, &script.record});
    const auto images = voyage::gen::images::bundle();
    const auto vectors = voyage::gen::vector_assets::bundle();
    if (script.offscreen()) {
        return voyage::run_script(script, images, vectors);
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

    // Nhóm thiết bị giữ danh sách mặt chữ, cửa sổ không đọc lại phần thêm sau đó.
    tessera::app::WindowDeviceOptions device_options;
    const std::vector<std::string> packs = voyage::font_packs();
    if (const auto added = tessera::app::add_font_packs(device_options, packs); !added) {
        std::cerr << "voyage: " << added.error().message << "\n";
        return 1;
    }
    tessera::app::AppRuntime runtime(device_options);
    tessera::appfw::StorageConfig storage_config;
    storage_config.root = data_dir;
    tessera::appfw::Storage& storage = runtime.open_storage(storage_config);
    if (!runtime.device().available()) {
        std::cout << "voyage: skipped (không có thiết bị Vulkan)\n";
        return 0;
    }

    tessera::app::WindowOptions options;
    options.title = "Tessera Voyage";
    options.width = 1200;
    options.height = 800;
    options.font_path = device_options.font_path;
    options.extra_font_paths = device_options.extra_font_paths;
    options.image_assets = &images;
    options.vector_assets = &vectors;
    // Tờ dựng host để rỗng: mọi CSS là bảng biên dịch sẵn, đăng ký ngay dưới đây.
    tessera::app::WindowHost host(root, tessera::ui::style::PreparedStyleSheet{}, options,
                                  runtime.device(), &scheduler);
    if (!host.available()) {
        std::cout << "voyage: skipped (không mở được cửa sổ)\n";
        return 0;
    }
    host.host().register_static_stylesheets(voyage::stylesheets());
    runtime.commit_each_frame(composed->nav());
    if (!voyage::register_themes(host.host(), error)) {
        std::cerr << "voyage: " << error << "\n";
        return 1;
    }
    composed->attach_overlays(host.host().overlays());
    composed->attach_transitions(host.services().find<tessera::appfw::ViewTransitionHost>());
    composed->voyage().set_on_theme(
        [&host](const std::string& theme) { (void)host.host().set_theme(theme); });
    app.mount(composed->services());
    app.update();
    // Bấm vào thông báo thì mở chuyến đó.
    voyage::Notifier notifier(runtime.completions(), scheduler,
                              [&composed](const std::string& link) {
                                  composed->voyage().go(link);
                              });
    const auto drain = runtime.add_frame_hook(
        [](void* user) { static_cast<voyage::Notifier*>(user)->drain(); }, &notifier);
    Persistence persistence{&storage, &composed->voyage(), &notifier, today};
    persistence.load();

    // Liên kết ngoài (trang Giới thiệu) mở bằng trình duyệt; shell chạy việc trên luồng I/O.
    std::unique_ptr<tessera::appfw::ShellBackend> shell_backend;
#if defined(_WIN32)
    if (tessera::hal::Platform* const platform = runtime.device().platform(); platform != nullptr) {
        shell_backend = tessera::appfw::create_win32_shell_backend(*platform, runtime.io(),
                                                                   runtime.completions());
    }
#elif defined(__linux__)
    shell_backend = tessera::appfw::create_linux_shell_backend(runtime.io(), runtime.completions());
#endif
    std::optional<tessera::appfw::ShellService> shell;
    if (shell_backend) {
        shell.emplace(tessera::appfw::ShellConfig{}, *shell_backend, runtime.completions());
    }
    tessera::appfw::LinkRouter links(&composed->nav(), shell ? &*shell : nullptr);
    voyage::route_links(host.input_router(), links);

    const auto stats = runtime.run(host, app, static_cast<std::uint32_t>(frames));
    std::cout << "voyage: frames=" << stats.frames << " presented=" << stats.presented << "\n";
    runtime.remove_frame_hook(drain);
    composed->voyage().set_on_theme({});
    app.unmount();
    runtime.shutdown();
    return 0;
}
