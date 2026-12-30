import { Link, useLocation } from "react-router-dom";
import { Compass, SearchX, ShieldAlert } from "lucide-react";
import { getButtonClasses } from "../../components/ui/Button";
import { isRestrictedProbePath } from "../../utils/security";

export default function NotFoundPage() {
  const { pathname } = useLocation();
  const isRestricted = isRestrictedProbePath(pathname);

  return (
    <div className="mx-auto max-w-lg px-4 py-14">
      <div className="rounded-3xl border border-[var(--rs-cream-beige)] bg-white p-7 text-center shadow-sm sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--rs-cream-beige)]/60 text-[var(--rs-burgundy)]">
          {isRestricted ? (
            <ShieldAlert className="h-6 w-6" />
          ) : (
            <SearchX className="h-6 w-6" />
          )}
        </div>

        <h1 className="mt-4 text-xl font-bold text-[var(--rs-burgundy)]">
          {isRestricted ? "Access denied or page not found." : "Page not found"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--rs-muted)]">
          {isRestricted
            ? "This location is unavailable or restricted."
            : "The page you are looking for does not exist or may have moved."}
        </p>

        <div className="mt-6 flex justify-center">
          <Link
            to="/"
            className={getButtonClasses({
              variant: "primary",
              size: "md",
            })}
          >
            <Compass className="h-4 w-4" />
            Back to Explore
          </Link>
        </div>
      </div>
    </div>
  );
}
