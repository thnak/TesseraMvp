// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is Plan.g.hpp (regenerated, never edited).
#pragma once

#include "Plan.g.hpp"

namespace voyage {

class Plan final : public gen::PlanBase<Plan> {
public:
private:
    friend struct gen::PlanBase<Plan>;
};

// The base's member bodies are compiled once, in Plan.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::PlanBase<Plan>;

} // namespace voyage
