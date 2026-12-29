// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is ExploreMap.g.hpp (regenerated, never edited).
#pragma once

#include "ExploreMap.g.hpp"

namespace voyage {

class ExploreMap final : public gen::ExploreMapBase<ExploreMap> {
private:
    friend struct gen::ExploreMapBase<ExploreMap>;
};

// The base's member bodies are compiled once, in ExploreMap.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::ExploreMapBase<ExploreMap>;

} // namespace voyage
