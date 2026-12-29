import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import Button from "../../components/ui/Button";
import BorderBeam from "../../components/ui/BorderBeam";

export default function VerifyEmailPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const [email, setEmail] = useState(location.state?.email || "");
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      const res = await api.post("/auth/verify-otp", { email, otp });
      const verifiedUser = res.data?.data?.user;
      setUser(verifiedUser);

      if (verifiedUser?.role === "owner") {
        navigate("/owner/dashboard");
      } else {
        navigate("/tenant/dashboard");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid or expired OTP.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setMessage("");
    try {
      const res = await api.post("/auth/resend-otp", { email });
      setMessage(res.data?.message || "OTP resent.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not resend OTP.");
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
      <h1 className="text-2xl font-bold text-[#590907]">Verify your email</h1>
      <p className="mt-1 text-sm text-[#6B5B58]">
        Enter the 6-digit OTP sent to your email address (valid for 5 minutes).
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

      <form onSubmit={handleVerify} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="verify-email"
            className="block text-xs font-semibold text-[#2B1D1B]"
          >
            Email Address
          </label>
          <input
            id="verify-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#590907] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
          />
        </div>

        <div>
          <label
            htmlFor="verify-otp"
            className="block text-xs font-semibold text-[#2B1D1B]"
          >
            6-Digit OTP
          </label>
          <input
            id="verify-otp"
            type="text"
            required
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="123456"
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3.5 py-2.5 text-center text-lg font-bold tracking-[0.4em] focus:border-[#590907] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={submitting}
          className="w-full"
        >
          {submitting ? "Verifying..." : "Verify Email"}
        </Button>
      </form>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleResend}
        className="mt-4 w-full text-xs text-[#590907]"
      >
        Resend OTP
      </Button>
    </div>
  );
}
