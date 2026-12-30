import { Suspense, lazy, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import ProtectedRoute from "./components/shared/ProtectedRoute";
import { Skeleton } from "./components/ui/skeleton";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetails from "./pages/ProductDetails";

const Cart = lazy(() => import("./pages/Cart"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const Checkout = lazy(() => import("./pages/Checkout"));
const Orders = lazy(() => import("./pages/Orders"));
const Profile = lazy(() => import("./pages/Profile"));
const Policy = lazy(() => import("./pages/Policy"));
const Admin = lazy(() => import("./pages/Admin"));

const RouteFallback = () => (
  <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 bg-background px-4 py-12 sm:px-8 lg:px-10">
    <Skeleton className="h-6 w-32" />
    <Skeleton className="h-12 w-64" />
    <Skeleton className="h-80 w-full rounded-2xl" />
  </div>
);

const ScrollManager = () => {
  const { pathname, hash, search } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      const timer = setTimeout(() => {
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }, 0);
      return () => clearTimeout(timer);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname, hash, search]);

  return null;
};

const App = () => {
  return (
    <>
      <ScrollManager />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/privacy" element={<Policy type="privacy" />} />
          <Route path="/terms" element={<Policy type="terms" />} />

          {/* Protected routes */}
          <Route
            path="/wishlist"
            element={
              <ProtectedRoute
                title="Sign in to view your wishlist"
                description="Save your favorite garments and access them anytime across devices."
              >
                <Wishlist />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute
                title="Sign in to proceed to checkout"
                description="Sign in to enter your shipping address and place your order securely."
              >
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute
                title="Sign in to view your orders"
                description="Review past purchases and track active deliveries in one place."
              >
                <Orders />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute
                title="Sign in to access your profile"
                description="Manage your Spitty account, orders, and saved garments."
              >
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute
                requireAdmin
                title="Sign in to access admin"
                description="Sign in with an administrator account to view the Spitty dashboard."
              >
                <Admin />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
};

export default App;
