// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is CountStepper.g.hpp (regenerated, never edited).
#pragma once

#include "CountStepper.g.hpp"

namespace voyage {

class CountStepper final : public gen::CountStepperBase<CountStepper> {
private:
    friend struct gen::CountStepperBase<CountStepper>;
};

// The base's member bodies are compiled once, in CountStepper.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::CountStepperBase<CountStepper>;

} // namespace voyage
