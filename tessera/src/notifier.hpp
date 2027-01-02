// SPDX-License-Identifier: MIT
//
// Thông báo hệ thống cho lời nhắc chuyến đi (V-21): NotificationService của appfw trên backend
// của hệ điều hành (D-Bus trên Linux, khay hệ thống trên Windows). Nền khác không gửi gì.
#pragma once

#include "reminder.hpp"

#include "tessera/runtime/async.hpp"
#include "tessera/ui/scene/update_scheduler.hpp"

#include <functional>
#include <memory>
#include <string>

namespace voyage {

class Notifier {
  public:
    /** `open` nhận đường dẫn khi người dùng bấm vào thông báo. Hàng đợi được mượn, dùng để đánh
     *  thức vòng lặp. */
    Notifier(tessera::runtime::CompletionQueue& completions,
             tessera::ui::UpdateScheduler& scheduler,
             std::function<void(const std::string&)> open);
    ~Notifier();
    Notifier(const Notifier&) = delete;
    Notifier& operator=(const Notifier&) = delete;

    /** Đưa thông báo cho hệ điều hành; false khi biết chắc là không gửi được. */
    [[nodiscard]] bool send(const Reminder& reminder);
    /** Chuyển các lần bấm đang chờ cho `open`. Gọi trên luồng giao diện. */
    void drain();

  private:
    struct Impl;
    std::unique_ptr<Impl> impl_;
};

} // namespace voyage
