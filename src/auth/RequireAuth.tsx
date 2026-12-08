import React from "react";
import { Navigate, useLocation } from "react-router";
import { can, clearSession, firstAllowedRoute, getSession } from "./session";

type RequireAuthProps = {
  permission?: string; // omit for "any signed-in user"
  children: React.ReactElement;
};

// Route guard: no session -> sign-in; signed in but not allowed -> the first page they may open
const RequireAuth: React.FC<RequireAuthProps> = ({ permission, children }) => {
  const location = useLocation();

  if (!getSession()) {
    return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />;
  }

  if (permission && !can(permission)) {
    const fallback = firstAllowedRoute();
    if (fallback && fallback !== location.pathname) {
      return <Navigate to={fallback} replace />;
    }
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center">
        <div>
          <p className="text-[24px] text-supporting_gray mb-2">No access</p>
          <p className="text-supporting_gray">Your role does not have any pages yet. Please ask the admin.</p>
          <button
            type="button"
            onClick={() => {
              clearSession();
              window.location.assign("/sign-in");
            }}
            className="mt-4 bg-supporting_blue text-white rounded-[10px] py-2 px-4"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return children;
};

export default RequireAuth;
