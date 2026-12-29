// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is Trips.g.hpp (regenerated, never edited).
#pragma once

#include "Trips.g.hpp"
#include "late_mount.hpp"

namespace voyage {

class Trips final : public gen::TripsBase<Trips> {
public:
    // TESSERA-GAP V-33: xem late_mount.hpp.
    void attach_scheduler(tessera::ui::UpdateScheduler& scheduler) {
        gen::TripsBase<Trips>::attach_scheduler(scheduler);
        kick_children(*this);
    }

private:
    friend struct gen::TripsBase<Trips>;
};

// The base's member bodies are compiled once, in Trips.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::TripsBase<Trips>;

} // namespace voyage
