// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is WorldMap.g.hpp (regenerated, never edited).
#pragma once

#include "WorldMap.g.hpp"

namespace voyage {

class WorldMap final : public gen::WorldMapBase<WorldMap> {
private:
    friend struct gen::WorldMapBase<WorldMap>;
};

// The base's member bodies are compiled once, in WorldMap.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::WorldMapBase<WorldMap>;

} // namespace voyage
