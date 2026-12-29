import Button from "../ui/Button";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../common/StateFeedback";
import PropertyCard from "./PropertyCard";

export default function PropertyGrid({
  properties,
  pagination,
  loading,
  error,
  onRetry,
  onPageChange,
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-[#590907] sm:text-2xl">
          Verified properties
        </h2>
        <span className="text-xs font-medium text-[#6B5B58] tabular-nums">
          {pagination.total} {pagination.total === 1 ? "stay" : "stays"} found
        </span>
      </div>

      {loading ? (
        <LoadingState message="Searching verified properties..." />
      ) : error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : properties.length === 0 ? (
        <EmptyState
          title="No verified stays match your search"
          description="Try clearing filters or searching another locality. Owners can list properties from the Owner Dashboard for Admin approval."
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((stay) => (
            <PropertyCard key={stay._id} stay={stay} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-4">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={pagination.page <= 1}
            onClick={() => onPageChange(pagination.page - 1)}
            className="min-h-[44px] sm:min-h-0 border-[#E8D2B5]"
          >
            Previous
          </Button>
          <span className="text-xs text-[#6B5B58] tabular-nums">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => onPageChange(pagination.page + 1)}
            className="min-h-[44px] sm:min-h-0 border-[#E8D2B5]"
          >
            Next
          </Button>
        </div>
      )}
    </section>
  );
}
