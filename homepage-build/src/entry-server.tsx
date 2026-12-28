import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App";

/** HTML for <div id="root">, used by scripts/prerender.mjs. Must mirror main.tsx. */
export function render(): string {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
