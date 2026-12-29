// SPDX-License-Identifier: MIT
// Developer-owned: written once by tessera_codegen and never rewritten. Edit freely.
// The generated base is WeatherChart.g.hpp (regenerated, never edited).
#pragma once

#include "WeatherChart.g.hpp"

namespace voyage {

class WeatherChart final : public gen::WeatherChartBase<WeatherChart> {
private:
    friend struct gen::WeatherChartBase<WeatherChart>;
};

// The base's member bodies are compiled once, in WeatherChart.cpp. Delete this line and the
// matching `template struct` there to compile them in every translation unit again.
extern template struct gen::WeatherChartBase<WeatherChart>;

} // namespace voyage
