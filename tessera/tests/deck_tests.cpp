// SPDX-License-Identifier: MIT
//
// Bộ thẻ bài của trang Hành trình. Chạy từ thư mục tessera/.

#include "voyage_test_app.hpp"

#include <cmath>
#include <vector>

namespace {

using namespace voyage::test;
namespace testing = tessera::testing;
using tessera::ui::Node;

// The card deck scrolls when a card is held and dragged, as the web prototype's does on touch.
void test_deck_drags_with_the_mouse() {
    VoyageApp app;
    app.build();
    app.service().journey("ha-giang");
    app.frame();
    Node* deck = with_class(app.root(), "deck");
    Node* card = with_class(app.root(), "deck-card");
    testing::expect(deck != nullptr && card != nullptr, "the journey has a deck");
    if (deck == nullptr || card == nullptr) {
        return;
    }
    const auto box = deck->world_bounds();
    const float y = box.y + box.height * 0.5f;
    const float x = box.x + box.width * 0.5f;
    app.pointer(tessera::ui::InputEventType::PointerMove, x, y);
    app.pointer(tessera::ui::InputEventType::PointerDown, x, y);
    app.pointer(tessera::ui::InputEventType::PointerMove, x - 100.0f, y);
    app.pointer(tessera::ui::InputEventType::PointerMove, x - 200.0f, y);
    testing::expect(deck->scroll_x() > 150.0f, "dragging a card scrolls the deck");
    app.pointer(tessera::ui::InputEventType::PointerUp, x - 200.0f, y);
    const float rest = deck->scroll_x();
    app.pointer(tessera::ui::InputEventType::PointerMove, x - 300.0f, y);
    testing::expect(deck->scroll_x() == rest, "moving after the release scrolls nothing");

    app.pointer(tessera::ui::InputEventType::PointerDown, x, y);
    app.pointer(tessera::ui::InputEventType::PointerMove, x, box.y - 40.0f);
    app.pointer(tessera::ui::InputEventType::PointerUp, x, box.y - 40.0f);
    const float outside = deck->scroll_x();
    app.pointer(tessera::ui::InputEventType::PointerMove, x - 150.0f, y);
    testing::expect(deck->scroll_x() == outside, "a release outside the deck ends the drag");

    // A drag that starts on a card's link is a drag, not a click.
    Node* link = with_prefix(*deck, "Xem trên đường đi:");
    testing::expect(link != nullptr, "a card links to the road");
    if (link == nullptr) {
        return;
    }
    const auto at = link->world_bounds();
    const float lx = at.x + at.width * 0.5f;
    const float ly = at.y + at.height * 0.5f;
    if (lx < box.x || lx > box.x + box.width) {
        return;
    }
    app.pointer(tessera::ui::InputEventType::PointerMove, lx, ly);
    app.pointer(tessera::ui::InputEventType::PointerDown, lx, ly);
    const int jumps = app.service().jump().get().n;
    app.pointer(tessera::ui::InputEventType::PointerMove, lx - 60.0f, ly);
    app.pointer(tessera::ui::InputEventType::PointerUp, lx - 60.0f, ly);
    testing::expect(app.service().jump().get().n == jumps, "dragging a link does not follow it");
}

void collect_class(Node& node, std::string_view name, std::vector<Node*>& out) {
    const std::string classes = " " + std::string(node.class_name()) + " ";
    if (classes.find(" " + std::string(name) + " ") != std::string::npos) {
        out.push_back(&node);
    }
    for (const auto& child : node.children()) {
        collect_class(*child, name, out);
    }
}

// Bộ thẻ như bản mẫu: mở ra ở thẻ thứ hai, thẻ đè nhau, thẻ giữa nằm trên, hai nút và bấm thẻ đưa thẻ ra giữa.
void test_deck_centres_and_steps() {
    VoyageApp app;
    app.build();
    app.service().journey("ha-giang");
    const auto settle = [&] {
        app.advance(1.0);
        app.frame();
    };
    settle();
    Node* deck = with_class(app.root(), "deck");
    Node* first = with_class(app.root(), "deck-first");
    testing::expect(deck != nullptr && first != nullptr, "the journey has a deck");
    if (deck == nullptr || first == nullptr) {
        return;
    }
    testing::expect(std::abs(deck->scroll_x() - 238.0f) < 1.0f, "the second card opens in the middle");
    std::vector<Node*> slots;
    collect_class(*deck, "deck-slot", slots);
    testing::expect(slots.size() >= 3, "one slot per sight");
    if (slots.size() < 3) {
        return;
    }
    testing::expect(slots[1]->world_bounds().x - slots[0]->world_bounds().x < 272.0f, "cards overlap");
    testing::expect(slots[1]->z_index() > slots[0]->z_index() && slots[1]->z_index() > slots[2]->z_index(),
                    "the middle card is on top");
    app.press("Thẻ sau");
    settle();
    testing::expect(std::abs(deck->scroll_x() - 476.0f) < 1.0f, "next card");
    app.press("Thẻ trước");
    settle();
    testing::expect(std::abs(deck->scroll_x() - 238.0f) < 1.0f, "previous card");
    const auto box = slots[2]->world_bounds();
    app.pointer(tessera::ui::InputEventType::PointerMove, box.x + box.width - 20.0f, box.y + 200.0f);
    app.pointer(tessera::ui::InputEventType::PointerDown, box.x + box.width - 20.0f, box.y + 200.0f);
    app.pointer(tessera::ui::InputEventType::PointerUp, box.x + box.width - 20.0f, box.y + 200.0f);
    settle();
    testing::expect(std::abs(deck->scroll_x() - 476.0f) < 1.0f, "a click centres the card");
}

// Thẻ xếp theo ngày, ngoài lịch đứng cuối; ngày vượt quá chuyến đi thì ghi "Ngoài lịch".
void test_deck_follows_the_trip() {
    VoyageApp app;
    app.build();
    app.service().plan("ha-giang");
    app.service().change_days(-2);
    app.service().save_trip();
    app.frame();
    app.service().open_trip(app.service().state().trips.front().id);
    app.service().trip_journey();
    app.frame();
    const auto deck = app.service().deck().get();
    testing::expect(!deck.empty(), "the short trip has a deck");
    int last = 0;
    for (const auto& card : deck) {
        const int day = card.day > 0 ? card.day : 99;
        testing::expect(day >= last, "cards are sorted by day");
        last = day;
        testing::expect(card.hasDay == (card.day > 0 && card.day <= app.service().state().trips.front().days), "the day is within the trip");
        testing::expect(card.hasDay || card.dayText == "Ngoài lịch", "a late sight is off the plan");
    }
}

} // namespace

int main() {
    test_deck_drags_with_the_mouse();
    test_deck_centres_and_steps();
    test_deck_follows_the_trip();
    return testing::g_failures == 0 ? 0 : 1;
}
