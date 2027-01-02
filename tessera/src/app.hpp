// SPDX-License-Identifier: MIT
//
// Nơi ghép ứng dụng: bảng đường dẫn, router, service, stylesheet và theme. Cửa sổ, chế độ chụp ảnh
// và kiểm thử đều dùng chung, nên chúng chạy đúng cùng một ứng dụng.
#pragma once

#include "service.hpp"

#include "tessera/app/host.hpp"
#include "tessera/appfw/link_router.hpp"
#include "tessera/appfw/navigation_route.hpp"
#include "tessera/appfw/navigation_stack.hpp"
#include "tessera/appfw/overlay_service.hpp"
#include "tessera/appfw/router_service.hpp"
#include "tessera/appfw/service_context.hpp"
#include "tessera/ui/scene/input_dispatch.hpp"
#include "tessera/ui/style/stylesheet/static_stylesheet.hpp"

#include <memory>
#include <span>
#include <string>
#include <vector>

namespace voyage {

/** OverlayHost chỉ có sau khi host được dựng, nên service giữ con trỏ gắn muộn. */
class DeferredOverlay final : public tessera::appfw::OverlayService {
  public:
    void bind(tessera::ui::OverlayHost& host) noexcept { host_ = &host; }
    [[nodiscard]] tessera::ui::OverlayHost& host() noexcept override { return *host_; }

  private:
    tessera::ui::OverlayHost* host_ = nullptr;
};

class Composition {
  public:
    /** `today` dạng yyyymmdd. Trả về nullptr và ghi `error` khi không dựng được. */
    [[nodiscard]] static std::unique_ptr<Composition>
    create(tessera::ui::UpdateScheduler& scheduler, int today, std::string& error);

    [[nodiscard]] VoyageService& voyage() noexcept { return *voyage_; }
    [[nodiscard]] tessera::appfw::NavController& nav() noexcept { return *controller_; }
    [[nodiscard]] tessera::appfw::ServiceContext& services() noexcept { return services_; }
    /** Máy chủ view transition của cửa sổ; không gắn thì đổi trang ngay. */
    void attach_transitions(tessera::appfw::ViewTransitionHost* host) noexcept {
        router_->attach_view_transitions(host);
    }
    void attach_overlays(tessera::ui::OverlayHost& host) noexcept { overlay_.bind(host); }

  private:
    Composition() = default;

    std::unique_ptr<tessera::appfw::RouteTable> table_;
    std::unique_ptr<tessera::appfw::NavController> controller_;
    std::unique_ptr<tessera::appfw::NavRouterService> router_;
    std::unique_ptr<VoyageService> voyage_;
    DeferredOverlay overlay_;
    tessera::appfw::ServiceContext services_;
};

/** Bấm (hoặc Enter) vào một `<a href>` thì mở bằng trình duyệt của hệ thống. `links` phải sống
 *  lâu hơn `input`. */
void route_links(tessera::ui::InputRouter& input, tessera::appfw::LinkRouter& links);
/** Gói tessera-ui và các stylesheet của Voyage, đã biên dịch sẵn, theo thứ tự gắn. */
[[nodiscard]] std::span<const tessera::ui::style::StaticStylesheet> stylesheets();
/** Tệp nguồn của các bảng trên, cho voyage_dev đọc lại khi CSS đổi. Tính từ thư mục tessera/. */
[[nodiscard]] std::vector<std::string> stylesheet_paths();
/** Đăng ký 15 theme của bản thiết kế (assets/theme/voyage.theme.json). */
[[nodiscard]] bool register_themes(tessera::app::AppHost& host, std::string& error);
/** Các font-pack.json cho app::add_font_packs (V-08). */
[[nodiscard]] std::vector<std::string> font_packs();
[[nodiscard]] std::string read_text(const std::string& path);

} // namespace voyage
