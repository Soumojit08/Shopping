import { useNavigate } from "react-router-dom";
import { ClerkProvider } from "@clerk/react";

const ClerkRouterProvider = ({ children }) => {
  const navigate = useNavigate();

  return (
    <ClerkProvider
      publishableKey={import.meta.env.VITE_CLERK_PUBLISHABLE_KEY}
      afterSignOutUrl="/"
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to, { replace: true })}
    >
      {children}
    </ClerkProvider>
  );
};

export default ClerkRouterProvider;
