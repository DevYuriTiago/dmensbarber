import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import "@fontsource-variable/oswald";
import "@fontsource-variable/inter";
import "./base.css";
import "./concept.css";
import Concept from "./Concept";

// render síncrono: a cadeira precisa existir no primeiro quadro para receber a passagem vinda do hero
const raiz = createRoot(document.getElementById("concept")!);
flushSync(() =>
  raiz.render(
  <StrictMode>
    <Concept />
  </StrictMode>
  )
);
