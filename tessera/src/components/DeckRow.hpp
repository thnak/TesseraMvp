// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is DeckRow.g.hpp (regenerated, never edited).
#pragma once

#include "DeckRow.g.hpp"

namespace voyage {

class DeckRow final : public gen::DeckRowBase<DeckRow> {
private:
    friend struct gen::DeckRowBase<DeckRow>;
};

// The base's member bodies are compiled once, in DeckRow.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::DeckRowBase<DeckRow>;

} // namespace voyage
