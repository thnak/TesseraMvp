// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is Explore.g.hpp (regenerated, never edited).
#pragma once

#include "Explore.g.hpp"

namespace voyage {

class Explore final : public gen::ExploreBase<Explore> {
public:
private:
    friend struct gen::ExploreBase<Explore>;
};

// The base's member bodies are compiled once, in Explore.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::ExploreBase<Explore>;

} // namespace voyage
