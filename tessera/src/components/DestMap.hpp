// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is DestMap.g.hpp (regenerated, never edited).
#pragma once

#include "DestMap.g.hpp"

namespace voyage {

class DestMap final : public gen::DestMapBase<DestMap> {
private:
    friend struct gen::DestMapBase<DestMap>;
};

// The base's member bodies are compiled once, in DestMap.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::DestMapBase<DestMap>;

} // namespace voyage
