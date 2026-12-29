// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is Explore.g.hpp (regenerated, never edited).
#pragma once

#include "Explore.g.hpp"
#include "late_mount.hpp"

namespace voyage {

class Explore final : public gen::ExploreBase<Explore> {
public:
    // TESSERA-GAP V-33: xem late_mount.hpp.
    void attach_scheduler(tessera::ui::UpdateScheduler& scheduler) {
        gen::ExploreBase<Explore>::attach_scheduler(scheduler);
        kick_children(*this);
    }

private:
    friend struct gen::ExploreBase<Explore>;
};

// The base's member bodies are compiled once, in Explore.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::ExploreBase<Explore>;

} // namespace voyage
