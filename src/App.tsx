// SPDX-License-Identifier: MIT

import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import { RouteSettled } from "./navigation";
import { About } from "./pages/About";
import { Board } from "./pages/Board";
import { Destination } from "./pages/Destination";
import { Explore } from "./pages/Explore";
import { JourneyPage } from "./pages/JourneyPage";
import { NotFound } from "./pages/NotFound";
import { Plan } from "./pages/Plan";
import { Settings } from "./pages/Settings";
import { TripPage } from "./pages/TripPage";
import { Trips } from "./pages/Trips";
import { useStore } from "./store";

export function App() {
  const { trips } = useStore();
  const { pathname } = useLocation();
  return (
    <>
      <RouteSettled />
      <nav className="nav" aria-label="Chính">
        <NavLink to="/" className="brand">Voyage</NavLink>
        <NavLink to="/" end className="nav-link">Khám phá</NavLink>
        <NavLink to="/trips" className="nav-link">Chuyến đi của tôi{trips.length > 0 && <span className="count">{trips.length}</span>}</NavLink>
        <NavLink to="/settings" className="nav-link">Cài đặt</NavLink>
      </nav>
      <Routes key={pathname}>
        <Route path="/" element={<Explore />} />
        <Route path="/destinations/:id" element={<Destination />} />
        <Route path="/destinations/:id/journey" element={<JourneyPage />} />
        <Route path="/plan/:id" element={<Plan />} />
        <Route path="/trips" element={<Trips />} />
        <Route path="/trips/:tripId" element={<TripPage />} />
        <Route path="/trips/:tripId/edit" element={<Plan />} />
        <Route path="/trips/:tripId/journey" element={<JourneyPage />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/about" element={<About />} />
        <Route path="/board" element={<Board />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
