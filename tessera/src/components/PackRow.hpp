// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is PackRow.g.hpp (regenerated, never edited).
#pragma once

#include "PackRow.g.hpp"

namespace voyage {

class PackRow final : public gen::PackRowBase<PackRow> {
private:
    friend struct gen::PackRowBase<PackRow>;
};

// The base's member bodies are compiled once, in PackRow.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::PackRowBase<PackRow>;

} // namespace voyage
