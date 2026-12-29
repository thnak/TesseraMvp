// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is YearRow.g.hpp (regenerated, never edited).
#pragma once

#include "YearRow.g.hpp"

namespace voyage {

class YearRow final : public gen::YearRowBase<YearRow> {
private:
    friend struct gen::YearRowBase<YearRow>;
};

// The base's member bodies are compiled once, in YearRow.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::YearRowBase<YearRow>;

} // namespace voyage
