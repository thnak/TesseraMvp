// SPDX-License-Identifier: MIT

import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import { App } from "./App";
import { StoreProvider } from "./store";
import "./styles/fonts.css";
import "../assets/theme/themes.css";
import "./styles/base.css";
import "./styles/components.css";
import "./styles/pages.css";
import "./styles/journey.css";

createRoot(document.getElementById("root")!).render(
  <HashRouter>
    <StoreProvider>
      <App />
    </StoreProvider>
  </HashRouter>,
);
