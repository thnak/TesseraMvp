// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is Choice.g.hpp (regenerated, never edited).
#pragma once

#include "Choice.g.hpp"

namespace voyage {

class Choice final : public gen::ChoiceBase<Choice> {
private:
    friend struct gen::ChoiceBase<Choice>;
};

// The base's member bodies are compiled once, in Choice.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::ChoiceBase<Choice>;

} // namespace voyage
