// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is NavItem.g.hpp (regenerated, never edited).
#pragma once

#include "NavItem.g.hpp"

namespace voyage {

class NavItem final : public gen::NavItemBase<NavItem> {
private:
    friend struct gen::NavItemBase<NavItem>;
};

// The base's member bodies are compiled once, in NavItem.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::NavItemBase<NavItem>;

} // namespace voyage
