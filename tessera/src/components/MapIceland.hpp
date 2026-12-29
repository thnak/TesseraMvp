// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is MapIceland.g.hpp (regenerated, never edited).
#pragma once

#include "MapIceland.g.hpp"

namespace voyage {

class MapIceland final : public gen::MapIcelandBase<MapIceland> {
private:
    friend struct gen::MapIcelandBase<MapIceland>;
};

// The base's member bodies are compiled once, in MapIceland.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::MapIcelandBase<MapIceland>;

} // namespace voyage
