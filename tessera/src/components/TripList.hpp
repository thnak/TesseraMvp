// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is TripList.g.hpp (regenerated, never edited).
#pragma once

#include "TripList.g.hpp"

namespace voyage {

class TripList final : public gen::TripListBase<TripList> {
private:
    friend struct gen::TripListBase<TripList>;
};

// The base's member bodies are compiled once, in TripList.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::TripListBase<TripList>;

} // namespace voyage
