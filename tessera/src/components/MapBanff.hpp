// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is MapBanff.g.hpp (regenerated, never edited).
#pragma once

#include "MapBanff.g.hpp"

namespace voyage {

class MapBanff final : public gen::MapBanffBase<MapBanff> {
private:
    friend struct gen::MapBanffBase<MapBanff>;
};

// The base's member bodies are compiled once, in MapBanff.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::MapBanffBase<MapBanff>;

} // namespace voyage
