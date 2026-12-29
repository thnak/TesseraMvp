// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is App.g.hpp (regenerated, never edited).
#pragma once

#include "App.g.hpp"

namespace voyage {

class App final : public gen::AppBase<App> {
private:
    friend struct gen::AppBase<App>;
};

// The base's member bodies are compiled once, in App.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::AppBase<App>;

} // namespace voyage
