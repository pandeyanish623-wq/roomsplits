import { Link } from "react-router-dom";
import { Plus, ShieldCheck } from "lucide-react";

export default function OwnerKycBanner({ user, kyc, canListProperty }) {
  return (
    <>
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E8D2B5] bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#590907]">Owner Workspace</h1>
          <p className="mt-1 text-sm text-[#6B5B58]">
            Signed in as {user?.fullName} ({user?.email})
          </p>
        </div>

        {canListProperty ? (
          <Link
            to="/owner/properties/new"
            className="inline-flex items-center gap-2 rounded-xl bg-[#590907] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#420605]"
          >
            <Plus className="h-4 w-4" />
            Add Property
          </Link>
        ) : (
          <Link
            to="/owner/kyc"
            className="inline-flex items-center gap-2 rounded-xl bg-[#590907] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#420605]"
          >
            <ShieldCheck className="h-4 w-4" />
            Complete KYC First
          </Link>
        )}
      </div>

      {/* KYC Gate Card */}
      <div className="rounded-2xl border border-[#E8D2B5] bg-[#E8D2B5]/35 p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 text-[#590907]" />
            <div>
              <h2 className="text-sm font-bold text-[#2B1D1B]">
                Owner KYC Status:{" "}
                <span className="text-[#590907]">
                  {kyc ? kyc.status : "Not Submitted"}
                </span>
              </h2>
              <p className="text-xs text-[#5C4D4B]">
                {kyc
                  ? kyc.reviewRemarks || kyc.adminRemarks
                    ? `Admin remarks: ${kyc.reviewRemarks || kyc.adminRemarks}`
                    : kyc.status === "Verified"
                    ? "Your KYC is verified. You can now add and manage properties."
                    : "Your KYC is under Admin review. You can add properties once Admin approves your KYC."
                  : "You must complete your Owner KYC and get Admin approval before listing a property."}
              </p>
            </div>
          </div>
          <Link
            to="/owner/kyc"
            className="text-xs font-semibold text-[#590907] hover:underline"
          >
            {kyc ? "View / Update KYC" : "Submit KYC →"}
          </Link>
        </div>
      </div>
    </>
  );
}
