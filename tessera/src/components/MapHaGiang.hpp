// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is MapHaGiang.g.hpp (regenerated, never edited).
#pragma once

#include "MapHaGiang.g.hpp"

namespace voyage {

class MapHaGiang final : public gen::MapHaGiangBase<MapHaGiang> {
private:
    friend struct gen::MapHaGiangBase<MapHaGiang>;
};

// The base's member bodies are compiled once, in MapHaGiang.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::MapHaGiangBase<MapHaGiang>;

} // namespace voyage
