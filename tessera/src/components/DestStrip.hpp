// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is DestStrip.g.hpp (regenerated, never edited).
#pragma once

#include "DestStrip.g.hpp"

namespace voyage {

class DestStrip final : public gen::DestStripBase<DestStrip> {
private:
    friend struct gen::DestStripBase<DestStrip>;
};

// The base's member bodies are compiled once, in DestStrip.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::DestStripBase<DestStrip>;

} // namespace voyage
