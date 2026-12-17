import { createContext, useContext } from "react";

export const HackDropContext = createContext(null);

export function useHackDrop() {
  const ctx = useContext(HackDropContext);
  if (!ctx) {
    throw new Error("useHackDrop must be used inside HackDropProvider");
  }
  return ctx;
}
