"use client";
import { createContext, useCallback, useContext, useMemo } from "react";
import { authApi } from "@/lib/api";
import { ROLES } from "@/lib/constants";

const AuthContext = createContext(null);

// `user` comes from the server layout (validated via GET /api/auth/me).
// Role flags here only drive display; the backend enforces access.
export function AuthProvider({ user, children }) {
  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      /* cookie is cleared server-side either way */
    }
    window.location.assign("/login");
  }, []);

  const value = useMemo(
    () => ({
      user,
      role: user.role,
      isAdmin: user.role === ROLES.ADMIN,
      isOrganizer: user.role === ROLES.ORGANIZER,
      logout,
    }),
    [user, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
