import { createContext, useContext } from "react";

export const UserContext = createContext(null);

export const useUserProfile = () => {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error("useUserProfile must be used inside UserProvider");
  }
  return ctx;
};
