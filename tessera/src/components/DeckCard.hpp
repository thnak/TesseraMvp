// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is DeckCard.g.hpp (regenerated, never edited).
#pragma once

#include "DeckCard.g.hpp"

namespace voyage {

class DeckCard final : public gen::DeckCardBase<DeckCard> {
private:
    friend struct gen::DeckCardBase<DeckCard>;
};

// The base's member bodies are compiled once, in DeckCard.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::DeckCardBase<DeckCard>;

} // namespace voyage
