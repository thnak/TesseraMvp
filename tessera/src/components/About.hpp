// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is About.g.hpp (regenerated, never edited).
#pragma once

#include "About.g.hpp"
#include "late_mount.hpp"

namespace voyage {

class About final : public gen::AboutBase<About> {
public:
    // TESSERA-GAP V-33: xem late_mount.hpp.
    void attach_scheduler(tessera::ui::UpdateScheduler& scheduler) {
        gen::AboutBase<About>::attach_scheduler(scheduler);
        kick_children(*this);
    }

private:
    friend struct gen::AboutBase<About>;
};

// The base's member bodies are compiled once, in About.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::AboutBase<About>;

} // namespace voyage
