// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is Btn.g.hpp (regenerated, never edited).
#pragma once

#include "Btn.g.hpp"

namespace voyage {

class Btn final : public gen::BtnBase<Btn> {
private:
    friend struct gen::BtnBase<Btn>;
};

// The base's member bodies are compiled once, in Btn.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::BtnBase<Btn>;

} // namespace voyage
