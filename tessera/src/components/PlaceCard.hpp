// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is PlaceCard.g.hpp (regenerated, never edited).
#pragma once

#include "PlaceCard.g.hpp"

namespace voyage {

class PlaceCard final : public gen::PlaceCardBase<PlaceCard> {
private:
    friend struct gen::PlaceCardBase<PlaceCard>;
};

// The base's member bodies are compiled once, in PlaceCard.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::PlaceCardBase<PlaceCard>;

} // namespace voyage
