// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is CostTable.g.hpp (regenerated, never edited).
#pragma once

#include "CostTable.g.hpp"

namespace voyage {

class CostTable final : public gen::CostTableBase<CostTable> {
private:
    friend struct gen::CostTableBase<CostTable>;
};

// The base's member bodies are compiled once, in CostTable.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::CostTableBase<CostTable>;

} // namespace voyage
