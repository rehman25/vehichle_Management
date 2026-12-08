import { ADMIN_ONLY, ROUTE_PERMISSIONS } from "./permissions";

// The signed-in user, kept in localStorage so a login survives reloads until the token expires.
export interface SessionUser {
  id: number;
  username: string;
  fullName: string;
  roleName: string;
  isAdmin: boolean;
  permissions: string[];
}

export interface Session {
  token: string;
  expiresAt: string; // UTC ISO from the API
  user: SessionUser;
}

const STORAGE_KEY = "onestar.session";

const toUtc = (value: string) => (/Z|[+-]\d\d:\d\d$/.test(value) ? value : `${value}Z`);

export const getSession = (): Session | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as Session;
    if (!session?.token || new Date(toUtc(session.expiresAt)).getTime() <= Date.now()) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
};

export const saveSession = (session: Session) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
};

export const clearSession = () => {
  localStorage.removeItem(STORAGE_KEY);
};

export const getCurrentUser = (): SessionUser | null => getSession()?.user ?? null;

// True when the user may use the permission (admins may use everything)
export const can = (permission: string): boolean => {
  const user = getCurrentUser();
  if (!user) return false;
  if (user.isAdmin) return true;
  if (permission === ADMIN_ONLY) return false;
  return user.permissions.includes(permission);
};

export const canAny = (...permissions: string[]): boolean => permissions.some(can);

// First page the user is allowed to open, for after login or when a page is not allowed
export const firstAllowedRoute = (): string | null =>
  ROUTE_PERMISSIONS.find((r) => can(r.permission))?.route ?? null;
