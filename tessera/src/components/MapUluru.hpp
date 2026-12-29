// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is MapUluru.g.hpp (regenerated, never edited).
#pragma once

#include "MapUluru.g.hpp"

namespace voyage {

class MapUluru final : public gen::MapUluruBase<MapUluru> {
private:
    friend struct gen::MapUluruBase<MapUluru>;
};

// The base's member bodies are compiled once, in MapUluru.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::MapUluruBase<MapUluru>;

} // namespace voyage
