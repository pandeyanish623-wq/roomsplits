import { useState } from "react";
import api from "../../services/api";
import Button from "../../components/ui/Button";
import BorderBeam from "../../components/ui/BorderBeam";
import { getFriendlyErrorMessage } from "../../utils/security";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const trimmedEmail = email.trim();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError("Please enter a valid registered email address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post("/auth/forgot-password", {
        email: trimmedEmail,
      });
      setMessage(
        res.data?.message ||
          "If this email is registered, a password reset link has been sent."
      );
    } catch (err) {
      setError(
        getFriendlyErrorMessage(err, "Unable to process password reset request.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative mx-auto max-w-md overflow-hidden rounded-3xl border border-[#E8D2B5] bg-white p-6 shadow-xs sm:p-8">
      <BorderBeam
        size={140}
        duration={9}
        borderWidth={2}
        borderRadius={24}
        colorFrom="#590907"
        colorTo="#D9B382"
      />
      <h1 className="text-2xl font-bold text-[#590907]">Forgot password</h1>
      <p className="mt-1 text-sm text-[#6B5B58]">
        Enter your registered email to receive a password reset link.
      </p>

      {error && (
        <div
          id="forgot-error"
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </div>
      )}
      {message && (
        <div
          role="status"
          className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="forgot-email"
            className="block text-xs font-semibold text-[#2B1D1B]"
          >
            Email Address
          </label>
          <input
            id="forgot-email"
            type="email"
            required
            maxLength={120}
            autoComplete="email"
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? "forgot-error" : undefined}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#590907] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
          />
        </div>
        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={submitting}
          className="w-full"
        >
          {submitting ? "Sending..." : "Send Reset Link"}
        </Button>
      </form>
    </div>
  );
}
