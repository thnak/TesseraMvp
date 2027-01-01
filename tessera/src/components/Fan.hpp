// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is Fan.g.hpp (regenerated, never edited).
#pragma once

#include "Fan.g.hpp"

namespace voyage {

class Fan final : public gen::FanBase<Fan> {
private:
    friend struct gen::FanBase<Fan>;
};

// The base's member bodies are compiled once, in Fan.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::FanBase<Fan>;

} // namespace voyage
