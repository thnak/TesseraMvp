// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is MapPatagonia.g.hpp (regenerated, never edited).
#pragma once

#include "MapPatagonia.g.hpp"

namespace voyage {

class MapPatagonia final : public gen::MapPatagoniaBase<MapPatagonia> {
private:
    friend struct gen::MapPatagoniaBase<MapPatagonia>;
};

// The base's member bodies are compiled once, in MapPatagonia.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::MapPatagoniaBase<MapPatagonia>;

} // namespace voyage
