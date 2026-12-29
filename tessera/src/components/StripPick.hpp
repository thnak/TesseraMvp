// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is StripPick.g.hpp (regenerated, never edited).
#pragma once

#include "StripPick.g.hpp"

namespace voyage {

class StripPick final : public gen::StripPickBase<StripPick> {
private:
    friend struct gen::StripPickBase<StripPick>;
};

// The base's member bodies are compiled once, in StripPick.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::StripPickBase<StripPick>;

} // namespace voyage
