
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Eye, EyeOff, RadioTower } from "lucide-react";

import { useAuth } from "../context/authHooks";
import { loginUser } from "../services/authService";
import officeBg from "../assets/office-bg.jpg";

export default function Login() {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!loginId.trim() || !password.trim()) {
      setError("Please enter your login ID and password.");
      return;
    }

    setLoading(true);

    try {
      const response = await loginUser({
        email: loginId.trim(),
        password,
      });

      const token =
        response?.token ||
        response?.accessToken ||
        response?.jwt ||
        response?.data?.token;

      if (!token) {
        throw new Error("Authentication token was not received.");
      }

      login(token);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const status = err.response?.status;
      console.error("Login failed with status:", status ?? "network_error");

      if (status === 401 || status === 400) {
        setError("Invalid email or password.");
      } else if (err.response) {
        setError(
          err.response.data?.message || "Login failed. Please try again."
        );
      } else {
        setError("Unable to connect to the server. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-900 lg:justify-between">
      <img
        src={officeBg}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
      />

      <div className="absolute inset-0 bg-black/55" />

      <div className="relative z-10 mx-auto hidden w-1/2 pl-16 lg:block xl:pl-28">
        <h1 className="max-w-2xl text-4xl font-bold leading-tight text-white xl:text-[42px]">
          Welcome to the
          <br />
          Crowd Management System
        </h1>
      </div>

      <div className="relative z-10 mx-5 w-full max-w-[465px] overflow-hidden rounded-xl bg-white shadow-2xl lg:mr-[4%] xl:mr-[4%]">
        <div className="flex h-[140px] items-center justify-center bg-[#07524f]">
          <div className="flex items-center gap-2 text-white">
            <RadioTower size={34} strokeWidth={2.5} />
            <span className="text-2xl font-bold tracking-tight">
              kloudspot
            </span>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-7 px-7 py-8 sm:px-8"
        >
          <div>
            <label
              htmlFor="loginId"
              className="mb-2 block text-sm font-medium text-gray-600"
            >
              Log In <span className="text-red-500">*</span>
            </label>

            <input
              id="loginId"
              type="text"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="Enter your login ID"
              autoComplete="username"
              className="h-[56px] w-full rounded-md border border-gray-300 px-4 text-sm text-gray-900 outline-none transition focus:border-[#009b91] focus:ring-2 focus:ring-[#009b91]/20"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-gray-600"
            >
              Password <span className="text-red-500">*</span>
            </label>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                className="h-[56px] w-full rounded-md border border-gray-300 px-4 pr-12 text-sm text-gray-900 outline-none transition focus:border-[#009b91] focus:ring-2 focus:ring-[#009b91]/20"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 hover:text-[#009b91]"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff size={22} />
                ) : (
                  <Eye size={22} />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="h-[55px] w-full rounded-lg bg-[#009b91] text-lg font-medium text-white transition hover:bg-[#08766f] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}
