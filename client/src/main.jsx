import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import ClerkRouterProvider from "./components/shared/ClerkRouterProvider";
import { TooltipProvider } from "./components/ui/tooltip";
import { ThemeProvider } from "./context/ThemeContext";
import { UserProvider } from "./context/UserContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import "./index.css";
import App from "./App.jsx";

if (!import.meta.env.VITE_CLERK_PUBLISHABLE_KEY) {
  throw new Error(
    "Missing VITE_CLERK_PUBLISHABLE_KEY. Add it to client/.env or your Vercel project environment variables.",
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <ClerkRouterProvider>
          <UserProvider>
            <WishlistProvider>
              <CartProvider>
                <TooltipProvider>
                  <App />
                </TooltipProvider>
              </CartProvider>
            </WishlistProvider>
          </UserProvider>
        </ClerkRouterProvider>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
);
