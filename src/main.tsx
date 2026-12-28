import { track } from "./analytics";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";

import { registerPwa } from "./pwa";

registerPwa();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

requestAnimationFrame(() => {
  const splash = document.getElementById("boot-screen");
  if (!splash) return;
  splash.classList.add("leaving");
  window.setTimeout(() => splash.remove(), 240);
});

track("page_view");
