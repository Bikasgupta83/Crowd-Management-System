import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "./authHooks";
import { disconnectSocket } from "../services/socketService";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    () => sessionStorage.getItem("kloudspot_token")
  );

  const login = useCallback((newToken) => {
    sessionStorage.setItem("kloudspot_token", newToken);
    setToken(newToken);
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem("kloudspot_token");
    disconnectSocket();
    setToken(null);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
    };
  }, [logout]);

  const isAuthenticated = Boolean(token);

  return (
    <AuthContext.Provider
      value={{ token, isAuthenticated, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
