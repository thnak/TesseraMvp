// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is Strip.g.hpp (regenerated, never edited).
#pragma once

#include "Strip.g.hpp"

namespace voyage {

class Strip final : public gen::StripBase<Strip> {
private:
    friend struct gen::StripBase<Strip>;
};

// The base's member bodies are compiled once, in Strip.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::StripBase<Strip>;

} // namespace voyage
