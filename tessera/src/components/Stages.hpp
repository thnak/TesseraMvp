// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is Stages.g.hpp (regenerated, never edited).
#pragma once

#include "Stages.g.hpp"

namespace voyage {

class Stages final : public gen::StagesBase<Stages> {
private:
    friend struct gen::StagesBase<Stages>;
};

// The base's member bodies are compiled once, in Stages.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::StagesBase<Stages>;

} // namespace voyage
