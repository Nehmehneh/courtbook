import { createContext, useContext } from "react";

const LangContext = createContext({
  lang: "en",
  toggle: () => {},
  isRTL: false,
});

export function LangProvider({ children }) {
  return (
    <LangContext.Provider value={{ lang: "en", toggle: () => {}, isRTL: false }}>
      {children}
    </LangContext.Provider>
  );
}

export const useLang = () => useContext(LangContext);