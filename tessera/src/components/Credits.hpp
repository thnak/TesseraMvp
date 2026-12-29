// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is Credits.g.hpp (regenerated, never edited).
#pragma once

#include "Credits.g.hpp"

namespace voyage {

class Credits final : public gen::CreditsBase<Credits> {
private:
    friend struct gen::CreditsBase<Credits>;
};

// The base's member bodies are compiled once, in Credits.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::CreditsBase<Credits>;

} // namespace voyage
