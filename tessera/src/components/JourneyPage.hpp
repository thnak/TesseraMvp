// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is JourneyPage.g.hpp (regenerated, never edited).
#pragma once

#include "JourneyPage.g.hpp"
#include "late_mount.hpp"

namespace voyage {

class JourneyPage final : public gen::JourneyPageBase<JourneyPage> {
public:
    // TESSERA-GAP V-33: xem late_mount.hpp.
    void attach_scheduler(tessera::ui::UpdateScheduler& scheduler) {
        gen::JourneyPageBase<JourneyPage>::attach_scheduler(scheduler);
        kick_children(*this);
    }

private:
    friend struct gen::JourneyPageBase<JourneyPage>;
};

// The base's member bodies are compiled once, in JourneyPage.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::JourneyPageBase<JourneyPage>;

} // namespace voyage
