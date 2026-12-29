// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is Plan.g.hpp (regenerated, never edited).
#pragma once

#include "Plan.g.hpp"
#include "late_mount.hpp"

namespace voyage {

class Plan final : public gen::PlanBase<Plan> {
public:
    // TESSERA-GAP V-33: xem late_mount.hpp.
    void attach_scheduler(tessera::ui::UpdateScheduler& scheduler) {
        gen::PlanBase<Plan>::attach_scheduler(scheduler);
        kick_children(*this);
    }

private:
    friend struct gen::PlanBase<Plan>;
};

// The base's member bodies are compiled once, in Plan.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::PlanBase<Plan>;

} // namespace voyage
