// SPDX-License-Identifier: MIT
//
// Bản phát triển của Voyage (`voyage_dev`): cùng nơi ghép ứng dụng như `voyage` (src/app.hpp),
// chạy TSX bằng trình thông dịch của Tessera, nên sửa ui/*.tsx và ui/*.css thấy ngay mà không
// build lại C++. Không ghi gì xuống đĩa và không nằm trong tệp `voyage`.

#include "tessera/dev/app.hpp"

#include "app.hpp"

#include <chrono>
#include <ctime>
#include <utility>

namespace {

int today_now() {
    const std::time_t time =
        std::chrono::system_clock::to_time_t(std::chrono::system_clock::now());
    std::tm local{};
#ifdef _WIN32
    localtime_s(&local, &time);
#else
    localtime_r(&time, &local);
#endif
    return (local.tm_year + 1900) * 10000 + (local.tm_mon + 1) * 100 + local.tm_mday;
}

class VoyageDev final : public tessera::dev::App {
  public:
    explicit VoyageDev(std::unique_ptr<voyage::Composition> composed)
        : composed_(std::move(composed)) {}

    tessera::appfw::ServiceContext& services() override { return composed_->services(); }

    tessera::dev::AppStyle style() override {
        tessera::dev::AppStyle style;
        for (const std::string& sheet : voyage::stylesheet_paths()) {
            style.stylesheets.emplace_back(sheet);
        }
        style.theme_asset = "../assets/theme/voyage.theme.json";
        for (const std::string& font : voyage::font_paths()) {
            style.fonts.emplace_back(font);
        }
        return style;
    }

    std::string theme_id() override { return composed_->voyage().theme(); }

    void commit() override { (void)composed_->nav().commit(); }

  private:
    std::unique_ptr<voyage::Composition> composed_;
};

} // namespace

std::unique_ptr<tessera::dev::App> tessera::dev::make_app(const AppContext& context,
                                                          std::string& error) {
    auto composed = voyage::Composition::create(context.scheduler, today_now(), error);
    if (!composed) {
        return nullptr;
    }
    composed->voyage().go("/");
    (void)composed->nav().commit();
    return std::make_unique<VoyageDev>(std::move(composed));
}
