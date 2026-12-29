// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is TripPage.g.hpp (regenerated, never edited).
#pragma once

#include "TripPage.g.hpp"
#include "late_mount.hpp"

namespace voyage {

class TripPage final : public gen::TripPageBase<TripPage> {
public:
    // TESSERA-GAP V-33: xem late_mount.hpp.
    void attach_scheduler(tessera::ui::UpdateScheduler& scheduler) {
        gen::TripPageBase<TripPage>::attach_scheduler(scheduler);
        kick_children(*this);
    }

private:
    friend struct gen::TripPageBase<TripPage>;
};

// The base's member bodies are compiled once, in TripPage.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::TripPageBase<TripPage>;

} // namespace voyage
