import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api, getStoredToken, setAccessToken } from "../lib/api.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState("");

  const loadProfile = async () => {
    try {
      const { data } = await api.get("/user");
      setUser(data);
      setError("");
      return data;
    } catch (requestError) {
      setUser(null);
      setError(requestError.response?.data?.message ?? "Не удалось получить профиль.");
      throw requestError;
    }
  };

  useEffect(() => {
    const token = getStoredToken();

    if (!token) {
      setIsReady(true);
      return;
    }

    setAccessToken(token);

    loadProfile()
      .catch(() => {
        setAccessToken(null);
      })
      .finally(() => setIsReady(true));
  }, []);

  const authenticate = async (mode, payload) => {
    const endpoint = mode === "register" ? "/register" : "/login";
    const { data } = await api.post(endpoint, payload);

    setAccessToken(data.accessToken);
    localStorage.setItem("refreshToken", data.refreshToken);

    await loadProfile();
  };

  const logout = async () => {
    try {
      await api.post("/user/logout");
    } finally {
      setUser(null);
      setError("");
      setAccessToken(null);
      localStorage.removeItem("refreshToken");
    }
  };

  const updateProfile = async (payload) => {
    await api.put("/user", payload);
    await loadProfile();
  };

  const value = useMemo(
    () => ({
      user,
      isReady,
      error,
      isAuthenticated: Boolean(user),
      authenticate,
      logout,
      refreshProfile: loadProfile,
      updateProfile
    }),
    [user, isReady, error]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth должен использоваться внутри AuthProvider");
  }

  return context;
};
