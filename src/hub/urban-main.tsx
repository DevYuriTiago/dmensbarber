import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import "@fontsource-variable/oswald";
import "@fontsource-variable/inter";
import "./base.css";
import "./urban.css";
import Urban from "./Urban";

// render síncrono: a cadeira precisa existir no primeiro quadro para receber a passagem vinda do hero
const raiz = createRoot(document.getElementById("urban")!);
flushSync(() =>
  raiz.render(
  <StrictMode>
    <Urban />
  </StrictMode>
  )
);
