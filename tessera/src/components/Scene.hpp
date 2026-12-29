// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is Scene.g.hpp (regenerated, never edited).
#pragma once

#include "Scene.g.hpp"

namespace voyage {

class Scene final : public gen::SceneBase<Scene> {
private:
    friend struct gen::SceneBase<Scene>;
};

// The base's member bodies are compiled once, in Scene.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::SceneBase<Scene>;

} // namespace voyage
