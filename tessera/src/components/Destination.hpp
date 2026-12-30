// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is Destination.g.hpp (regenerated, never edited).
#pragma once

#include "Destination.g.hpp"

namespace voyage {

class Destination final : public gen::DestinationBase<Destination> {
public:
private:
    friend struct gen::DestinationBase<Destination>;
};

// The base's member bodies are compiled once, in Destination.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::DestinationBase<Destination>;

} // namespace voyage
