import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/oswald";
import "@fontsource-variable/inter";
import "./base.css";
import "./hub.css";
import HeroDivisor from "./HeroDivisor";

createRoot(document.getElementById("hub")!).render(
  <StrictMode>
    <HeroDivisor />
  </StrictMode>
);
