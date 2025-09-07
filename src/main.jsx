// src/main.jsx
import React from "react";
import * as ReactDOM from "react-dom/client"; // <- robusto em CJS/ESM
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter /* basename="/seu-subcaminho" (se publicar em subpasta) */>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
