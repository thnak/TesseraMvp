// SPDX-License-Identifier: MIT
#pragma once

// TESSERA-GAP V-33: thành phần được dựng muộn (trang theo route) lập lịch cho thành phần cháu khi chúng
// chưa gắn vào scheduler, nên prop của cháu bị mất. Các bit bẩn vẫn còn, vì vậy sau khi trang gắn
// xong thì lập lịch lại cho cả cây con. Trình sinh mã đặt tên thành phần con là child_<số>(), macro
// dưới đây thử từng số; bỏ file này khi Tessera sửa lỗi.

#define VOYAGE_KICK(n)                                                                             \
    if constexpr (requires { self.child_##n(); }) {                                                \
        self.child_##n().schedule_update();                                                        \
        ::voyage::kick_children(self.child_##n());                                                 \
    }
#define VOYAGE_KICK10(p)                                                                           \
    VOYAGE_KICK(p##0)                                                                              \
    VOYAGE_KICK(p##1)                                                                              \
    VOYAGE_KICK(p##2)                                                                              \
    VOYAGE_KICK(p##3)                                                                              \
    VOYAGE_KICK(p##4)                                                                              \
    VOYAGE_KICK(p##5)                                                                              \
    VOYAGE_KICK(p##6)                                                                              \
    VOYAGE_KICK(p##7)                                                                              \
    VOYAGE_KICK(p##8)                                                                              \
    VOYAGE_KICK(p##9)

namespace voyage {

template<class Component> void kick_children(Component& self) {
    // child_0() tới child_199().
    VOYAGE_KICK10();
    VOYAGE_KICK10(1);
    VOYAGE_KICK10(2);
    VOYAGE_KICK10(3);
    VOYAGE_KICK10(4);
    VOYAGE_KICK10(5);
    VOYAGE_KICK10(6);
    VOYAGE_KICK10(7);
    VOYAGE_KICK10(8);
    VOYAGE_KICK10(9);
    VOYAGE_KICK10(10);
    VOYAGE_KICK10(11);
    VOYAGE_KICK10(12);
    VOYAGE_KICK10(13);
    VOYAGE_KICK10(14);
    VOYAGE_KICK10(15);
    VOYAGE_KICK10(16);
    VOYAGE_KICK10(17);
    VOYAGE_KICK10(18);
    VOYAGE_KICK10(19);
    static_cast<void>(self);
}

} // namespace voyage

#undef VOYAGE_KICK10
#undef VOYAGE_KICK
