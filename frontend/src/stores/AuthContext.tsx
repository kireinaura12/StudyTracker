import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  activateInvite as apiActivateInvite,
  fetchMe,
  login as apiLogin,
  logout as apiLogout,
  type UserProfile,
} from "../api/auth";

interface AuthContextValue {
  user: UserProfile | null;
  driveConnected: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<UserProfile>;
  logout: () => Promise<void>;
  activateInvite: (token: string, password: string) => Promise<UserProfile>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [driveConnected, setDriveConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await fetchMe();
      setUser(data.user);
      setDriveConnected(data.drive_connected);
    } catch {
      setUser(null);
      setDriveConnected(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (email: string, password: string) => {
    const data = await apiLogin(email, password);
    setUser(data.user);
    setDriveConnected(data.drive_connected);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } finally {
      setUser(null);
      setDriveConnected(false);
    }
  }, []);

  const activateInvite = useCallback(async (token: string, password: string) => {
    const data = await apiActivateInvite(token, password);
    setUser(data.user);
    setDriveConnected(data.drive_connected);
    return data.user;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        driveConnected,
        loading,
        login,
        logout,
        activateInvite,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
