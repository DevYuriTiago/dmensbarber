import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/oswald";
import "@fontsource-variable/inter";
import "./base.css";
import "./urban.css";
import Urban from "./Urban";

createRoot(document.getElementById("urban")!).render(
  <StrictMode>
    <Urban />
  </StrictMode>
);
