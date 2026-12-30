import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import Button from "../../components/ui/Button";
import BorderBeam from "../../components/ui/BorderBeam";
import { getFriendlyErrorMessage } from "../../utils/security";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const email = form.email.trim();
    if (!EMAIL_REGEX.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!form.password) {
      setError("Please enter your password.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await api.post("/auth/login", {
        email,
        password: form.password,
      });
      const loggedInUser = res.data?.data?.user;
      setUser(loggedInUser);

      if (loggedInUser?.role === "owner") {
        navigate("/owner/dashboard");
      } else if (loggedInUser?.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/tenant/dashboard");
      }
    } catch (err) {
      const data = err.response?.data;
      if (data?.requiresEmailVerification) {
        navigate("/verify-email", { state: { email: data.email || email } });
        return;
      }
      setError(
        getFriendlyErrorMessage(
          err,
          "Unable to login. Please check your details."
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative mx-auto max-w-md overflow-hidden rounded-3xl border border-[#E8D2B5] bg-white p-6 shadow-xs sm:p-8">
      <BorderBeam
        size={160}
        duration={8}
        borderWidth={2}
        borderRadius={24}
        colorFrom="#590907"
        colorTo="#D9B382"
      />
      <BorderBeam
        size={120}
        duration={8}
        delay={4}
        borderWidth={1.5}
        borderRadius={24}
        colorFrom="#8E2A25"
        colorTo="#E8D2B5"
      />
      <h1 className="text-2xl font-bold text-[#590907]">Welcome back</h1>
      <p className="mt-1 text-sm text-[#6B5B58]">
        Sign in to manage your visits, bookings, or properties.
      </p>

      {error && (
        <div
          id="login-error"
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-xs font-semibold text-[#2B1D1B]"
          >
            Email Address
          </label>
          <input
            id="login-email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? "login-error" : undefined}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#590907] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-[#2B1D1B]"
            >
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-[#590907] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="login-password"
            type="password"
            required
            autoComplete="current-password"
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? "login-error" : undefined}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="••••••••"
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#590907] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={submitting}
          className="w-full"
        >
          {submitting ? "Signing in..." : "Login"}
        </Button>
      </form>

      <p className="mt-5 text-center text-xs text-[#6B5B58]">
        Don&apos;t have an account?{" "}
        <Link to="/register" className="font-semibold text-[#590907] hover:underline">
          Register here
        </Link>
      </p>
    </div>
  );
}
