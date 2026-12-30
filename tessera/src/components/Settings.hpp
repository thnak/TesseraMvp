// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is Settings.g.hpp (regenerated, never edited).
#pragma once

#include "Settings.g.hpp"

namespace voyage {

class Settings final : public gen::SettingsBase<Settings> {
public:
private:
    friend struct gen::SettingsBase<Settings>;
};

// The base's member bodies are compiled once, in Settings.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::SettingsBase<Settings>;

} // namespace voyage
