import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "react-hot-toast";

import "./index.css";
import Home from "./home";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Home />
    <Toaster position='bottom-center' reverseOrder={false} />
  </StrictMode>
);
