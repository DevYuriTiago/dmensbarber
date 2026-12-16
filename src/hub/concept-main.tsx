import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/oswald";
import "@fontsource-variable/inter";
import "./base.css";
import "./concept.css";
import Concept from "./Concept";

createRoot(document.getElementById("concept")!).render(
  <StrictMode>
    <Concept />
  </StrictMode>
);
