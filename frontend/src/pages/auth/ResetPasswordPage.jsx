import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import api from "../../services/api";
import Button from "../../components/ui/Button";
import BorderBeam from "../../components/ui/BorderBeam";
import { getFriendlyErrorMessage } from "../../utils/security";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = (searchParams.get("token") || "").trim();

  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const hasValidTokenParam = token.length >= 16;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!hasValidTokenParam) {
      setError("This password reset link is missing a valid reset token.");
      return;
    }
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/auth/reset-password", { token, newPassword });
      navigate("/login");
    } catch (err) {
      setError(getFriendlyErrorMessage(err, "Could not reset password."));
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
      <h1 className="text-2xl font-bold text-[#590907]">Reset password</h1>
      {!hasValidTokenParam && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800"
        >
          This reset link looks incomplete or expired. Request a new link from{" "}
          <Link to="/forgot-password" className="font-semibold underline">
            Forgot password
          </Link>
          .
        </div>
      )}
      {error && (
        <div
          id="reset-error"
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="reset-new-password"
            className="block text-xs font-semibold text-[#2B1D1B]"
          >
            New Password (min 8 characters)
          </label>
          <input
            id="reset-new-password"
            type="password"
            required
            minLength={8}
            maxLength={128}
            autoComplete="new-password"
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? "reset-error" : undefined}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#590907] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
          />
        </div>
        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={!hasValidTokenParam}
          isLoading={submitting}
          className="w-full"
        >
          {submitting ? "Updating..." : "Update Password"}
        </Button>
      </form>
    </div>
  );
}
