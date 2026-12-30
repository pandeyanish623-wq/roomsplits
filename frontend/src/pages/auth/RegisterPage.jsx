import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import Button from "../../components/ui/Button";
import BorderBeam from "../../components/ui/BorderBeam";
import { getFriendlyErrorMessage } from "../../utils/security";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?\d{10,15}$/;

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    role: "tenant",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const fullName = form.fullName.trim();
    const email = form.email.trim();
    const cleanedPhone = form.phone.replace(/[\s()-]/g, "").trim();

    if (fullName.length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (cleanedPhone && !PHONE_REGEX.test(cleanedPhone)) {
      setError("Please enter a valid 10 to 15 digit phone number.");
      return;
    }
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setSubmitting(true);

    try {
      await api.post("/auth/register", {
        fullName,
        email,
        phone: cleanedPhone || undefined,
        password: form.password,
        role: form.role,
      });
      navigate("/verify-email", { state: { email } });
    } catch (err) {
      setError(
        getFriendlyErrorMessage(
          err,
          "Registration failed. Please check your inputs."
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
      <h1 className="text-2xl font-bold text-[#590907]">Create your account</h1>
      <p className="mt-1 text-sm text-[#6B5B58]">
        Join RoomSplits as a Tenant looking for a stay or an Owner listing a PG/Hostel.
      </p>

      {error && (
        <div
          id="register-error"
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#FAF7F2] p-1">
          {["tenant", "owner"].map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={form.role === r}
              onClick={() => setForm({ ...form, role: r })}
              className={`rounded-lg py-2 text-xs font-semibold capitalize transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer ${
                form.role === r
                  ? "bg-[#590907] text-white"
                  : "text-[#6B5B58] hover:text-[#2B1D1B]"
              }`}
            >
              I am a {r}
            </button>
          ))}
        </div>

        <div>
          <label
            htmlFor="register-full-name"
            className="block text-xs font-semibold text-[#2B1D1B]"
          >
            Full Name
          </label>
          <input
            id="register-full-name"
            type="text"
            required
            maxLength={80}
            autoComplete="name"
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? "register-error" : undefined}
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="Aarav Sharma"
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#590907] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
          />
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="block text-xs font-semibold text-[#2B1D1B]"
          >
            Email Address
          </label>
          <input
            id="register-email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? "register-error" : undefined}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#590907] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
          />
        </div>

        <div>
          <label
            htmlFor="register-phone"
            className="block text-xs font-semibold text-[#2B1D1B]"
          >
            Phone Number (optional)
          </label>
          <input
            id="register-phone"
            type="tel"
            maxLength={24}
            autoComplete="tel"
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? "register-error" : undefined}
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="9876543210"
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#590907] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
          />
        </div>

        <div>
          <label
            htmlFor="register-password"
            className="block text-xs font-semibold text-[#2B1D1B]"
          >
            Password (min 8 characters)
          </label>
          <input
            id="register-password"
            type="password"
            required
            minLength={8}
            maxLength={128}
            autoComplete="new-password"
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? "register-error" : undefined}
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
          {submitting ? "Sending OTP..." : "Register & Send Email OTP"}
        </Button>
      </form>

      <p className="mt-5 text-center text-xs text-[#6B5B58]">
        Already registered?{" "}
        <Link to="/login" className="font-semibold text-[#590907] hover:underline">
          Login
        </Link>
      </p>
    </div>
  );
}
