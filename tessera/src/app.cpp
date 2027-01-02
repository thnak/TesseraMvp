// SPDX-License-Identifier: MIT

#include "app.hpp"

// Bảng stylesheet sinh lúc build (STYLESHEETS trong CMakeLists.txt).
#include "voyage_style_tables.hpp"

#include "tessera/ui/style/theme/theme_asset.hpp"

#include <fstream>
#include <iostream>
#include <iterator>
#include <vector>

namespace voyage {
namespace {

using namespace tessera::appfw;

RouteDef page(std::string id, std::string path, std::vector<ParamSpec> params = {}) {
    RouteDef route{std::move(id), std::move(path), {},
                   Presentation::Page, false, DuplicatePolicy::Ignore};
    route.params = std::move(params);
    return route;
}

} // namespace

std::unique_ptr<Composition> Composition::create(tessera::ui::UpdateScheduler& scheduler, int today,
                                                 std::string& error) {
    std::unique_ptr<Composition> app(new Composition());
    const ParamSpec id{"id", ParamType::String, {}};
    const ParamSpec trip{"tripId", ParamType::Int, {}};
    RouteTableConfig routes;
    routes.routes = {page("explore", "/"),
                     page("destination", "/destinations/:id", {id}),
                     page("destination_journey", "/destinations/:id/journey", {id}),
                     page("plan", "/plan/:id", {id}),
                     page("trips", "/trips"),
                     page("trip", "/trips/:tripId", {trip}),
                     page("trip_edit", "/trips/:tripId/edit", {trip}),
                     page("trip_journey", "/trips/:tripId/journey", {trip}),
                     page("settings", "/settings"),
                     page("about", "/about"),
                     page("not_found", "/not-found")};
    routes.not_found_route = "not_found";
    routes.initial_route = "explore";
    routes.max_path_segments = 8;
    routes.max_params = 4;
    auto table = RouteTable::create(std::move(routes));
    if (!table) {
        error = "bảng đường dẫn không hợp lệ";
        return nullptr;
    }
    app->table_ = std::make_unique<RouteTable>(std::move(*table));
    app->controller_ = std::make_unique<NavController>(*app->table_, scheduler);
    app->router_ = std::make_unique<NavRouterService>(*app->controller_, scheduler);
    app->voyage_ = std::make_unique<VoyageService>(scheduler, *app->router_, today);
    const bool provided =
        app->services_.provide<RouterService>(*app->router_).has_value() &&
        app->services_.provide<VoyageService>(*app->voyage_).has_value() &&
        app->services_.provide<OverlayService>(app->overlay_).has_value() &&
        app->services_.freeze().has_value();
    if (!provided) {
        error = "đăng ký service thất bại";
        return nullptr;
    }
    return app;
}

std::string read_text(const std::string& path) {
    std::ifstream in(path, std::ios::binary);
    return std::string((std::istreambuf_iterator<char>(in)), std::istreambuf_iterator<char>());
}

std::span<const tessera::ui::style::StaticStylesheet> stylesheets() { return kStaticStylesheets; }

std::vector<std::string> stylesheet_paths() {
    std::vector<std::string> paths;
    for (const tessera::ui::style::StaticStylesheet& sheet : kStaticStylesheets) {
        paths.emplace_back(sheet.path);
    }
    return paths;
}

bool register_themes(tessera::app::AppHost& host, std::string& error) {
    const auto asset = tessera::ui::style::parse_theme_asset(
        read_text("../assets/theme/voyage.theme.json"));
    if (!asset) {
        error = "theme: " + asset.error().message;
        return false;
    }
    host.register_embedded_theme(tessera::ui::style::serialize_theme_asset(*asset));
    return true;
}

void route_links(tessera::ui::InputRouter& input, tessera::appfw::LinkRouter& links) {
    input.set_link_handler([&links](tessera::ui::Node&, std::string_view href) {
        const tessera::appfw::LinkResult result = links.open(href);
        if (!result.ok()) {
            std::cerr << "voyage: không mở được liên kết: "
                      << tessera::appfw::link_outcome_name(result.outcome) << "\n";
        }
    });
}

std::vector<std::string> font_paths() {
    // Mỗi tệp mang tên họ font và độ đậm của nó, CSS chọn bằng font-family. Tệp đầu tiên là họ mặc định.
    return {"../assets/fonts/IBMPlexSans-Regular.ttf", "../assets/fonts/IBMPlexSans-SemiBold.ttf",
            "../assets/fonts/IBMPlexSans-Bold.ttf", "../assets/fonts/Phudu-ExtraBold.ttf",
            // Chỉ để dự phòng chữ Ả Rập và Tifinagh (trang Giới thiệu).
            "../assets/fonts/NotoSansArabic-Regular.ttf",
            "../assets/fonts/NotoSansTifinagh-Regular.ttf"};
}

} // namespace voyage
