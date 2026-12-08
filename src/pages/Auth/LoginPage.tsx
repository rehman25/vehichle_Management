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
  "w-full border-[1px] border-supporting_blue px-3 py-3 rounded-[10px] font-givonic-regular outline-none";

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
    <div
      style={{
        backgroundImage: `url(${loginBg})`,
      }}
      className="min-h-screen bg-cover bg-center w-full flex flex-col justify-center items-center"
    >
      <div className="container flex justify-end px-4">
        <form onSubmit={handleSubmit} className="w-full md:w-[50%] bg-black/85 p-6 rounded-[20px]">
          <img className="h-[120px] w-auto" src={loginLogo} alt="loginLogo" />

          <h1 className="text-[36px] text-secondary font-givonic-bold pt-3">
            {needsSetup ? "Create Admin Account" : "Sign In"}
          </h1>
          <p className="text-[#ffffff] text-[16px] font-givonic-regular mb-4">
            {needsSetup
              ? "No users exist yet. This first account will be the admin and can create users and roles for staff."
              : "Welcome to One Star Oil Lube Shop. Sign in with the account your admin gave you."}
          </p>

          {expired && !needsSetup && (
            <p className="text-secondary text-[15px] mb-3">Your session has ended. Please sign in again.</p>
          )}

          <div className="space-y-4">
            {needsSetup && (
              <div className="space-y-2">
                <p className="text-[18px] text-[#ffffff] font-givonic-regular">Full Name</p>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>
            )}
            <div className="space-y-2">
              <p className="text-[18px] text-[#ffffff] font-givonic-regular">Username</p>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                autoFocus
                className={inputClass}
                required
              />
            </div>
            <div className="space-y-2">
              <p className="text-[18px] text-[#ffffff] font-givonic-regular">Password</p>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={needsSetup ? "new-password" : "current-password"}
                className={inputClass}
                required
              />
            </div>
            {needsSetup && (
              <div className="space-y-2">
                <p className="text-[18px] text-[#ffffff] font-givonic-regular">Confirm Password</p>
                <input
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

          {error && <p className="text-[#ff6b6b] text-[16px] mt-4">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-[185px] mt-6 h-[45px] border-[1px] rounded-[10px] border-supporting_blue text-secondary font-givonic-semibold bg-white disabled:opacity-60"
          >
            {loading ? "Please wait..." : needsSetup ? "Create Admin" : "Login"}
          </button>

          {!needsSetup && (
            <p className="text-[#ffffff] text-[15px] font-givonic-regular mt-5">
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
