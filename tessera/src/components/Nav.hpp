// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is Nav.g.hpp (regenerated, never edited).
#pragma once

#include "Nav.g.hpp"

namespace voyage {

class Nav final : public gen::NavBase<Nav> {
private:
    friend struct gen::NavBase<Nav>;
};

// The base's member bodies are compiled once, in Nav.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::NavBase<Nav>;

} // namespace voyage
