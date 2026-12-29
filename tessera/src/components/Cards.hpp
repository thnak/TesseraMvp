// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is Cards.g.hpp (regenerated, never edited).
#pragma once

#include "Cards.g.hpp"

namespace voyage {

class Cards final : public gen::CardsBase<Cards> {
private:
    friend struct gen::CardsBase<Cards>;
};

// The base's member bodies are compiled once, in Cards.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::CardsBase<Cards>;

} // namespace voyage
