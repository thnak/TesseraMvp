// SPDX-License-Identifier: MIT
import { useService, useObservable } from "tessera";
import { Routes, Route } from "react-router-dom";
import { Nav } from "./Nav";
import { Explore } from "./Explore";
import { Destination } from "./Destination";
import { JourneyPage } from "./JourneyPage";
import { Plan } from "./Plan";
import { Trips } from "./Trips";
import { TripPage } from "./TripPage";
import { Settings } from "./Settings";
import { About } from "./About";
import { NotFound } from "./NotFound";

// TESSERA-GAP V-29: getter của useMediaQuery bị sinh sai kiểu trong thành phần này, nên chế độ
// "Theo máy" hiện giống bản sáng.
export default function App() {
  const voyage = useService<VoyageService>();
  const cls = useObservable(voyage.root_class);
  return (
    <View className={"app " + cls}>
      <Nav />
      <View className="page-host">
        <Navigator effect="crossfade" duration="slow" easing="ease-in-out">
        <Routes>
          <Route path="/" element={<Explore />} />
          <Route path="/destinations/:id" element={<Destination />} />
          <Route path="/destinations/:id/journey" effect="slide" element={<JourneyPage />} />
          <Route path="/plan/:id" effect="slide" element={<Plan />} />
          <Route path="/trips" element={<Trips />} />
          <Route path="/trips/:tripId" element={<TripPage />} />
          <Route path="/trips/:tripId/edit" effect="slide" element={<Plan />} />
          <Route path="/trips/:tripId/journey" effect="slide" element={<JourneyPage />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/about" element={<About />} />
          <Route path="/not-found" element={<NotFound />} />
        </Routes>
        </Navigator>
      </View>
    </View>
  );
}
