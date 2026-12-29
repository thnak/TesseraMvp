// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is TripRowView.g.hpp (regenerated, never edited).
#pragma once

#include "TripRowView.g.hpp"

namespace voyage {

class TripRowView final : public gen::TripRowViewBase<TripRowView> {
private:
    friend struct gen::TripRowViewBase<TripRowView>;
};

// The base's member bodies are compiled once, in TripRowView.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::TripRowViewBase<TripRowView>;

} // namespace voyage
