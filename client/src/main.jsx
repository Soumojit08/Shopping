import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ClerkProvider } from "@clerk/react";
import { TooltipProvider } from "./components/ui/tooltip";
import { CartProvider } from "./context/CartContext";
import "./index.css";
import App from "./App.jsx";

if (!import.meta.env.VITE_CLERK_PUBLISHABLE_KEY) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY in .env");
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ClerkProvider
      publishableKey={import.meta.env.VITE_CLERK_PUBLISHABLE_KEY}
      afterSignOutUrl="/"
    >
      <BrowserRouter>
        <CartProvider>
          <TooltipProvider>
            <App />
          </TooltipProvider>
        </CartProvider>
      </BrowserRouter>
    </ClerkProvider>
  </StrictMode>,
);
