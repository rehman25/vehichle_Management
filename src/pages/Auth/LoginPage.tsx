/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { connect } from "react-redux";
import loginLogo from "../../assets/images/onestar-logo.png";
import loginBg from "../../assets/images/Sign-In.jpg";
import * as Action from "../../store/slice/auth/index";
import { can, firstAllowedRoute, getSession } from "../../auth/session";
import { ROUTE_PERMISSIONS } from "../../auth/permissions";

interface LoginPageProps {
  auth_Red: any;
  login: (credentials: any) => any;
  setupAdmin: (body: any) => any;
  getSetupStatus: () => any;
}

const inputClass =
  "w-full h-11 rounded-lg border border-gray-300 bg-white px-3 text-[15px] text-gray-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

const labelClass = "mb-1.5 block text-[14px] font-medium text-gray-700";

const LoginPage: React.FC<LoginPageProps> = ({ auth_Red, login, setupAdmin, getSetupStatus }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const needsSetup = auth_Red?.dataById?.data?.needsSetup === true;
  const loading = auth_Red?.loading;
  const expired = new URLSearchParams(location.search).has("expired");

  // Where to go after signing in: the page they were sent away from, if their role allows it
  const goToApp = () => {
    const from = (location.state as any)?.from as string | undefined;
    const fromAllowed = from && ROUTE_PERMISSIONS.some((r) => r.route === from && can(r.permission));
    navigate(fromAllowed ? from : firstAllowedRoute() ?? "/dashboard", { replace: true });
  };

  useEffect(() => {
    if (getSession()) {
      goToApp();
      return;
    }
    getSetupStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (needsSetup) {
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
      const res = await setupAdmin({ username: username.trim(), fullName: fullName.trim(), password });
      if (res?.success) goToApp();
      else setError(res?.message || "Could not create the admin account.");
      return;
    }

    const res = await login({ username: username.trim(), password });
    if (res?.success) goToApp();
    else setError(res?.message || "Could not sign in. Please try again.");
  };

  return (
    <div className="min-h-screen w-full flex bg-[#f5f6f8]">
      <div
        style={{ backgroundImage: `url(${loginBg})` }}
        className="relative hidden lg:flex lg:w-1/2 bg-cover bg-center"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-black/85 via-black/70 to-primary/60" />
        <div className="relative z-10 flex flex-col justify-between p-12 text-white">
          <img className="h-[110px] w-auto self-start" src={loginLogo} alt="One Star" />
          <div>
            <h2 className="text-[34px] font-bold leading-tight">
              One Star
              <br />
              <span className="text-secondary">Oil Change &amp; Workshop</span>
            </h2>
            <p className="mt-3 max-w-md text-[15px] text-white/80">
              Job cards, customers, vehicles, payments and reminders, all in one place.
            </p>
          </div>
          <p className="text-[13px] text-white/60">Main Star Gate, Karachi</p>
        </div>
      </div>

      <div className="flex w-full lg:w-1/2 items-center justify-center p-6">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-[420px] rounded-2xl border border-gray-200 bg-white p-8 shadow-sm"
        >
          <img className="mb-4 h-[80px] w-auto lg:hidden" src={loginLogo} alt="One Star" />

          <h1 className="text-[26px] font-bold text-gray-900">
            {needsSetup ? "Create Admin Account" : "Welcome back"}
          </h1>
          <p className="mt-1 mb-6 text-[14px] text-gray-500">
            {needsSetup
              ? "No users exist yet. This first account will be the admin and can create users and roles for staff."
              : "Sign in with the account your admin gave you."}
          </p>

          {expired && !needsSetup && (
            <p className="mb-4 rounded-lg bg-orange-50 px-3 py-2 text-[14px] text-primary">
              Your session has ended. Please sign in again.
            </p>
          )}

          <div className="space-y-4">
            {needsSetup && (
              <div>
                <label htmlFor="fullName" className={labelClass}>Full Name</label>
                <input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>
            )}
            <div>
              <label htmlFor="username" className={labelClass}>Username</label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                autoFocus
                className={inputClass}
                required
              />
            </div>
            <div>
              <label htmlFor="password" className={labelClass}>Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={needsSetup ? "new-password" : "current-password"}
                className={inputClass}
                required
              />
            </div>
            {needsSetup && (
              <div>
                <label htmlFor="confirmPassword" className={labelClass}>Confirm Password</label>
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  className={inputClass}
                  required
                />
              </div>
            )}
          </div>

          {error && (
            <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-[14px] text-red-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 h-11 w-full rounded-lg bg-primary text-[15px] font-semibold text-white disabled:opacity-60"
          >
            {loading ? "Please wait..." : needsSetup ? "Create Admin" : "Sign In"}
          </button>

          {!needsSetup && (
            <p className="mt-5 text-center text-[13px] text-gray-500">
              Forgot your password? Ask the admin to reset it from Users.
            </p>
          )}
        </form>
      </div>
    </div>
  );
};

function mapStateToProps(state: any) {
  return {
    auth_Red: state.auth_Red,
  };
}

export default connect(mapStateToProps, Action)(LoginPage);
