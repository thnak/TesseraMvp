// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is StopList.g.hpp (regenerated, never edited).
#pragma once

#include "StopList.g.hpp"

namespace voyage {

class StopList final : public gen::StopListBase<StopList> {
private:
    friend struct gen::StopListBase<StopList>;
};

// The base's member bodies are compiled once, in StopList.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::StopListBase<StopList>;

} // namespace voyage
