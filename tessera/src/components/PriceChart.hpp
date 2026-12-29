// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is PriceChart.g.hpp (regenerated, never edited).
#pragma once

#include "PriceChart.g.hpp"

namespace voyage {

class PriceChart final : public gen::PriceChartBase<PriceChart> {
private:
    friend struct gen::PriceChartBase<PriceChart>;
};

// The base's member bodies are compiled once, in PriceChart.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::PriceChartBase<PriceChart>;

} // namespace voyage
