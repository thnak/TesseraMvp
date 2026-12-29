// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is StopItem.g.hpp (regenerated, never edited).
#pragma once

#include "StopItem.g.hpp"

namespace voyage {

class StopItem final : public gen::StopItemBase<StopItem> {
private:
    friend struct gen::StopItemBase<StopItem>;
};

// The base's member bodies are compiled once, in StopItem.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::StopItemBase<StopItem>;

} // namespace voyage
