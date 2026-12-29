import { useState } from "react";
import api from "../../services/api";
import Button from "../../components/ui/Button";
import BorderBeam from "../../components/ui/BorderBeam";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);
    try {
      const res = await api.post("/auth/forgot-password", { email });
      setMessage(res.data?.message);
    } catch (err) {
      setError(err.response?.data?.message || "Request failed.");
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
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <input
          type="email"
          required
          aria-label="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#590907] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
        />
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
