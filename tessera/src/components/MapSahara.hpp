// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is MapSahara.g.hpp (regenerated, never edited).
#pragma once

#include "MapSahara.g.hpp"

namespace voyage {

class MapSahara final : public gen::MapSaharaBase<MapSahara> {
private:
    friend struct gen::MapSaharaBase<MapSahara>;
};

// The base's member bodies are compiled once, in MapSahara.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::MapSaharaBase<MapSahara>;

} // namespace voyage
