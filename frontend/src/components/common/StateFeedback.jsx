import { AlertCircle, Inbox, Loader2, ShieldAlert, SearchX } from "lucide-react";
import { Link } from "react-router-dom";
import Button, { getButtonClasses } from "../ui/Button";

export function LoadingState({ message = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-[var(--rs-muted)]">
      <Loader2 className="h-8 w-8 animate-spin text-[var(--rs-burgundy)]" />
      <p className="mt-3 text-sm font-medium">{message}</p>
    </div>
  );
}

export function EmptyState({
  title = "Nothing here yet",
  description = "Check back later or adjust your filters.",
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--rs-cream-beige)] bg-white px-6 py-14 text-center">
      <Inbox className="h-10 w-10 text-[var(--rs-sage-grey)]" />
      <h3 className="mt-3 text-base font-semibold text-[var(--rs-ink)]">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-[var(--rs-muted)]">{description}</p>
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  message = "Unable to load data right now.",
  onRetry,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 px-6 py-12 text-center">
      <AlertCircle className="h-10 w-10 text-red-500" />
      <h3 className="mt-3 text-base font-semibold text-red-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-red-700">{message}</p>
      {onRetry && (
        <Button
          type="button"
          variant="danger"
          size="md"
          onClick={onRetry}
          className="mt-4 bg-red-600 hover:bg-red-700"
        >
          Try again
        </Button>
      )}
    </div>
  );
}

export function AccessDeniedState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <ShieldAlert className="h-12 w-12 text-amber-600" />
      <h2 className="mt-4 text-xl font-bold text-[var(--rs-ink)]">Access Denied</h2>
      <p className="mt-1 text-sm text-[var(--rs-muted)]">
        You do not have permission to view this page.
      </p>
      <Link
        to="/"
        className={getButtonClasses({
          variant: "primary",
          size: "md",
          className: "mt-5",
        })}
      >
        Back to Browse Properties
      </Link>
    </div>
  );
}

export function NotFoundState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <SearchX className="h-12 w-12 text-[var(--rs-sage-grey)]" />
      <h2 className="mt-4 text-xl font-bold text-[var(--rs-ink)]">Page Not Found</h2>
      <p className="mt-1 text-sm text-[var(--rs-muted)]">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        to="/"
        className={getButtonClasses({
          variant: "primary",
          size: "md",
          className: "mt-5",
        })}
      >
        Browse Properties
      </Link>
    </div>
  );
}
