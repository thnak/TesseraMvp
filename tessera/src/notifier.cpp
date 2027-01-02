// SPDX-License-Identifier: MIT

#include "notifier.hpp"

#include "tessera/appfw/notification_service.hpp"
#if defined(_WIN32)
#include "tessera/appfw/notification_win32.hpp"
#elif defined(__linux__)
#include "tessera/appfw/notification_freedesktop.hpp"
#endif

#include <utility>

namespace voyage {
namespace {

using namespace tessera::appfw;

/** Máy bàn không hỏi quyền thông báo: có là được (permissions-v1.md mục 3). */
class DesktopPermission final : public PermissionBackend {
  public:
    std::string_view name() const noexcept override { return "desktop"; }
    PermissionBackendCapabilities capabilities() const override {
        const std::uint64_t bit = permission_mask(Permission::Notifications);
        return {bit, bit};
    }
    PermissionState status(Permission) override { return PermissionState::Granted; }
    bool request(Permission, PermissionRequestOptions, tessera::runtime::CancellationToken,
                 PermissionCompletion) override {
        return false;
    }
};

const NotificationChannel kChannel{"trip", "Nhắc chuyến đi", false};

} // namespace

struct Notifier::Impl {
    DesktopPermission permission_backend;
#if defined(_WIN32)
    std::unique_ptr<Win32NotificationBackend> backend;
#elif defined(__linux__)
    std::unique_ptr<FreedesktopNotificationBackend> backend;
#endif
    std::unique_ptr<PermissionService> permissions;
    std::unique_ptr<NotificationService> service;
};

Notifier::Notifier(tessera::runtime::CompletionQueue& completions,
                   tessera::ui::UpdateScheduler& scheduler,
                   std::function<void(const std::string&)> open)
    : impl_(std::make_unique<Impl>()) {
#if defined(_WIN32) || defined(__linux__)
    // Việc rỗng: chỉ để vòng lặp tỉnh dậy, drain() chạy ở móc khung hình.
    const auto wake = [&completions] {
        (void)completions.post(tessera::runtime::CompletionPriority::Background, [] {});
    };
#if defined(_WIN32)
    Win32NotificationConfig config;
    config.app_name = "Tessera Voyage";
    config.channels = {kChannel};
    config.wake = wake;
    impl_->backend = std::make_unique<Win32NotificationBackend>(std::move(config));
#else
    FreedesktopNotificationConfig config;
    config.app_name = "Tessera Voyage";
    config.channels = {kChannel};
    config.wake = wake;
    impl_->backend = std::make_unique<FreedesktopNotificationBackend>(std::move(config));
#endif
    PermissionConfig permissions;
    permissions.declared = permission_mask(Permission::Notifications);
    impl_->permissions = std::make_unique<PermissionService>(
        permissions, impl_->permission_backend, completions, scheduler);
    impl_->service = std::make_unique<NotificationService>(
        NotificationConfig{{kChannel}}, *impl_->backend, *impl_->permissions);
    impl_->service->set_activation_handler(
        [open = std::move(open)](const NotificationActivation& activation) {
            if (!activation.link.empty()) {
                open(activation.link);
            }
        });
#else
    (void)completions;
    (void)scheduler;
    (void)open;
#endif
}

Notifier::~Notifier() = default;

bool Notifier::send(const Reminder& reminder) {
    if (!impl_->service) {
        return false;
    }
    NotificationRequest request;
    request.id = "trip-" + std::to_string(reminder.trip_id);
    request.channel = kChannel.id;
    request.title = reminder.title;
    request.body = reminder.body;
    request.link = "/trips/" + std::to_string(reminder.trip_id);
    return impl_->service->schedule(request).ok();
}

void Notifier::drain() {
#if defined(_WIN32) || defined(__linux__)
    if (impl_->backend) {
        (void)impl_->backend->drain([this](NotificationActivation activation) {
            impl_->service->on_activation(std::move(activation));
        });
    }
#endif
}

} // namespace voyage
