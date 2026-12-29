// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is NotFound.g.hpp (regenerated, never edited).
#pragma once

#include "NotFound.g.hpp"

namespace voyage {

class NotFound final : public gen::NotFoundBase<NotFound> {
private:
    friend struct gen::NotFoundBase<NotFound>;
};

// The base's member bodies are compiled once, in NotFound.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::NotFoundBase<NotFound>;

} // namespace voyage
