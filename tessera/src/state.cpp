// SPDX-License-Identifier: MIT

#include "state.hpp"

#include <algorithm>
#include <charconv>
#include <map>

namespace voyage {
namespace {

int number(std::string_view text, int fallback) {
    int value = 0;
    const auto [end, error] = std::from_chars(text.data(), text.data() + text.size(), value);
    return error == std::errc{} && end == text.data() + text.size() ? value : fallback;
}

} // namespace

State State::initial(int today) {
    State state;
    state.month = month_of(today) % 12 + 1;
    return state;
}

Pairs encode(const State& state) {
    Pairs out{{"month", std::to_string(state.month)},   {"budget", std::to_string(state.budget)},
              {"style", state.style},                  {"scheme", std::to_string(state.scheme)},
              {"saigon", state.saigon ? "1" : "0"},    {"next_id", std::to_string(state.next_id)},
              {"trips", std::to_string(state.trips.size())},
              {"reminded", std::to_string(state.reminded)}};
    for (std::size_t i = 0; i < state.trips.size(); ++i) {
        const Trip& t = state.trips[i];
        const std::string at = "trip." + std::to_string(i) + ".";
        const int fields[] = {t.id, t.start, t.days, t.people, t.level, t.saigon ? 1 : 0, t.budget,
                              static_cast<int>(t.packed)};
        std::string line = t.place;
        for (const int value : fields) {
            line += " " + std::to_string(value);
        }
        out.emplace_back(at + "plan", std::move(line));
        out.emplace_back(at + "expenses", std::to_string(t.expenses.size()));
        for (std::size_t e = 0; e < t.expenses.size(); ++e) {
            const Trip::Expense& x = t.expenses[e];
            out.emplace_back(at + "x." + std::to_string(e),
                             std::to_string(x.id) + " " + std::to_string(x.amount) + " " + x.label);
        }
    }
    return out;
}

State decode(const Pairs& pairs, int today) {
    const std::map<std::string, std::string> map(pairs.begin(), pairs.end());
    const auto text = [&](const std::string& key) {
        const auto found = map.find(key);
        return found == map.end() ? std::string() : found->second;
    };
    State state = State::initial(today);
    state.month = std::clamp(number(text("month"), state.month), 1, 12);
    state.budget = number(text("budget"), state.budget);
    if (!text("style").empty()) {
        state.style = text("style");
    }
    state.scheme = std::clamp(number(text("scheme"), 0), 0, 3);
    state.saigon = text("saigon") == "1";
    state.reminded = number(text("reminded"), 0);
    state.next_id = std::max(1, number(text("next_id"), 1));
    const int count = std::clamp(number(text("trips"), 0), 0, 200);
    for (int i = 0; i < count; ++i) {
        const std::string at = "trip." + std::to_string(i) + ".";
        const std::string line = text(at + "plan");
        std::vector<std::string> words;
        for (std::size_t from = 0; from <= line.size();) {
            const std::size_t to = std::min(line.find(' ', from), line.size());
            words.push_back(line.substr(from, to - from));
            from = to + 1;
        }
        if (words.size() != 9) {
            continue;
        }
        Trip t;
        t.place = words[0];
        t.id = number(words[1], 0);
        t.start = number(words[2], 0);
        t.days = number(words[3], 0);
        t.people = number(words[4], 0);
        t.level = number(words[5], -1);
        t.saigon = words[6] == "1";
        t.budget = number(words[7], 0);
        t.packed = static_cast<unsigned>(number(words[8], 0));
        if (t.id <= 0 || !valid_date(t.start) || t.days < 1 || t.days > 60 || t.people < 1 ||
            t.level < 0 || t.level > 2) {
            continue;
        }
        const int expenses = std::clamp(number(text(at + "expenses"), 0), 0, 500);
        for (int e = 0; e < expenses; ++e) {
            const std::string x = text(at + "x." + std::to_string(e));
            const std::size_t first = x.find(' ');
            const std::size_t second = first == std::string::npos ? first : x.find(' ', first + 1);
            if (second == std::string::npos) {
                continue;
            }
            t.expenses.push_back({number(x.substr(0, first), 0), x.substr(second + 1),
                                  number(x.substr(first + 1, second - first - 1), 0)});
        }
        state.trips.push_back(std::move(t));
    }
    return state;
}

} // namespace voyage
